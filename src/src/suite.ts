import { createHash, randomUUID } from 'node:crypto';
import type { Attribution, Configuration, Environment, Event, Run, Scenario } from './domain';
import { advance, createRun, inspect, type Store } from './engine';
import type { Jira } from './jira';

export type Mapping = {
  schema: 2;
  version: string;
  environment: Environment;
  designatedAt: string;
  source: 'administrator' | 'development-fixture';
};
export type Suite = {
  schema: 2;
  id: string;
  version: string;
  title: string;
  description: string;
  savedAt: string;
  scenarios: Scenario[];
};
export type SuiteRun = {
  schema: 2;
  id: string;
  owner: string;
  startedAt: string;
  suite: Suite;
  mapping: Mapping;
  configuration: Attribution;
  policy: { mode: 'sequential'; maxScenarios: 8; admissionDeadline: string };
  children: { runId: string; scenarioId: string; scenarioVersion: string }[];
};
export type ChildStatus =
  'queued' | 'active' | 'cancelled' | 'unresolved' | NonNullable<Event['result']>['classification'];
export type ChildView = {
  runId: string;
  scenarioId: string;
  scenarioVersion: string;
  title: string;
  status: ChildStatus;
  fixture?: Event['fixture'];
  outcome?: Event['result'];
  observed?: Event['snapshot'];
};
export type SuiteView = {
  id: string;
  suiteId: string;
  suiteVersion: string;
  title: string;
  startedAt: string;
  configuration: Attribution;
  mappingVersion: string;
  compatibility: string;
  policy: SuiteRun['policy'];
  cancelRequested: boolean;
  completed: boolean;
  children: ChildView[];
  counts: {
    total: number;
    passed: number;
    failed: number;
    unresolved: number;
    active: number;
    queued: number;
  };
};

export function mappingFingerprint(environment: Environment) {
  const { cloudId, projectId, issueTypeId, reviewFieldId, automationAccountId, options } =
    environment;
  return createHash('sha256')
    .update(
      JSON.stringify({
        contract: 2,
        cloudId,
        projectId,
        issueTypeId,
        reviewFieldId,
        automationAccountId,
        status: options.status.map((option) => option.id).sort(),
        priority: options.priority.map((option) => option.id).sort(),
        review: options.review.map((option) => option.id).sort(),
      }),
    )
    .digest('hex');
}

export function prefixStore(store: Store, prefix: string): Store {
  return {
    get: (key) => store.get(prefix + key),
    put: (key, value) => store.put(prefix + key, value),
    claim: (key, value) => store.claim(prefix + key, value),
    list: (key) => store.list(prefix + key),
  };
}

export async function saveSuite(
  store: Store,
  data: { id?: string; title: string; description: string; versions: string[] },
) {
  if (
    typeof data?.title !== 'string' ||
    !data.title.trim() ||
    data.title.length > 100 ||
    typeof data.description !== 'string' ||
    data.description.length > 800 ||
    !Array.isArray(data.versions) ||
    data.versions.length < 1 ||
    data.versions.length > 8
  ) {
    throw new Error('Supply a suite name, description and one to eight scenario versions');
  }
  if (data.id && !(await store.get<Suite>('suite:' + data.id)))
    throw new Error('Suite unavailable');
  const pinned = await Promise.all(
    data.versions.map((version) => store.get<Scenario>('revision:' + version)),
  );
  const scenarios = pinned.filter((scenario): scenario is Scenario => !!scenario);
  if (
    scenarios.length !== pinned.length ||
    new Set(scenarios.map((scenario) => scenario.id)).size !== scenarios.length
  ) {
    throw new Error('Use exactly one available version from each selected scenario');
  }
  const suite: Suite = {
    schema: 2,
    id: data.id ?? randomUUID(),
    version: randomUUID(),
    title: data.title.trim(),
    description: data.description.trim(),
    savedAt: new Date().toISOString(),
    scenarios,
  };
  if (!(await store.claim('suite-version:' + suite.version, suite)))
    throw new Error('Suite version collision');
  await store.put('suite:' + suite.id, suite);
  return suite;
}

export async function archive(
  store: Store,
  kind: 'scenario' | 'suite',
  id: string,
  confirmation: string,
) {
  if (confirmation !== 'Archive ' + id || !(await store.get(kind + ':' + id)))
    throw new Error('Confirm the specific item to archive');
  await store.claim('archived:' + kind + ':' + id, true);
}

export async function startSuite(
  store: Store,
  owner: string,
  suite: Suite,
  mapping: Mapping,
  config: Configuration,
  id: string = randomUUID(),
): Promise<SuiteRun> {
  const startedAt = new Date().toISOString();
  const run: SuiteRun = {
    schema: 2,
    id,
    owner,
    suite,
    mapping,
    startedAt,
    configuration: { ...config, kind: 'operator-attested', confirmedAt: startedAt },
    policy: {
      mode: 'sequential',
      maxScenarios: 8,
      admissionDeadline: new Date(Date.now() + 30 * 60_000).toISOString(),
    },
    children: suite.scenarios.map((scenario) => ({
      runId: randomUUID(),
      scenarioId: scenario.id,
      scenarioVersion: scenario.version,
    })),
  };
  if (!(await store.claim('suite-run:' + id, run))) {
    const existing = await store.get<SuiteRun>('suite-run:' + id);
    if (
      !existing ||
      existing.owner !== owner ||
      existing.suite.version !== suite.version ||
      existing.mapping.version !== mapping.version ||
      existing.configuration.id !== config.id ||
      existing.configuration.exportHash !== config.exportHash
    )
      throw new Error('Suite request ID conflicts with an existing run');
    return existing;
  }
  return run;
}

export async function cancelSuite(store: Store, run: SuiteRun, confirmation: string) {
  if (confirmation !== 'Cancel queued work') throw new Error('Confirm cancellation of queued work');
  await store.claim('cancel:' + run.id, { at: new Date().toISOString() });
}

async function childStatus(store: Store, run: SuiteRun, index: number): Promise<ChildView> {
  const child = run.children[index];
  const [slot, created, terminal] = await Promise.all([
    store.get<{ mode: 'admitted' | 'cancelled' | 'expired' }>('slot:' + run.id + ':' + index),
    store.get<Event>('event:' + child.runId + ':create'),
    store.get<Event>('event:' + child.runId + ':terminal'),
  ]);
  return {
    ...child,
    title: run.suite.scenarios[index].title,
    status:
      terminal?.result?.classification ??
      (slot?.mode === 'admitted'
        ? 'active'
        : slot?.mode === 'cancelled'
          ? 'cancelled'
          : slot?.mode === 'expired'
            ? 'unresolved'
            : 'queued'),
    fixture: created?.fixture,
    outcome: terminal?.result,
    observed: terminal?.snapshot,
  };
}

export async function suiteView(store: Store, run: SuiteRun): Promise<SuiteView> {
  const [children, cancel] = await Promise.all([
    Promise.all(run.children.map((_, index) => childStatus(store, run, index))),
    store.get('cancel:' + run.id),
  ]);
  const passed = children.filter((child) => child.status === 'observed-pass').length;
  const failed = children.filter((child) => child.status === 'assertion-failure').length;
  const queued = children.filter((child) => child.status === 'queued').length;
  const active = children.filter((child) => child.status === 'active').length;
  return {
    id: run.id,
    suiteId: run.suite.id,
    suiteVersion: run.suite.version,
    title: run.suite.title,
    startedAt: run.startedAt,
    configuration: run.configuration,
    mappingVersion: run.mapping.version,
    compatibility: mappingFingerprint(run.mapping.environment),
    policy: run.policy,
    cancelRequested: !!cancel,
    completed: queued + active === 0,
    children,
    counts: {
      total: children.length,
      passed,
      failed,
      queued,
      active,
      unresolved: children.length - passed - failed - active - queued,
    },
  };
}

export async function advanceSuite(store: Store, jira: Jira, run: SuiteRun) {
  const view = await suiteView(store, run);
  const active = view.children.findIndex((child) => child.status === 'active');
  if (active >= 0) {
    const scenario = run.suite.scenarios[active];
    const child = await createRun(
      store,
      run.owner,
      run.mapping.environment,
      scenario,
      run.configuration,
      run.children[active].runId,
    );
    await advance(store, jira, child);
    return suiteView(store, run);
  }
  const next = view.children.findIndex((child) => child.status === 'queued');
  if (next < 0) return view;
  const cancel = await store.get('cancel:' + run.id);
  const expired = Date.now() > Date.parse(run.policy.admissionDeadline);
  if (cancel || expired) {
    await Promise.all(
      view.children.map((child, index) =>
        child.status === 'queued'
          ? store.claim('slot:' + run.id + ':' + index, { mode: cancel ? 'cancelled' : 'expired' })
          : undefined,
      ),
    );
  } else {
    // Admissions, like Jira mutation claims, are immutable. A concurrently
    // admitted item may finish; cancellation blocks subsequent queue slots.
    await store.claim('slot:' + run.id + ':' + next, { mode: 'admitted' });
  }
  return suiteView(store, run);
}

export function getChild(store: Store, run: Run) {
  return inspect(store, run);
}
