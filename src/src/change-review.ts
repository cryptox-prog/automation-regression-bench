import { outputLabels } from './native-rules';
import { changes, compareCase, fields, type Step, type Case, type Model } from './workflow';
import type { Catalogue } from './onboarding';
import type { Event, Plan, Revision } from './replay';

export type Finding = {
  title: string;
  observationNote?: string;
  impact?: string;
  expected: string;
  blockingReason?: string;
  status: string;
  inputs: string[];
  required: boolean;
  sides: {
    label: string;
    final: string;
    outcome?: string;
    history: string[];
    key?: string;
    peerKey?: string;
    complete: boolean;
  }[];
};
export type Review = {
  project: string;
  pair: number;
  suite: string;
  seconds: number;
  revisions: string[];
  diff: string[];
  dependencies: string[];
  findings: Finding[];
  limits: string[];
  sample?: boolean;
  recovery?: boolean;
  incompatible?: boolean;
  unsupported?: number;
};
export function verdict(review: Review) {
  const rows = review.findings;
  const count = (status: string) => rows.filter((r) => r.status === status).length;
  const regressions = count('Regression'),
    unchanged = count('Unchanged'),
    intentional = count('Declared change');
  const blocking = rows.filter(
    (r) => r.status === 'Regression' || r.status === 'Baseline failure' || r.blockingReason,
  ).length;
  const incomplete = rows.filter(
    (r) => r.status === 'Inconclusive' || r.sides.length < 2 || r.sides.some((s) => !s.complete),
  ).length;
  const unresolved = rows.length - unchanged;
  const unconfirmed = rows.some((r) => r.observationNote);
  const status = blocking
    ? 'Hold'
    : !rows.length ||
        incomplete ||
        unresolved ||
        review.incompatible ||
        review.unsupported ||
        unconfirmed ||
        !rows.some((r) => r.required)
      ? 'Review required'
      : 'Tested expectations satisfied';
  const action = blocking
    ? 'Investigate the failed expectation in Jira history and the rule audit. Verify the correction on the frozen suite before approval.'
    : review.incompatible
      ? 'Check revision and environment pins before comparing.'
      : incomplete || !rows.length
        ? 'Complete missing observations or rerun incomplete cases on fresh fixtures.'
        : review.unsupported
          ? 'Assess omitted coverage before approval.'
          : unresolved
            ? 'Review observed differences with the change owner. A declared change is not approval.'
            : unconfirmed
              ? 'Check the Jira rule audit. A comparison had no observable action beyond the initiating edit.'
              : !rows.some((r) => r.required)
                ? 'No explicit invariant was tested. Confirm business expectations before approval.'
                : 'Review untested paths and deployment isolation with the change owner.';
  return {
    status,
    regressions,
    unchanged,
    intentional,
    blocking,
    incomplete,
    tested: rows.length - incomplete,
    action,
  };
}

// Only project typed observations. Omit free text, raw exports, identifiers of people,
// summaries, user-authored descriptions and any unknown option value.
const clean = (s: string) =>
  /https?:|@|bearer|password|token|secret|[a-z0-9_-]{32,}/i.test(s)
    ? '[redacted]'
    : s.replace(/[\r\n<>\[\]`*_\\|#]/g, ' ').slice(0, 190);
export function caseTitle(c: Case, cat: Catalogue, models: Model[]) {
  const defs = fields(cat);
  const field = (key: string) => defs.find((f) => f.key === key);
  const label = (key: string) => clean(field(key)?.label ?? 'Field');
  const option = (key: string, id: string) => field(key)?.options.find((o) => o.id === id)?.label;
  const guards = new Set(
    models.flatMap((m) => m.rules.flatMap((r) => r.guards.map((g) => g.field))),
  );
  const updated = new Set(
    models.flatMap((m) =>
      m.rules
        .filter((r) => r.trigger === (c.onCreate ? '@create' : c.steps[0]?.field))
        .flatMap((r) => r.effects.map((e) => e.field)),
    ),
  );
  const conditions = Object.entries(c.seed)
    .filter(
      ([key]) => guards.has(key) && !updated.has(key) && !c.steps.some((s) => s.field === key),
    )
    .map(([key, id]) =>
      option(key, id)
        ? clean(option(key, id)!) + ' ' + label(key).toLowerCase()
        : label(key) + ' set',
    );
  const step = c.steps[0];
  const action = c.onCreate
    ? 'On creation'
    : step
      ? label(step.field) +
        (option(step.field, step.value)
          ? ' → ' + clean(option(step.field, step.value)!)
          : ' change')
      : 'New test';
  return [
    conditions.join(', '),
    action +
      (c.steps.length > 1
        ? ' + ' + (c.steps.length - 1) + (c.steps.length === 2 ? ' more edit' : ' more edits')
        : ''),
  ]
    .filter(Boolean)
    .join(' · ');
}

export function liveReview(
  project: string,
  plan: Plan,
  log: Event[],
  revs: Revision[],
  cat: Catalogue,
  compatible: boolean,
  recovery?: { original: Plan; log: Event[] },
): Review {
  const all = fields(cat),
    labels = (k: string) =>
      outputLabels[k] ?? clean(all.find((f) => f.key === k)?.label ?? 'Unmapped field');
  const value = (k: string, v: string) => {
    const f = all.find((x) => x.key === k);
    if (v === '') return 'Unset';
    if (k === 'assignee' || v.startsWith('private:')) return '[withheld]';
    if (compatible && f?.kind === 'number' && /^-?\d+(\.\d+)?$/.test(v)) return v;
    if (!compatible || !f) return '[unmapped]';
    if (f.kind === 'date' && /^\d{4}-\d\d-\d\d$/.test(v)) return v;
    return clean(f.options.find((o) => o.id === v)?.label ?? '[withheld]');
  };
  const show = ({ field, value: v }: Step) => labels(field) + ' = ' + value(field, v);
  const original = recovery?.original ?? plan;
  const diff: string[] = [],
    dependencies: string[] = [];
  if (compatible) {
    const [a, b] = revs.map((r) => r.model);
    diff.push(...changes(a, b).map(clean));
    for (const x of a.rules) {
      const y = b.rules.find((r) => r.name === x.name);
      if (!y) continue;
      if (x.native || y.native) {
        if (
          JSON.stringify(x.native) !== JSON.stringify(y.native) ||
          JSON.stringify(x.effects) !== JSON.stringify(y.effects)
        ) {
          const surface = (r: typeof x) =>
            [
              ...new Set(r.effects.map((e) => (e.related ? 'Related · ' : '') + labels(e.field))),
            ].join(', ');
          diff.push(
            clean(x.name) + ' · Original outputs · ' + surface(x),
            clean(y.name) + ' · Modified outputs · ' + surface(y),
          );
        }
        continue;
      }
      for (const g of x.guards)
        if (!y.guards.some((h) => h.field === g.field && h.value === g.value))
          diff.push(clean(x.name) + ' · removed condition ' + show(g));
      for (const g of y.guards)
        if (!x.guards.some((h) => h.field === g.field && h.value === g.value))
          diff.push(clean(x.name) + ' · added condition ' + show(g));
    }
    for (let i = diff.length - 1; i >= 0; i--) {
      const name = diff[i].split(' · guards changed')[0];
      if (
        diff[i].endsWith(' · guards changed') &&
        diff.some(
          (d) =>
            d.startsWith(name + ' · removed condition ') ||
            d.startsWith(name + ' · added condition '),
        )
      )
        diff.splice(i, 1);
    }
    dependencies.push(
      ...new Set([...a.edges, ...b.edges, ...a.warnings, ...b.warnings].map(clean)),
    );
  }
  const n = original.cases.length;
  const baseline = recovery?.log ?? log;
  const comparisonLog = recovery
    ? [...baseline.filter((e) => e.index < n), ...log.map((e) => ({ ...e, index: e.index + n }))]
    : log;
  const actors = new Map<string, number>();
  const findings = original.cases.map((c, i) => {
    const result = compareCase(original, comparisonLog, i);
    const prior = recovery ? compareCase(original, baseline, i) : undefined;
    const endA = result.a.points.at(-1),
      endB = result.b.points.at(-1);
    const expectation = c.requireFinal ?? c.forbid;
    const difference = (x?: typeof endA, y?: typeof endA) =>
      Object.keys(x?.state ?? {}).find((k) => y && x!.state[k] !== y.state[k]);
    const peerFocus = difference(endA?.peer, endB?.peer);
    const peer = c.relatedExpectation || (!!peerFocus && !(result.a.violated || result.b.violated));
    const focus =
      (result.a.violated || result.b.violated ? expectation?.field : undefined) ??
      (peer ? peerFocus : difference(endA, endB)) ??
      expectation?.field ??
      revs[0].model.rules
        .flatMap((r) => r.effects)
        .filter((e) => endA?.history.some((h) => h.field === e.field))
        .at(-1)?.field ??
      'status';
    const projectSide = (label: string, s: typeof result.a) => {
      const last = s.points.at(-1);
      const values = (point: NonNullable<typeof last>) =>
        Object.entries(point.state)
          .map(([field, value]) => show({ field, value }))
          .join(' · ');
      const final = last
        ? values(last) + (last.peer ? ' · Related item — ' + values(last.peer) : '')
        : 'No observation';
      const history = [
        ...(last?.history ?? []),
        ...(last?.peer?.history.map((h) => ({ ...h, related: true })) ?? []),
      ]
        .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
        .map((h) => {
          if (!actors.has(h.actor)) actors.set(h.actor, actors.size + 1);
          return (
            h.at +
            ' · ' +
            ('related' in h ? 'Related item · ' : '') +
            (h.actor === 'unknown' ? 'Unknown author' : 'Actor ' + actors.get(h.actor)) +
            ' · ' +
            show({ field: h.field, value: h.to })
          );
        });
      if (last) history.push('Captured ' + new Date(last.peer?.time ?? last.time).toISOString());
      const point = peer ? last?.peer : last;
      const outcome =
        point && s.complete && focus in point.state
          ? (peer ? 'Related · ' : '') +
            (focus === 'status' ? '' : labels(focus) + ' · ') +
            value(focus, point.state[focus])
          : 'Incomplete';
      return {
        label,
        complete: s.complete,
        final,
        outcome,
        key: last?.key,
        peerKey: last?.peer?.key,
        history,
      };
    };
    const sides = [
      projectSide('Original', result.a),
      ...(prior ? [projectSide('Candidate', prior.b)] : []),
      projectSide(recovery ? 'Corrected' : 'Candidate', result.b),
    ];
    const inputs = [
      ...Object.entries(c.seed).map(([field, value]) => 'Given ' + show({ field, value })),
      ...(c.unset ?? []).map((k) => labels(k) + ' unset'),
      ...c.steps.map((s) => 'Set ' + show(s)),
    ];
    const status = !compatible
      ? 'Inconclusive'
      : prior && (!prior.a.complete || !prior.b.complete)
        ? 'Inconclusive'
        : recovery && result.status === 'Declared change'
          ? 'Changed observation'
          : result.status;
    const failing =
      (result.a.violated ? 'Original' : recovery ? 'Correction' : 'Candidate') +
      (c.relatedExpectation ? ' related item' : '');
    const blockingReason =
      compatible && expectation && (result.a.violated || result.b.violated)
        ? failing +
          (c.requireFinal ? ' did not finish with ' : ' reached forbidden ') +
          show(expectation) +
          '.'
        : undefined;
    const expected = c.requireFinal
      ? 'Required at final observation · ' + show(c.requireFinal)
      : c.forbid
        ? 'Forbid ' + show(c.forbid)
        : c.intent
          ? 'Declared difference · no invariant'
          : 'Compare with original · no invariant';
    const missingEffect = (last: typeof endA, model: Model) =>
      model.rules.some((r) => r.native) &&
      !model.rules.some((r) =>
        r.effects.some((e) => {
          const point = e.related ? last?.peer : last;
          const edits = e.related ? 0 : c.steps.filter((s) => s.field === e.field).length;
          return (point?.history.filter((h) => h.field === e.field).length ?? 0) > edits;
        }),
      );
    const quiet =
      compatible &&
      status === 'Unchanged' &&
      (missingEffect(endA, revs[0].model) || missingEffect(endB, revs[recovery ? 0 : 1].model));
    const observationNote = quiet
      ? 'At least one version showed no separate action in the observed history. Check Jira’s audit log to distinguish a skipped branch, a failed action or an edit that preserved the value.'
      : undefined;
    return {
      observationNote,
      impact: blockingReason,
      title: compatible
        ? caseTitle(
            c,
            cat,
            revs.map((r) => r.model),
          )
        : 'Test ' + (i + 1),
      inputs,
      status,
      blockingReason,
      required: !!expectation,
      expected: (c.relatedExpectation ? 'Related item · ' : '') + expected,
      sides,
    };
  });
  const titles = findings.map((f) => f.title);
  findings.forEach((f, i) => {
    if (titles.indexOf(f.title) !== titles.lastIndexOf(f.title)) f.title += ' · Test ' + (i + 1);
  });
  return {
    project,
    pair: plan.n,
    suite: clean(original.name) + ' v' + original.n,
    seconds: original.seconds,
    incompatible: !compatible,
    recovery: !!recovery,
    findings,
    diff,
    dependencies,
    unsupported: original.omitted?.length ?? 0,
    revisions: revs.map(
      (r, i) =>
        'Revision ' +
        r.n +
        ' · ' +
        clean(r.name) +
        ' · ' +
        r.created +
        ' · artifact SHA-256 ' +
        original.hashes[i] +
        ' · source SHA-256 ' +
        r.sourceHash +
        ' · semantic SHA-256 ' +
        r.semantic,
    ),
    limits: [
      ...(recovery
        ? [
            'Recovery of pair #' +
              original.n +
              ' using revision ' +
              original.baseline +
              '. Verdict compares the original to the correction.',
          ]
        : []),
      ...(!compatible ? ['Mapping or revision mismatch. Structural association withheld.'] : []),
      'Scenario versions are frozen within suite v' +
        original.n +
        '. Environment fingerprint ' +
        original.mapping +
        '.',
      ...(original.relation?.peerOmit?.length
        ? ['Initiating item only · ' + original.relation.peerOmit.map(labels).join(', ')]
        : []),
      ...(original.relation?.mainOmit?.length
        ? ['Related item only · ' + original.relation.mainOmit.map(labels).join(', ')]
        : []),
      ...(original.coverage?.pairs
        ? [
            'Input coverage · ' +
              original.coverage.mode +
              ' · ' +
              original.coverage.covered +
              ' of ' +
              original.coverage.pairs +
              ' representative pairs. Input pairs do not prove which paths ran.',
          ]
        : []),
      ...(original.omitted ?? []).map((x) => 'Coverage gap · ' + clean(x)),
      ...(revs.some((r) => r.model.rules.some((x) => x.native))
        ? [
            'Jira evaluates expressions and branches. Observed changes do not establish that a specific action ran. Check the rule audit for skipped actions and time-dependent values.',
          ]
        : []),
      'Only selected cases are covered. Unsupported integrations, unexported rules and late effects are outside this review.',
      'Capture may be up to 60 seconds late. Deployment is operator-confirmed. History alone cannot identify a causal rule.',
      'Free-text observations are withheld. Inspect Jira for omitted details.',
    ],
  };
}

export function markdown(r: Review, site?: string) {
  const v = verdict(r);
  const lines = [
    '# Automation change review',
    '',
    r.sample
      ? '**Recorded demonstration · no live execution**'
      : '**' + r.project + ' · Pair ' + r.pair + '**',
    '',
    r.suite + ' · ' + r.seconds + ' second observation target',
    '',
    '## ' + v.status,
    '',
    v.tested +
      ' of ' +
      r.findings.length +
      (r.findings.length === 1 ? ' case compared · ' : ' cases compared · ') +
      v.regressions +
      (v.regressions === 1 ? ' regression · ' : ' regressions · ') +
      v.unchanged +
      ' unchanged · ' +
      v.intentional +
      ' intentional · ' +
      v.incomplete +
      ' inconclusive · ' +
      (r.unsupported ?? 0) +
      ' unsupported · ' +
      v.blocking +
      ' blocking',
    '',
    v.action,
    '',
    'This verdict covers tested expectations only. It is not deployment approval.',
    '',
    '## Revision evidence',
    '',
    ...r.revisions.map((s) => '- ' + s),
    ...(r.recovery && !r.sample
      ? ['- Correction reuses the original revision and its artifact fingerprint.']
      : []),
    '',
    '## Configuration changes and possible dependencies',
    '',
    ...[...r.diff, ...r.dependencies].map((s) => '- ' + s),
    '',
    r.sample ? '## Recorded cases' : '## Frozen cases',
  ];
  for (const c of r.findings) {
    lines.push(
      '',
      '### ' + c.title + ' — ' + c.status,
      '',
      c.expected,
      ...(c.observationNote ? [c.observationNote] : []),
      ...(c.blockingReason ? [c.blockingReason] : []),
      '',
      ...c.inputs.map((s) => '- ' + s),
    );
    for (const s of c.sides) {
      const link =
        !r.sample &&
        site &&
        /^https:\/\/[a-z0-9.-]+$/i.test(site) &&
        s.key &&
        /^[A-Z][A-Z0-9_]*-\d+$/.test(s.key)
          ? ' · [' + s.key + '](' + site + '/browse/' + s.key + ')'
          : '';
      const peer =
        !r.sample && link && s.peerKey && /^[A-Z][A-Z0-9_]*-\d+$/.test(s.peerKey)
          ? ' · Related [' + s.peerKey + '](' + site + '/browse/' + s.peerKey + ')'
          : '';
      lines.push(
        '',
        '**' + s.label + '**' + link + peer + (s.complete ? '' : ' · Incomplete'),
        '',
        s.final,
        '',
        ...s.history.map((h) => '- ' + h),
      );
    }
  }
  lines.push(
    '',
    '## Scope and limitations',
    '',
    ...r.limits.map((s) => '- ' + s),
    '',
    '## Human review',
    '',
    'Decision ____________________',
    '',
    'Reviewer ____________________',
    '',
    'Date ____________________',
    '',
    'Conditions and follow-up ____________________',
    '',
  );
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}
