import api, { route } from '@forge/api';
import Resolver from '@forge/resolver';
import { projectEvidence } from './evidence';

import { fixtureCloudId, observe, specification, start, validRevision } from './regression';

const resolver = new Resolver();

resolver.define('regression', async ({ context, payload }) => {
  const issueKey = context.extension?.issue?.key;
  if (context.cloudId !== fixtureCloudId ||
      typeof issueKey !== 'string' || !/^E1A-[1-9][0-9]*$/.test(issueKey) ||
      !validRevision(payload?.revision)) return { outcome: 'inconclusive', reason: 'scope-or-revision-mismatch' };

  const jira = api.asUser();
  const read = (resource: 'issue' | 'history') => jira.requestJira(resource === 'issue'
    ? route`/rest/api/3/issue/${issueKey}?fields=project,issuetype,summary,status,priority,duedate,customfield_10058`
    : route`/rest/api/3/issue/${issueKey}/changelog?maxResults=100`, { headers: { Accept: 'application/json' } });

  if (payload.mode === 'start' && payload.scopeConfirmed === true) {
    return start(read, (id, date) => jira.requestJira(route`/rest/api/3/issue/${id}`, {
      method: 'PUT',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { duedate: date } }),
    }), issueKey, payload.revision);
  }
  const receipt = payload.receipt;
  if (payload.mode === 'observe' && receipt?.issueKey === issueKey && receipt.revision === payload.revision &&
      Array.isArray(receipt.historyIds) && receipt.historyIds.length <= 100 &&
      receipt.historyIds.every((id: unknown) => typeof id === 'string') &&
      Number.isSafeInteger(receipt.startedAt) && receipt.startedAt <= Date.now() &&
      Date.now() - receipt.startedAt <= (specification.observation.retryUntilSeconds + 30) * 1000) {
    return observe(read, receipt);
  }
  return { outcome: 'inconclusive', reason: 'missing-confirmation-or-invalid-observation' };
});

resolver.define('probe', async ({ context, payload }) => {
  const issueKey = context.extension?.issue?.key;
  const mode = payload?.mode;
  const start = Number(payload?.start ?? 0);
  const target = String(payload?.target ?? '');
  if (typeof issueKey !== 'string' || !/^[A-Z][A-Z0-9_]*-[0-9]+$/.test(issueKey)) {
    return { error: 'missing-issue-context' };
  }
  if (!Number.isSafeInteger(start) || start < 0 || start > 100000) {
    return { error: 'invalid-page-start' };
  }

  const fields = ['summary', 'status', 'priority', 'created', 'updated', 'issuelinks', 'parent'];
  if (payload?.field) {
    if (typeof payload.field !== 'string' || !/^customfield_\d+$/.test(payload.field)) {
      return { error: 'invalid-custom-field-id' };
    }
    fields.push(payload.field);
  }
  const fieldList = fields.join(',');
  const read = async (path: ReturnType<typeof route>) => {
    // Let Forge handle the authentication exception and consent prompt.
    const response = await api.asUser().requestJira(path, { headers: { Accept: 'application/json' } });
    const { status } = response;
    if (!response.ok) return { status, error: 'http-error' };
    try {
      return { status, body: projectEvidence(await response.json()) };
    } catch {
      return { status, error: 'response-decode-error' };
    }
  };

  switch (mode) {
    case 'issue':
      return read(route`/rest/api/3/issue/${issueKey}?fields=${fieldList}`);
    case 'target':
      if (!/^[A-Z][A-Z0-9_]*-[0-9]+$/.test(target)) return { error: 'invalid-target-key' };
      return read(route`/rest/api/3/issue/${target}?fields=${fieldList}`);
    case 'history':
      return read(route`/rest/api/3/issue/${issueKey}/changelog?startAt=${start}&maxResults=10`);
    case 'approvals':
      return read(route`/rest/servicedeskapi/request/${issueKey}/approval?start=${start}&limit=10`);
    case 'approval':
      if (!/^\d+$/.test(target)) return { error: 'invalid-approval-id' };
      return read(route`/rest/servicedeskapi/request/${issueKey}/approval/${target}`);
    default:
      return { error: 'invalid-mode' };
  }
});

export const handler = resolver.getDefinitions();
