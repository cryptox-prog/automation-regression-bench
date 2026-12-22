import api, { getAppContext, route, type Route } from '@forge/api';
import { readEvidence } from './evidence-read';
import { store } from './forge-store';

function approvedRead(path: string): Route {
  if (path === '/rest/api/3/myself') return route`/rest/api/3/myself`;
  if (path === '/rest/api/3/mypermissions?permissions=ADMINISTER')
    return route`/rest/api/3/mypermissions?permissions=ADMINISTER`;
  const metadata = path.match(
    /^\/rest\/api\/3\/issue\/createmeta\/(\d+)\/issuetypes\/(\d+)\?maxResults=100$/,
  );
  if (metadata)
    return route`/rest/api/3/issue/createmeta/${metadata[1]}/issuetypes/${metadata[2]}?maxResults=100`;
  const statuses = path.match(/^\/rest\/api\/3\/project\/(\d+)\/statuses$/);
  if (statuses) return route`/rest/api/3/project/${statuses[1]}/statuses`;
  const project = path.match(/^\/rest\/api\/3\/project\/([A-Z][A-Z0-9_]*)$/);
  if (project) return route`/rest/api/3/project/${project[1]}`;
  const permissions = path.match(
    /^\/rest\/api\/3\/mypermissions\?projectId=(\d+)&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS$/,
  );
  if (permissions)
    return route`/rest/api/3/mypermissions?projectId=${permissions[1]}&permissions=ADMINISTER_PROJECTS,BROWSE_PROJECTS`;
  const issue = path.match(
    /^\/rest\/api\/3\/issue\/(\d+)(?:\/changelog\?maxResults=100|\/comment\?maxResults=100|\?fields=([^&]+))$/,
  );
  if (!issue) throw new Error('Unexpected Jira evidence route');
  if (path.includes('/comment')) return route`/rest/api/3/issue/${issue[1]}/comment?maxResults=100`;
  if (issue[2]) return route`/rest/api/3/issue/${issue[1]}?fields=${decodeURIComponent(issue[2])}`;
  return route`/rest/api/3/issue/${issue[1]}/changelog?maxResults=100`;
}

type Input = Parameters<typeof readEvidence>[1];
type Context = Parameters<typeof readEvidence>[2];

function run(operation: 'discover' | 'comparison', input: Input, context: Context) {
  return readEvidence(operation, input, context, getAppContext(), store, (path, method) => {
    if (method && method !== 'GET') throw new Error('Jira evidence requires GET');
    return api
      .asUser()
      .requestJira(approvedRead(path), { headers: { Accept: 'application/json' } });
  });
}

export const discover = (input: Input, context: Context) => run('discover', input, context);
export const comparison = (input: Input, context: Context) => run('comparison', input, context);
