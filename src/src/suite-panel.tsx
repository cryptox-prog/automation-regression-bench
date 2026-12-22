import React, { useState } from 'react';
import { Button, Heading, Stack, Text } from './browser-components';
import type { Scenario } from './domain';
import type { Suite } from './suite';
import { Choice, Input, Evidence, type Call, type Work } from './ui';

export function SuitePanel({
  suites,
  scenarios,
  request,
  perform,
  refresh,
  held,
}: {
  suites: Suite[];
  scenarios: Scenario[];
  request: Call;
  perform: Work;
  refresh: () => Promise<unknown>;
  held: boolean;
}) {
  const [selected, setSelected] = useState<Suite>();
  const [history, setHistory] = useState<Suite[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [members, setMembers] = useState<Scenario[]>([]);
  const [candidate, setCandidate] = useState('');
  const [choices, setChoices] = useState<Scenario[]>([]);
  const [candidateVersion, setCandidateVersion] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  function open(suite: Suite) {
    setSelected(suite);
    setTitle(suite.title);
    setDescription(suite.description);
    setMembers(suite.scenarios);
    setConfirm('');
  }
  return (
    <Stack space="space.200">
      <Heading size="medium">Suite library</Heading>
      <Choice
        id="suite-open"
        label="Open suite"
        options={suites.map((item) => ({ value: item.id, label: item.title }))}
        value={selected?.id ?? ''}
        change={(id) =>
          perform(async () => {
            const item = suites.find((suite) => suite.id === id);
            if (item) {
              open(item);
              setHistory(
                (await request<{ versions: Suite[] }>({ action: 'suite-versions', id })).versions,
              );
            }
          })
        }
      />
      <Button
        isDisabled={held}
        onClick={() => {
          setSelected(undefined);
          setHistory([]);
          setMembers([]);
          setTitle('');
          setDescription('');
          setConfirm('');
        }}
      >
        New suite
      </Button>
      {selected && (
        <>
          <Button
            isDisabled={held}
            onClick={() =>
              perform(async () => {
                setHistory(
                  (
                    await request<{ versions: Suite[] }>({
                      action: 'suite-versions',
                      id: selected.id,
                    })
                  ).versions,
                );
              })
            }
          >
            Load suite versions
          </Button>
          <Choice
            id="suite-version"
            label="Open immutable suite version"
            value={selected.version}
            options={history.map((item) => ({
              value: item.version,
              label: item.savedAt + ' · ' + item.version.slice(0, 8),
            }))}
            change={(version) => {
              const found = history.find((item) => item.version === version);
              if (found) open(found);
            }}
          />
        </>
      )}
      <Input id="suite-title" label="Suite name" value={title} change={setTitle} />
      <Input
        id="suite-description"
        label="Description and intended workflow"
        value={description}
        change={setDescription}
      />
      {members.map((item) => (
        <Stack key={item.id} space="space.100">
          <Text>{item.title + ' · ' + item.version.slice(0, 8)}</Text>
          <Button
            appearance="subtle"
            isDisabled={held}
            onClick={() => setMembers(members.filter((member) => member.id !== item.id))}
          >
            Remove from draft
          </Button>
        </Stack>
      ))}
      <Choice
        id="suite-member"
        label="Scenario to add"
        value={candidate}
        options={scenarios.map((item) => ({ value: item.id, label: item.title }))}
        change={(id) =>
          perform(async () => {
            setCandidate(id);
            const current = scenarios.find((item) => item.id === id);
            const { versions } = await request<{ versions: Scenario[] }>({
              action: 'scenario-versions',
              id,
            });
            const choices =
              current && !versions.some((value) => value.version === current.version)
                ? [current, ...versions]
                : versions;
            setChoices(choices);
            setCandidateVersion(current?.version ?? choices[0]?.version ?? '');
          })
        }
      />
      <Choice
        id="member-version"
        label="Scenario version to pin"
        value={candidateVersion}
        options={choices.map((item) => ({
          value: item.version,
          label: item.savedAt + ' · ' + item.version.slice(0, 8),
        }))}
        change={setCandidateVersion}
      />
      <Button
        isDisabled={
          held ||
          !candidateVersion ||
          members.length >= 8 ||
          members.some((item) => item.id === candidate)
        }
        onClick={() => {
          const item = choices.find((value) => value.version === candidateVersion);
          if (item) setMembers([...members, item]);
        }}
      >
        Add pinned scenario
      </Button>
      <Button
        appearance="primary"
        isDisabled={held || !title.trim() || !members.length}
        onClick={() =>
          perform(async () => {
            const { suite } = await request<{ suite: Suite }>({
              action: 'save-suite',
              id: selected?.id,
              title,
              description,
              versions: members.map((item) => item.version),
            });
            open(suite);
            setHistory([suite, ...history.filter((item) => item.version !== suite.version)]);
            await refresh();
          })
        }
      >
        Save suite version
      </Button>
      {selected && (
        <>
          <Button onClick={() => setShow(!show)}>
            {show ? 'Hide saved suite' : 'View saved suite specification'}
          </Button>
          {show && <Evidence value={selected} />}
          <Input
            id="suite-archive"
            label={'To archive, type Archive ' + selected.id}
            value={confirm}
            change={setConfirm}
          />
          <Button
            isDisabled={held || confirm !== 'Archive ' + selected.id}
            onClick={() =>
              perform(async () => {
                await request({
                  action: 'archive',
                  kind: 'suite',
                  id: selected.id,
                  confirmation: confirm,
                });
                setSelected(undefined);
                setHistory([]);
                setMembers([]);
                setTitle('');
                setDescription('');
                await refresh();
              })
            }
          >
            Archive suite
          </Button>
        </>
      )}
    </Stack>
  );
}
