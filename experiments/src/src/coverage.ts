import type { Case, Model, Rule, Step, Values } from './workflow';
import type { FieldMetadata } from './onboarding';
import type { Predicate, Target } from './native-rules';

export type Coverage = {
  pairs: number;
  covered: number;
  generated: number;
  selected: number;
  mode: 'focused' | 'pairwise';
};
export type Settings = { mode?: Coverage['mode']; budget?: number };
type Axis = { key: string; values: string[] };
const unique = <T>(xs: T[]) => [...new Set(xs)];
const compare = (x: Predicate, v: string | undefined) => {
  if (x.dynamic || !x.field || v === undefined) return undefined;
  const n = Number(v),
    m = Number(x.value);
  switch (x.op ?? 'EQUALS') {
    case 'EQUALS':
      return v === x.value;
    case 'NOT_EQUAL':
    case 'NOT_EQUALS':
      return v !== x.value;
    case 'EMPTY':
      return !v;
    case 'NOT_EMPTY':
      return !!v;
    case 'ONE_OF':
      return x.values?.includes(v!);
    case 'NOT_ONE_OF':
      return x.values ? !x.values.includes(v!) : undefined;
    case 'GREATER_THAN':
      return isFinite(m) && isFinite(n) ? n > m : v! > x.value;
    case 'LESS_THAN':
      return isFinite(m) && isFinite(n) ? n < m : v! < x.value;
    case 'GREATER_THAN_OR_EQUAL_TO':
      return isFinite(m) && isFinite(n) ? n >= m : v! >= x.value;
    case 'LESS_THAN_OR_EQUAL_TO':
      return isFinite(m) && isFinite(n) ? n <= m : v! <= x.value;
    default:
      return undefined;
  }
};
function matches(effect: Target, r: Rule, v: Values) {
  const tests = effect.when ?? [{ conditions: r.guards, negate: false, mode: 'ALL' }];
  let unknown = false;
  for (const test of tests) {
    const flags = test.conditions.map((g) => compare(g, v[g.field]));
    const any = test.mode === 'ANY';
    if (flags.includes(any)) {
      if (any === test.negate) return false;
    } else if (flags.includes(undefined)) unknown = true;
    else if (!any === test.negate) return false;
  }
  return unknown ? undefined : true;
}

function options(f: FieldMetadata) {
  return f.options.length
    ? f.options.map((o) => o.id)
    : f.kind === 'date'
      ? ['2031-05-11', '2031-05-12']
      : f.kind === 'number'
        ? ['1', '2']
        : ['bench-alpha', 'bench-beta'];
}
function nearby(f: FieldMetadata, v: string) {
  if (f.kind === 'number')
    return [String(Number(v) - 1), String(Number(v) + 1)].filter((s) => /^-?\d+(\.\d+)?$/.test(s));
  if (f.kind === 'date' && v)
    return [-1, 1]
      .map((d) => new Date(Date.parse(v) + d * 86400000).toISOString().slice(0, 10))
      .filter((s) => /^\d{4}-/.test(s));
  return [];
}
function downstream(model: Model, root: Rule) {
  const path = [root];
  for (const p of path)
    for (const q of model.rules)
      if (
        q.enabled &&
        q.chain &&
        !path.includes(q) &&
        p.effects.some((e) => !e.related && e.field === q.trigger)
      )
        path.push(q);
  return path;
}
const keyOf = (c: Case) => JSON.stringify([!!c.onCreate, Object.entries(c.seed).sort(), c.steps]);
const valueOf = (c: Case, k: string) =>
  c.steps.find((s) => s.field === k)?.value ?? c.seed[k] ?? '';

// At each step cover a remaining pair, then choose each other value by the
// number of new pairs it covers. This never enumerates a Cartesian product.
function cover(axes: Axis[], initial: Values[], max: number) {
  const pairs = new Map<string, [number, string, number, string]>();
  const key = (i: number, x: string, j: number, y: string) =>
    JSON.stringify(i < j ? [i, x, j, y] : [j, y, i, x]);
  for (let i = 0; i < axes.length; i++)
    for (let j = i + 1; j < axes.length; j++)
      for (const x of axes[i].values)
        for (const y of axes[j].values) pairs.set(key(i, x, j, y), [i, x, j, y]);
  const goals = [...pairs.values()];
  const rows: Values[] = [];
  function push(row: Values) {
    if (rows.some((r) => axes.every((a) => r[a.key] === row[a.key]))) return;
    rows.push(row);
    axes.forEach((a, i) =>
      axes.slice(0, i).forEach((b, j) => pairs.delete(key(i, row[a.key], j, row[b.key]))),
    );
  }
  for (const r of initial) {
    if (rows.length === max) break;
    push(r);
  }
  while (pairs.size && rows.length < max) {
    const [i, x, j, y] = pairs.values().next().value!;
    const row: Values = { [axes[i].key]: x, [axes[j].key]: y };
    axes.forEach((a, k) => {
      if (a.key in row) return;
      let best = -1;
      for (const v of a.values) {
        const score = axes.reduce(
          (s, b, l) => s + Number(l !== k && b.key in row && pairs.has(key(k, v, l, row[b.key]))),
          0,
        );
        if (score > best) {
          row[a.key] = v;
          best = score;
        }
      }
    });
    push(row);
  }
  return {
    rows,
    goals,
    truncated: initial.some((r) => !rows.some((t) => axes.every((a) => r[a.key] === t[a.key]))),
  };
}

// Seek a representative for each reachable arm, including the failed tests of
// earlier IF arms. Stop on a false prefix. Unknown expressions stay with Jira.
function representative(effect: Target, r: Rule, axes: Axis[], base: Values) {
  const decisions = effect.when ?? [];
  const relevant = new Set(decisions.flatMap((d) => d.conditions.map((g) => g.field)));
  const active = axes.filter((a) => relevant.has(a.key));
  const row: Values = {};
  let remaining = 256;
  function visit(i: number): Values | undefined {
    const possible = matches(effect, r, row);
    if (possible === false || remaining-- <= 0) return;
    if (i === active.length) return { ...base, ...row };
    const a = active[i];
    for (const value of a.values) {
      row[a.key] = value;
      const result = visit(i + 1);
      if (result) return result;
      if (remaining <= 0) break;
    }
    delete row[a.key];
  }
  return visit(0);
}

export function generateInputs(
  a: Model,
  b: Model,
  defs: FieldMetadata[],
  settings: Settings = {},
  selected?: Case[],
) {
  const mode = settings.mode === 'pairwise' ? 'pairwise' : 'focused';
  const budget = Number.isInteger(settings.budget)
    ? Math.min(16, Math.max(1, settings.budget!))
    : 16;
  const both = [...a.rules, ...b.rules],
    omitted = new Set<string>(),
    cases: Case[] = [],
    seen = new Set<string>();
  const changed = (r: Rule) =>
    !a.rules.some((x) => JSON.stringify(x) === JSON.stringify(r)) ||
    !b.rules.some((x) => JSON.stringify(x) === JSON.stringify(r));
  const affected = (r: Rule) => downstream(a.rules.includes(r) ? a : b, r).some(changed);
  const roots = both.slice().sort((x, y) => Number(affected(y)) - Number(affected(x)));
  const def = (key: string) => defs.find((f) => f.key === key)!;
  const probes: { trigger: string; axes: Axis[]; goals: [number, string, number, string][] }[] = [];
  const queues: Case[][] = [];
  for (const trigger of unique(roots.map((r) => r.trigger))) {
    const create = trigger === '@create';
    const entries = both.filter((r) => r.trigger === trigger);
    for (const r of entries) if (!r.enabled) omitted.add(r.name + ' disabled');
    if (!entries.some((r) => r.enabled)) continue;
    if (!create && both.some((r) => r.enabled && r.trigger === '@create')) {
      omitted.add('Isolate creation rules before running field changes.');
      continue;
    }
    const path = unique(
      [a, b].flatMap((m) =>
        m.rules.filter((r) => r.enabled && r.trigger === trigger).flatMap((r) => downstream(m, r)),
      ),
    );
    const guards = path.flatMap((r) => r.guards),
      effects = path.flatMap((r) => r.effects);
    const seed: Values = {};
    for (const e of effects)
      if (
        !create &&
        e.field !== trigger &&
        e.field !== 'status' &&
        e.field !== 'assignee' &&
        !e.related &&
        !seed[e.field] &&
        def(e.field)
      ) {
        const vals = options(def(e.field));
        seed[e.field] =
          vals.find((v) => !effects.some((o) => o.field === e.field && o.value === v)) ?? vals[0];
      }
    const overwritten = new Set(
      path.flatMap((r) =>
        r.effects
          .filter((e) => !e.related && path.some((p) => p.trigger === e.field && p !== r))
          .map((e) => e.field),
      ),
    );
    const keys = unique([
      ...guards.map((g) => g.field),
      ...path.flatMap((r) => r.native?.inputs ?? []),
      ...defs.filter((f) => f.required && !f.hasDefault).map((f) => f.key),
    ]);
    const axes: Axis[] = [];
    for (const k of keys) {
      if (!k || k === trigger || overwritten.has(k)) continue;
      if (k === 'status') {
        omitted.add('Initial status depends on workflow');
        continue;
      }
      const f = def(k);
      if (!f) continue;
      const refs = guards.filter((g) => g.field === k);
      const literal = unique(refs.flatMap((g) => g.values ?? [g.value]).filter(Boolean));
      const vals = options(f),
        first = literal[0] ?? vals[0];
      const empty =
        !f.required && !f.hasDefault && refs.some((g) => g.op === 'EMPTY' || g.op === 'NOT_EMPTY');
      const values = unique([
        ...literal,
        ...literal
          .filter(() => refs.some((g) => g.op?.includes('THAN')))
          .flatMap((v) => nearby(f, v)),
        first,
        ...(mode === 'pairwise'
          ? vals
          : vals.filter((v) => !literal.includes(v) && v !== first).slice(0, 1)),
        ...(empty ? [''] : []),
      ]);
      if (values.length > 16)
        omitted.add(f.label + ' · Only the first 16 representative values were considered.');
      axes.push({ key: k, values: values.slice(0, 16) });
    }
    const tf = create ? undefined : def(trigger);
    if (tf) {
      const refs = guards.filter((g) => g.field === trigger);
      const vals = options(tf),
        literal = unique(refs.flatMap((g) => g.values ?? [g.value]).filter(Boolean));
      const values = unique([
        ...literal,
        ...(refs.some((g) => g.op?.includes('THAN')) ? literal.flatMap((v) => nearby(tf, v)) : []),
        ...vals,
      ]);
      if ((tf.required || tf.hasDefault) && values.length < 2) {
        omitted.add(tf.label + ' cannot be initialized separately from the edit.');
        continue;
      }
      if (mode === 'pairwise' && values.length > 16)
        omitted.add(tf.label + ' · Only the first 16 representative values were considered.');
      const limit =
        mode === 'pairwise'
          ? 16
          : Math.max(
              axes.length ? 1 : 2,
              literal.length + Number(!!refs.length && path.some((r) => r.native)),
              refs.some((g) => g.op?.includes('THAN')) ? 3 : 0,
            );
      axes.push({ key: trigger, values: values.slice(0, Math.min(limit, 16)) });
    }
    const base = Object.fromEntries(axes.map((x) => [x.key, x.values[0]]));
    const variants = axes.flatMap((x) => x.values.slice(1).map((v) => ({ ...base, [x.key]: v })));
    const preferred: Values[] = [];
    for (const r of path)
      for (const effect of r.effects) {
        if (!effect.when) continue;
        const row = representative(effect, r, axes, base);
        if (row) preferred.push(row);
        else omitted.add(r.name + ' · No representative found for a conditional action.');
      }
    const initial =
      axes.length <= 1 || mode === 'focused'
        ? [...preferred, ...variants.slice(0, 14), base, ...variants.slice(14)]
        : [base, ...preferred];
    const { rows, goals, truncated } = cover(axes, initial, 16);
    if (truncated) omitted.add('Some representative inputs exceed the 16-test limit.');
    probes.push({ trigger, axes, goals });
    const group: Case[] = [];
    for (const row of rows) {
      const start = { ...seed, ...row },
        steps: Step[] = [];
      if (tf) {
        if (!tf.required && !tf.hasDefault) delete start[trigger];
        else start[trigger] = options(tf).find((x) => x !== row[trigger])!;
        steps.push({ field: trigger, value: row[trigger] });
      }
      for (const k in start) if (start[k] === '') delete start[k];
      const name = [
        ...unique(path.map((r) => r.name)),
        create ? 'On creation' : tf!.label + ' change',
        ...Object.entries(row).map(
          ([k, v]) =>
            def(k).label + ' ' + (def(k).options.find((o) => o.id === v)?.label ?? (v || 'unset')),
        ),
      ]
        .join(' · ')
        .slice(0, 185);
      const c: Case = {
        name,
        seed: start,
        steps,
        unset: steps.filter((s) => !Object.hasOwn(start, s.field)).map((s) => s.field),
        ...(create ? { onCreate: true } : {}),
      };
      if (!seen.has(keyOf(c))) {
        group.push(c);
        seen.add(keyOf(c));
      }
    }
    queues.push(group);
  }
  for (let i = 0; i < 16; i++)
    for (const q of queues) if (q[i] && cases.length < budget) cases.push(q[i]);
  const over = seen.size - cases.length;
  if (over)
    omitted.add(
      over +
        (over === 1 ? ' generated input exceeds' : ' generated inputs exceed') +
        ' the test budget.',
    );
  cases.forEach((c, i) => (c.name = i + 1 + ' · ' + c.name));
  const actual = selected ?? cases;
  let pairs = 0,
    covered = 0;
  for (const { trigger, axes, goals } of probes) {
    const runs = actual.filter((c) =>
      trigger === '@create' ? c.onCreate : c.steps[0]?.field === trigger,
    );
    pairs += goals.length;
    covered += goals.filter(([i, x, j, y]) =>
      runs.some((c) => valueOf(c, axes[i].key) === x && valueOf(c, axes[j].key) === y),
    ).length;
  }
  if (mode === 'pairwise' && covered < pairs)
    omitted.add(
      pairs -
        covered +
        (pairs - covered === 1
          ? ' representative input pair is'
          : ' representative input pairs are') +
        ' outside this plan.',
    );
  const coverage: Coverage = {
    mode,
    pairs,
    covered,
    generated: cases.length,
    selected: actual.length,
  };
  return { cases, omitted: [...omitted], coverage };
}

export type Suggestion = { kind: 'forbid' | 'requireFinal'; step: Step; reason: string };
export function suggestions(c: Case, a: Model, b: Model): Suggestion[] {
  const trigger = c.onCreate ? '@create' : c.steps[0]?.field;
  const results: Suggestion[] = [];
  if (!trigger) return [];
  const trace = (m: Model) => {
    const byName = new Map<string, { r: Rule; input: Values; output: Target[] }>();
    const queue = m.rules
      .filter((r) => r.enabled && r.trigger === trigger)
      .map((r) => ({
        r,
        input: { ...c.seed, ...Object.fromEntries(c.steps.map((s) => [s.field, s.value])) },
      }));
    for (const { r, input } of queue) {
      if (byName.has(r.name)) continue;
      const output = r.effects.filter(
        (e) =>
          !e.dynamic &&
          !e.related &&
          matches(e, r, input) === true &&
          !r.effects.some(
            (other) => other !== e && other.field === e.field && matches(other, r, input) !== false,
          ),
      );
      byName.set(r.name, { r, input, output });
      for (const e of output)
        for (const next of m.rules)
          if (next.enabled && next.chain && next.trigger === e.field && !byName.has(next.name))
            queue.push({ r: next, input: { ...input, [e.field]: e.value } });
    }
    return byName;
  };
  if (c.steps.length > 1) return [];
  const before = trace(a),
    after = trace(b);
  for (const [name, row] of before) {
    const next = after.get(name);
    for (const e of row.output) {
      if (
        next?.output.some((x) => x.field === e.field && x.value === e.value) ||
        next?.r.effects.some(
          (x) => x.field === e.field && (x.dynamic || matches(x, next.r, next.input) === undefined),
        )
      )
        continue;
      results.push({
        kind: 'requireFinal',
        step: { field: e.field, value: e.value },
        reason:
          'The original action sets this value. Should it still be present at the final observation?',
      });
    }
    if (next)
      for (const e of next.output) {
        if (row.output.some((x) => x.field === e.field) || row.input[e.field] === e.value) continue;
        const old = row.r.effects.find((x) => x.field === e.field && x.value === e.value);
        if (old && matches(old, row.r, row.input) === false)
          results.push({
            kind: 'forbid',
            step: { field: e.field, value: e.value },
            reason:
              'An earlier condition excluded this input. Should this outcome remain prohibited?',
          });
      }
  }
  const uniqueResults = new Map(results.map((s) => [JSON.stringify([s.kind, s.step]), s]));
  return [...uniqueResults.values()].filter(
    (s) =>
      !results.some(
        (t) =>
          t.step.field === s.step.field &&
          (t.kind !== s.kind || (s.kind === 'requireFinal' && t.step.value !== s.step.value)),
      ),
  );
}
