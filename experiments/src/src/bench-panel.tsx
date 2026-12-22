import React, { useEffect, useState } from 'react';
import { Button, Heading, Link, SectionMessage, Stack, Text } from './browser-components';
import { attestation, type Field, type Configuration, type Draft, type Scenario } from './domain';
import type { Mapping, Suite, SuiteView } from './suite';
import type { Scope } from './onboarding';
import type { compare } from './comparison';
import { Choice, Input, Evidence } from './ui';
import { EnvironmentPanel } from './environment-panel';
import { ScenarioEditor } from './scenario-panel';
import { SuitePanel } from './suite-panel';
import { RevisionPanel } from './revision-panel';
import type { Analysis } from './configuration-intelligence';

type Row = {
  id: string;
  title: string;
  startedAt: string;
  suiteVersion?: string;
  configuration?: Pick<Configuration, 'label' | 'exportHash'>;
};
type Listing = {
  scope: Scope;
  mapping?: Mapping;
  presets?: Draft[];
  scenarios?: Scenario[];
  suites?: Suite[];
  runs?: Row[];
  legacyRuns?: Row[];
  configurations?: Configuration[];
};
type Comparison = ReturnType<typeof compare>;
const rows = (items: Row[]) =>
  items.map((item) => ({
    value: item.id,
    label: [item.configuration?.label, item.title, item.startedAt].filter(Boolean).join(' · '),
  }));
async function request<T>(payload: Record<string, unknown>): Promise<T> {
  const { invoke } = await import('@forge/bridge');
  const response = await invoke<T & { error?: string }>('bench', payload);
  const result = 'body' in response ? response.body : response;
  if (result.error) throw new Error(result.error);
  return result;
}

export function App() {
  const [data, setData] = useState<Listing>();
  const [tab, setTab] = useState('Revisions');
  const [busy, setBusy] = useState(false);
  const [watch, setWatch] = useState(false);
  const [error, setError] = useState('');
  const [suiteId, setSuiteId] = useState('');
  const [suiteVersions, setSuiteVersions] = useState<Suite[]>([]);
  const [suiteVersion, setSuiteVersion] = useState('');
  const [config, setConfig] = useState('');
  const [configLabel, setConfigLabel] = useState('');
  const [hash, setHash] = useState('');
  const [confirmed, setConfirmed] = useState('');
  const [cancel, setCancel] = useState('');
  const [current, setCurrent] = useState<SuiteView>();
  const [receipt, setReceipt] = useState<unknown>();
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [comparison, setComparison] = useState<Comparison>();
  const [legacy, setLegacy] = useState('');
  const [show, setShow] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis>();
  const [draft, setDraft] = useState<Draft>();

  async function refresh() {
    const listing = await request<Listing>({ action: 'list' });
    setData(listing);
    return listing;
  }
  function perform(operation: () => Promise<void>) {
    setBusy(true);
    setError('');
    void operation()
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Bench request failed'))
      .finally(() => setBusy(false));
  }
  useEffect(() => {
    perform(async () => {
      const listing = await refresh();
      setConfig(listing.configurations?.[0]?.id ?? '');
      if (!listing.mapping) setTab('Environment');
    });
  }, []);
  useEffect(() => {
    if (!watch || !current || current.completed) return;
    const timer = setTimeout(() => {
      void request<{ view: SuiteView }>({
        action: 'advance-suite',
        id: current.id,
        confirmation: attestation,
      })
        .then(({ view }) => {
          setCurrent(view);
          if (view.completed) {
            setWatch(false);
            void refresh().catch(() => undefined);
          }
        })
        .catch((cause) => {
          setWatch(false);
          setError(
            cause instanceof Error
              ? cause.message
              : 'Observation interrupted; reopen the saved suite run',
          );
        });
    }, 4600);
    return () => clearTimeout(timer);
  }, [watch, current]);

  const held = busy || watch;
  const unlock = confirmed === attestation;
  const environment = data?.mapping?.environment;
  const labels: Record<Field, string> = {
    status: 'Status',
    review: 'Review',
    priority: 'Priority',
    dueDate: 'Due date',
  };
  const display = (field: Field, value: string | null) =>
    value === null
      ? 'Blank'
      : field === 'dueDate'
        ? value
        : (environment?.options[field].find((option) => option.id === value)?.label ?? value);
  const attached =
    analysis &&
    comparison?.compatible &&
    analysis.baseline.hash === comparison.before.configuration.exportHash &&
    analysis.candidate.hash === comparison.after.configuration.exportHash;
  const matchingPairs = analysis
    ? (data?.runs ?? [])
        .filter((run) => run.configuration?.exportHash === analysis.baseline.hash)
        .flatMap((baseline) =>
          (data?.runs ?? [])
            .filter(
              (candidate) =>
                candidate.id !== baseline.id &&
                candidate.configuration?.exportHash === analysis.candidate.hash &&
                !!baseline.suiteVersion &&
                baseline.suiteVersion === candidate.suiteVersion,
            )
            .map((candidate) => ({ baseline, candidate })),
        )
    : [];
  const suggestedPair = matchingPairs.length === 1 ? matchingPairs[0] : undefined;
  const compareRuns = (baseline: string, candidate: string) =>
    perform(async () => {
      setComparison(
        (
          await request<{ comparison: Comparison }>({
            action: 'compare',
            before: baseline,
            after: candidate,
          })
        ).comparison,
      );
    });
  const loadRun = (id: string) =>
    perform(async () => {
      const { view } = await request<{ view: SuiteView }>({ action: 'view-suite', id });
      setCurrent(view);
      setReceipt(undefined);
      setCancel('');
      setConfirmed('');
      setConfig(view.configuration.id);
    });
  const launch = (previousId?: string) =>
    perform(async () => {
      const { view } = await request<{ view: SuiteView }>({
        action: 'start-suite',
        version: suiteVersion,
        previousId,
        requestId: crypto.randomUUID(),
        configurationId: config,
        confirmation: confirmed,
      });
      setCurrent(view);
      setReceipt(undefined);
      setConfirmed('');
      setCancel('');
      setWatch(true);
    });
  return (
    <Stack space="space.300">
      <Heading size="large">Automation Regression Bench</Heading>
      {error && (
        <SectionMessage appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      )}
      {!data && (
        <Button
          isDisabled={busy}
          onClick={() =>
            perform(async () => {
              await refresh();
            })
          }
        >
          Load Bench
        </Button>
      )}
      {data && (
        <>
          <nav aria-label="Bench workflow" className="workflow">
            {(environment
              ? [
                  'Revisions',
                  'Scenarios',
                  'Suites',
                  'Runs',
                  'Compare',
                  'Environment',
                  'P1.0 history',
                ]
              : ['Environment']
            ).map((name) => (
              <Button
                key={name}
                appearance={tab === name ? 'primary' : 'subtle'}
                isDisabled={held}
                onClick={() => {
                  setDraft(undefined);
                  setTab(name);
                }}
              >
                {name}
              </Button>
            ))}
          </nav>
          {!environment && (
            <Text>
              Set up a disposable Jira project to unlock revision coverage, scenario authoring and
              native runs.
            </Text>
          )}
          {environment && tab === 'Revisions' && (
            <RevisionPanel
              environment={{ ...environment, cloudId: data.scope.cloudId }}
              scenarios={data.scenarios ?? []}
              analysis={analysis}
              setAnalysis={setAnalysis}
              held={held}
              perform={perform}
              onDraft={(value) => {
                setDraft(value);
                setTab('Scenarios');
              }}
              onReference={(label, hash) => {
                setConfigLabel(label);
                setHash(hash);
                setTab('Runs');
              }}
              onRuns={() => setTab('Runs')}
            />
          )}

          {tab === 'Environment' && (
            <EnvironmentPanel
              scope={data.scope}
              current={data.mapping}
              request={request}
              perform={perform}
              refresh={refresh}
              held={held}
            />
          )}
          {tab === 'Scenarios' && environment && (
            <ScenarioEditor
              environment={environment}
              initialDraft={draft}
              listing={{ presets: data.presets ?? [], scenarios: data.scenarios ?? [] }}
              request={request}
              perform={perform}
              refresh={refresh}
              held={held}
            />
          )}
          {tab === 'Suites' && environment && (
            <SuitePanel
              suites={data.suites ?? []}
              scenarios={data.scenarios ?? []}
              request={request}
              perform={perform}
              refresh={refresh}
              held={held}
            />
          )}
          {environment && tab === 'Runs' && (
            <>
              <Heading size="medium">Run a suite</Heading>
              <Choice
                id="run-suite"
                label="Saved suite"
                value={suiteId}
                options={(data.suites ?? []).map((item) => ({ value: item.id, label: item.title }))}
                change={(id) => {
                  if (!held)
                    perform(async () => {
                      setSuiteId(id);
                      const { versions } = await request<{ versions: Suite[] }>({
                        action: 'suite-versions',
                        id,
                      });
                      const head = data.suites?.find((item) => item.id === id);
                      setSuiteVersions(
                        head && !versions.some((item) => item.version === head.version)
                          ? [head, ...versions]
                          : versions,
                      );
                      setSuiteVersion(head?.version ?? versions[0]?.version ?? '');
                    });
                }}
              />
              <Choice
                id="run-suite-version"
                label="Pinned suite version"
                value={suiteVersion}
                options={suiteVersions.map((item) => ({
                  value: item.version,
                  label: item.savedAt + ' · ' + item.version.slice(0, 8),
                }))}
                change={(value) => {
                  if (!held) setSuiteVersion(value);
                }}
              />
              <Choice
                id="run-config"
                label="Live configuration reference"
                value={config}
                options={(data.configurations ?? []).map((item) => ({
                  value: item.id,
                  label: item.label,
                }))}
                change={(value) => {
                  if (!held) {
                    setConfig(value);
                    setConfirmed('');
                  }
                }}
              />
              <Input
                id="config-label"
                label="New configuration reference name"
                value={configLabel}
                change={setConfigLabel}
              />
              <Input
                id="config-hash"
                label="SHA-256 of the supplied export"
                value={hash}
                change={setHash}
              />
              <Button
                isDisabled={held || !configLabel || !/^[a-f0-9]{64}$/i.test(hash)}
                onClick={() =>
                  perform(async () => {
                    const { configuration } = await request<{ configuration: Configuration }>({
                      action: 'save-configuration',
                      label: configLabel,
                      exportHash: hash,
                    });
                    await refresh();
                    setData((previous) =>
                      previous &&
                      previous.configurations?.some((item) => item.id === configuration.id)
                        ? previous
                        : previous && {
                            ...previous,
                            configurations: [...(previous.configurations ?? []), configuration],
                          },
                    );
                    setConfig(configuration.id);
                    setHash('');
                    setConfigLabel('');
                    setConfirmed('');
                  })
                }
              >
                Save configuration reference
              </Button>
              <Text>
                Check project and Global automation and known integrations. The export hash
                identifies your saved reference.
              </Text>
              <Input
                id="confirm"
                label={'Type “' + attestation + '”'}
                value={confirmed}
                change={setConfirmed}
              />
              <Button
                appearance="primary"
                isDisabled={held || !suiteVersion || !config || !unlock}
                onClick={() => launch()}
              >
                Run pinned suite
              </Button>
              <Heading size="medium">Suite runs</Heading>
              <Choice
                id="open-run"
                label="Open saved suite run"
                value={current?.id ?? ''}
                options={rows(data.runs ?? [])}
                change={(id) => {
                  if (!held) loadRun(id);
                }}
              />
              <Button
                isDisabled={held}
                onClick={() =>
                  perform(async () => {
                    await refresh();
                  })
                }
              >
                Refresh run list
              </Button>
              {current && (
                <>
                  <Heading size="small">
                    {current.title} · {current.configuration.label}
                  </Heading>
                  <div role="status">
                    {current.completed
                      ? 'Run complete'
                      : watch
                        ? 'Observing Jira automation'
                        : 'Run paused. Reconfirm the live revision to resume.'}
                  </div>
                  <Text>
                    {current.counts.passed +
                      ' passed, ' +
                      current.counts.failed +
                      ' failed, ' +
                      current.counts.unresolved +
                      ' unresolved, ' +
                      current.counts.active +
                      ' active, ' +
                      current.counts.queued +
                      ' queued'}
                  </Text>
                  {!current.completed && !watch && (
                    <Button
                      isDisabled={busy || !unlock || config !== current.configuration.id}
                      onClick={() => {
                        setConfirmed('');
                        setWatch(true);
                      }}
                    >
                      Resume saved suite
                    </Button>
                  )}
                  {current.completed && (
                    <Button
                      isDisabled={held || !unlock || !config}
                      onClick={() => launch(current.id)}
                    >
                      Rerun this exact suite specification
                    </Button>
                  )}
                  {!current.completed && (
                    <>
                      <Input
                        id="cancel"
                        label="To cancel future work, type Cancel queued work"
                        value={cancel}
                        change={setCancel}
                      />
                      <Button
                        isDisabled={busy || cancel !== 'Cancel queued work'}
                        onClick={() =>
                          perform(async () => {
                            const id = current.id;
                            const { view } = await request<{ view: SuiteView }>({
                              action: 'cancel-suite',
                              id,
                              confirmation: cancel,
                            });
                            setCurrent(view);
                            setCancel('');
                          })
                        }
                      >
                        Cancel queued work
                      </Button>
                      <Text>
                        An admitted scenario may finish. Jira automation already triggered can
                        continue.
                      </Text>
                    </>
                  )}
                  {current.children.map((child) => (
                    <Stack key={child.runId} space="space.100">
                      <Text>
                        {child.title +
                          ' · ' +
                          child.status +
                          ' · ' +
                          child.scenarioVersion.slice(0, 8)}
                      </Text>
                      {child.fixture && (
                        <Link href={'/browse/' + child.fixture.key}>{child.fixture.key}</Link>
                      )}
                      {child.status !== 'queued' && child.status !== 'cancelled' && (
                        <Button
                          isDisabled={held}
                          onClick={() =>
                            perform(async () => {
                              setReceipt(
                                (
                                  await request<{ receipt: unknown }>({
                                    action: 'child-evidence',
                                    id: current.id,
                                    childId: child.runId,
                                  })
                                ).receipt,
                              );
                            })
                          }
                        >
                          Open scenario receipt
                        </Button>
                      )}
                    </Stack>
                  ))}
                  <Button onClick={() => setShow(!show)}>
                    {show ? 'Hide suite evidence' : 'View suite evidence'}
                  </Button>
                  {show && <Evidence value={current} />}
                  {receipt && <Evidence value={receipt} />}
                </>
              )}
            </>
          )}
          {environment && tab === 'Compare' && (
            <>
              <Heading size="medium">Compare completed runs</Heading>
              {suggestedPair && (
                <Button
                  isDisabled={held}
                  onClick={() => {
                    setBefore(suggestedPair.baseline.id);
                    setAfter(suggestedPair.candidate.id);
                    setComparison(undefined);
                    compareRuns(suggestedPair.baseline.id, suggestedPair.candidate.id);
                  }}
                >
                  {'Compare ' +
                    suggestedPair.baseline.configuration?.label +
                    ' → ' +
                    suggestedPair.candidate.configuration?.label}
                </Button>
              )}
              <Choice
                id="compare-before"
                label="Baseline run"
                value={before}
                options={rows(data.runs ?? [])}
                change={(value) => {
                  setBefore(value);
                  setComparison(undefined);
                }}
              />
              <Choice
                id="compare-after"
                label="Candidate run"
                value={after}
                options={rows(data.runs ?? [])}
                change={(value) => {
                  setAfter(value);
                  setComparison(undefined);
                }}
              />
              <Button
                appearance="primary"
                isDisabled={held || !before || !after || before === after}
                onClick={() => compareRuns(before, after)}
              >
                Compare suite runs
              </Button>
              {comparison && (
                <>
                  <Text>
                    {comparison.before.configuration.label +
                      ' → ' +
                      comparison.after.configuration.label}
                  </Text>
                  <Text>{comparison.limits}</Text>
                  {attached && (
                    <section className="summary-card">
                      <Heading size="small">Configuration changes for these run references</Heading>
                      <Text>
                        Both export fingerprints match the operator-attested run references.
                        Configuration changes suggest lines of investigation for the observed
                        outcomes.
                      </Text>
                      <ul>
                        {analysis.changes.map((change, index) => (
                          <li key={index}>
                            {change.rule} · {change.kind}
                            {(change.before || change.after) &&
                              ' · ' +
                                (change.before ?? 'Absent') +
                                ' → ' +
                                (change.after ?? 'Absent')}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {analysis && !attached && (
                    <Text>
                      The open exports have different fingerprints or order from this run
                      comparison.
                    </Text>
                  )}
                  <Text>
                    Where Rovo is available, open Bench Regression Investigator and ask it to find
                    your recorded comparisons for {environment.projectKey}.
                  </Text>
                  {comparison.cases.map((item) => (
                    <section className="summary-card" key={item.id}>
                      <Heading size="small">
                        {item.title} · {item.classification.replaceAll('-', ' ')}
                      </Heading>
                      <div className="revision-grid">
                        {(['before', 'after'] as const).map((side) => {
                          const result = item[side];
                          return (
                            <div key={side}>
                              <strong>{side === 'before' ? 'Baseline' : 'Candidate'}</strong>
                              {result?.expected?.map((step, index) => (
                                <div key={index}>
                                  <Text>Checkpoint {index + 1}</Text>
                                  {step.assertions.map(({ field, op, value }, index) => (
                                    <Text key={index}>
                                      Expected {labels[field]}{' '}
                                      {op === 'eq' ? 'to equal' : 'to differ from'}{' '}
                                      {display(field, value)}
                                    </Text>
                                  ))}
                                  {(['required', 'forbidden'] as const).flatMap((kind) =>
                                    step[kind].map(({ field, to }, index) => (
                                      <Text key={kind + index}>
                                        {kind === 'required' ? 'Require' : 'Forbid'} automated
                                        change to {labels[field]} → {display(field, to)}
                                      </Text>
                                    )),
                                  )}
                                </div>
                              ))}
                              <Text>
                                {result?.observed
                                  ? 'Final observation · ' +
                                    Object.entries(labels)
                                      .map(
                                        ([field, label]) =>
                                          label +
                                          ' ' +
                                          display(field as Field, result.observed![field as Field]),
                                      )
                                      .join(', ')
                                  : 'Final observation unavailable'}
                              </Text>
                            </div>
                          );
                        })}
                      </div>
                      {item.before?.fixture && (
                        <Link href={'/browse/' + item.before.fixture.key}>
                          {'Before · ' + item.before.fixture.key}
                        </Link>
                      )}
                      {attached &&
                        analysis.changes.some(
                          (change) =>
                            [
                              ...change.versions,
                              ...(change.reviewCases ?? []).flatMap((review) => review.versions),
                            ].includes(item.before?.version ?? '') &&
                            item.before?.version === item.after?.version,
                        ) && (
                          <Text>
                            This pinned scenario matches a configuration coverage suggestion.
                          </Text>
                        )}
                      {item.after?.fixture && (
                        <Link href={'/browse/' + item.after.fixture.key}>
                          {'After · ' + item.after.fixture.key}
                        </Link>
                      )}
                    </section>
                  ))}
                  <details>
                    <summary>Technical evidence</summary>
                    <Evidence value={comparison} />
                  </details>
                </>
              )}
            </>
          )}
          {environment && tab === 'P1.0 history' && (
            <>
              <Heading size="medium">P1.0 receipts</Heading>
              <Choice
                id="legacy"
                label="Past fixture run"
                value={legacy}
                options={rows(data.legacyRuns ?? [])}
                change={(id) =>
                  perform(async () => {
                    setLegacy(id);
                    setReceipt(
                      (await request<{ receipt: unknown }>({ action: 'legacy-view', id })).receipt,
                    );
                  })
                }
              />
              <Button
                isDisabled={held || !legacy}
                onClick={() =>
                  perform(async () => {
                    await request({ action: 'legacy-copy', id: legacy });
                    await refresh();
                    setTab('Scenarios');
                  })
                }
              >
                Copy pinned scenario to my library
              </Button>
              {receipt && <Evidence value={receipt} />}
            </>
          )}
        </>
      )}
    </Stack>
  );
}
