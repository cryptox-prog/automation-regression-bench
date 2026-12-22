import React, { useState } from 'react';
import { Button, Heading, Stack, Text } from './browser-components';
import type { Environment, Option } from './domain';
import type { Catalogue, MappingInput, Scope } from './onboarding';
import type { Mapping } from './suite';
import { Choice, Input, type Call, type Work } from './ui';

// Keep the wizard's UI independent of server-side catalogue parsing.
const designation = 'Designate this as a disposable regression project';
export function EnvironmentPanel({
  scope,
  current,
  request,
  perform,
  refresh,
  held,
}: {
  scope: Scope;
  current?: Mapping;
  request: Call;
  perform: Work;
  refresh: () => Promise<unknown>;
  held: boolean;
}) {
  const [types, setTypes] = useState<Option[]>([]);
  const [catalogue, setCatalogue] = useState<Catalogue>();
  const [review, setReview] = useState('');
  const [reference, setReference] = useState('');
  const [actors, setActors] = useState<Option[]>([]);
  const [actor, setActor] = useState('');
  const [confirm, setConfirm] = useState('');
  const [values, setValues] = useState<Environment['examples']>({
    open: '',
    done: '',
    pending: '',
    accepted: '',
    medium: '',
    low: '',
  });
  const options = (items: Option[]) =>
    items.map((item) => ({ label: item.label + ' · ' + item.id, value: item.id }));
  const reviews =
    catalogue?.fields.filter(
      (field) =>
        field.kind === 'option' && field.custom?.endsWith(':select') && field.options.length >= 2,
    ) ?? [];
  const priorities = catalogue?.fields.find((field) => field.key === 'priority')?.options ?? [];
  const reviewsOptions = reviews.find((field) => field.key === review)?.options ?? [];
  const selectValue = (key: keyof Environment['examples'], title: string, items: Option[]) => (
    <Choice
      id={'map-' + key}
      label={title}
      options={options(items)}
      value={values[key]}
      change={(value) => setValues({ ...values, [key]: value })}
    />
  );
  return (
    <Stack space="space.200">
      <Heading size="medium">Disposable environment</Heading>
      <Text>{scope.projectKey + ' · project ' + scope.projectId}</Text>
      {current && <Text>{'Active mapping ' + current.version + ' · ' + current.source}</Text>}
      <Text>
        Only designate a disposable project after reviewing the applicable Jira rules, global scopes
        and known external effects.
      </Text>
      <Button
        isDisabled={held}
        onClick={() =>
          perform(async () =>
            setTypes((await request<{ types: Option[] }>({ action: 'discover-types' })).types),
          )
        }
      >
        Discover issue types
      </Button>
      <Choice
        id="map-type"
        label="Fixture issue type"
        options={options(types)}
        value={catalogue?.issueTypeId ?? ''}
        change={(issueTypeId) =>
          perform(async () => {
            setCatalogue(
              (await request<{ catalogue: Catalogue }>({ action: 'discover-fields', issueTypeId }))
                .catalogue,
            );
            setReview('');
            setValues({ open: '', done: '', pending: '', accepted: '', medium: '', low: '' });
          })
        }
      />
      {catalogue && (
        <>
          <Choice
            id="map-review"
            label="Single-select review field"
            options={reviews.map((field) => ({ label: field.label, value: field.key }))}
            value={review}
            change={(value) => {
              setReview(value);
              setValues({ ...values, pending: '', accepted: '' });
            }}
          />
          {selectValue('open', 'Starting status', catalogue.statuses)}
          {selectValue('done', 'Completion status', catalogue.statuses)}
          {selectValue('pending', 'Pending review option', reviewsOptions)}
          {selectValue('accepted', 'Accepted review option', reviewsOptions)}
          {selectValue('medium', 'Starting priority', priorities)}
          {selectValue('low', 'Automation target priority', priorities)}
          <Input
            id="map-actor-issue"
            label="Existing issue showing the automation actor in history"
            value={reference}
            change={setReference}
          />
          <Button
            isDisabled={held || !reference}
            onClick={() =>
              perform(async () => {
                setActors(
                  (
                    await request<{ actors: Option[] }>({
                      action: 'discover-actors',
                      issueKey: reference,
                    })
                  ).actors,
                );
              })
            }
          >
            Find Automation for Jira actor
          </Button>
          <Choice
            id="map-actors"
            label="Discovered automation actors"
            options={options(actors)}
            value={actor}
            change={setActor}
          />
          <Input
            id="map-actor"
            label="Verified automation account ID"
            value={actor}
            change={setActor}
          />
          <Input
            id="map-confirm"
            label={'Type “' + designation + '”'}
            value={confirm}
            change={setConfirm}
          />
          <Button
            appearance="primary"
            isDisabled={held || confirm !== designation}
            onClick={() =>
              perform(async () => {
                const input: MappingInput = {
                  issueTypeId: catalogue.issueTypeId,
                  reviewFieldId: review,
                  automationAccountId: actor,
                  examples: values,
                  confirmation: confirm,
                };
                await request({ action: 'designate', input });
                setConfirm('');
                await refresh();
              })
            }
          >
            Save environment mapping
          </Button>
        </>
      )}
    </Stack>
  );
}
