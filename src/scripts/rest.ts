import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { parseEnv } from 'node:util';
import { advance, createRun, inspect, saveScenario, type Store } from '../src/engine';
import {
  attestation,
  defaults,
  validateDraft,
  type Draft,
  type Environment,
  type Run,
} from '../src/domain';
import { jiraTransport } from '../src/jira';
import {
  advanceSuite,
  cancelSuite,
  mappingFingerprint,
  startSuite,
  suiteView,
  type Mapping,
  type Suite,
  type SuiteRun,
} from '../src/suite';

const root = resolve(__dirname, '../..');
const data = resolve(root, '.bench/records');

async function readJson<T>(path: string): Promise<T | undefined> {
  try {
    return JSON.parse(await fs.readFile(path, 'utf8')) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}
function location(key: string) {
  if (!/^[a-z0-9:-]+$/i.test(key)) throw new Error('Invalid record key');
  return resolve(data, key.replaceAll(':', '_') + '.json');
}
async function write<T>(key: string, value: T, unique: boolean) {
  const target = location(key);
  const temp = resolve(data, randomUUID() + '.tmp');
  await fs.writeFile(temp, JSON.stringify(value) + '\n', { mode: 0o600, flag: 'wx' });
  try {
    if (unique) await fs.link(temp, target);
    else await fs.rename(temp, target);
    return true;
  } catch (error) {
    if (unique && (error as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw error;
  } finally {
    await fs.rm(temp, { force: true });
  }
}
const store: Store = {
  get: (key) => readJson(location(key)),
  async put(key, value) {
    await write(key, value, false);
  },
  claim: (key, value) => write(key, value, true),
  async list<T>(prefix: string) {
    const files = (await fs.readdir(data)).filter(
      (name) => name.startsWith(prefix.replaceAll(':', '_')) && name.endsWith('.json'),
    );
    return (await Promise.all(files.map((file) => readJson<T>(resolve(data, file))))).filter(
      (row) => row !== undefined,
    ) as T[];
  },
};

async function main() {
  const [command, configFile, caseOrRun, revisionName, confirmation, ...extra] =
    process.argv.slice(2);
  if (
    !configFile ||
    extra.length ||
    ![
      'examples',
      'run',
      'resume',
      'inspect',
      'plan-suite',
      'run-suite',
      'resume-suite',
      'inspect-suite',
      'cancel-suite',
    ].includes(command)
  ) {
    throw new Error(
      'Commands: examples, plan-suite, run-suite, resume-suite, inspect-suite, cancel-suite, run, resume, inspect',
    );
  }
  const environment = await readJson<Environment>(resolve(configFile));
  if (environment?.schema !== 1 || !/^[a-f0-9-]{36}$/i.test(environment.cloudId))
    throw new Error('Invalid Jira environment configuration');
  if (command === 'examples') {
    console.log(JSON.stringify(defaults(environment), null, 2));
    return;
  }
  if (command === 'plan-suite') {
    const labels = (caseOrRun ?? 'A,B,C').split(',');
    const drafts = defaults(environment);
    const pinned = labels.map((label) =>
      drafts.find((item) => item.title.startsWith(label + ' ·')),
    );
    if (pinned.some((item) => !item) || new Set(labels).size !== labels.length)
      throw new Error('Unknown or duplicate scenario');
    const savedAt = new Date().toISOString();
    const suite: Suite = {
      schema: 2,
      id: randomUUID(),
      version: randomUUID(),
      title: 'Regression comparison suite',
      description: 'Predeclared Jira issue regression scenarios',
      savedAt,
      scenarios: pinned.map((draft) => ({
        ...draft!,
        id: randomUUID(),
        version: randomUUID(),
        savedAt,
      })),
    };
    console.log(JSON.stringify(suite, null, 2));
    return;
  }
  if (!caseOrRun) throw new Error('Supply a scenario file or run ID');
  await fs.mkdir(data, { recursive: true, mode: 0o700 });
  let run: Run | undefined;
  if (command === 'inspect') {
    run = await store.get<Run>('run:' + caseOrRun);
    if (!run || run.projectId !== environment.projectId) throw new Error('Run unavailable');
    print(await inspect(store, run));
    return;
  }
  if (command === 'inspect-suite') {
    const suite = await store.get<SuiteRun>('suite-run:' + caseOrRun);
    if (!suite || suite.mapping.environment.projectId !== environment.projectId)
      throw new Error('Suite unavailable');
    return printSuite(suite);
  }
  const live = environment.configurations.find((entry) => entry.id === revisionName);
  if (!live || confirmation !== attestation)
    throw new Error('Verify the live revision, applicable rule scope and side effects');
  const env = parseEnv(await fs.readFile(resolve(root, '../.env'), 'utf8'));
  const localActor = async (path: string) =>
    (await fs.readFile(resolve(root, path), 'utf8').catch(() => '')).trim();
  const actor =
    process.env.P10_REST_ACTOR_ACCOUNT_ID ??
    ((await localActor('.bench/rest-actor')) || (await localActor('../p10/.bench/rest-actor')));
  if (
    !env.JIRA_EMAIL ||
    !env.JIRA_API_TOKEN ||
    !actor ||
    actor === environment.automationAccountId
  ) {
    throw new Error('The scoped Jira credential and its verified Jira account ID are required');
  }
  const auth = Buffer.from(env.JIRA_EMAIL + ':' + env.JIRA_API_TOKEN).toString('base64');
  const base = 'https://api.atlassian.com/ex/jira/' + environment.cloudId;
  const jira = jiraTransport(
    environment,
    (path, method, body) =>
      fetch(base + path, {
        method: method ?? 'GET',
        headers: {
          Authorization: 'Basic ' + auth,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    actor,
  );
  await jira.authorize();

  if (command.endsWith('-suite')) {
    const version = mappingFingerprint(environment);
    const mapping: Mapping = {
      schema: 2,
      version,
      source: 'administrator',
      designatedAt: new Date().toISOString(),
      environment,
    };
    let suiteRun: SuiteRun | undefined;
    if (command === 'run-suite') {
      const spec = await readJson<Suite>(resolve(caseOrRun));
      if (
        !spec ||
        spec.schema !== 2 ||
        !Array.isArray(spec.scenarios) ||
        !spec.scenarios.length ||
        spec.scenarios.length > 8 ||
        new Set(spec.scenarios.map((s) => s.id)).size !== spec.scenarios.length ||
        spec.scenarios.some(
          (s) =>
            validateDraft(environment, s) ||
            !/^[a-f0-9-]{36}$/i.test(s.id) ||
            !/^[a-f0-9-]{36}$/i.test(s.version),
        )
      ) {
        throw new Error('Invalid pinned suite specification');
      }
      suiteRun = await startSuite(store, actor, spec, mapping, live);
      console.error('Saved REST suite run ' + suiteRun.id);
    } else {
      suiteRun = await store.get<SuiteRun>('suite-run:' + caseOrRun);
      if (
        !suiteRun ||
        suiteRun.owner !== actor ||
        suiteRun.mapping.version !== version ||
        suiteRun.configuration.exportHash !== live.exportHash
      ) {
        throw new Error('Saved suite, owner, mapping or configuration unavailable');
      }
      if (command === 'cancel-suite') await cancelSuite(store, suiteRun, 'Cancel queued work');
    }
    const limit = Date.now() + 60_000 * 30;
    let view = await suiteView(store, suiteRun);
    while (!view.completed && Date.now() < limit) {
      view = await advanceSuite(store, jira, suiteRun);
      if (!view.completed) await wait(4600);
    }
    await printSuite(suiteRun);
    process.exitCode = view.counts.failed ? 1 : view.completed && !view.counts.unresolved ? 0 : 2;
    return;
  }

  if (command === 'run') {
    const draft = await readJson<Draft>(resolve(caseOrRun));
    if (!draft) throw new Error('Scenario file unavailable');
    const scenario = await saveScenario(store, environment, draft);
    run = await createRun(store, actor, environment, scenario, {
      ...live,
      kind: 'operator-attested',
      confirmedAt: new Date().toISOString(),
    });
    console.error('Saved REST run ' + run.id);
  } else {
    run = await store.get<Run>('run:' + caseOrRun);
    if (
      !run ||
      run.projectId !== environment.projectId ||
      run.owner !== actor ||
      run.configuration.id !== live.id ||
      run.configuration.exportHash !== live.exportHash
    ) {
      throw new Error('Run owner or authorized configuration does not match');
    }
  }

  let result = await inspect(store, run);
  const operationDeadline = Date.now() + 360_000;
  while (!result.result && Date.now() < operationDeadline) {
    result = await advance(store, jira, run);
    if (!result.result) await wait(4600);
  }
  print(result);
  process.exitCode =
    result.result?.classification === 'observed-pass'
      ? 0
      : result.result?.classification === 'assertion-failure'
        ? 1
        : 2;
}
async function printSuite(suiteRun: SuiteRun) {
  const view = await suiteView(store, suiteRun);
  const receipts = await Promise.all(
    suiteRun.children.map(async (child) => {
      const run = await store.get<Run>('run:' + child.runId);
      if (!run) return undefined;
      const receipt = await inspect(store, run);
      const { owner, ...redacted } = receipt.run;
      return { ...receipt, run: redacted };
    }),
  );
  console.log(JSON.stringify({ view, receipts }, null, 2));
}
function print({ run, ...rest }: Awaited<ReturnType<typeof inspect>>) {
  const { owner, ...redacted } = run;
  console.log(JSON.stringify({ run: redacted, ...rest }, null, 2));
}

void main().catch((error) => {
  // Print validation and sanitized Jira transport errors. Never include fetch causes or headers.
  console.error(error instanceof Error ? error.message : 'Standalone run interrupted');
  process.exitCode = 2;
});
