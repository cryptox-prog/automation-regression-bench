import { randomUUID } from 'node:crypto';
import {
  fields,
  normalizeDraft,
  validateDraft,
  type Attribution,
  type Change,
  type Classification,
  type Draft,
  type Edit,
  type Effect,
  type Environment,
  type Event,
  type Fixture,
  type Run,
  type Scenario,
  type Snapshot,
} from './domain';
import { JiraError, type Jira } from './jira';

export interface Store {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  claim<T>(key: string, value: T): Promise<boolean>;
  list<T>(prefix: string): Promise<T[]>;
}
const now = () => new Date().toISOString();
const age = (at: string) => Date.now() - Date.parse(at);
const settleMs = 12_000;
const setupLimitMs = 35_000;
const definite = (error: unknown) =>
  error instanceof JiraError && [400, 401, 403, 404, 422].includes(error.status);

export async function saveScenario(
  store: Store,
  environment: Environment,
  draft: Draft,
  id?: string,
) {
  const invalid = validateDraft(environment, draft);
  if (invalid) throw new Error(invalid);
  if (id && !(await store.get<Scenario>('scenario:' + id)))
    throw new Error('Unknown scenario to edit');
  const scenario: Scenario = {
    ...normalizeDraft(draft),
    id: id ?? randomUUID(),
    version: randomUUID(),
    savedAt: now(),
  };
  if (!(await store.claim('revision:' + scenario.version, scenario)))
    throw new Error('Scenario version collision');
  await store.put('scenario:' + scenario.id, scenario);
  return scenario;
}

export async function createRun(
  store: Store,
  owner: string,
  environment: Environment,
  scenario: Scenario,
  configuration: Attribution,
  id: string = randomUUID(),
) {
  const invalid = validateDraft(environment, scenario);
  if (invalid) throw new Error(invalid);
  const run: Run = {
    schema: 1,
    id,
    owner,
    projectId: environment.projectId,
    startedAt: now(),
    scenario,
    configuration,
  };
  if (!(await store.claim('run:' + id, run))) {
    const existing = await store.get<Run>('run:' + id);
    if (
      !existing ||
      existing.owner !== owner ||
      existing.scenario.version !== scenario.version ||
      existing.configuration.id !== configuration.id ||
      existing.projectId !== environment.projectId
    ) {
      throw new Error('Run ID already exists');
    }
    return existing;
  }
  return run;
}

function sameSnapshot(left: Snapshot, right: Snapshot) {
  return (
    fields.every((field) => left.state[field] === right.state[field]) &&
    left.changes.length === right.changes.length &&
    left.changes.every((entry, index) => entry.id === right.changes[index].id)
  );
}

function newChanges(before: Snapshot, after: Snapshot) {
  if (!before.changes.every((entry, index) => after.changes[index]?.id === entry.id))
    return undefined;
  return after.changes.slice(before.changes.length);
}

function matchesEffect(events: Change[], expected: Effect) {
  return events.some(
    (event) =>
      event.actor === expected.actor &&
      event.items.some((item) => item.field === expected.field && item.to === expected.to),
  );
}

function observeStep(
  before: Snapshot,
  after: Snapshot,
  edit: Edit,
  elapsed: number,
): { classification: Classification; reason: string } | undefined {
  const events = newChanges(before, after);
  const expired = elapsed >= edit.checkpoint.timeoutSeconds * 1000;
  const inconclusive = (reason: string) =>
    expired ? { classification: 'inconclusive' as const, reason } : undefined;
  if (elapsed > edit.checkpoint.timeoutSeconds * 1000) {
    return {
      classification: 'inconclusive',
      reason: 'No complete checkpoint was captured within the deadline',
    };
  }
  if (!events) return inconclusive('Previously captured changelog is missing or reordered');
  const markers = events.filter(
    (event) =>
      event.actor === 'initiator' &&
      event.items.some(
        (item) =>
          item.field === edit.field &&
          item.from === before.state[edit.field] &&
          item.to === edit.value,
      ),
  );
  if (markers.length !== 1 || markers[0].items.length !== 1)
    return inconclusive('Exactly one attributable initiating edit was not observed');
  const marker = markers[0];
  if (
    events.some(
      (event) =>
        event.items.length &&
        ((event !== marker && event.actor !== 'automation') ||
          Date.parse(event.at) < Date.parse(marker.at)),
    )
  ) {
    return inconclusive('Unexpected tracked changes or ambiguous event order');
  }
  const reconstructed = { ...before.state };
  for (const event of events)
    for (const item of event.items) {
      if (reconstructed[item.field] !== item.from)
        return inconclusive('History cannot explain the observed state');
      reconstructed[item.field] = item.to;
    }
  if (fields.some((field) => reconstructed[field] !== after.state[field]))
    return inconclusive('Issue and changelog snapshots disagree');
  if (edit.checkpoint.forbidden.some((effect) => matchesEffect(events, effect))) {
    return {
      classification: 'assertion-failure',
      reason: 'Forbidden change observed in changelog',
    };
  }
  if (elapsed < edit.checkpoint.waitSeconds * 1000) return undefined;
  if (edit.checkpoint.required.some((effect) => !matchesEffect(events, effect))) {
    return inconclusive('A required automation effect was not observed');
  }
  const failed = edit.checkpoint.assertions.find(
    (assertion) => (after.state[assertion.field] === assertion.value) !== (assertion.op === 'eq'),
  );
  if (failed)
    return {
      classification: 'assertion-failure',
      reason: 'Field assertion failed for ' + failed.field,
    };
  return {
    classification: 'observed-pass',
    reason: 'Checkpoint assertions hold with the required evidence',
  };
}

export async function inspect(store: Store, run: Run) {
  const events: Event[] = [];
  const names = [
    'create-claim',
    'create',
    'seed',
    ...run.scenario.edits.flatMap((_, index) => [
      'edit-' + index + '-claim',
      'edit-' + index,
      'checkpoint-' + index,
    ]),
    'terminal',
  ];
  const records = await Promise.all(
    names.map((name) => store.get<Event>('event:' + run.id + ':' + name)),
  );
  for (const record of records) if (record) events.push(record);
  const result = events.find((event) => event.phase === 'terminal')?.result;
  return { run, events, result };
}

export async function advance(store: Store, jira: Jira, run: Run) {
  const key = (step: string) => 'event:' + run.id + ':' + step;
  const get = (step: string) => store.get<Event>(key(step));
  const record = (step: string, values: Partial<Event> = {}) =>
    store.claim<Event>(key(step), { phase: step, at: now(), ...values });
  const view = () => inspect(store, run);
  const finish = async (
    classification: Classification,
    reason: string,
    evidence: Partial<Event> = {},
  ) => {
    await record('terminal', {
      ...evidence,
      result: { classification, reason, completedAt: now() },
    });
    return view();
  };

  if (await get('terminal')) return view();
  let created = await get('create');
  if (!created) {
    const claim = await get('create-claim');
    if (claim)
      return age(claim.at) >= setupLimitMs
        ? finish(
            'inconclusive',
            'Fixture creation response unavailable. Identify by label arb-' +
              run.id +
              '; no automatic retry',
          )
        : view();
    if (!(await record('create-claim'))) return view();
    try {
      const result = await jira.create(run.id, run.scenario.initial);
      await record('create', { fixture: result.fixture, httpStatus: result.status });
    } catch (error) {
      if (definite(error))
        return finish('infrastructure-failure', 'Jira rejected fixture creation', {
          httpStatus: (error as JiraError).status,
        });
      return finish(
        'inconclusive',
        'Fixture creation may have persisted. Identify by label arb-' +
          run.id +
          '; no automatic retry',
      );
    }
    return view();
  }
  const fixture = created.fixture as Fixture;
  let seed = await get('seed');
  if (!seed) {
    if (age(created.at) < settleMs) return view();
    try {
      const snapshot = await jira.snapshot(fixture, run.id);
      if (fields.some((field) => snapshot.state[field] !== run.scenario.initial[field])) {
        return finish(
          'initial-state-mismatch',
          'Verified post-setup state differs from the declared seed',
          { snapshot },
        );
      }
      if (snapshot.changes.some((entry) => entry.items.length)) {
        return finish('inconclusive', 'Tracked fields changed during fixture setup', { snapshot });
      }
      await record('seed', { snapshot });
    } catch (error) {
      if (definite(error))
        return finish('infrastructure-failure', 'Unable to read fixture or history', {
          httpStatus: (error as JiraError).status,
        });
      if (age(created.at) >= setupLimitMs)
        return finish('inconclusive', 'Seed observation incomplete at deadline');
    }
    return view();
  }

  let before = seed.snapshot as Snapshot;
  for (const [index, edit] of run.scenario.edits.entries()) {
    const checkpoint = await get('checkpoint-' + index);
    if (checkpoint?.snapshot) {
      before = checkpoint.snapshot;
      continue;
    }
    const name = 'edit-' + index;
    const claim = await get(name + '-claim');
    if (!claim) {
      let latest: Snapshot;
      try {
        latest = await jira.snapshot(fixture, run.id);
      } catch (error) {
        return finish(
          definite(error) ? 'infrastructure-failure' : 'inconclusive',
          'Pre-edit issue and history could not be verified',
          { httpStatus: error instanceof JiraError ? error.status : undefined },
        );
      }
      if (!sameSnapshot(before, latest))
        return finish('initial-state-mismatch', 'Fixture changed before the initiating edit', {
          snapshot: latest,
        });
      if (latest.state[edit.field] === edit.value)
        return finish('initial-state-mismatch', 'Initiating edit would be a same-value write', {
          snapshot: latest,
        });
      if (!(await record(name + '-claim', { snapshot: latest }))) return view();
      try {
        const httpStatus = await jira.edit(fixture, edit.field, edit.value);
        await record(name, { httpStatus });
      } catch (error) {
        const httpStatus = error instanceof JiraError ? error.status : undefined;
        await record(name, {
          httpStatus,
          detail: 'Mutation response unsuccessful or missing; reconcile from issue history',
        });
        if (definite(error))
          return finish('infrastructure-failure', 'Jira rejected initiating edit', { httpStatus });
      }
      return view();
    }
    const response = await get(name);
    if (!response && age(claim.at) < 25_000) return view();
    let snapshot: Snapshot;
    try {
      snapshot = await jira.snapshot(fixture, run.id);
    } catch (error) {
      if (definite(error))
        return finish(
          'infrastructure-failure',
          'Observation reads denied or fixture inaccessible',
          { httpStatus: (error as JiraError).status },
        );
      return age(claim.at) >= edit.checkpoint.timeoutSeconds * 1000
        ? finish('inconclusive', 'Observation could not be read within the deadline')
        : view();
    }
    const outcome = observeStep(
      claim.snapshot as Snapshot,
      snapshot,
      edit,
      Date.parse(snapshot.capturedAt) - Date.parse(claim.at),
    );
    if (!outcome) return view();
    if (outcome.classification !== 'observed-pass')
      return finish(outcome.classification, outcome.reason, { snapshot });
    await record('checkpoint-' + index, { snapshot, detail: outcome.reason });
    if (index === run.scenario.edits.length - 1)
      return finish(
        'observed-pass',
        'All checkpoints satisfied within their declared observation windows',
        { snapshot },
      );
    return view();
  }
  return finish('observed-pass', 'All saved checkpoints satisfied their assertions', {
    snapshot: before,
  });
}
