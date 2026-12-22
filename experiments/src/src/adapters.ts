import type { Environment, Field, Value } from './domain';

type Adapter = {
  jiraField(environment: Environment): string;
  writable: boolean;
  read(value: any): Value;
  encode(value: string): unknown;
  history(value: unknown): Value;
};

function scalar(value: unknown): Value {
  if (value === null) return null;
  if (typeof value === 'string') return value;
  throw new Error('A tracked Jira value is unavailable');
}

const option = (jiraField: Adapter['jiraField'], writable: boolean): Adapter => ({
  jiraField,
  writable,
  read(value) {
    return scalar(value === null ? null : value?.id);
  },
  encode(value) {
    return { id: value };
  },
  history: scalar,
});

export const fieldAdapters: Record<Field, Adapter> = {
  status: option(() => 'status', false),
  review: option((env) => env.reviewFieldId, true),
  priority: option(() => 'priority', true),
  dueDate: {
    jiraField: () => 'duedate',
    writable: true,
    read: scalar,
    encode: (value) => value,
    history(value) {
      const text = scalar(value);
      if (text !== null && !/^\d{4}-\d{2}-\d{2}(?:$|[ T])/.test(text))
        throw new Error('Unrecognized Jira date history');
      return text?.slice(0, 10) ?? null;
    },
  },
};

export function nativeField(environment: Environment, field: Field) {
  return fieldAdapters[field].jiraField(environment);
}
