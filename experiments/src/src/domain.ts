export const fields = ['status', 'review', 'priority', 'dueDate'] as const;
export type Field = (typeof fields)[number];
export type Value = string | null;
export type State = Record<Field, Value>;
export type Option = { id: string; label: string };
export type Configuration = { id: string; label: string; exportHash: string };
export type Environment = {
  schema: 1;
  cloudId: string;
  projectId: string;
  projectKey: string;
  issueTypeId: string;
  reviewFieldId: string;
  automationAccountId: string;
  options: Record<Exclude<Field, 'dueDate'>, Option[]>;
  configurations: Configuration[];
  examples: {
    open: string;
    done: string;
    pending: string;
    accepted: string;
    medium: string;
    low: string;
  };
};
export type Assertion = { field: Field; op: 'eq' | 'neq'; value: Value };
export type Effect = { field: Field; to: Value; actor: 'automation' };
export type Checkpoint = {
  waitSeconds: number;
  timeoutSeconds: number;
  required: Effect[];
  forbidden: Effect[];
  assertions: Assertion[];
};
export type Edit = {
  field: 'dueDate' | 'review' | 'priority';
  value: string;
  checkpoint: Checkpoint;
};
export type Draft = { schema: 1; title: string; initial: State; edits: Edit[] };
export type Scenario = Draft & { id: string; version: string; savedAt: string };
export type Attribution = Configuration & { kind: 'operator-attested'; confirmedAt: string };
export type Run = {
  schema: 1;
  id: string;
  owner: string;
  projectId: string;
  startedAt: string;
  scenario: Scenario;
  configuration: Attribution;
};
export type Fixture = { id: string; key: string; createdAt: string };
export type Change = {
  id: string;
  at: string;
  actor: 'automation' | 'initiator' | 'other';
  items: { field: Field; from: Value; to: Value }[];
};
export type Snapshot = {
  state: State;
  changes: Change[];
  capturedAt: string;
  http: { issue: number; history: number };
};
export type Classification =
  | 'observed-pass'
  | 'assertion-failure'
  | 'inconclusive'
  | 'initial-state-mismatch'
  | 'infrastructure-failure';
export type Result = { classification: Classification; reason: string; completedAt: string };
export type Event = {
  phase: string;
  at: string;
  fixture?: Fixture;
  snapshot?: Snapshot;
  httpStatus?: number;
  result?: Result;
  detail?: string;
};
export const attestation = 'I verified live revision, rule scope and side effects';

function validDate(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

export function validValue(environment: Environment, field: Field, value: unknown): value is Value {
  if (!fields.includes(field)) return false;
  if (field === 'dueDate') return value === null || (typeof value === 'string' && validDate(value));
  return (
    typeof value === 'string' && environment.options[field].some((option) => option.id === value)
  );
}

function validAssertions(environment: Environment, assertions: Assertion[]) {
  return (
    Array.isArray(assertions) &&
    assertions.length <= 6 &&
    assertions.every(
      (assertion) =>
        !!assertion &&
        (assertion.op === 'eq' || assertion.op === 'neq') &&
        validValue(environment, assertion.field, assertion.value),
    )
  );
}

function validEffects(environment: Environment, effects: Effect[]) {
  return (
    Array.isArray(effects) &&
    effects.length <= 4 &&
    effects.every(
      (effect) =>
        !!effect &&
        effect.actor === 'automation' &&
        validValue(environment, effect.field, effect.to),
    )
  );
}

export function validateDraft(environment: Environment, draft: Draft): string | undefined {
  if (
    draft?.schema !== 1 ||
    typeof draft.title !== 'string' ||
    !draft.title.trim() ||
    draft.title.length > 100 ||
    !draft.initial ||
    !fields.every((field) => validValue(environment, field, draft.initial[field])) ||
    !Array.isArray(draft.edits) ||
    draft.edits.length < 1 ||
    draft.edits.length > 2
  )
    return 'Invalid scenario or seed fields';
  if (draft.initial.dueDate !== null)
    return 'Fresh fixtures in this slice start with Due date unset';
  for (const edit of draft.edits) {
    const policy = edit?.checkpoint;
    if (
      !edit ||
      (edit.field !== 'dueDate' && edit.field !== 'review' && edit.field !== 'priority') ||
      edit.value === null ||
      !validValue(environment, edit.field, edit.value) ||
      !policy ||
      !Number.isInteger(policy.waitSeconds) ||
      policy.waitSeconds < 10 ||
      policy.waitSeconds > 90 ||
      !Number.isInteger(policy.timeoutSeconds) ||
      policy.timeoutSeconds < policy.waitSeconds ||
      policy.timeoutSeconds > 120 ||
      !validAssertions(environment, policy.assertions) ||
      !validEffects(environment, policy.required) ||
      !validEffects(environment, policy.forbidden)
    )
      return 'Invalid edit or checkpoint';
    if (!policy.required.length && !policy.forbidden.length && !policy.assertions.length)
      return 'Each checkpoint needs an expectation';
  }
  if (!draft.edits.at(-1)!.checkpoint.assertions.length)
    return 'The terminal checkpoint needs a field assertion';
  // Rebuild on save so extra caller-supplied fields are never persisted.
}

export function normalizeDraft(draft: Draft): Draft {
  return {
    schema: 1,
    title: draft.title.trim(),
    initial: Object.fromEntries(fields.map((field) => [field, draft.initial[field]])) as State,
    edits: draft.edits.map(({ field, value, checkpoint }) => ({
      field,
      value,
      checkpoint: {
        waitSeconds: checkpoint.waitSeconds,
        timeoutSeconds: checkpoint.timeoutSeconds,
        required: checkpoint.required.map(({ field, to, actor }) => ({ field, to, actor })),
        forbidden: checkpoint.forbidden.map(({ field, to, actor }) => ({ field, to, actor })),
        assertions: checkpoint.assertions.map(({ field, op, value }) => ({ field, op, value })),
      },
    })),
  };
}

export function defaults(environment: Environment): Draft[] {
  const { open, done, pending, accepted, medium, low } = environment.examples;
  const initial: State = { status: open, priority: medium, review: pending, dueDate: null };
  const due = (assertion: Assertion): Edit => ({
    field: 'dueDate',
    value: '2026-12-22',
    checkpoint: {
      waitSeconds: 60,
      timeoutSeconds: 90,
      required: [{ field: 'priority', to: low, actor: 'automation' }],
      forbidden: [],
      assertions: [assertion],
    },
  });
  const staysOpen: Assertion = { field: 'status', op: 'eq', value: open };
  return [
    {
      schema: 1,
      title: 'A · Pending review blocks completion',
      initial: { ...initial },
      edits: [due({ field: 'status', op: 'neq', value: done })],
    },
    {
      schema: 1,
      title: 'B · Accepted review permits completion',
      initial: { ...initial, review: accepted },
      edits: [due({ field: 'status', op: 'eq', value: done })],
    },
    {
      schema: 1,
      title: 'C · Review edit alone leaves Priority and status unchanged',
      initial: { ...initial },
      edits: [
        {
          field: 'review',
          value: accepted,
          checkpoint: {
            waitSeconds: 60,
            timeoutSeconds: 90,
            required: [],
            forbidden: [{ field: 'status', to: done, actor: 'automation' }],
            assertions: [
              staysOpen,
              { field: 'priority', op: 'eq', value: medium },
              { field: 'review', op: 'eq', value: accepted },
            ],
          },
        },
      ],
    },
    {
      schema: 1,
      title: 'E · Direct Priority edit honors review',
      initial: { ...initial },
      edits: [
        {
          field: 'priority',
          value: low,
          checkpoint: {
            waitSeconds: 60,
            timeoutSeconds: 90,
            required: [],
            forbidden: [{ field: 'status', to: done, actor: 'automation' }],
            assertions: [staysOpen, { field: 'priority', op: 'eq', value: low }],
          },
        },
      ],
    },
  ];
}
