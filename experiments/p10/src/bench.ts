import api, { route } from '@forge/api';
import Resolver from '@forge/resolver';
import { advance, createRun, inspect, saveScenario } from './engine';
import { attestation, defaults, type Attribution, type Environment, type Run, type Scenario } from './domain';
import { jiraTransport, JiraError } from './jira';
import { store } from './forge-store';

const resolver = new Resolver();
const identifier = (value: unknown): value is string => typeof value === 'string' &&
  /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);

function configuredEnvironment(): Environment | undefined {
  const value = process.env.P10_ENVIRONMENT;
  if (!value) return undefined;
  const env = JSON.parse(value) as Environment;
  return env.schema === 1 && /^\d+$/.test(env.projectId) && /^\d+$/.test(env.issueTypeId) &&
    /^customfield_\d+$/.test(env.reviewFieldId) && !!env.automationAccountId ? env : undefined;
}

resolver.define('bench',async ({context,payload}) => {
  try {
    const environment = configuredEnvironment();
    const owner = context.accountId;
    if (!environment || typeof owner !== 'string' || !owner ||
        context.cloudId !== environment.cloudId || String(context.extension?.project?.id) !== environment.projectId ||
        context.extension?.project?.key !== environment.projectKey) {
      return {error:'This project is not an authorized Regression Bench environment'};
    }
    const user = api.asUser();
    const jira = jiraTransport(environment,(path,method,body) => user.requestJira(approvedRoute(path),{
      method:method ?? 'GET', headers:{Accept:'application/json','Content-Type':'application/json'},
      body:body === undefined ? undefined : JSON.stringify(body),
    }),owner);
    await jira.authorize();
    switch (payload?.action) {
      case 'list': {
        const [scenarios,runs] = await Promise.all([store.list<Scenario>('scenario:'),store.list<Run>('run:')]);
        return {
          environment:{...environment,automationAccountId:'',cloudId:''},
          presets:defaults(environment),
          scenarios:scenarios.sort((a,b) => b.savedAt.localeCompare(a.savedAt)),
          runs:runs.filter(run => run.owner === owner && run.projectId === environment.projectId)
            .sort((a,b) => b.startedAt.localeCompare(a.startedAt))
            .map(run => ({id:run.id,title:run.scenario.title,configuration:run.configuration.label,startedAt:run.startedAt})),
        };
      }
      case 'save': {
        if (payload.id !== undefined && !identifier(payload.id)) return {error:'Invalid scenario ID'};
        return {scenario:await saveScenario(store,environment,payload.draft,payload.id)};
      }
      case 'start': {
        if (payload.confirmation !== attestation || payload.projectId !== environment.projectId ||
            !identifier(payload.version) || !identifier(payload.requestId)) {
          return {error:'Confirm the environment and live configuration before running'};
        }
        const scenario = await store.get<Scenario>('revision:' + payload.version);
        const revision = environment.configurations.find(entry => entry.id === payload.revision);
        if (!scenario || !revision || !/^[a-f0-9]{64}$/.test(revision.exportHash)) return {error:'Scenario or revision unavailable'};
        const config: Attribution = {...revision,kind:'operator-attested',confirmedAt:new Date().toISOString()};
        const run = await createRun(store,owner,environment,scenario,config,payload.requestId);
        return await inspect(store,run);
      }
      case 'inspect':
      case 'advance': {
        if (!identifier(payload.id)) return {error:'Invalid run ID'};
        const run = await store.get<Run>('run:' + payload.id);
        if (!run || run.owner !== owner || run.projectId !== environment.projectId) return {error:'Run unavailable'};
        if (payload.action === 'inspect') return await inspect(store,run);
        if (!environment.configurations.some(entry => entry.id === run.configuration.id &&
            entry.exportHash === run.configuration.exportHash)) return {error:'Run configuration is no longer authorized'};
        return await advance(store,jira,run);
      }
      default: return {error:'Unsupported action'};
    }
  } catch (error) {
    if (error instanceof JiraError) return {error:error.message,httpStatus:error.status};
    // Allow Forge to surface its initial user-consent flow.
    if (error && typeof error === 'object' && 'allowAccess' in error) throw error;
    return {error:'Bench request interrupted. Reopen the saved run and reconcile before any further edit.'};
  }
});

// Rebuild only the supported transport routes with tagged Jira interpolation.
function approvedRoute(path: string) {
  if (path === '/rest/api/3/issue') return route`/rest/api/3/issue`;
  const permissions = path.match(/^\/rest\/api\/3\/mypermissions\?projectId=(\d+)&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS,CREATE_ISSUES,EDIT_ISSUES$/);
  if (permissions) return route`/rest/api/3/mypermissions?projectId=${permissions[1]}&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS,CREATE_ISSUES,EDIT_ISSUES`;
  const issue = path.match(/^\/rest\/api\/3\/issue\/(\d+)(?:\/changelog\?maxResults=100|\?fields=([^&]+))?$/);
  if (!issue) throw new Error('Unexpected Jira route');
  if (path.includes('/changelog')) return route`/rest/api/3/issue/${issue[1]}/changelog?maxResults=100`;
  if (issue[2]) return route`/rest/api/3/issue/${issue[1]}?fields=${decodeURIComponent(issue[2])}`;
  return route`/rest/api/3/issue/${issue[1]}`;
}

export const handler = resolver.getDefinitions();
