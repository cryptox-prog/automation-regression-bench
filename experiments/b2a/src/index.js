import api, { getAppContext, route } from '@forge/api';
import { makeResolver } from '@forge/resolver';
import { createHandlers, trustedPrincipal, UUID } from './read-service.js';
import { syntheticRepository } from './fixtures.js';

function binding() {
  const { B2A_INSTALLATION_ID, B2A_OWNER, B2A_PROJECT_KEY, B2A_PROJECT_ID } = process.env;
  if (!UUID.test(B2A_INSTALLATION_ID ?? '') || !B2A_OWNER ||
      !B2A_PROJECT_KEY || !/^[1-9][0-9]{0,17}$/.test(B2A_PROJECT_ID ?? '')) return undefined;
  return { installationId: B2A_INSTALLATION_ID, owner: B2A_OWNER, projectKey: B2A_PROJECT_KEY, projectId: B2A_PROJECT_ID };
}

function unsuccessful(status) {
  return [401, 403, 404].includes(status) ? 'denied' : 'unverified';
}

async function authorizeJira(scope, { surfaceConsent = false } = {}) {
  const result = {};
  try {
    const jira = api.asUser();
    const request = { headers: { Accept: 'application/json' } };
    const identity = await jira.requestJira(route`/rest/api/3/myself`, request);
    result.identityStatus = identity.status;
    if (!identity.ok) return { ...result, decision: unsuccessful(identity.status) };
    const user = await identity.json();
    result.identityMatches = user.accountId === scope.accountId && user.active === true;
    if (!result.identityMatches) return { ...result, decision: 'denied' };
    const browse = await jira.requestJira(
      route`/rest/api/3/mypermissions?projectId=${scope.projectId}&permissions=BROWSE_PROJECTS`, request,
    );
    result.permissionStatus = browse.status;
    if (!browse.ok) return { ...result, decision: unsuccessful(browse.status) };
    const permission = (await browse.json())?.permissions?.BROWSE_PROJECTS?.havePermission;
    if (typeof permission !== 'boolean') return { ...result, decision: 'unverified' };
    return { ...result, decision: permission ? 'allowed' : 'denied' };
  } catch (error) {
    // Forge can throw before returning a Jira response when user consent is missing.
    const consentRequired = error?.name === 'NEEDS_AUTHENTICATION_ERR';
    if (consentRequired && surfaceConsent) throw error;
    return { ...result, consentRequired, decision: consentRequired ? 'denied' : 'unverified' };
  }
}

const handlers = createHandlers({
  repository: syntheticRepository,
  binding,
  authorizeJira,
  getRuntime: getAppContext,
  log: entry => console.log(JSON.stringify({ event: 'b2a-action', ...entry })),
});

export async function discoverSuite(payload, context) {
  return handlers.discoverSuite(payload, context);
}

export async function getComparison(payload, context) {
  return handlers.getComparison(payload, context);
}

export const consentResolver = makeResolver({
  async checkJiraAccess({ context }) {
    const principal = trustedPrincipal(context, getAppContext());
    const target = binding();
    if (!principal || !target || principal.accountId !== target.owner ||
        principal.installationId !== target.installationId) return { status: 'scope_unavailable' };

    const result = await authorizeJira({ ...principal, projectId: target.projectId }, { surfaceConsent: true });
    return { status: result.decision, identityStatus: result.identityStatus, permissionStatus: result.permissionStatus };
  },
});
