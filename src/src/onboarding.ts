import { randomUUID } from 'node:crypto';
import type { Environment, Option } from './domain';
import type { Mapping } from './suite';

export type Scope = { cloudId: string; projectId: string; projectKey: string };
export type FieldMetadata = {
  key: string;
  label: string;
  kind?: string;
  custom?: string;
  required: boolean;
  hasDefault: boolean;
  operations: string[];
  options: Option[];
};
export type Catalogue = { issueTypeId: string; fields: FieldMetadata[]; statuses: Option[] };
export type MappingInput = {
  issueTypeId: string;
  reviewFieldId: string;
  automationAccountId: string;
  examples: Environment['examples'];
  confirmation: string;
};
export const designation = 'Designate this as a disposable regression project';

function options(value: any): Option[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((option) => {
    const id = String(option?.id ?? '');
    const label = option?.name ?? option?.value;
    return /^\d+$/.test(id) && typeof label === 'string' ? [{ id, label }] : [];
  });
}

export function readCatalogue(issueTypeId: string, metadata: any, statuses: any): Catalogue {
  const entries = metadata?.fields ?? metadata?.values;
  if (
    !Array.isArray(entries) ||
    metadata.startAt !== 0 ||
    metadata.total !== entries.length ||
    !Array.isArray(statuses)
  )
    throw new Error('Field or workflow discovery is incomplete');
  const workflow = statuses.find((type) => String(type?.id) === issueTypeId);
  return {
    issueTypeId,
    statuses: options(workflow?.statuses),
    fields: entries.map((field) => ({
      key: String(field.fieldId ?? field.key ?? ''),
      label: String(field.name ?? ''),
      kind: field.schema?.type,
      custom: field.schema?.custom,
      required: field.required === true,
      hasDefault: field.hasDefaultValue === true,
      operations: Array.isArray(field.operations) ? field.operations : [],
      options: options(field.allowedValues),
    })),
  };
}

export function singleSelect(field: FieldMetadata) {
  return (
    /^customfield_\d+$/.test(field.key) &&
    field.kind === 'option' &&
    field.custom === 'com.atlassian.jira.plugin.system.customfieldtypes:select' &&
    field.operations.includes('set') &&
    field.options.length >= 2
  );
}

export function buildMapping(scope: Scope, catalogue: Catalogue, input: MappingInput): Mapping {
  if (
    !input ||
    input.confirmation !== designation ||
    input.issueTypeId !== catalogue.issueTypeId ||
    !/^\d+$/.test(input.issueTypeId) ||
    typeof input.automationAccountId !== 'string' ||
    !/^[A-Za-z0-9:_-]{3,150}$/.test(input.automationAccountId)
  )
    throw new Error('Explicit project designation and a verified automation actor are required');
  const review = catalogue.fields.find(
    (field) => field.key === input.reviewFieldId && singleSelect(field),
  );
  const priorities = catalogue.fields.find(
    (field) => field.key === 'priority' && field.operations.includes('set'),
  )?.options;
  if (
    !review ||
    !priorities?.length ||
    catalogue.statuses.length < 2 ||
    !catalogue.fields.some(
      (field) =>
        field.key === 'duedate' && field.kind === 'date' && field.operations.includes('set'),
    ) ||
    !catalogue.fields.some(
      (field) =>
        field.key === 'labels' &&
        field.operations.some((operation) => operation === 'set' || operation === 'add'),
    )
  ) {
    throw new Error(
      'This issue type needs creatable Labels, Due date, Priority and a single-select Review field',
    );
  }
  const provided = new Set(['project', 'issuetype', 'summary', 'labels', 'priority', review.key]);
  if (
    catalogue.fields.some(
      (field) => field.required && !field.hasDefault && !provided.has(field.key),
    )
  ) {
    throw new Error('Issue creation has required fields outside the supported fixture contract');
  }
  const selected = input.examples;
  const has = (values: Option[], id: string) => values.some((value) => value.id === id);
  if (
    !selected ||
    !has(catalogue.statuses, selected.open) ||
    !has(catalogue.statuses, selected.done) ||
    !has(review.options, selected.pending) ||
    !has(review.options, selected.accepted) ||
    !has(priorities, selected.medium) ||
    !has(priorities, selected.low) ||
    selected.open === selected.done ||
    selected.pending === selected.accepted ||
    selected.medium === selected.low
  ) {
    throw new Error('Choose distinct, discovered status, Review and Priority values');
  }
  const examples: Environment['examples'] = {
    open: selected.open,
    done: selected.done,
    pending: selected.pending,
    accepted: selected.accepted,
    medium: selected.medium,
    low: selected.low,
  };
  return {
    schema: 2,
    version: randomUUID(),
    designatedAt: new Date().toISOString(),
    source: 'administrator',
    environment: {
      schema: 1,
      ...scope,
      issueTypeId: input.issueTypeId,
      reviewFieldId: review.key,
      automationAccountId: input.automationAccountId,
      options: { status: catalogue.statuses, priority: priorities, review: review.options },
      configurations: [],
      examples,
    },
  };
}
