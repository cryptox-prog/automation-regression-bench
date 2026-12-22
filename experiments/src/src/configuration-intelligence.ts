import type { Environment, Field, Scenario } from './domain';

export const exportLimit = 1024 * 1024;
type Json = Record<string, unknown>;
type Part = {
  id: string;
  kind: 'Trigger' | 'Condition' | 'Action' | 'Unsupported';
  text: string;
  field?: Field;
  value?: string;
  signature: string;
};
type Rule = {
  id: string;
  title: string;
  parts: Part[];
  inProject: boolean;
  enabled: boolean;
  origin: unknown;
  state: unknown;
  scope: string;
  actor: string;
};
export type Change = {
  rule: string;
  kind: string;
  before?: string;
  after?: string;
  unknown?: boolean;
  versions: string[];
  reviewCases?: { review: string; label: string; versions: string[] }[];
};
export type Revision = { hash: string; provenance: 'Operator-supplied Jira export' };
export type Analysis = {
  baseline: Revision;
  candidate: Revision;
  changes: Change[];
  unknown: number;
  dependencies: string[];
};

const record = (value: unknown): value is Json =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const empty = (value: unknown) => Array.isArray(value) && !value.length;
const id = (value: unknown) =>
  typeof value === 'string' && /^[\w-]{1,100}$/.test(value)
    ? value
    : typeof value === 'number' && Number.isSafeInteger(value) && value > 0
      ? String(value)
      : undefined;
const label = (value: unknown, fallback: string) =>
  typeof value === 'string' && value.trim()
    ? value
        .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ')
        .trim()
        .slice(0, 100)
    : fallback;

function signature(value: unknown): string {
  // Bound nesting before canonicalizing. Only called on parsed, size-limited JSON.
  function ordered(item: unknown, depth: number): unknown {
    if (depth > 40) throw new Error('The export contains excessively nested configuration.');
    if (Array.isArray(item)) return item.map((child) => ordered(child, depth + 1));
    if (record(item))
      return Object.fromEntries(
        Object.keys(item)
          .sort()
          .map((key) => [key, ordered(item[key], depth + 1)]),
      );
    return item;
  }
  return JSON.stringify(ordered(value, 0)) ?? '';
}
const titles: Record<Field, string> = {
  status: 'Status',
  review: 'Review',
  priority: 'Priority',
  dueDate: 'Due date',
};
function field(value: unknown, environment?: Environment): Field | undefined {
  if (value === 'priority') return 'priority';
  if (value === 'duedate') return 'dueDate';
  if (value === 'Review' || (environment && value === environment.reviewFieldId)) return 'review';
}
function option(field: Field, ref: unknown, environment?: Environment) {
  if (!record(ref) || typeof ref.value !== 'string' || !['ID', 'NAME'].includes(String(ref.type)))
    return;
  if (field === 'dueDate') return;
  const options = environment?.options[field] ?? [];
  const matches = options.filter((item) =>
    ref.type === 'ID' ? item.id === ref.value : item.label === ref.value,
  );
  if (matches.length === 1) return matches[0];
  if (matches.length) return;
  if (ref.type === 'ID' && /^\d{1,15}$/.test(ref.value))
    return { id: ref.value, label: 'ID ' + ref.value };
  if (
    ref.type === 'NAME' &&
    ['Accepted', 'Pending', 'Done', 'To Do', 'Low', 'Medium'].includes(ref.value)
  )
    return { id: undefined, label: ref.value };
}
function component(raw: unknown, role: string, environment?: Environment): Part {
  const item = record(raw) ? raw : {};
  const value = item.value;
  const signatureValue = signature({
    type: item.type,
    role: item.component,
    version: item.schemaVersion,
    value,
    conditions: item.conditions,
    children: item.children,
  });
  const base = { id: id(item.id) ?? '', signature: signatureValue };
  const unknown: Part = { ...base, kind: 'Unsupported', text: 'Unsupported ' + role.toLowerCase() };
  if (
    !base.id ||
    item.component !== role ||
    !record(value) ||
    !empty(item.children) ||
    !empty(item.conditions)
  )
    return unknown;
  if (
    item.type === 'jira.issue.field.changed' &&
    role === 'TRIGGER' &&
    item.schemaVersion === 2 &&
    value.changeType === 'ANY_CHANGE' &&
    empty(value.actions) &&
    Array.isArray(value.fields) &&
    value.fields.length === 1
  ) {
    const ref = value.fields[0];
    const target = record(ref) && ref.type === 'field' ? field(ref.value, environment) : undefined;
    if (target)
      return { ...base, kind: 'Trigger', field: target, text: titles[target] + ' changes' };
  }
  if (
    item.type === 'jira.issue.condition' &&
    role === 'CONDITION' &&
    item.schemaVersion === 3 &&
    value.comparison === 'EQUALS' &&
    record(value.selectedField) &&
    record(value.compareValue) &&
    value.compareValue.multiValue === false &&
    value.compareValue.modifier === null &&
    value.compareValue.source === null
  ) {
    const target = field(value.selectedField.value, environment);
    const knownField =
      target === 'review'
        ? value.selectedFieldType === 'com.atlassian.jira.plugin.system.customfieldtypes:select' &&
          ((value.selectedField.type === 'NAME' && value.selectedField.value === 'Review') ||
            value.selectedField.type === 'ID')
        : target === 'priority' &&
          value.selectedFieldType === 'priority' &&
          value.selectedField.type === 'ID';
    const match =
      target && knownField ? option(target, value.compareValue, environment) : undefined;
    if (target && match)
      return {
        ...base,
        kind: 'Condition',
        field: target,
        value: match.id,
        text: titles[target] + ' equals ' + match.label,
      };
  }
  if (role === 'ACTION' && value.advancedFields === null && Array.isArray(value.operations)) {
    if (
      item.type === 'jira.issue.transition' &&
      item.schemaVersion === 11 &&
      value.transitionMatch === '' &&
      empty(value.operations)
    ) {
      const match = option('status', value.destinationStatus, environment);
      if (match)
        return { ...base, kind: 'Action', field: 'status', text: 'Transition to ' + match.label };
    }
    const op = value.operations[0];
    if (
      item.type === 'jira.issue.edit' &&
      item.schemaVersion === 12 &&
      value.operations.length === 1 &&
      record(op) &&
      record(op.field) &&
      op.type === 'SET' &&
      op.field.type === 'ID' &&
      op.fieldType === 'priority' &&
      op.field.value === 'priority'
    ) {
      const match = option('priority', op.value, environment);
      if (match)
        return {
          ...base,
          kind: 'Action',
          field: 'priority',
          text: 'Set Priority to ' + match.label,
        };
    }
  }
  return unknown;
}

function parse(text: string, environment?: Environment) {
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new Error('Choose a valid Jira automation JSON export.');
  }
  if (!record(doc) || !Array.isArray(doc.rules) || doc.rules.length > 100 || doc.cloud !== true)
    throw new Error('Expected a Jira Cloud automation export with up to 100 rules.');
  const project =
    environment && 'ari:cloud:jira:' + environment.cloudId + ':project/' + environment.projectId;
  const rules: Rule[] = doc.rules.map((raw, index) => {
    if (
      !record(raw) ||
      !record(raw.trigger) ||
      !Array.isArray(raw.components) ||
      raw.components.length > 100
    )
      throw new Error(
        'Rule ' + (index + 1) + ' is missing a trigger or a supported component list.',
      );
    const scope = record(raw.ruleScope) ? raw.ruleScope.resources : undefined;
    const filter = record(raw.trigger.value) ? raw.trigger.value.eventFilters : undefined;
    const inProject =
      !!project &&
      Array.isArray(scope) &&
      scope.length === 1 &&
      scope[0] === project &&
      Array.isArray(filter) &&
      filter.length === 1 &&
      filter[0] === project;
    return {
      id: id(raw.idUuid) ?? id(raw.id) ?? '',
      title: label(raw.name, 'Rule ' + (index + 1)),
      parts: [
        component(raw.trigger, 'TRIGGER', inProject ? environment : undefined),
        ...raw.components.map((item) =>
          component(
            item,
            record(item) && item.component === 'CONDITION' ? 'CONDITION' : 'ACTION',
            inProject ? environment : undefined,
          ),
        ),
      ],
      inProject,
      enabled: raw.state === 'ENABLED',
      state: raw.state,
      origin: raw.canOtherRuleTrigger,
      scope: signature({ scope: raw.ruleScope, projects: raw.projects }),
      actor: signature(raw.actor),
    };
  });
  return rules;
}
function unique(items: { id: string }[]) {
  return (
    items.every((item) => item.id) && new Set(items.map((item) => item.id)).size === items.length
  );
}

export async function analyzeExports(
  baseline: ArrayBuffer,
  candidate: ArrayBuffer,
  environment?: Environment,
  scenarios: Scenario[] = [],
): Promise<Analysis> {
  const importRevision = async (bytes: ArrayBuffer) => {
    if (!bytes.byteLength || bytes.byteLength > exportLimit)
      throw new Error('Each export must contain at most 1 MiB.');
    let text: string;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      throw new Error('Jira automation exports must be UTF-8 JSON.');
    }
    const parsed = parse(text, environment);
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('');
    return {
      rules: parsed,
      reference: { hash, provenance: 'Operator-supplied Jira export' } as const,
    };
  };
  const [left, right] = await Promise.all([importRevision(baseline), importRevision(candidate)]);
  const changes: Change[] = [];
  const dependencies: string[] = [];
  const unknown = [...left.rules, ...right.rules]
    .flatMap((rule) => rule.parts)
    .filter((part) => part.kind === 'Unsupported').length;
  const addUnknown = (rule: string, kind: string) =>
    changes.push({ rule, kind, unknown: true, versions: [] });
  if (!unique(left.rules) || !unique(right.rules)) {
    addUnknown('Export pair', 'Rule identities are ambiguous across these exports');
    return { baseline: left.reference, candidate: right.reference, changes, unknown, dependencies };
  }
  for (const ruleId of new Set([...left.rules, ...right.rules].map((rule) => rule.id))) {
    const a = left.rules.find((rule) => rule.id === ruleId);
    const b = right.rules.find((rule) => rule.id === ruleId);
    const rule = (b ?? a)!.title;
    if (!a || !b) {
      changes.push({ rule, kind: a ? 'Rule removed' : 'Rule added', versions: [] });
      continue;
    }
    if (a.title !== b.title)
      changes.push({ rule, kind: 'Rule renamed', before: a.title, after: b.title, versions: [] });
    if (a.state !== b.state)
      changes.push({
        rule,
        kind: 'Rule state changed',
        before: a.enabled ? 'Enabled' : 'Other state',
        after: b.enabled ? 'Enabled' : 'Other state',
        versions: [],
      });
    if (a.origin !== b.origin)
      changes.push({
        rule,
        kind: 'Allow other automation rules to trigger this rule',
        before: originLabel(a.origin),
        after: originLabel(b.origin),
        versions: [],
      });
    if (a.scope !== b.scope) addUnknown(rule, 'Rule scope changed');
    if (a.actor !== b.actor) addUnknown(rule, 'Rule actor changed');
    if (!unique(a.parts) || !unique(b.parts)) {
      addUnknown(rule, 'Components have ambiguous identities');
      continue;
    }
    const shared = (parts: Part[], other: Part[]) =>
      parts
        .filter((part) => other.some((item) => item.id === part.id))
        .map((part) => part.id)
        .join('|');
    const sameOrder = shared(a.parts, b.parts) === shared(b.parts, a.parts);
    if (!sameOrder) addUnknown(rule, 'Component order changed');
    const trigger = b.parts[0];
    const canRecommend =
      sameOrder &&
      a.scope === b.scope &&
      a.actor === b.actor &&
      a.inProject &&
      b.inProject &&
      a.enabled &&
      b.enabled &&
      a.parts[0].signature === trigger.signature &&
      trigger.kind === 'Trigger' &&
      [...a.parts, ...b.parts].every((part) => part.kind !== 'Unsupported');
    for (const partId of new Set([...a.parts, ...b.parts].map((part) => part.id))) {
      const before = a.parts.find((part) => part.id === partId);
      const after = b.parts.find((part) => part.id === partId);
      if (before?.signature === after?.signature) continue;
      const part = (after ?? before)!;
      const uncertain =
        before?.kind === 'Unsupported' ||
        after?.kind === 'Unsupported' ||
        (!!before && !!after && before.kind !== after.kind) ||
        (!!before && !!after && before.text === after.text);
      if (uncertain) {
        addUnknown(rule, 'A component changed beyond the supported comparison');
        continue;
      }
      const versions =
        a.inProject && b.inProject
          ? scenarios
              .filter((scenario) =>
                scenario.edits.some(
                  (edit) =>
                    (part.kind === 'Trigger' &&
                      [before?.field, after?.field].includes(edit.field)) ||
                    (part.kind === 'Action' &&
                      [
                        ...edit.checkpoint.assertions,
                        ...edit.checkpoint.required,
                        ...edit.checkpoint.forbidden,
                      ].some((assertion) =>
                        [before?.field, after?.field].includes(assertion.field),
                      )),
                ),
              )
              .map((scenario) => scenario.version)
          : [];
      const change: Change = {
        rule,
        kind: part.kind + (before && after ? ' changed' : before ? ' removed' : ' added'),
        before: before?.text,
        after: after?.text,
        versions,
      };
      if (
        environment &&
        canRecommend &&
        before?.field === 'review' &&
        before.kind === 'Condition' &&
        !after &&
        before.value === environment.examples.accepted &&
        trigger.field === 'priority' &&
        b.parts.some((item) => item.kind === 'Action' && item.field === 'status')
      ) {
        change.reviewCases = [environment.examples.pending, environment.examples.accepted].map(
          (review) => ({
            review,
            label:
              environment.options.review.find((item) => item.id === review)?.label ??
              'Review state',
            versions: scenarios
              .filter(
                (scenario) =>
                  scenario.initial.review === review &&
                  scenario.edits[0]?.field === 'priority' &&
                  scenario.edits[0].checkpoint.assertions.some(
                    (assertion) => assertion.field === 'status',
                  ),
              )
              .map((scenario) => scenario.version),
          }),
        );
      }
      changes.push(change);
    }
  }
  for (const writer of right.rules.filter((rule) => rule.inProject && rule.enabled)) {
    for (const receiver of right.rules.filter(
      (rule) => rule.id !== writer.id && rule.inProject && rule.enabled && rule.origin === true,
    )) {
      const trigger = receiver.parts[0];
      if (
        trigger.kind === 'Trigger' &&
        trigger.field &&
        writer.parts.some((part) => part.kind === 'Action' && part.field === trigger.field)
      )
        dependencies.push(writer.title + ' → ' + receiver.title + ' via ' + titles[trigger.field]);
    }
  }
  return {
    baseline: left.reference,
    candidate: right.reference,
    changes,
    unknown,
    dependencies: dependencies.slice(0, 30),
  };
}

function originLabel(value: unknown) {
  return value === true ? 'Allowed' : value === false ? 'Blocked' : 'Unknown';
}
