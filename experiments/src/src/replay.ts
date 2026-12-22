import { outputOnly } from './native-rules';
import {
  relatedSetup,
  subMapping,
  verifyRelationship,
  type RelatedSetup,
  type Fixture,
} from './relations';
import type { Coverage } from './coverage';
import { liveReview } from './change-review';
import { running } from './background';
import { createHash, randomUUID } from 'node:crypto';
import type { Store } from './engine';
import type { Request } from './jira';
import type { Catalogue, Scope } from './onboarding';
import {
  analyze,
  check,
  fields,
  generate,
  valid,
  type Case,
  type Model,
  type Values,
} from './workflow';

const hash = (v: any) =>
  createHash('sha256')
    .update(typeof v === 'string' ? v : JSON.stringify(v))
    .digest('hex');
export type Revision = {
  n: number;
  name: string;
  description: string;
  raw: string;
  source?: string;
  secretId?: string;
  sourceHash: string;
  artifactHash: string;
  semantic: string;
  model: Model;
  parent?: number;
  created: string;
  type: string;
};
export type Plan = {
  budget?: number;
  privateFields?: string[];
  relation?: RelatedSetup;
  coverage?: Coverage;
  n: number;
  recoveryOf?: number;
  omitted?: string[];
  name: string;
  baseline: number;
  candidate: number;
  hashes: string[];
  mapping: string;
  type: string;
  cases: Case[];
  seconds: number;
  observed: string[];
  created: string;
};
type Point = {
  matched?: boolean;
  peer?: Point;
  key: string;
  id: string;
  state: Values;
  history: { field: string; to: string; actor: string; at: string }[];
  time: number;
};
export type Event = {
  deployment?: { revision: number; hash: string; project: string; confirmed: boolean };
  stage: 'started' | 'created' | 'edited' | 'observed' | 'failed' | 'cancelled';
  time: number;
  index: number;
  step: number;
  fixture?: Fixture;
  point?: Point;
  error?: string;
  marker?: string;
};
const now = () => new Date().toISOString();
const serial = (n: any) => Number.isSafeInteger(n) && n > 0 && n <= 200;
const title = (s: any) =>
  typeof s === 'string' && s.trim() && s.length <= 200 && !/https?:|password|token|secret/i.test(s);
export async function workflow(
  db: Store,
  scope: Scope,
  request: Request,
  catalogue: (type: string) => Promise<Catalogue>,
  p: any,
) {
  const key = (kind: string, n: number) => {
    check(serial(n), 'Select a saved version.');
    return 'guided:' + kind + ':' + n;
  };
  async function read<T>(kind: string, n: number) {
    const row = await db.get<T>(key(kind, n));
    check(row, 'Version unavailable in this workspace.');
    return row;
  }
  async function append(kind: string, row: any) {
    const rows = await db.list<{ n: number }>('guided:' + kind + ':');
    let n = Math.max(0, ...rows.map((x) => x.n)) + 1;
    while (!(await db.claim(key(kind, n), { ...row, n }))) n++;
    return n;
  }
  const revision = (n: number) => read<Revision>('revision', n);
  const events = async (n: number) => {
    const result: Event[] = [];
    // Query is eventually consistent. Fill every hole and confirm the tail
    // with strongly consistent point reads before admitting another mutation.
    const prefix = key('journal', n) + ':event:';
    const saved = await db.list<Event & { cursor: number }>(prefix);
    const byCursor = new Map(saved.map((e) => [e.cursor, e]));
    for (let i = 0; i < 400; i++) {
      const event = byCursor.get(i) ?? (await db.get<Event>(prefix + i));
      if (!event) break;
      result.push(event);
    }
    return result;
  };
  const cat = async (type: string) => {
    check(/^\d+$/.test(type), 'Choose a work type.');
    return catalogue(type);
  };
  if (p.op === 'list') {
    const [rows, plans, baseline, aliases] = await Promise.all([
      db.list<Revision>('guided:revision:'),
      db.list<Plan>('guided:plan:'),
      db.get<number>('guided:baseline'),
      db.list<{ n: number; name: string }>('guided:alias:'),
    ]);
    const revisions = rows
      .sort((a, b) => a.n - b.n)
      .map(({ raw, source, secretId, ...r }) => ({
        ...r,
        name: aliases.find((x) => x.n === r.n)?.name ?? r.name,
      }));
    return {
      scope,
      revisions,
      plans: plans.sort((a, b) => b.n - a.n),
      baseline: baseline ?? revisions[0]?.n,
    };
  }
  if (p.op === 'save') {
    const metadata = await cat(p.type);
    const model = analyze(p.raw, metadata, hash);
    check(
      title(p.name) &&
        typeof p.description === 'string' &&
        p.description.length <= 300 &&
        (!p.description ||
          title(p.description) ||
          (p.description.length > 200 && !/https?:|password|token|secret/i.test(p.description))),
      'Use a short, non-sensitive name and description.',
    );
    if (p.parent != null) await revision(p.parent);
    const source = p.source ?? p.raw;
    analyze(source, metadata);
    check(
      Buffer.byteLength(source) +
        Buffer.byteLength(p.raw) +
        Buffer.byteLength(JSON.stringify(model)) <
        110000,
      'Choose a smaller export.',
    );
    const n = await append('revision', {
      raw: p.raw,
      source: source === p.raw ? undefined : source,
      name: p.name,
      description: p.description,
      type: p.type,
      model,
      sourceHash: hash(source),
      artifactHash: hash(p.raw),
      semantic: hash(model.rules),
      parent: p.parent,
      created: now(),
    });
    return { n };
  }
  if (['open', 'rename', 'promote'].includes(p.op)) {
    const r = await revision(p.n);
    if (p.op === 'open') return { raw: r.raw, model: analyze(r.raw, await cat(p.type), hash) };
    if (p.op === 'rename') {
      check(title(p.name), 'Enter a short name.');
      await db.put(key('alias', p.n), { n: p.n, name: p.name });
    } else await db.put('guided:baseline', p.n);
    return {};
  }
  if (p.op === 'freeze') {
    const metadata = await cat(p.type),
      all = fields(metadata);
    check(
      p.baseline !== p.candidate &&
        title(p.name) &&
        Array.isArray(p.cases) &&
        p.cases.length &&
        p.cases.length <= 16 &&
        [15, 30, 60].includes(p.seconds),
      'Choose two revisions, a suite name and 1–16 scenarios.',
    );
    const revs = await Promise.all([revision(p.baseline), revision(p.candidate)]);
    const models = revs.map((r) => analyze(r.raw, metadata, hash));
    check(
      models.every((m) => m.rules.every((r) => r.enabled)),
      'Remove disabled rules or upload an enabled export.',
    );
    const observed = new Set(models.flatMap((m) => m.fields));
    const validate = (k: string, v: string, status = false) => {
      const f = all.find((f) => f.key === k);
      check(f && (status || k !== 'status') && valid(f, v), 'Choose an available field value.');
      observed.add(k);
      return { field: k, value: v };
    };
    const cases: Case[] = p.cases.map((c: Case) => {
      const onCreate = c.onCreate === true;
      check(
        onCreate === models.some((m) => m.rules.some((r) => r.trigger === '@create')),
        'Isolate creation rules in a creation-only suite.',
      );
      check(
        title(c.name) &&
          c.seed &&
          Array.isArray(c.steps) &&
          (onCreate ? c.steps.length === 0 : c.steps.length > 0 && c.steps.length <= 6),
        'Use no edits for a creation test or 1–6 edits for a field-change test.',
      );
      const seed: Values = {};
      for (const [k, v] of Object.entries(c.seed)) {
        validate(k, v);
        seed[k] = v;
      }
      const current = { ...seed },
        unset: string[] = [];
      const steps = c.steps.map((s) => {
        const step = validate(s.field, s.value);
        if (!Object.hasOwn(current, s.field)) {
          const f = all.find((f) => f.key === s.field)!;
          check(
            !f.required && !f.hasDefault,
            'Jira requires or defaults ' + f.label + '. Choose an explicit initial value.',
          );
          unset.push(s.field);
        }
        check(current[s.field] !== s.value, 'Use distinct consecutive values for each edit.');
        current[s.field] = s.value;
        return step;
      });
      check(!(c.requireFinal && c.forbid), 'Choose one expectation for this test.');
      return {
        name: c.name,
        seed,
        onCreate,
        unset,
        steps,
        ...(c.relatedExpectation === true ? { relatedExpectation: true } : {}),
        requireFinal: c.requireFinal
          ? validate(c.requireFinal.field, c.requireFinal.value, true)
          : undefined,
        forbid: c.forbid ? validate(c.forbid.field, c.forbid.value, true) : undefined,
        intent: c.intent === true,
      };
    });
    check(
      cases.reduce((n, c) => n + 2 + 2 * c.steps.length, 0) <= 190,
      'Reduce the number of steps in this suite.',
    );
    const missing = metadata.fields.filter(
      (f) =>
        f.required &&
        !f.hasDefault &&
        !['project', 'issuetype', 'summary'].includes(f.key) &&
        cases.some((c) => !Object.hasOwn(c.seed, f.key)),
    );
    check(
      !missing.length,
      'Missing required create fields: ' + missing.map((f) => f.label).join(', '),
    );
    check(
      observed.size <= 10 && Buffer.byteLength(JSON.stringify(cases)) < 32000,
      'Reduce the suite or observed fields.',
    );
    const privateFields = [...observed].filter(
      (k) =>
        outputOnly(k) ||
        (all.some((f) => f.key === k && f.kind === 'string' && !f.options.length) &&
          models.some((m) =>
            m.rules.some((r) => r.effects.some((e) => e.field === k && e.dynamic)),
          )),
    );
    const relation = await relatedSetup(models, metadata, scope, request, catalogue, cases);
    check(
      relation || !cases.some((c) => c.relatedExpectation),
      'This plan has no related work item.',
    );
    const { omitted, coverage } = generate(
      models[0],
      models[1],
      metadata,
      { mode: p.mode, budget: p.budget },
      cases,
    );
    return {
      n: await append('plan', {
        budget: Number.isInteger(p.budget) && p.budget >= 1 && p.budget <= 16 ? p.budget : 16,
        privateFields,
        relation,
        coverage,
        omitted,
        name: p.name,
        baseline: p.baseline,
        candidate: p.candidate,
        hashes: revs.map((r) => r.artifactHash),
        type: p.type,
        mapping: hash([scope, metadata]),
        cases,
        observed: [...observed],
        seconds: p.seconds,
        created: now(),
      }),
    };
  }
  const plan = await read<Plan>('plan', p.n);
  const childMatches = async () => {
    const relation = plan.relation;
    if (!relation?.subMapping) return true;
    const type = relation.kind === 'subtasks' ? relation.peerType : relation.mainType;
    return subMapping(await cat(type)) === relation.subMapping;
  };
  const journal = key('journal', p.n),
    log = await events(p.n);
  const last = log.at(-1),
    i = last?.index ?? 0,
    total = plan.cases.length;
  const next =
    last?.stage === 'observed' && last.step === plan.cases[i % total].steps.length ? i + 1 : i;
  const done =
    next === total * (plan.recoveryOf ? 1 : 2) ||
    last?.stage === 'failed' ||
    last?.stage === 'cancelled';
  const readJira = async (path: string) => {
    const res = await request('/rest/api/3/issue/' + path);
    if (!res.ok)
      throw Error(
        'Jira HTTP ' + res.status + ' while reading fixture or history. Check access and retry.',
      );
    return res.json();
  };
  const loadFixture = async (fixture: Fixture, marker: string, type: string) => {
    const keys = [
      'summary',
      'project',
      'issuetype',
      ...plan.observed.filter((k) => k !== 'comment'),
      ...(plan.relation ? ['parent', 'subtasks', 'issuelinks'] : []),
    ];
    const issue = await readJira(fixture.id + '?fields=' + encodeURIComponent(keys.join(',')));
    check(
      issue.id === fixture.id &&
        issue.key === fixture.key &&
        issue.fields.summary === 'Regression Bench ' + marker &&
        issue.fields.project?.id === scope.projectId &&
        issue.fields.issuetype?.id === type,
      'Fixture moved, renamed or inaccessible.',
    );
    if (plan.observed.includes('comment')) {
      const page = await readJira(fixture.id + '/comment?maxResults=100');
      check(
        page.startAt === 0 &&
          Array.isArray(page.comments) &&
          page.total === page.comments.length &&
          page.total <= 100,
        'Incomplete visible comment history.',
      );
      const comments = page.comments
        .map((c: any) => {
          check(
            c.body &&
              typeof c.author?.accountId === 'string' &&
              Number.isFinite(Date.parse(c.created)),
            'Incomplete visible comment.',
          );
          return { at: c.created, author: c.author.accountId, body: c.body };
        })
        .sort((a: any, b: any) => Date.parse(a.at) - Date.parse(b.at));
      issue.fields.comment = comments;
    }
    return issue.fields;
  };
  const identity = async (fixture: Fixture, marker: string) => {
    const main = await loadFixture(fixture, marker, plan.relation?.mainType ?? plan.type);
    if (!plan.relation) return { main };
    const peer = fixture.peer;
    check(peer, 'Missing related fixture.');
    const related = await loadFixture(peer, peer.marker, plan.relation.peerType);
    verifyRelationship(plan.relation, fixture, main, related);
    return { main, related };
  };
  if (p.op === 'review' || p.op === 'recover') {
    const original = plan.recoveryOf ? await read<Plan>('plan', plan.recoveryOf) : plan;
    const metadata = await cat(original.type);
    const revs = await Promise.all([revision(original.baseline), revision(original.candidate)]);
    const view = async (n: number) =>
      (await workflow(db, scope, request, catalogue, { op: 'view', n })) as { log: Event[] };
    const current = await view(plan.n);
    const previous = plan.recoveryOf ? await view(original.n) : current;
    const attested = (records: Event[], target: Plan) =>
      records
        .filter((e) => e.stage === 'started')
        .every((e) => {
          const pos = Number(e.index >= target.cases.length);
          return (
            e.deployment?.confirmed &&
            e.deployment.project === scope.projectId &&
            e.deployment.hash === target.hashes[pos] &&
            e.deployment.revision === (pos ? target.candidate : target.baseline)
          );
        });
    const compatible =
      (await childMatches()) &&
      original.mapping === hash([scope, metadata]) &&
      original.mapping === plan.mapping &&
      revs.every(
        (r, i) => r.artifactHash === original.hashes[i] && plan.hashes[i] === original.hashes[i],
      ) &&
      hash(original.relation ?? null) === hash(plan.relation ?? null) &&
      hash(original.cases) === hash(plan.cases) &&
      original.seconds === plan.seconds &&
      attested(previous.log, original) &&
      attested(current.log, plan);
    const review = liveReview(
      scope.projectKey,
      plan,
      current.log,
      revs,
      metadata,
      compatible,
      plan.recoveryOf ? { original, log: previous.log } : undefined,
    );
    if (p.op === 'review') return { review };
    check(
      !plan.recoveryOf &&
        compatible &&
        done &&
        review.findings.every((f) => f.status !== 'Inconclusive'),
      'Recovery needs a complete original pair with accessible fixtures and unchanged mappings.',
    );
    // Copy only the server-side immutable snapshot. The worker stops after
    // its original lane. No candidate activation or revision write is needed.
    return { n: await append('plan', { ...original, recoveryOf: original.n, created: now() }) };
  }
  if (p.op === 'admit') {
    check(
      !done &&
        p.cursor === log.length &&
        p.confirmed === true &&
        p.revision === (next < total ? plan.baseline : plan.candidate),
      'Progress or deployment changed. Refresh before starting.',
    );
    check(!(await db.get(journal + ':cancel')), 'This pair was cancelled.');
    return {};
  }
  if (p.op === 'tick') {
    if (
      done ||
      p.revision !== (next < total ? plan.baseline : plan.candidate) ||
      !(await running(db, p.n, p.jobId))
    )
      return { finished: true };
    p = { ...p, cursor: log.length, op: 'advance', confirmed: true };
  }
  if (p.op === 'view') {
    const verified = new Map<string, Promise<any>>();
    const visible = await Promise.all(
      log.map(async (e) => {
        if (!e.fixture || !e.marker) return e;
        try {
          if (!verified.has(e.marker)) verified.set(e.marker, identity(e.fixture, e.marker));
          await verified.get(e.marker);
          return e;
        } catch {
          return {
            stage: 'failed',
            index: e.index,
            step: e.step,
            time: e.time,
            error: 'Evidence no longer accessible.',
          };
        }
      }),
    );
    return {
      log: visible,
      next,
      done,
      started: last?.stage === 'started' || (!!last && next === i) || (next > 0 && next !== total),
      cancelled: !!(await db.get(journal + ':cancel')),
    };
  }
  if (p.op === 'cancel') {
    if (!done) await db.claim(journal + ':cancel', true);
    return {};
  }
  check(!done && p.cursor === log.length, 'Progress changed. Reload this run.');
  check(
    p.op === 'advance' &&
      p.confirmed === true &&
      p.revision === (next < total ? plan.baseline : plan.candidate),
    'Confirm the matching deployment before proceeding.',
  );
  const metadata = await cat(plan.type),
    all = fields(metadata);
  check(
    plan.mapping === hash([scope, metadata]) && (await childMatches()),
    'Jira metadata changed. Freeze a new plan.',
  );
  const rev = await revision(p.revision);
  check(
    rev.artifactHash === plan.hashes[Number(next >= total)] && hash(rev.raw) === rev.artifactHash,
    'Revision mismatch.',
  );
  const cancelled = () => db.get(journal + ':cancel');
  const record = async (event: Omit<Event, 'time' | 'index'>) => {
    check(
      await db.claim(journal + ':event:' + log.length, {
        cursor: log.length,
        ...event,
        time: Date.now(),
        index: next,
      }),
      'Progress changed. Reload.',
    );
    return {};
  };
  if (await cancelled()) return record({ stage: 'cancelled', step: 0 });
  if (!last || (next === total && i !== next))
    return record({
      stage: 'started',
      step: 0,
      deployment: {
        revision: rev.n,
        hash: rev.artifactHash,
        project: scope.projectId,
        confirmed: true,
      },
    });
  const scenario = plan.cases[next % total];
  const field = (k: string) => all.find((f) => f.key === k)!;
  const peerSeed = Object.entries(scenario.seed).filter(
    ([key]) => !plan.relation?.peerOmit?.includes(key),
  );
  const privateOutput = (k: string) => plan.privateFields?.includes(k);
  const normalize = (k: string, v: any) => {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
    if (k === 'labels' && Array.isArray(v)) v = [...v].sort();
    if (privateOutput(k)) return 'private:' + hash([scope.cloudId, scope.projectId, k, v]);
    return typeof v === 'number' ? String(v) : v;
  };
  const encode = (k: string, v: string) =>
    field(k).options.length ? { id: v } : field(k).kind === 'number' ? Number(v) : v;
  const claim = async () => {
    if (p.jobId) check(await running(db, p.n, p.jobId), 'Paused before admission.');
    check(
      await db.claim(journal + ':send:' + log.length, true),
      'Operation already admitted. Inspect Jira before starting another run.',
    );
    check(!(await cancelled()), 'Cancelled before admission.');
  };
  if (next !== i || last.stage === 'started') {
    const marker = randomUUID(),
      relation = plan.relation;
    if (relation) {
      const models = await Promise.all(
        plan.hashes.map(async (_, i) => (await revision(i ? plan.candidate : plan.baseline)).model),
      );
      check(
        hash(await relatedSetup(models, metadata, scope, request, catalogue, plan.cases)) ===
          hash(relation),
        'Relationship settings changed. Prepare a new plan.',
      );
    }
    await claim();
    await db.put(journal + ':marker:' + next, marker);
    const create = async (
      type: string,
      tag: string,
      parent?: Fixture,
      link?: Fixture,
    ): Promise<Fixture> => {
      const body: any = {
        fields: {
          project: { id: scope.projectId },
          issuetype: { id: type },
          summary: 'Regression Bench ' + tag,
          ...Object.fromEntries(
            (tag === marker ? Object.entries(scenario.seed) : peerSeed).map(([k, v]) => [
              k,
              encode(k, v),
            ]),
          ),
          ...(parent ? { parent: { id: parent.id } } : {}),
        },
      };
      if (link && relation?.direction)
        body.update = {
          issuelinks: [
            { add: { type: { name: relation.linkName }, [relation.direction]: { key: link.key } } },
          ],
        };
      const res = await request('/rest/api/3/issue', 'POST', body);
      const issue = await res.json();
      check(
        res.ok &&
          /^\d+$/.test(issue.id) &&
          new RegExp('^' + scope.projectKey + '-\\d+$').test(issue.key),
        'Create failed.',
      );
      return { key: issue.key, id: issue.id };
    };
    try {
      if (!relation)
        return record({
          stage: 'created',
          step: 0,
          marker,
          fixture: await create(plan.type, marker),
        });
      const peerMarker = randomUUID(),
        mainFirst = relation.kind === 'subtasks';
      const firstType = mainFirst ? relation.mainType : relation.peerType;
      const firstTag = mainFirst ? marker : peerMarker;
      await db.put(journal + ':peerMarker:' + next, peerMarker);
      const first = await create(firstType, firstTag);
      await db.put(journal + ':first:' + next, first);
      const f = await loadFixture(first, firstTag, firstType);
      check(
        relation.kind === 'linked' ? f.issuelinks?.length === 0 : f.subtasks?.length === 0,
        'Unexpected relationships.',
      );
      check(
        !(await cancelled()) && (!p.jobId || (await running(db, p.n, p.jobId))),
        'Stopped before related creation.',
      );
      check(
        await db.claim(journal + ':second:' + log.length, true),
        'Related creation already admitted.',
      );
      const second = await create(
        mainFirst ? relation.peerType : relation.mainType,
        mainFirst ? peerMarker : marker,
        relation.kind === 'linked' ? undefined : first,
        relation.kind === 'linked' ? first : undefined,
      );
      const fixture = {
        ...(mainFirst ? first : second),
        peer: { ...(mainFirst ? second : first), marker: peerMarker },
      };
      return record({ stage: 'created', step: 0, marker, fixture });
    } catch {
      return record({
        stage: 'failed',
        marker,
        step: 0,
        error:
          'Create failed or uncertain. Check Jira for all fresh Regression Bench items before retrying.',
      });
    }
  }
  const { fixture, marker, step } = last;
  check(fixture && marker, 'Missing fixture identity.');
  const path = fixture.id;
  if (last.stage === 'observed') {
    const s = scenario.steps[step];
    const { main: f } = await identity(fixture, marker);
    const edit = (await readJira(path + '/editmeta')).fields?.[s.field];
    const current = String(f[s.field]?.id ?? f[s.field] ?? '');
    if (
      (step === 0 && scenario.unset?.includes(s.field) && f[s.field] !== null) ||
      !edit?.operations?.includes('set') ||
      (field(s.field).options.length && !edit.allowedValues?.some((v: any) => v.id === s.value)) ||
      current === s.value ||
      normalize(s.field, current) !== last.point?.state[s.field]
    )
      return record({
        stage: 'failed',
        step,
        error: 'Edit unavailable, field drifted or value already present.',
      });
    await claim();
    try {
      const res = await request('/rest/api/3/issue/' + path, 'PUT', {
        fields: { [s.field]: encode(s.field, s.value) },
      });
      if (res.ok) return record({ stage: 'edited', step: step + 1, fixture, marker });
    } catch {}
    return record({
      stage: 'failed',
      step,
      error: 'Edit denied or uncertain. Check Jira history. No automatic retry.',
    });
  }
  const age = Date.now() - last.time,
    wait = step || scenario.onCreate ? plan.seconds * 1000 : 5000;
  if (age < wait) return { wait: wait - age };
  if (age > wait + 60000)
    return record({
      stage: 'failed',
      step,
      fixture,
      marker,
      error:
        'Observation missed by ' +
        Math.ceil((age - wait) / 1000) +
        ' seconds. History alone cannot establish the missed state. Retry on a fresh pair.',
    });
  const { main, related } = await identity(fixture, marker);
  if (!step)
    for (const k of scenario.unset ?? [])
      if (
        (Object.hasOwn(main, k) && main[k] !== null) ||
        (related &&
          !plan.relation?.peerOmit?.includes(k) &&
          Object.hasOwn(related, k) &&
          related[k] !== null)
      )
        return record({
          stage: 'failed',
          step,
          fixture,
          marker,
          error:
            field(k).label +
            ' was expected to be null after creation. Check Jira defaults and creation automations.',
        });
  const capture = async (ref: Fixture, f: any): Promise<Point> => {
    const page = await readJira(ref.id + '/changelog?maxResults=100');
    check(
      page.startAt === 0 &&
        Array.isArray(page.values) &&
        page.total === page.values.length &&
        page.total <= 100,
      'Incomplete Jira history.',
    );

    const state: Values = {};
    for (const k of plan.observed) {
      if ((ref === fixture.peer ? plan.relation?.peerOmit : plan.relation?.mainOmit)?.includes(k))
        continue;
      check(
        Object.hasOwn(f, k) && (k !== 'status' || f[k]?.id),
        'An observed field is unavailable.',
      );
      if (k === 'assignee')
        check(f[k] === null || typeof f[k]?.accountId === 'string', 'Assignee unavailable.');
      if (k === 'labels')
        check(
          Array.isArray(f[k]) && f[k].every((x: any) => typeof x === 'string'),
          'Labels unavailable.',
        );
      const value = normalize(
        k,
        k === 'assignee'
          ? f[k]?.accountId
          : k === 'comment'
            ? f[k].map((c: any) => [c.author, c.body])
            : (f[k]?.id ?? f[k]),
      );

      check(
        typeof value === 'string' && (!value || privateOutput(k) || valid(field(k), value)),
        'Unsupported observed field value.',
      );
      state[k] = value;
    }
    const history: Point['history'] = [];
    for (const h of page.values) {
      check(
        Array.isArray(h.items) && Number.isFinite(Date.parse(h.created)),
        'Incomplete history entry.',
      );
      for (const x of h.items) {
        check(
          x.fieldId || (x.fieldtype !== 'jira' && !all.some((v) => v.label === x.field)),
          'Unmapped history field.',
        );
        if (!Object.hasOwn(state, x.fieldId) || x.fieldId === 'comment') continue;
        const def = field(x.fieldId);
        const text = Object.hasOwn(x, 'toString') ? x.toString : undefined;
        const raw =
          x.fieldId === 'assignee' || def?.options.length
            ? x.to
            : def?.kind === 'date'
              ? (x.to ?? text)
              : (text ?? x.to);
        check(raw !== undefined || x.to === null, 'Missing history value.');
        const to =
          def?.kind === 'date' && typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}[ T]/.test(raw)
            ? raw.slice(0, 10)
            : normalize(x.fieldId, raw);
        check(
          typeof to === 'string' && (!to || privateOutput(x.fieldId) || valid(def, to)),
          'Unsupported history value.',
        );
        history.push({
          field: x.fieldId,
          to,
          actor: h.author?.accountId ? hash(h.author.accountId) : 'unknown',
          at: h.created,
        });
      }
    }
    if (plan.observed.includes('comment')) {
      for (const c of f.comment)
        history.push({
          field: 'comment',
          to: normalize('comment', c.body),
          at: c.at,
          actor: hash(c.author),
        });
      history.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    }
    check(history.length <= 120, 'Too many field changes.');
    return { id: ref.id, key: ref.key, state, history, time: Date.now() };
  };
  const point = await capture(fixture, main);
  if (fixture.peer) point.peer = await capture(fixture.peer, related);
  if (Date.now() - last.time > wait + 60000)
    return record({
      stage: 'failed',
      step,
      fixture,
      marker,
      error: 'Jira reads finished after the observation deadline.',
    });
  const { history, state } = point;
  const previous = log.filter((e) => e.index === next && e.point).at(-1)?.point;
  const action = scenario.steps[step - 1];
  const mismatch = step
    ? !previous ||
      JSON.stringify(previous.history) !==
        JSON.stringify(history.slice(0, previous.history.length)) ||
      !history
        .slice(previous.history.length)
        .some((x) => x.field === action.field && x.to === normalize(action.field, action.value))
    : Object.entries(scenario.seed).some(
        ([k, v]) =>
          state[k] !== normalize(k, v) &&
          !(scenario.onCreate && history.some((x) => x.field === k)),
      ) ||
      (!scenario.onCreate && history.length > 0);
  const peerMismatch =
    point.peer &&
    (step
      ? !previous?.peer ||
        JSON.stringify(previous.peer.history) !==
          JSON.stringify(point.peer.history.slice(0, previous.peer.history.length))
      : !scenario.onCreate &&
        (point.peer.history.length > 0 ||
          peerSeed.some(([k, v]) => point.peer!.state[k] !== normalize(k, v))));
  const test = scenario.requireFinal ?? scenario.forbid;
  if (test && privateOutput(test.field)) {
    const expected = normalize(test.field, test.value);
    const observed = scenario.relatedExpectation ? point.peer : point;
    if (observed)
      observed.matched =
        observed.state[test.field] === expected ||
        (!!scenario.forbid &&
          observed.history.some((x) => x.field === test.field && x.to === expected));
  }
  const failed = mismatch || peerMismatch;
  return record({
    stage: failed ? 'failed' : 'observed',
    step,
    fixture,
    marker,
    point,
    error: failed
      ? 'Unexpected seed, creation effects or initiating edit absent from history.'
      : undefined,
  });
}
