import React, { useState } from 'react';
import { Button, CodeBlock, Heading, Label, Stack, Text, Textfield } from './browser-components';
import {
  fields,
  type Draft,
  type Edit,
  type Environment,
  type Field,
  type Scenario,
  type Value,
} from './domain';
import { Choice, Input, type Call, type Work } from './ui';

const titles: Record<Field, string> = {
  status: 'Status',
  review: 'Review',
  priority: 'Priority',
  dueDate: 'Due date',
};
const fieldOptions = fields.map((value) => ({ value, label: titles[value] }));
const operators = [
  { label: 'Equals', value: 'eq' },
  { label: 'Does not equal', value: 'neq' },
];
function ValueEditor({
  environment,
  field,
  id,
  label,
  value,
  change,
}: {
  environment: Environment;
  field: Field;
  id: string;
  label: string;
  value: Value;
  change: (value: Value) => void;
}) {
  if (field === 'dueDate')
    return (
      <>
        <Label labelFor={id}>{label}</Label>
        <Textfield
          id={id}
          value={value ?? ''}
          placeholder="YYYY-MM-DD"
          onChange={(event) => change(event.target.value || null)}
        />
      </>
    );
  return (
    <Choice
      id={id}
      label={label}
      value={value ?? ''}
      change={change}
      options={environment.options[field].map((option) => ({
        value: option.id,
        label: option.label,
      }))}
    />
  );
}

export function ScenarioEditor({
  environment,
  listing,
  held,
  request,
  perform,
  refresh,
  initialDraft,
}: {
  environment: Environment;
  listing: { presets: Draft[]; scenarios: Scenario[] };
  held: boolean;
  initialDraft?: Draft;
  request: Call;
  perform: Work;
  refresh: () => Promise<unknown>;
}) {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [saved, setSaved] = useState<Scenario>();
  const [dirty, setDirty] = useState(true);
  const [showSpec, setShowSpec] = useState(false);
  const [versions, setVersions] = useState<Scenario[]>([]);
  const [confirmArchive, setConfirmArchive] = useState('');
  const select = (scenario: Scenario) => {
    setSaved(scenario);
    setDraft(scenario);
    setDirty(false);
  };
  function change(next: Draft) {
    setDraft(next);
    setDirty(true);
  }
  function editStep(index: number, next: Edit) {
    if (draft)
      change({ ...draft, edits: draft.edits.map((value, i) => (i === index ? next : value)) });
  }
  return (
    <Stack space="space.200">
      <Heading size="medium">Scenario library</Heading>
      {initialDraft && !saved && (
        <Text>
          Review the starting values and add your expected results before saving this draft.
        </Text>
      )}
      <Choice
        id="scenario"
        label="Open a saved scenario"
        value={saved?.id ?? ''}
        options={listing.scenarios.map((value) => ({ value: value.id, label: value.title }))}
        change={(id) =>
          perform(async () => {
            const value = listing.scenarios.find((scenario) => scenario.id === id);
            if (value) {
              select(value);
              setConfirmArchive('');
              setVersions(
                (await request<{ versions: Scenario[] }>({ action: 'scenario-versions', id }))
                  .versions,
              );
            }
          })
        }
      />
      <Choice
        id="preset"
        label="Start from a template"
        value=""
        options={listing.presets.map((value, index) => ({
          value: String(index),
          label: value.title,
        }))}
        change={(index) => {
          if (!held) {
            setSaved(undefined);
            setVersions([]);
            change(listing.presets[Number(index)]);
          }
        }}
      />
      {saved && (
        <>
          <Button
            isDisabled={held}
            onClick={() =>
              perform(async () => {
                setVersions(
                  (
                    await request<{ versions: Scenario[] }>({
                      action: 'scenario-versions',
                      id: saved.id,
                    })
                  ).versions,
                );
              })
            }
          >
            Load historical versions
          </Button>
          <Choice
            id="scenario-history"
            label="View or edit historical version"
            value={saved.version}
            options={versions.map((item) => ({
              value: item.version,
              label: item.savedAt + ' · ' + item.version.slice(0, 8),
            }))}
            change={(id) => {
              const value = versions.find((item) => item.version === id);
              if (!held && value) select(value);
            }}
          />
          <Button
            isDisabled={held}
            onClick={() =>
              perform(async () => {
                const copy = await request<{ scenario: Scenario }>({
                  action: 'duplicate',
                  version: saved.version,
                });
                select(copy.scenario);
                setVersions([copy.scenario]);
                await refresh();
              })
            }
          >
            Duplicate selected version
          </Button>
          <Input
            id="archive-scenario"
            label={'To archive, type Archive ' + saved.id}
            value={confirmArchive}
            change={setConfirmArchive}
          />
          <Button
            isDisabled={held || confirmArchive !== 'Archive ' + saved.id}
            onClick={() =>
              perform(async () => {
                await request({
                  action: 'archive',
                  kind: 'scenario',
                  id: saved.id,
                  confirmation: confirmArchive,
                });
                setSaved(undefined);
                setDraft(undefined);
                setVersions([]);
                setConfirmArchive('');
                await refresh();
              })
            }
          >
            Archive scenario
          </Button>
        </>
      )}
      {draft && (
        <>
          <Label labelFor="scenario-title">Scenario name</Label>
          <Textfield
            id="scenario-title"
            value={draft.title}
            onChange={(event) => change({ ...draft, title: event.target.value })}
          />
          <Heading size="small">Starting issue values</Heading>
          {fields
            .filter((field) => field !== 'dueDate')
            .map((field) => (
              <ValueEditor
                key={field}
                id={'initial-' + field}
                label={titles[field]}
                environment={environment}
                field={field}
                value={draft.initial[field]}
                change={(value) =>
                  change({ ...draft, initial: { ...draft.initial, [field]: value } })
                }
              />
            ))}
          <Text>Fresh Tasks start with Due date blank.</Text>
          {draft.edits.map((step, index) => {
            const patch = (checkpoint: Edit['checkpoint']) =>
              editStep(index, { ...step, checkpoint });
            return (
              <Stack key={index} space="space.150">
                <Heading size="small">{'Edit and checkpoint ' + (index + 1)}</Heading>
                <Choice
                  id={'edit-field-' + index}
                  label="Field to edit"
                  value={step.field}
                  options={fieldOptions.filter((option) => option.value !== 'status')}
                  change={(value) =>
                    editStep(index, {
                      ...step,
                      field: value as Edit['field'],
                      value:
                        value === 'review'
                          ? environment.examples.accepted
                          : value === 'priority'
                            ? environment.examples.low
                            : '2026-12-22',
                    })
                  }
                />
                <ValueEditor
                  id={'edit-value-' + index}
                  label="New value"
                  value={step.value}
                  field={step.field}
                  environment={environment}
                  change={(value) => editStep(index, { ...step, value: value ?? '' })}
                />
                <Label labelFor={'wait-' + index}>Observe after seconds</Label>
                <Textfield
                  id={'wait-' + index}
                  type="number"
                  value={String(step.checkpoint.waitSeconds)}
                  onChange={(event) =>
                    patch({ ...step.checkpoint, waitSeconds: Number(event.target.value) })
                  }
                />
                <Label labelFor={'deadline-' + index}>Give up after seconds</Label>
                <Textfield
                  id={'deadline-' + index}
                  type="number"
                  value={String(step.checkpoint.timeoutSeconds)}
                  onChange={(event) =>
                    patch({ ...step.checkpoint, timeoutSeconds: Number(event.target.value) })
                  }
                />
                {step.checkpoint.assertions.map((assertion, position) => {
                  const replace = (replacement: typeof assertion) =>
                    patch({
                      ...step.checkpoint,
                      assertions: step.checkpoint.assertions.map((old, i) =>
                        i === position ? replacement : old,
                      ),
                    });
                  const key = index + '-' + position;
                  return (
                    <Stack key={position} space="space.100">
                      <Choice
                        id={'assert-field-' + key}
                        label="Assert field"
                        options={fieldOptions}
                        value={assertion.field}
                        change={(value) =>
                          replace({
                            ...assertion,
                            field: value as Field,
                            value:
                              value === 'dueDate'
                                ? null
                                : environment.options[value as Exclude<Field, 'dueDate'>][0].id,
                          })
                        }
                      />
                      <Choice
                        id={'assert-op-' + key}
                        label="Comparison"
                        options={operators}
                        value={assertion.op}
                        change={(value) => replace({ ...assertion, op: value as 'eq' | 'neq' })}
                      />
                      <ValueEditor
                        id={'assert-value-' + key}
                        label="Expected value"
                        field={assertion.field}
                        environment={environment}
                        value={assertion.value}
                        change={(value) => replace({ ...assertion, value })}
                      />
                      <Button
                        appearance="subtle"
                        onClick={() =>
                          patch({
                            ...step.checkpoint,
                            assertions: step.checkpoint.assertions.filter((_, i) => i !== position),
                          })
                        }
                      >
                        Remove assertion
                      </Button>
                    </Stack>
                  );
                })}
                <Button
                  isDisabled={step.checkpoint.assertions.length >= 6}
                  onClick={() =>
                    patch({
                      ...step.checkpoint,
                      assertions: [
                        ...step.checkpoint.assertions,
                        { field: 'status', op: 'eq', value: environment.examples.open },
                      ],
                    })
                  }
                >
                  Add assertion
                </Button>
                {(['required', 'forbidden'] as const).map((kind) => (
                  <Stack key={kind} space="space.100">
                    <Heading size="small">
                      {kind === 'required'
                        ? 'Required automation changes'
                        : 'Forbidden automation changes'}
                    </Heading>
                    {step.checkpoint[kind].map((effect, position) => {
                      const key = index + '-' + kind + '-' + position;
                      const replace = (next: typeof effect) =>
                        patch({
                          ...step.checkpoint,
                          [kind]: step.checkpoint[kind].map((old, i) =>
                            i === position ? next : old,
                          ),
                        });
                      return (
                        <Stack key={position} space="space.100">
                          <Choice
                            id={'effect-field-' + key}
                            label="Changed field"
                            options={fieldOptions}
                            value={effect.field}
                            change={(value) =>
                              replace({
                                ...effect,
                                field: value as Field,
                                to:
                                  value === 'dueDate'
                                    ? null
                                    : environment.options[value as Exclude<Field, 'dueDate'>][0].id,
                              })
                            }
                          />
                          <ValueEditor
                            id={'effect-value-' + key}
                            label="Changed to"
                            field={effect.field}
                            environment={environment}
                            value={effect.to}
                            change={(value) => replace({ ...effect, to: value })}
                          />
                          <Button
                            appearance="subtle"
                            onClick={() =>
                              patch({
                                ...step.checkpoint,
                                [kind]: step.checkpoint[kind].filter((_, i) => i !== position),
                              })
                            }
                          >
                            Remove change
                          </Button>
                        </Stack>
                      );
                    })}
                    <Button
                      isDisabled={step.checkpoint[kind].length >= 4}
                      onClick={() =>
                        patch({
                          ...step.checkpoint,
                          [kind]: [
                            ...step.checkpoint[kind],
                            {
                              field: 'priority',
                              to: environment.examples.low,
                              actor: 'automation',
                            },
                          ],
                        })
                      }
                    >
                      {kind === 'required' ? 'Add required change' : 'Add forbidden change'}
                    </Button>
                  </Stack>
                ))}
                {draft.edits.length > 1 && (
                  <Button
                    onClick={() =>
                      change({ ...draft, edits: draft.edits.filter((_, i) => i !== index) })
                    }
                  >
                    Remove edit
                  </Button>
                )}
              </Stack>
            );
          })}
          {draft.edits.length < 2 && (
            <Button
              onClick={() =>
                change({ ...draft, edits: [...draft.edits, listing.presets[2].edits[0]] })
              }
            >
              Add second edit
            </Button>
          )}
          <Button
            appearance="primary"
            isDisabled={held || !dirty}
            onClick={() =>
              void perform(async () => {
                const result = await request<{ scenario: Scenario }>({
                  action: 'save-scenario',
                  id: saved?.id,
                  draft,
                });
                setSaved(result.scenario);
                setDraft(result.scenario);
                setDirty(false);
                await refresh();
              })
            }
          >
            Save scenario version
          </Button>
          {saved && (
            <Button onClick={() => setShowSpec(!showSpec)}>
              {showSpec ? 'Hide saved specification' : 'View saved specification'}
            </Button>
          )}
          {saved && showSpec && <CodeBlock language="json" text={JSON.stringify(saved, null, 2)} />}
        </>
      )}
    </Stack>
  );
}
