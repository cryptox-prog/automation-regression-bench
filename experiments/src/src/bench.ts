import { canRemove, checkRemoval, type Receipt } from './cleanup';
import { Queue, type AsyncEvent } from '@forge/events';
import { enqueue, drive, jobStatus, pause, type Delivery } from './background';
const queue = new Queue<Delivery>({ key: 'bench-replay' });
const push = (body: Delivery) =>
  queue.push({ body, concurrency: { key: digest(body.prefix + ':' + body.n), limit: 1 } });
import { workflow } from './replay';
import { createHash } from 'node:crypto';
import api, { route } from '@forge/api';
import Resolver from '@forge/resolver';
import {
  attestation,
  defaults,
  validateDraft,
  type Configuration,
  type Environment,
  type Run,
  type Scenario,
} from './domain';
import { inspect, saveScenario } from './engine';
import { jiraTransport, JiraError, type Request } from './jira';
import { store as baseStore, protectedRevisions } from './forge-store';
import {
  advanceSuite,
  archive,
  cancelSuite,
  mappingFingerprint,
  prefixStore,
  saveSuite,
  startSuite,
  suiteView,
  type Mapping,
  type Suite,
  type SuiteRun,
} from './suite';
import { buildMapping, readCatalogue, type Scope } from './onboarding';
import { compare } from './comparison';
import { owns, verifyEvidence } from './authorization';

const resolver = new Resolver();
const uuid = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
const id = (value: unknown): value is string => typeof value === 'string' && /^\d+$/.test(value);
const projectKey = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Z][A-Z0-9_]*$/.test(value);
const digest = (input: string) => createHash('sha256').update(input).digest('hex');
const v1env = (): Environment | undefined => {
  try {
    return JSON.parse(process.env.P10_ENVIRONMENT ?? 'null') ?? undefined;
  } catch {
    return undefined;
  }
};
const publicMapping = (mapping: Mapping) => ({
  ...mapping,
  environment: { ...mapping.environment, automationAccountId: '', cloudId: '', configurations: [] },
});
const publicRun = (receipt: Awaited<ReturnType<typeof inspect>>) => {
  const { owner, ...run } = receipt.run;
  return { ...receipt, run };
};

resolver.define('bench', async ({ context, payload }) => execute(context, payload));
async function execute(context: any, payload: any, offline = false): Promise<any> {
  try {
    const extension = context.extension?.project;
    const owner = context.accountId;
    if (
      !id(String(extension?.id ?? '')) ||
      !projectKey(extension?.key) ||
      typeof context.cloudId !== 'string' ||
      typeof owner !== 'string' ||
      !owner
    )
      throw new Error('Missing trusted Jira user or project context');
    const scope: Scope = {
      cloudId: context.cloudId,
      projectId: String(extension.id),
      projectKey: extension.key,
    };
    const user = offline ? api.asUser(owner) : api.asUser();
    const request: Request = (path, method, body) =>
      user.requestJira(approvedRoute(path), {
        method: method ?? 'GET',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    const get = async (path: string) => {
      const response = await request(path);
      if (!response.ok)
        throw new JiraError(response.status, 'Jira discovery or permission check was denied');
      return response.json();
    };
    const permissions = await get(
      '/rest/api/3/mypermissions?projectId=' +
        scope.projectId +
        '&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS,CREATE_ISSUES,EDIT_ISSUES',
    );
    if (
      !permissions.permissions?.ADMINISTER_PROJECTS?.havePermission ||
      !permissions.permissions?.BROWSE_PROJECTS?.havePermission
    )
      throw new JiraError(
        403,
        'Current Jira project administration and browse permissions are required',
      );
    const namespace = 'v2:' + digest(scope.cloudId + ':' + scope.projectId) + ':';
    const registry = prefixStore(baseStore, namespace);
    const userStore = prefixStore(registry, 'user:' + digest(owner) + ':');
    let registration: Promise<unknown> | undefined;
    const register = () =>
      (registration ??= (async () => {
        if (!(await userStore.get('privacy-owner'))) {
          await userStore.claim('privacy-owner', { owner, startedAt: new Date().toISOString() });
        }
      })());
    const library = {
      ...userStore,
      put: async <T>(key: string, value: T) => {
        await register();
        await userStore.put(key, value);
      },
      claim: async <T>(key: string, value: T) => {
        await register();
        return userStore.claim(key, value);
      },
    };
    const legacy = v1env();
    const localLegacy =
      legacy?.cloudId === scope.cloudId && legacy.projectId === scope.projectId
        ? legacy
        : undefined;
    const designated = await registry.get<Mapping>('mapping-current');
    const mapping =
      designated ??
      (localLegacy && {
        schema: 2 as const,
        version: 'e1a-dev-' + mappingFingerprint(localLegacy),
        source: 'development-fixture' as const,
        designatedAt: '2026-12-08',
        environment: localLegacy,
      });
    const catalogue = async (issueTypeId: string) => {
      const [metadata, statuses] = await Promise.all([
        get(
          '/rest/api/3/issue/createmeta/' +
            scope.projectId +
            '/issuetypes/' +
            issueTypeId +
            '?maxResults=100',
        ),
        get('/rest/api/3/project/' + scope.projectId + '/statuses'),
      ]);
      return readCatalogue(issueTypeId, metadata, statuses);
    };

    if (payload?.action === 'guided') {
      const admin = await get('/rest/api/3/mypermissions?permissions=ADMINISTER');
      if (!admin.permissions?.ADMINISTER?.havePermission)
        throw Error('Jira administrator permission is required for guided workspaces.');
      const ownership = 'owned:' + digest(scope.cloudId + ':' + scope.projectId);
      const creator = digest(scope.cloudId + ':' + owner);
      if (payload.op === 'trash-project') {
        const receipt = await baseStore.get<Receipt>(ownership);
        if (offline || !canRemove(scope, receipt, creator))
          throw Error('Only the verified sandbox creator can remove this project.');
        const info = await user.requestJira(route`/rest/api/3/project/${scope.projectId}`);
        checkRemoval(scope, receipt, creator, info.ok ? await info.json() : null, owner, payload);
        const jobs = await registry.list<any>('user:');
        for (const job of jobs.filter(
          (j) => j?.scope?.projectId === scope.projectId && j.id && j.owner && j.startedAt,
        )) {
          if (!(await registry.get('user:' + digest(job.owner) + ':guided:stop:' + job.id)))
            throw Error('Stop all test runs before removing the project.');
        }
        const result = await user.requestJira(
          route`/rest/api/3/project/${scope.projectId}?enableUndo=true`,
          { method: 'DELETE' },
        );
        if (result.status !== 204)
          throw Error('Removal was not confirmed. Check Jira before retrying.');
        return { removed: true };
      }
      if (payload.op === 'create-project') {
        const key = payload.key;
        if (!/^[A-Z][A-Z0-9]{1,9}$/.test(key) || payload.confirmed !== true)
          throw Error('Confirm a new test project with a short uppercase key.');
        if (!(await registry.claim('provision:' + key, true)))
          throw Error(
            'Project creation already attempted. Check Jira before choosing another key.',
          );
        const response = await user.requestJira(route`/rest/api/3/project`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            key,
            name: 'Bench sandbox ' + key,
            leadAccountId: owner,
            projectTypeKey: 'software',
            projectTemplateKey: 'com.pyxis.greenhopper.jira:gh-simplified-kanban-classic',
            assigneeType: 'PROJECT_LEAD',
          }),
        });
        if (!response.ok)
          throw Error(
            'Creation denied or template unavailable. Open an existing disposable project instead.',
          );
        const project = await response.json();
        if (!id(String(project.id)) || project.key !== key)
          throw Error('Check the newly created project in Jira.');
        await baseStore.claim('owned:' + digest(scope.cloudId + ':' + project.id), {
          id: String(project.id),
          key,
          creator: digest(scope.cloudId + ':' + owner),
          created: new Date().toISOString(),
        });
        return { key };
      }
      if (
        ['admit', 'tick'].includes(payload.op) &&
        (!permissions.permissions.CREATE_ISSUES?.havePermission ||
          !permissions.permissions.EDIT_ISSUES?.havePermission)
      )
        throw Error('Create and edit permissions required.');
      if (payload.op === 'advance' || (payload.op === 'tick' && !offline))
        throw Error('Use the confirmed background run.');
      const prefix = namespace + 'user:' + digest(owner) + ':';
      const db = protectedRevisions(library, prefix);
      if (payload.op === 'pause') {
        if (!Number.isSafeInteger(payload.n)) throw Error('Choose a run.');
        await pause(db, payload.n);
        return {};
      }
      const result = await workflow(
        ['review', 'recover'].includes(payload.op) ? library : db,
        scope,
        request,
        catalogue,
        payload,
      );
      if (payload.op === 'admit')
        await enqueue(db, { owner, scope, n: payload.n, revision: payload.revision }, prefix, push);
      if (payload.op === 'cancel') await pause(db, payload.n, 'Cancelled');
      if (payload.op === 'view') return { ...result, ...(await jobStatus(db, payload.n)) };
      return result;
    }
    switch (payload?.action) {
      case 'discover-types': {
        const result = await get(
          '/rest/api/3/issue/createmeta/' + scope.projectId + '/issuetypes?maxResults=100',
        );
        const types = result.issueTypes ?? result.values;
        if (!Array.isArray(types) || result.startAt !== 0 || result.total !== types.length)
          throw new Error('Issue type discovery is incomplete');
        const projectName = await user
          .requestJira(route`/rest/api/3/project/${scope.projectId}`)
          .then(async (r) => (r.ok ? (await r.json()).name : undefined))
          .catch(() => undefined);
        return {
          scope,
          projectName,
          removable: canRemove(
            scope,
            await baseStore.get<Receipt>('owned:' + digest(scope.cloudId + ':' + scope.projectId)),
            digest(scope.cloudId + ':' + owner),
          ),
          types: types
            .filter(
              (type: any) => id(String(type.id)) && typeof type.name === 'string' && !type.subtask,
            )
            .map((type: any) => ({ id: String(type.id), label: type.name })),
        };
      }
      case 'discover-fields':
        if (!id(payload.issueTypeId)) throw new Error('Choose an issue type');
        return { catalogue: await catalogue(payload.issueTypeId) };
      case 'discover-actors': {
        const key = payload.issueKey;
        if (
          typeof key !== 'string' ||
          !key.startsWith(scope.projectKey + '-') ||
          !/^\d+$/.test(key.slice(scope.projectKey.length + 1))
        )
          throw new Error('Use an existing issue in this project');
        const issue = await get('/rest/api/3/issue/' + key + '?fields=project');
        if (String(issue.fields?.project?.id) !== scope.projectId)
          throw new Error('Reference issue is outside the active project');
        const history = await get('/rest/api/3/issue/' + key + '/changelog?maxResults=100');
        if (!Array.isArray(history.values) || history.total !== history.values.length)
          throw new Error('Reference issue history is incomplete');
        const actors = new Map<string, string>();
        for (const row of history.values) {
          const actor = row.author;
          if (actor?.displayName === 'Automation for Jira' && typeof actor.accountId === 'string')
            actors.set(actor.accountId, actor.displayName);
        }
        return { actors: [...actors].map(([id, label]) => ({ id, label })) };
      }
      case 'designate': {
        const p = await get('/rest/api/3/mypermissions?permissions=ADMINISTER');
        if (!p.permissions?.ADMINISTER?.havePermission)
          throw new JiraError(
            403,
            'A Jira global administrator must designate the disposable environment',
          );
        if (
          !permissions.permissions?.CREATE_ISSUES?.havePermission ||
          !permissions.permissions?.EDIT_ISSUES?.havePermission
        ) {
          throw new JiraError(
            403,
            'The designating user needs create and edit permissions in this project',
          );
        }
        if (!id(payload.input?.issueTypeId)) throw new Error('Choose a discovered issue type');
        const next = buildMapping(scope, await catalogue(payload.input.issueTypeId), payload.input);
        await registry.claim('mapping-version:' + next.version, next);
        await registry.put('mapping-current', next);
        return { mapping: publicMapping(next) };
      }
    }
    if (payload?.action === 'list' && !mapping) return { scope, unconfigured: true };
    if (!mapping) throw new Error('Designate this project before using Regression Bench');
    const environment = mapping.environment;
    const jira = jiraTransport(environment, request, owner);

    async function currentConfigurations() {
      const refs = await registry.list<Configuration>('configuration:');
      return [...(localLegacy?.configurations ?? []), ...refs];
    }
    async function suiteRun(runId: unknown) {
      if (!uuid(runId)) throw new Error('Invalid suite run');
      const record = await library.get<SuiteRun>('suite-run:' + runId);
      if (!record) throw new Error('Suite run unavailable');
      owns(owner, record, scope.projectId, record.mapping.environment.projectId);
      if (record.mapping.environment.cloudId !== scope.cloudId)
        throw new Error('Suite run unavailable');
      return record;
    }
    async function safeView(run: SuiteRun) {
      const view = await suiteView(library, run);
      const pinned = jiraTransport(run.mapping.environment, request, owner);
      await verifyEvidence(view.children, (fixture, runId) => pinned.verifyFixture(fixture, runId));
      return view;
    }
    async function unarchived<T extends { id: string }>(kind: 'scenario' | 'suite') {
      const rows = await library.list<T>(kind + ':');
      const hidden = await Promise.all(
        rows.map((row) => library.get('archived:' + kind + ':' + row.id)),
      );
      return rows.filter((_, index) => !hidden[index]);
    }

    switch (payload?.action) {
      case 'list': {
        const [scenarios, suites, runs, configs, old] = await Promise.all([
          unarchived<Scenario>('scenario'),
          unarchived<Suite>('suite'),
          library.list<SuiteRun>('suite-run:'),
          currentConfigurations(),
          localLegacy ? baseStore.list<Run>('run:') : [],
        ]);
        return {
          scope,
          mapping: publicMapping(mapping),
          presets: defaults(environment),
          scenarios,
          suites,
          configurations: configs,
          runs: runs.map(({ id, suite, startedAt, configuration }) => ({
            id,
            title: suite.title,
            startedAt,
            suiteVersion: suite.version,
            configuration: { label: configuration.label, exportHash: configuration.exportHash },
          })),
          legacyRuns: old
            .filter((record) => record.owner === owner && record.projectId === scope.projectId)
            .map((record) => ({
              id: record.id,
              title: record.scenario.title,
              startedAt: record.startedAt,
            })),
        };
      }
      case 'save-configuration': {
        if (
          typeof payload.label !== 'string' ||
          !payload.label.trim() ||
          payload.label.length > 110 ||
          typeof payload.exportHash !== 'string' ||
          !/^[a-f0-9]{64}$/i.test(payload.exportHash)
        )
          throw new Error('Supply a name and SHA-256 export fingerprint');
        const hash = payload.exportHash.toLowerCase();
        const config: Configuration = {
          id: 'ref-' + digest(payload.label.trim() + ':' + hash),
          label: payload.label.trim(),
          exportHash: hash,
        };
        await registry.claim('configuration:' + config.id, config);
        return { configuration: config };
      }
      case 'save-scenario':
        if (
          payload.id !== undefined &&
          (!uuid(payload.id) || (await library.get('archived:scenario:' + payload.id)))
        )
          throw new Error('Scenario is unavailable');
        return { scenario: await saveScenario(library, environment, payload.draft, payload.id) };
      case 'duplicate': {
        if (!uuid(payload.version)) throw new Error('Choose a scenario version');
        const source = await library.get<Scenario>('revision:' + payload.version);
        if (!source) throw new Error('Scenario unavailable');
        return {
          scenario: await saveScenario(library, environment, {
            ...source,
            title: source.title.slice(0, 93) + ' copy',
          }),
        };
      }
      case 'scenario-versions':
      case 'suite-versions': {
        if (!uuid(payload.id)) throw new Error('Invalid item ID');
        const prefix = payload.action === 'scenario-versions' ? 'revision:' : 'suite-version:';
        const versions = (await library.list<Scenario | Suite>(prefix))
          .filter((version) => version.id === payload.id)
          .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
        return { versions };
      }
      case 'archive':
        if ((payload.kind !== 'scenario' && payload.kind !== 'suite') || !uuid(payload.id))
          throw new Error('Invalid archive request');
        await archive(library, payload.kind, payload.id, payload.confirmation);
        return { archived: true };
      case 'save-suite': {
        if (
          payload.id !== undefined &&
          (!uuid(payload.id) || (await library.get('archived:suite:' + payload.id)))
        )
          throw new Error('Suite unavailable');
        if (!Array.isArray(payload.versions) || !payload.versions.every(uuid))
          throw new Error('Invalid scenario versions');
        return {
          suite: await saveSuite(library, {
            id: payload.id,
            title: payload.title,
            description: payload.description,
            versions: payload.versions,
          }),
        };
      }
      case 'start-suite': {
        if (payload.confirmation !== attestation || !uuid(payload.requestId))
          throw new Error('Verify live revision, scope and side effects before starting');
        await jira.authorize();
        let suite: Suite | undefined;
        if (payload.previousId !== undefined) suite = (await suiteRun(payload.previousId)).suite;
        else if (uuid(payload.version))
          suite = await library.get<Suite>('suite-version:' + payload.version);
        const config = (await currentConfigurations()).find(
          (record) => record.id === payload.configurationId,
        );
        if (
          !suite ||
          !config ||
          suite.scenarios.some((scenario) => validateDraft(environment, scenario))
        )
          throw new Error('Suite or field mapping is unavailable for this run');
        return {
          view: await suiteView(
            library,
            await startSuite(library, owner, suite, mapping, config, payload.requestId),
          ),
        };
      }
      case 'view-suite':
        return { view: await safeView(await suiteRun(payload.id)) };
      case 'advance-suite': {
        const run = await suiteRun(payload.id);
        await jira.authorize();
        if (mapping.version !== run.mapping.version)
          throw new Error(
            'Environment changed. Historical evidence remains available; this run cannot edit',
          );
        if (payload.confirmation !== attestation)
          throw new Error('Confirm scope and live revision before continuing execution');
        // Revalidate current access to every fixture before returning any receipt.
        const prior = await suiteView(library, run);
        await verifyEvidence(prior.children, (fixture, runId) =>
          jira.verifyFixture(fixture, runId),
        );
        const view = await advanceSuite(library, jira, run);
        const priorIds = new Set(
          prior.children.filter((child) => child.fixture).map((child) => child.runId),
        );
        await verifyEvidence(
          view.children.filter((child) => !priorIds.has(child.runId)),
          (fixture, runId) => jira.verifyFixture(fixture, runId),
        );
        return { view };
      }
      case 'cancel-suite': {
        const run = await suiteRun(payload.id);
        await cancelSuite(library, run, payload.confirmation);
        return { view: await safeView(run) };
      }
      case 'child-evidence': {
        const parent = await suiteRun(payload.id);
        if (!parent.children.some((child) => child.runId === payload.childId))
          throw new Error('Fixture receipt unavailable');
        const child = await library.get<Run>('run:' + payload.childId);
        if (!child) throw new Error('Fixture receipt unavailable');
        const receipt = await inspect(library, child);
        const fixture = receipt.events.find((event) => event.fixture)?.fixture;
        if (fixture)
          await jiraTransport(parent.mapping.environment, request, owner).verifyFixture(
            fixture,
            child.id,
          );
        return { receipt: publicRun(receipt) };
      }
      case 'compare': {
        const [before, after] = await Promise.all([
          suiteRun(payload.before),
          suiteRun(payload.after),
        ]);
        return {
          comparison: compare(
            await safeView(before),
            await safeView(after),
            before.suite,
            after.suite,
          ),
        };
      }
      case 'legacy-view':
      case 'legacy-copy': {
        if (!localLegacy || !uuid(payload.id)) throw new Error('Legacy run unavailable');
        const record = await baseStore.get<Run>('run:' + payload.id);
        if (!record) throw new Error('Legacy run unavailable');
        owns(owner, record, scope.projectId, record.projectId);
        const receipt = await inspect(baseStore, record);
        const fixture = receipt.events.find((event) => event.fixture)?.fixture;
        if (fixture)
          await jiraTransport(localLegacy, request, owner).verifyFixture(fixture, record.id);
        if (payload.action === 'legacy-copy')
          return { scenario: await saveScenario(library, environment, record.scenario) };
        return { receipt: publicRun(receipt) };
      }
      default:
        throw new Error('Unsupported Bench action');
    }
  } catch (error) {
    if (error instanceof JiraError)
      return {
        error: error.message,
        httpStatus: error.status,
        transient: error.status === 429 || error.status >= 500,
      };
    if (error && typeof error === 'object' && 'allowAccess' in error) throw error;
    // Jira responses and storage internals can contain private data.
    if (
      error instanceof Error &&
      error.constructor === Error &&
      !/https?:|token|Authorization/i.test(error.message)
    )
      return { error: error.message, transient: /HTTP (429|5\d\d)/.test(error.message) };
    return { error: 'Bench request interrupted. Inspect the saved receipt before resuming.' };
  }
}

export async function consume({ body }: AsyncEvent<Delivery>) {
  const db = prefixStore(baseStore, body.prefix);
  await drive(
    db,
    body,
    async (job) => {
      const { owner, scope, n, revision, id } = job;
      if (
        body.prefix !==
          'v2:' + digest(scope.cloudId + ':' + scope.projectId) + ':user:' + digest(owner) + ':' ||
        body.n !== n
      )
        return { finished: true };
      return execute(
        {
          cloudId: scope.cloudId,
          accountId: owner,
          extension: { project: { id: scope.projectId, key: scope.projectKey } },
        },
        { action: 'guided', op: 'tick', n, revision, jobId: id },
        true,
      );
    },
    push,
  );
}

function approvedRoute(path: string) {
  if (path === '/rest/api/3/issueLinkType') return route`/rest/api/3/issueLinkType`;
  if (path === '/rest/api/3/issue') return route`/rest/api/3/issue`;
  if (path === '/rest/api/3/mypermissions?permissions=ADMINISTER')
    return route`/rest/api/3/mypermissions?permissions=ADMINISTER`;
  const permissions = path.match(
    /^\/rest\/api\/3\/mypermissions\?projectId=(\d+)&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS,CREATE_ISSUES,EDIT_ISSUES$/,
  );
  if (permissions)
    return route`/rest/api/3/mypermissions?projectId=${permissions[1]}&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS,CREATE_ISSUES,EDIT_ISSUES`;
  const metadata = path.match(
    /^\/rest\/api\/3\/issue\/createmeta\/(\d+)\/issuetypes(?:\/(\d+))?\?maxResults=100$/,
  );
  if (metadata)
    return metadata[2]
      ? route`/rest/api/3/issue/createmeta/${metadata[1]}/issuetypes/${metadata[2]}?maxResults=100`
      : route`/rest/api/3/issue/createmeta/${metadata[1]}/issuetypes?maxResults=100`;
  const statuses = path.match(/^\/rest\/api\/3\/project\/(\d+)\/statuses$/);
  if (statuses) return route`/rest/api/3/project/${statuses[1]}/statuses`;
  const issue = path.match(
    /^\/rest\/api\/3\/issue\/(\d+|[A-Z][A-Z0-9_]*-\d+)(?:\/changelog\?maxResults=100|\/comment\?maxResults=100|\/editmeta|\?fields=([^&]+))?$/,
  );
  if (!issue) throw new Error('Unexpected Jira route');
  if (path.includes('/comment')) return route`/rest/api/3/issue/${issue[1]}/comment?maxResults=100`;
  if (path.endsWith('/editmeta')) return route`/rest/api/3/issue/${issue[1]}/editmeta`;
  if (path.includes('/changelog'))
    return route`/rest/api/3/issue/${issue[1]}/changelog?maxResults=100`;
  if (issue[2]) return route`/rest/api/3/issue/${issue[1]}?fields=${decodeURIComponent(issue[2])}`;
  return route`/rest/api/3/issue/${issue[1]}`;
}
export const handler = resolver.getDefinitions();
