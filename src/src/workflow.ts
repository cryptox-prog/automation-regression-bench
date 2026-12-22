import {
  compileTree,
  validateTree,
  type NativeInfo,
  type Predicate,
  type Target,
} from './native-rules';
import type { Catalogue, FieldMetadata } from './onboarding';

export type Values = Record<string, string>;
export type Step = { field: string; value: string };
export type Case = {
  name: string;
  seed: Values;
  onCreate?: boolean;
  unset?: string[];
  steps: Step[];
  relatedExpectation?: boolean;
  forbid?: Step;
  requireFinal?: Step;
  intent?: boolean;
  dismissed?: boolean;
};
export type Rule = {
  name: string;
  trigger: string;
  guards: Predicate[];
  effects: Target[];
  native?: NativeInfo;
  actor: string;
  scope: string;
  enabled: boolean;
  chain: boolean;
};
export type Model = { rules: Rule[]; edges: string[]; warnings: string[]; fields: string[] };
export const check: (ok: unknown, message: string) => asserts ok = (ok, message) => {
  if (!ok) throw new Error(message);
};
export function parseExport(raw: string) {
  check(
    typeof raw === 'string' && new TextEncoder().encode(raw).length <= 48000,
    'Selected rules exceed the 48 KB revision limit. Select fewer related rules.',
  );
  let doc: any;
  try {
    doc = JSON.parse(raw);
  } catch {
    throw Error('Choose a valid Jira JSON export.');
  }
  function inspect(v: any, n = 0, key = '') {
    check(n < 48, 'Export is nested too deeply.');
    if (typeof v === 'string' && v.includes('{{'))
      check(
        [
          'value',
          'first',
          'second',
          'query',
          'smartValue',
          'compareValue',
          'destinationStatus',
          'jql',
          'advancedFields',
          'comment',
          'relatedJql',
          'compareJql',
          'ADD',
          'REMOVE',
        ].includes(key),
        'Use smart values in Jira expressions only.',
      );
    if (typeof v === 'string')
      check(
        !/https?:|bearer\s|password|secret|api.?key|token|webhook|authorization|private.key|[\w.+-]+@[\w.-]+\./i.test(
          v,
        ),
        'Potential credentials, contact details or URLs in a selected rule. Inspect its descriptions and actions locally before importing.',
      );
    if (v && typeof v === 'object')
      for (const [k, item] of Object.entries(v)) {
        check(
          !/^(?:__proto__|constructor|prototype)$|credential|password|secret|token|headers|webhook|authorization/i.test(
            k,
          ),
          'Private configuration cannot be retained.',
        );
        inspect(item, n + 1, Array.isArray(v) ? key : k);
      }
  }
  check(!doc?.connections?.length, 'Remove connected actions before saving a test revision.');
  inspect(doc);
  check(
    Array.isArray(doc?.rules) && doc.rules.length > 0 && doc.rules.length <= 12,
    'Export between 1 and 12 rules.',
  );
  const names = new Set();
  for (const r of doc.rules) {
    check(
      typeof r?.name === 'string' &&
        r.name.trim() &&
        r.name.length <= 160 &&
        !names.has(r.name) &&
        Array.isArray(r.components) &&
        r.components.length <= 20 &&
        r.trigger,
      'Use unique named rules with up to 20 components.',
    );
    names.add(r.name);
    validateTree(r);
  }
  return doc;
}
export const writable = (f: FieldMetadata) =>
  f.operations.includes('set') &&
  ((f.kind === 'number' && /^customfield_\d+$/.test(f.key)) ||
    (f.key === 'priority' && !!f.options.length) ||
    (f.key === 'duedate' && f.kind === 'date') ||
    (/^customfield_\d+$/.test(f.key) &&
      ((f.kind === 'option' && !!f.options.length && !!f.custom?.endsWith(':select')) ||
        (f.kind === 'date' && !!f.custom?.endsWith(':datepicker')) ||
        (f.kind === 'string' && !!f.custom?.endsWith(':textfield')))));
export function fields(cat: Catalogue) {
  return [
    ...cat.fields.filter(writable),
    {
      key: 'status',
      label: 'Status',
      kind: 'status',
      options: cat.statuses,
      operations: [],
      required: false,
      hasDefault: false,
    },
  ];
}
export function valid(f: Pick<FieldMetadata, 'kind' | 'options'>, v: string) {
  return (
    typeof v === 'string' &&
    !!v.trim() &&
    v.length <= 100 &&
    (f.options.length
      ? f.options.some((o) => o.id === v)
      : f.kind === 'number'
        ? /^-?\d+(\.\d+)?$/.test(v) && Number.isFinite(Number(v))
        : f.kind === 'date'
          ? /^\d{4}-\d\d-\d\d$/.test(v) &&
            Number.isFinite(Date.parse(v)) &&
            new Date(v).toISOString().startsWith(v)
          : !/[{}@]|https?:|secret|password|token/i.test(v))
  );
}
export function analyze(raw: string, cat: Catalogue, digest?: (s: string) => string): Model {
  const doc = parseExport(raw),
    all = fields(cat),
    warnings: string[] = [];
  function resolve(ref: any) {
    const match = all.filter((f) =>
      ref?.type === 'NAME' || ref?.type === 'fieldName'
        ? f.label === ref.value
        : f.key === ref?.value,
    );
    check(
      match.length === 1,
      'Missing or ambiguous field. Check the create screen and context for ' +
        String(ref?.value).slice(0, 80),
    );
    return match[0];
  }
  function literal(f: Pick<FieldMetadata, 'key' | 'label' | 'kind' | 'options'>, ref: any) {
    const opts = f.options.filter((o) => o.label === ref?.value);
    const value =
      ref?.type === 'NAME' && f.options.length ? (opts.length === 1 ? opts[0].id : '') : ref?.value;
    check(
      ['ID', 'NAME', 'VALUE'].includes(ref?.type) && !ref.multiValue && valid(f, value),
      'Map a supported literal option or value for ' + f.label + ' in Jira before importing.',
    );
    return { field: f.key, value };
  }
  const rules: Rule[] = doc.rules.map((r: any) => {
    const scope = r.ruleScope?.resources,
      t = r.trigger.value;
    check(
      scope?.length === 1 &&
        /^ari:cloud:jira:[\w-]+:project\/\d+$/.test(scope[0]) &&
        (!t.eventFilters?.length ||
          (t.eventFilters.length === 1 && t.eventFilters[0] === scope[0])) &&
        !r.projects?.length,
      'Global, unknown or multi-project scope. Export a single-project test copy.',
    );
    const creation =
      r.trigger.type === 'jira.issue.event.trigger:created' &&
      t.eventKey === 'jira:issue_created' &&
      t.issueEvent === 'issue_created';
    check(
      creation ||
        (r.trigger.type === 'jira.issue.field.changed' &&
          t.fields?.length === 1 &&
          t.changeType === 'ANY_CHANGE' &&
          !t.actions?.length),
      'Use a single field with Any change and no event filters on operations.',
    );
    const trigger = creation ? '@create' : resolve(t.fields[0]).key;
    check(
      trigger !== 'status' &&
        r.actor?.type === 'ACCOUNT_ID' &&
        typeof r.actor.value === 'string' &&
        r.actor.value &&
        typeof r.canOtherRuleTrigger === 'boolean' &&
        ['ENABLED', 'DISABLED'].includes(r.state),
      'Check the trigger, rule state, chaining and actor.',
    );
    const structure = compileTree(r, all, resolve, literal, digest);
    if (structure.native) {
      if (structure.effects.some((e) => e.field === 'comment'))
        warnings.push(
          r.name +
            ' · Only visible test comments can be compared. Check notification settings and comment permissions.',
        );
      if (structure.native.dynamic)
        warnings.push(
          r.name +
            ' · Jira evaluates dynamic values. Check the audit log for skipped or failed actions.',
        );
      if (structure.native.relations.length)
        warnings.push(r.name + ' · Separate related work items will be created and checked.');
    }
    return {
      name: r.name,
      trigger,
      ...structure,
      scope: scope[0],
      actor: r.actor.value,
      enabled: r.state === 'ENABLED',
      chain: r.canOtherRuleTrigger,
    };
  });
  check(new Set(rules.map((r) => r.scope)).size === 1, 'Rules span multiple source projects.');
  const edges: string[] = [],
    links = rules.map(() => new Set<number>());
  rules.forEach((a, i) =>
    rules.forEach((b, j) => {
      if (i < j && a.trigger === b.trigger)
        warnings.push(a.name + ' and ' + b.name + ' share a trigger. Order is unknown.');
      if (a.effects.some((e) => e.field === b.trigger)) {
        const state =
          !a.enabled || !b.enabled ? 'disabled' : !b.chain ? 'chaining off' : 'possible';
        edges.push(
          a.name +
            ' → ' +
            b.name +
            ' via ' +
            all.find((f) => f.key === b.trigger)!.label +
            ' (' +
            state +
            ')',
        );
        if (state === 'possible') links[i].add(j);
      }
    }),
  );
  function visit(i: number, path: Set<number>, done: Set<number>): boolean {
    if (path.has(i)) return true;
    if (done.has(i)) return false;
    done.add(i);
    return [...links[i]].some((j) => visit(j, new Set([...path, i]), done));
  }
  check(
    !links.some((_, i) => visit(i, new Set(), new Set())),
    'Possible rule cycle. Isolate the chain before testing.',
  );
  const used = [
    ...new Set([
      'status',
      ...rules.flatMap((r) => [
        ...(r.trigger === '@create' ? [] : [r.trigger]),
        ...[...r.guards, ...r.effects].map((e) => e.field),
        ...(r.native?.inputs ?? []),
      ]),
    ]),
  ];
  check(used.length <= 10, 'Limit the selection to ten observed fields.');
  return { rules, edges, warnings, fields: used } satisfies Model;
}
export function changes(a: Model, b: Model) {
  const rows: string[] = [];
  for (const name of new Set([...a.rules, ...b.rules].map((r) => r.name))) {
    const x = a.rules.find((r) => r.name === name),
      y = b.rules.find((r) => r.name === name);
    if (!x || !y) rows.push(name + (x ? ' removed' : ' added'));
    else
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)]))
        if (JSON.stringify(x[k]) !== JSON.stringify(y[k]))
          rows.push(name + ' · ' + (k === 'native' ? 'branch or expression' : k) + ' changed');
  }
  if (a.rules.map((x) => x.name).join('\n') !== b.rules.map((x) => x.name).join('\n'))
    rows.push('Rule list or order changed');
  return rows;
}
import { generateInputs, type Settings } from './coverage';
export function generate(
  a: Model,
  b: Model,
  cat: Catalogue,
  settings?: Settings,
  selected?: Case[],
) {
  return generateInputs(a, b, fields(cat), settings, selected);
}

import type { Event, Plan } from './replay';
export function compareCase(plan: Plan, log: Event[], i: number) {
  const c = plan.cases[i];
  const side = (index: number) => {
    const rows = log.filter((e) => e.index === index);
    const points = rows.filter((e) => e.stage === 'observed' && e.point).map((e) => e.point!);
    const complete =
      !rows.some((e) => e.stage === 'failed' || e.stage === 'cancelled') &&
      points.length === c.steps.length + 1 &&
      (!plan.relation || points.every((p) => !!p.peer)) &&
      rows.filter((e) => e.stage === 'observed').every((e, j) => e.step === j);
    const target = points.map((p) => (c.relatedExpectation ? p.peer : p)).filter((x) => !!x);
    const final = target.at(-1);
    const violated = c.requireFinal
      ? complete && !(final?.matched ?? final?.state[c.requireFinal.field] === c.requireFinal.value)
      : c.forbid &&
        target.some(
          (p) =>
            p.matched ??
            (p.state[c.forbid!.field] === c.forbid!.value ||
              p.history.some((x) => x.field === c.forbid!.field && x.to === c.forbid!.value)),
        );
    const normalized = points.map((p) => [
      p.state,
      p.history.map((x) => [x.field, x.to, x.actor]),
      ...(p.peer ? [p.peer.state, p.peer.history.map((x) => [x.field, x.to, x.actor])] : []),
    ]);
    return { points, complete, violated, normalized };
  };
  const a = side(i),
    b = side(i + plan.cases.length);
  const status =
    !a.complete || !b.complete
      ? 'Inconclusive'
      : a.violated
        ? 'Baseline failure'
        : b.violated
          ? 'Regression'
          : JSON.stringify(a.normalized) === JSON.stringify(b.normalized)
            ? 'Unchanged'
            : c.intent
              ? 'Declared change'
              : 'Changed observation';
  return { a, b, status };
}
