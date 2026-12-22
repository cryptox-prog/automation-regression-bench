import { workflow, type Plan } from './replay';
import { readCatalogue } from './onboarding';
import { verdict, type Review } from './change-review';
import { createHash, randomUUID } from 'node:crypto';
import { owns, verifyEvidence } from './authorization';
import { compare } from './comparison';
import type { Environment, Field, Value } from './domain';
import type { Store } from './engine';
import { jiraTransport, JiraError, type Request } from './jira';
import { prefixStore, suiteView, type SuiteRun, type SuiteView } from './suite';

const uuid = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
const digest = (value: string) => createHash('sha256').update(value).digest('hex');

type Context = { accountId?: unknown; principal?: { accountId?: unknown } };
type Runtime = {
  installationAri?: { installationId?: unknown };
  installation?: { contexts?: { cloudId?: unknown }[] };
};
type Input = { projectKey?: unknown; comparisonId?: unknown };

export function trustedScope(context: Context | undefined, runtime: Runtime) {
  const direct = context?.accountId;
  const nested = context?.principal?.accountId;
  const owner = direct === undefined ? nested : direct;
  const clouds = [
    ...new Set(runtime.installation?.contexts?.map((context) => context.cloudId).filter(uuid)),
  ];
  if (direct !== undefined && nested !== undefined && direct !== nested) return;
  if (
    typeof owner !== 'string' ||
    !/^[a-zA-Z0-9:_-]{1,128}$/.test(owner) ||
    !uuid(runtime.installationAri?.installationId) ||
    clouds.length !== 1
  )
    return;
  return { owner, cloudId: clouds[0] };
}

function label(environment: Environment, field: Field, value: Value) {
  return field === 'dueDate' || value === null
    ? value
    : (environment.options[field].find((option) => option.id === value)?.label ??
        '[unknown option]');
}

function projectRun(run: SuiteRun, view: SuiteView) {
  const environment = run.mapping.environment;
  const { label: revision, exportHash, kind, confirmedAt } = run.configuration;
  return {
    runId: run.id,
    suiteId: run.suite.id,
    suiteVersion: run.suite.version,
    title: run.suite.title,
    revision: { label: revision, exportHash, kind, confirmedAt },
    cases: view.children.map((child, index) => {
      const scenario = run.suite.scenarios[index];
      const expected = scenario.edits.map(({ checkpoint }) => ({
        ...checkpoint,
        assertions: checkpoint.assertions.map((item) => ({
          ...item,
          value: label(environment, item.field, item.value),
        })),
        required: checkpoint.required.map((item) => ({
          ...item,
          to: label(environment, item.field, item.to),
        })),
        forbidden: checkpoint.forbidden.map((item) => ({
          ...item,
          to: label(environment, item.field, item.to),
        })),
      }));
      const observation = child.fixture ? child.observed : undefined;
      const history = observation?.changes.filter(
        (change) =>
          change.items.length &&
          Date.parse(change.at) >= Date.parse(child.fixture?.createdAt ?? ''),
      );
      return {
        scenarioId: child.scenarioId,
        version: child.scenarioVersion,
        title: child.title,
        status: child.observed && !child.fixture ? 'unresolved' : child.status,
        expected,
        issueKey: child.fixture?.key,
        receiptId: child.runId,
        capturedAt: observation?.capturedAt,
        observed:
          observation &&
          Object.fromEntries(
            Object.entries(observation.state).map(([field, value]) => [
              field,
              label(environment, field as Field, value),
            ]),
          ),
        history: history?.slice(-8).map((change) => ({
          ...change,
          items: change.items.map((item) => ({
            field: item.field,
            from: label(environment, item.field, item.from),
            to: label(environment, item.field, item.to),
          })),
        })),
        omittedHistory: history && Math.max(0, history.length - 8),
      };
    }),
  };
}

export async function readEvidence(
  operation: 'discover' | 'comparison',
  input: Input | undefined,
  context: Context | undefined,
  runtime: Runtime,
  repository: Store,
  request: Request,
) {
  const traceId = randomUUID();
  const respond = (status: string, reason: string, data?: unknown) => {
    const base = { schemaVersion: 1, provenance: 'bench-repository', traceId };
    const envelope = { ...base, status, reason, data };
    return Buffer.byteLength(JSON.stringify(envelope)) <= 8192
      ? envelope
      : { ...base, status: 'incomplete', reason: 'response_limit' };
  };
  const scope = trustedScope(context, runtime);
  if (!scope) return respond('denied', 'identity_or_installation_unavailable');
  const projectKey = input?.projectKey;
  const guided =
    typeof input?.comparisonId === 'string'
      ? /^guided:([1-9]\d{0,2}):[a-f0-9]{32}$/.exec(input.comparisonId)
      : null;
  const pair =
    typeof input?.comparisonId === 'string' && input.comparisonId.length === 73
      ? input.comparisonId.split(':')
      : [];
  if (
    typeof projectKey !== 'string' ||
    !/^[A-Z][A-Z0-9_]{0,49}$/.test(projectKey) ||
    (operation === 'comparison' &&
      !guided &&
      (pair.length !== 2 || !pair.every(uuid) || pair[0] === pair[1]))
  ) {
    return respond('invalid', 'invalid_input');
  }
  const get = async (path: string) => {
    const response = await request(path);
    if (!response.ok) throw new JiraError(response.status, 'Jira read unavailable');
    return response.json();
  };
  try {
    const identity = await get('/rest/api/3/myself');
    if (identity.accountId !== scope.owner || identity.active !== true)
      return respond('denied', 'jira_identity_mismatch');
    const project = await get('/rest/api/3/project/' + projectKey);
    const projectId = String(project.id);
    if (project.key !== projectKey || !/^\d+$/.test(projectId))
      return respond('denied', 'project_unavailable');
    const { permissions } = await get(
      '/rest/api/3/mypermissions?projectId=' +
        projectId +
        '&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS',
    );
    if (
      permissions?.ADMINISTER_PROJECTS?.havePermission !== true ||
      permissions?.BROWSE_PROJECTS?.havePermission !== true
    ) {
      return respond('denied', 'project_permission');
    }
    const library = prefixStore(
      repository,
      'v2:' + digest(scope.cloudId + ':' + projectId) + ':user:' + digest(scope.owner) + ':',
    );
    const guidedId = (p: Plan) =>
      'guided:' +
      p.n +
      ':' +
      digest(
        JSON.stringify([scope.cloudId, projectId, scope.owner, p.created, p.hashes, p.mapping]),
      ).slice(0, 32);
    const mayReview = async () => {
      const admin = await get('/rest/api/3/mypermissions?permissions=ADMINISTER');
      return admin.permissions?.ADMINISTER?.havePermission === true;
    };
    if (guided) {
      if (!(await mayReview())) return respond('denied', 'project_permission');
      const n = Number(guided[1]),
        plan = await library.get<Plan>('guided:plan:' + n);
      if (!plan || plan.n !== n || guidedId(plan) !== input?.comparisonId)
        return respond('unavailable', 'comparison_unavailable');
      const catalogue = async (type: string) => {
        if (!/^\d+$/.test(type)) throw Error('Invalid type');
        const [metadata, statuses] = await Promise.all([
          get(
            '/rest/api/3/issue/createmeta/' + projectId + '/issuetypes/' + type + '?maxResults=100',
          ),
          get('/rest/api/3/project/' + projectId + '/statuses'),
        ]);
        return readCatalogue(type, metadata, statuses);
      };
      const { review } = (await workflow(
        library,
        { cloudId: scope.cloudId, projectId, projectKey },
        request,
        catalogue,
        { op: 'review', n },
      )) as { review: Review };
      if (review.incompatible) return respond('incomplete', 'mapping_or_revision_mismatch');
      if (review.findings.some((f) => f.sides.some((s) => !s.complete)))
        return respond('incomplete', 'incomplete_or_inaccessible_evidence');
      // Only the same redacted projection as the change review is eligible.
      return respond('ok', 'guided_review', {
        comparisonId: input.comparisonId,
        verdict: verdict(review),
        review,
      });
    }
    const inScope = (run: SuiteRun) =>
      run.owner === scope.owner &&
      run.mapping.environment.projectId === projectId &&
      run.mapping.environment.cloudId === scope.cloudId &&
      run.mapping.environment.projectKey === projectKey;
    const view = async (run: SuiteRun) => {
      owns(scope.owner, run, projectId, run.mapping.environment.projectId);
      const result = await suiteView(library, run);
      const jira = jiraTransport(run.mapping.environment, request, scope.owner);
      await verifyEvidence(result.children, async (fixture, runId) => {
        await jira.snapshot(fixture, runId);
      });
      return result;
    };
    if (operation === 'discover') {
      const runs = (await library.list<SuiteRun>('suite-run:'))
        .filter(inScope)
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
      const available = [];
      for (const run of runs.slice(0, 4)) {
        try {
          if ((await view(run)).completed)
            available.push({
              runId: run.id,
              suiteId: run.suite.id,
              suiteVersion: run.suite.version,
              title: run.suite.title,
              revision: run.configuration.label,
              startedAt: run.startedAt,
            });
        } catch (error) {
          if (!(error instanceof JiraError)) throw error;
        }
      }
      const guidedPairs = [];
      try {
        const plans = (await library.list<Plan>('guided:plan:')).sort((a, b) => b.n - a.n);
        if (plans.length && (await mayReview()))
          for (const p of plans.slice(0, 6)) {
            const end =
              (p.recoveryOf ? 1 : 2) * p.cases.reduce((sum, c) => sum + 2 + 2 * c.steps.length, 1) -
              1;
            const last = await library.get<{ stage: string }>(
              'guided:journal:' + p.n + ':event:' + end,
            );
            if (last?.stage === 'observed')
              guidedPairs.push({
                comparisonId: guidedId(p),
                pair: p.n,
                originalPair: p.recoveryOf,
                created: p.created,
              });
          }
      } catch {
        /* Legacy discovery remains available without guided administration rights. */
      }
      const found = available.length || guidedPairs.length;
      return respond(
        found ? 'ok' : 'unavailable',
        found ? 'select_ordered_run_pair' : 'no_visible_terminal_runs',
        { runs: available, guidedPairs, limited: runs.length > 4 || guidedPairs.length >= 6 },
      );
    }
    const [before, after] = await Promise.all(
      pair.map((id) => library.get<SuiteRun>('suite-run:' + id)),
    );
    if (
      !before ||
      !after ||
      before.id !== pair[0] ||
      after.id !== pair[1] ||
      !inScope(before) ||
      !inScope(after)
    ) {
      return respond('unavailable', 'comparison_unavailable');
    }
    const [left, right] = await Promise.all([view(before), view(after)]);
    if (!left.completed || !right.completed) return respond('incomplete', 'run_not_terminal');
    const comparison = compare(left, right, before.suite, after.suite);
    const incomplete =
      !comparison.cases.length ||
      comparison.cases.some((item) => ['unresolved', 'incomparable'].includes(item.classification));
    return respond(
      incomplete ? 'incomplete' : 'ok',
      incomplete ? 'unresolved_or_incomparable' : 'comparison_retrieved',
      {
        comparisonId: pair.join(':'),
        baseline: projectRun(before, left),
        candidate: projectRun(after, right),
        classifications: comparison.cases.map(({ id, classification }) => ({
          scenarioId: id,
          classification,
        })),
        limits:
          comparison.limits +
          ' Observed values are from the terminal receipt. History is limited to the last eight tracked entries per fixture.',
      },
    );
  } catch (error) {
    if (error instanceof JiraError && [0, 401, 403, 404].includes(error.status))
      return respond('denied', 'jira_evidence_unavailable');
    if (error instanceof Error && error.name === 'NEEDS_AUTHENTICATION_ERR')
      return respond('denied', 'jira_consent_required');
    return respond('unavailable', 'read_failed');
  }
}
