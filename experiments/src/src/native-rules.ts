import type { FieldMetadata } from './onboarding';
import type { Step, Rule } from './workflow';

type Field = Pick<FieldMetadata, 'key' | 'label' | 'kind' | 'options'>;
export type Relation = { kind: 'linked' | 'parent' | 'subtasks'; link?: string };
export type Predicate = Step & { op?: string; values?: string[]; dynamic?: boolean };
export type Decision = { mode: 'ALL' | 'ANY'; conditions: Predicate[]; negate: boolean };
export type Target = Step & { dynamic?: boolean; related?: boolean; when?: Decision[] };
export type NativeInfo = {
  layout: string[];
  dynamic: boolean;
  relations: Relation[];
  inputs: string[];
  relatedInputs: string[];
  signature: string;
};
export const outputLabels: Record<string, string> = {
  assignee: 'Assignee',
  labels: 'Labels',
  description: 'Description',
  comment: 'Comments',
};
export function outputOnly(key: string) {
  return Object.hasOwn(outputLabels, key);
}
const actions = new Set([
  'jira.issue.edit',
  'jira.issue.transition',
  'jira.issue.assign',
  'jira.issue.comment',
  'jira.issue.refresh.issue',
  'jira.create.variable',
  'codebarrel.action.log',
]);
const conditions = new Set([
  'jira.issue.condition',
  'jira.comparator.condition',
  'jira.jql.condition',
  'jira.issues.related.condition',
  'jira.user.condition',
]);
const containers = new Set([
  'jira.condition.container.block',
  'jira.condition.if.block',
  'jira.smart.values.branch',
  'jira.issue.related',
  'automation.orchestration.instruction.conditional-branching',
  'automation.orchestration.instruction.conditional-branching.child',
  'automation.orchestration.fragment',
]);
const ensure: (v: any, message: string) => asserts v = (v, message) => {
  if (!v) throw Error(message);
};
export function validateTree(rule: any) {
  const count = { n: 0 };
  function walk(c: any, role: 'trigger' | 'component' | 'condition' | 'arm', depth: number) {
    ensure(
      c && ++count.n <= 100 && depth <= 12,
      'Use up to 100 components and 12 nesting levels per rule.',
    );
    const t = c.type,
      arm =
        t === 'jira.condition.if.block' ||
        t === 'automation.orchestration.instruction.conditional-branching.child';
    const block =
      t === 'jira.condition.container.block' ||
      t === 'automation.orchestration.instruction.conditional-branching';
    ensure(
      role === 'trigger'
        ? ['jira.issue.event.trigger:created', 'jira.issue.field.changed'].includes(t)
        : role === 'arm'
          ? arm
          : role === 'condition'
            ? conditions.has(t)
            : !arm && (actions.has(t) || conditions.has(t) || containers.has(t)),
      'Unsupported action, condition or branch. Remove external integrations, unbounded targets and unsupported components.',
    );
    ensure(
      !c.connectionId &&
        (!c.value?.advancedFields || t === 'jira.issue.edit') &&
        (block || c.value != null),
      'Connected or unrecognized actions cannot be isolated.',
    );
    const kids = c.children ?? [],
      guards = c.conditions ?? [];
    ensure(
      Array.isArray(kids) &&
        Array.isArray(guards) &&
        (!kids.length || containers.has(t)) &&
        (!guards.length || arm),
      'Invalid branch structure.',
    );
    if (containers.has(t)) ensure(kids.length, 'Empty branch. Include the actions to test.');
    if (block)
      ensure(
        kids.every((x: any, i: number) => i === kids.length - 1 || x.conditions?.length) &&
          kids[0].conditions?.length,
        'Use IF conditions and a single final ELSE.',
      );
    for (const g of guards) walk(g, 'condition', depth + 1);
    for (const child of kids) walk(child, block ? 'arm' : 'component', depth + 1);
  }
  walk(rule.trigger, 'trigger', 0);
  for (const c of rule.components) walk(c, 'component', 0);
}

// The browser uses a change marker for local previews. Persisted models always use the
// server's SHA-256 fingerprint. The expression itself stays in the protected export.
function preview(s: string) {
  let n = 0;
  for (const c of s) n = (Math.imul(n, 31) + c.charCodeAt(0)) | 0;
  return 'preview-' + n;
}
export function compileTree(
  rule: any,
  all: Field[],
  resolve: (ref: any) => Field,
  literal: (f: Field, ref: any) => Step,
  digest: (s: string) => string = preview,
) {
  const guards: Predicate[] = [],
    effects: Target[] = [],
    layout: string[] = [],
    relations: Relation[] = [],
    inputs = new Set<string>(),
    relatedInputs = new Set<string>();
  const signature: any[] = [];
  let dynamic = false,
    complex = false;
  function opaque(expr: any, related = false) {
    dynamic = true;
    complex = true;
    const text = JSON.stringify(expr);
    ensure(
      typeof text === 'string' && text.length < 16000,
      'Missing or oversized Jira expression.',
    );
    signature.push(text);
    for (const m of text.matchAll(/\b(issue|triggerIssue)\.([\w]+)/gi)) {
      const f = all.find((f) =>
        [f.key, f.label].some((x) => x.toLowerCase() === m[2].toLowerCase()),
      );
      if (f && f.key !== 'status') {
        inputs.add(f.key);
        if (related && m[1].toLowerCase() === 'issue') relatedInputs.add(f.key);
      }
    }
  }
  function smart(v: any) {
    const text = typeof v === 'string' ? v : v?.value;
    if (typeof text === 'string' && (text.includes('{{') || text.includes('}}'))) {
      ensure(
        text.includes('{{') && text.includes('}}') && text.indexOf('{{') < text.lastIndexOf('}}'),
        'Incomplete Jira smart value.',
      );
      return true;
    }
    return v?.type === 'SMART';
  }
  function condition(c: any, related: boolean): Predicate {
    const v = c.value;
    if (
      c.type !== 'jira.issue.condition' ||
      ['summary', 'labels', 'description', 'assignee', 'reporter', 'issuetype', 'project'].includes(
        v.selectedField?.value,
      )
    ) {
      opaque(v, related);
      return { field: '', value: '', dynamic: true, op: c.type };
    }
    const f = resolve(v.selectedField),
      op = v.comparison,
      ref = v.compareValue;
    if (related) relatedInputs.add(f.key);
    ensure(typeof op === 'string' && /^[A-Z_]+$/.test(op), 'Invalid comparison operator.');
    if (op !== 'EQUALS') complex = true;
    if (op === 'EMPTY' || op === 'NOT_EMPTY') return { field: f.key, value: '', op };
    if (smart(ref)) {
      opaque(ref, related);
      return { field: f.key, value: '', dynamic: true, op };
    }
    if (ref?.multiValue) {
      let values = ref.value;
      if (typeof values === 'string')
        try {
          values = JSON.parse(values);
        } catch {
          throw Error('Invalid list of condition values.');
        }
      ensure(
        Array.isArray(values) && values.length && values.length <= 32,
        'Use 1–32 values per condition.',
      );
      const list = values.map((value) => literal(f, { ...ref, value, multiValue: false }).value);
      complex = true;
      return { field: f.key, value: list[0], values: list, op };
    }
    const step = literal(f, typeof ref === 'string' ? { type: 'VALUE', value: ref } : ref);
    return op === 'EQUALS' ? step : { ...step, op };
  }
  function walk(nodes: any[], path: Decision[], related = false, depth = 0) {
    let flow = path.slice();
    for (const c of nodes) {
      const t = c.type,
        v = c.value;
      const add = (field: string, ref: any) => {
        const f = all.find((f) => f.key === field);
        ensure(f || outputOnly(field), 'Unknown action field.');
        const native = outputOnly(field) || smart(ref) || ref === null || ref?.type === 'COPY';
        if (native) opaque(ref, related);
        const step = native
          ? { field, value: '', dynamic: true }
          : literal(
              f!,
              typeof ref === 'string' || typeof ref === 'number'
                ? { type: 'VALUE', value: String(ref) }
                : ref,
            );
        effects.push({
          ...step,
          ...(related ? { related: true } : {}),
          ...(flow.length ? { when: flow.slice() } : {}),
        });
        layout.push(
          (related ? 'Related · ' : '') +
            (f?.label ?? outputLabels[field]) +
            (native ? ' · Evaluated by Jira' : ' · Set'),
        );
      };
      if (
        t === 'jira.condition.container.block' ||
        t === 'automation.orchestration.instruction.conditional-branching'
      ) {
        complex = true;
        ensure(
          !v?.matchType || v.matchType === 'RUN_FIRST_MATCH',
          'Unknown order of branch execution.',
        );
        const previous: Decision[] = [];
        for (const [i, arm] of c.children.entries()) {
          const predicates = (arm.conditions ?? []).map((c: any) => condition(c, related));
          const mode = arm.value.conditionMatchType ?? 'ALL';
          ensure(['ALL', 'ANY'].includes(mode), 'Use ALL or ANY for grouped conditions.');
          guards.push(...predicates.filter((g: Predicate) => g.field));
          layout.push(
            (i ? (predicates.length ? 'Else if ' : 'Else') : 'If ') +
              (predicates.length ? mode + ' · ' + predicates.length : ''),
          );
          for (const g of predicates)
            layout.push(
              'Condition · ' +
                (all.find((f) => f.key === g.field)?.label ?? 'Jira') +
                ' · ' +
                (g.op ?? 'EQUALS'),
            );
          const decision = { mode, conditions: predicates, negate: false };
          walk(
            arm.children,
            [...flow, ...previous, ...(predicates.length ? [decision] : [])],
            related,
            depth + 1,
          );
          previous.push({ ...decision, negate: true });
        }
        layout.push('End if');
      } else if (t === 'jira.issue.related') {
        complex = true;
        ensure(
          !related &&
            ['linked', 'subtasks', 'parent'].includes(v.relatedType) &&
            !v.jql &&
            !v.onlyUpdatedIssues,
          'Use a fixture parent, subtask or link. A search or unrelated target could affect pre-existing issues.',
        );
        const links = v.linkTypes ?? [];
        ensure(
          Array.isArray(links) &&
            links.length <= 1 &&
            links.every((x: any) => typeof x === 'string' && x.length <= 100),
          'Choose one Jira link direction per test.',
        );
        relations.push({ kind: v.relatedType, ...(links.length ? { link: links[0] } : {}) });
        layout.push('Related · ' + v.relatedType);
        walk(c.children, flow, true, depth + 1);
        layout.push('End related');
      } else if (t === 'jira.smart.values.branch' || t === 'automation.orchestration.fragment') {
        complex = true;
        if (t === 'jira.smart.values.branch') opaque(v, related);
        layout.push(t === 'jira.smart.values.branch' ? 'For each smart value' : 'Action group');
        walk(
          c.children,
          t === 'jira.smart.values.branch'
            ? [
                ...flow,
                {
                  conditions: [{ field: '', value: '', dynamic: true }],
                  mode: 'ALL',
                  negate: false,
                },
              ]
            : flow,
          related,
          depth + 1,
        );
        layout.push('End group');
      } else if (conditions.has(t)) {
        if (effects.length) complex = true;
        const g = condition(c, related);
        if (g.field) guards.push(g);
        flow.push({ conditions: [g], mode: 'ALL', negate: false });
        layout.push(
          'Condition · ' +
            (all.find((f) => f.key === g.field)?.label ?? 'Jira') +
            ' · ' +
            (g.op ?? 'EQUALS'),
        );
      } else if (t === 'jira.issue.edit') {
        const ops = v.operations ?? [],
          extra = v.advancedFields;
        ensure(Array.isArray(ops), 'Invalid edit operations.');
        let overrides: Record<string, unknown> = {};
        if (extra) {
          let parsed;
          try {
            parsed = JSON.parse(extra);
          } catch {
            throw Error('Advanced fields must be a JSON object with a fields map.');
          }
          ensure(
            parsed?.fields &&
              typeof parsed.fields === 'object' &&
              !Array.isArray(parsed.fields) &&
              Object.keys(parsed).length === 1,
            'Only explicit fields can be observed in an advanced edit.',
          );
          overrides = parsed.fields;
        }
        const count = ops.length + Object.keys(overrides).length;
        ensure(count > 0 && count <= 10, 'Choose 1–10 observable field edits.');
        if (count > 1) complex = true;
        for (const op of ops) {
          const ref = op.field?.value;
          const key = outputOnly(ref) ? ref : resolve(op.field).key;
          ensure(
            !['status', 'comment'].includes(key),
            'Use a native transition or comment action.',
          );
          ensure(
            op.type === 'SET' ||
              op.type === 'COPY' ||
              (op.type === 'ADDREMOVE' && key === 'labels'),
            'Use Set, Copy or a label change on observable fields.',
          );
          ensure(op.value !== undefined, 'Missing field operation value.');
          add(key, op.type === 'SET' ? op.value : { type: 'COPY', value: op });
        }
        for (const [key, value] of Object.entries(overrides)) {
          ensure(
            !['comment', 'status'].includes(key) &&
              (outputOnly(key) || all.some((f) => f.key === key)),
            'Advanced edit contains an unobservable or unsafe field.',
          );
          add(key, { type: 'SMART', value });
        }
      } else if (t === 'jira.issue.transition') {
        ensure(
          !v.operations?.length && !v.transitionMatch,
          'Unsupported additional transition operations.',
        );
        add('status', v.destinationStatus);
      } else if (t === 'jira.issue.comment') {
        ensure(
          typeof v.comment === 'string' &&
            v.comment.trim() &&
            v.publicComment === false &&
            v.sendNotifications === false &&
            !v.commentVisibility?.type &&
            !/\[~|accountId\s*:/i.test(v.comment),
          'Use a visible test comment with mentions, public replies and notifications turned off.',
        );
        add('comment', v);
      } else if (t === 'jira.issue.assign') add('assignee', v);
      else if (t === 'jira.issue.refresh.issue') {
        complex = true;
        layout.push('Refresh issue');
      } else {
        opaque(v, related);
        layout.push(t === 'jira.create.variable' ? 'Create variable' : 'Write to Jira audit log');
      }
    }
  }
  walk(rule.components, []);
  ensure(effects.length, 'Include an observable action.');
  const native: NativeInfo = {
    layout,
    dynamic,
    relations,
    inputs: [...inputs],
    relatedInputs: [...relatedInputs],
    signature: digest(JSON.stringify(signature)),
  };
  if (!complex) for (const e of effects) delete e.when;
  return { guards, effects, ...(complex ? { native } : {}) };
}
