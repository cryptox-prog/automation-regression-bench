import { createHash, randomUUID } from 'node:crypto';

export const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const ACCOUNT = /^[a-zA-Z0-9:_-]{1,128}$/;
const PROJECT = /^[A-Z][A-Z0-9_]{1,31}$/;
const RESPONSE_LIMIT = 8192;

export function trustedPrincipal(context, runtime) {
  const actionAccountId = context?.accountId;
  const principalAccountId = context?.principal?.accountId;
  if (actionAccountId !== undefined && principalAccountId !== undefined &&
      actionAccountId !== principalAccountId) return undefined;
  const accountId = actionAccountId === undefined ? principalAccountId : actionAccountId;
  const installationId = runtime?.installationAri?.installationId;
  if (typeof accountId !== 'string' || !ACCOUNT.test(accountId) ||
      typeof installationId !== 'string' || !UUID.test(installationId)) return undefined;
  return { accountId, installationId };
}

function readInput(payload, comparisonRequired) {
  if (typeof payload?.projectKey !== 'string' || !PROJECT.test(payload.projectKey)) return undefined;
  const { projectKey, comparisonId } = payload;
  if (!comparisonRequired) return { projectKey };
  if (typeof comparisonId !== 'string' || !UUID.test(comparisonId)) return undefined;
  return { projectKey, comparisonId };
}

/**
 * Repository methods receive an authorized scope containing installationId,
 * accountId, projectKey and projectId. Adapters must apply that scope to every
 * lookup and return an explicit bounded projection with data and evidenceRefs.
 */
export function createHandlers({ repository, binding, authorizeJira, getRuntime, log }) {
  function handler(operation, comparisonRequired) {
    return async (payload, context) => {
      const traceId = randomUUID();
      const base = { schemaVersion: 1, traceId, provenance: repository.provenance };
      const facts = { operation, traceId };
      function finish(status, reason, projection = {}) {
        let response = { ...base, status, reason, evidenceRefs: [], ...projection };
        if (Buffer.byteLength(JSON.stringify(response)) > RESPONSE_LIMIT) {
          response = { ...base, status: 'incomplete', reason: 'response_limit', evidenceRefs: [] };
        }
        log({ ...facts, status: response.status, reason: response.reason });
        return response;
      }
      try {
        const runtime = getRuntime();
        const principal = trustedPrincipal(context, runtime);
        facts.userContextPresent = typeof context?.accountId === 'string';
        facts.principalContextPresent = typeof context?.principal?.accountId === 'string';
        facts.installationContextPresent = Boolean(runtime?.installationAri?.installationId);
        facts.appVersion = runtime?.appVersion;
        if (!principal) return finish('denied', 'identity_unavailable');
        const input = readInput(payload, comparisonRequired);
        if (!input) return finish('invalid', 'invalid_input');
        const target = binding();
        if (!target || principal.installationId !== target.installationId ||
            input.projectKey !== target.projectKey) return finish('denied', 'scope_unavailable');
        // Verify the live Jira grant even for the owner. Repository access starts after both checks.
        const scope = { ...principal, projectKey: target.projectKey, projectId: target.projectId };
        facts.jira = await authorizeJira(scope);
        if (facts.jira.decision === 'denied') return finish('denied', 'record_unavailable');
        if (facts.jira.decision !== 'allowed') return finish('incomplete', 'permission_unverified');
        facts.fixtureOwnerMatches = principal.accountId === target.owner;
        const ownerAudit = process.env.B2A_OWNER_AUDIT_SHA256;
        if (/^[a-f0-9]{64}$/.test(ownerAudit ?? '')) {
          const fingerprint = value => createHash('sha256').update(value).digest('hex');
          facts.configuredOwnerMatchesAudit = fingerprint(target.owner) === ownerAudit;
          facts.callerMatchesOwnerAudit = fingerprint(principal.accountId) === ownerAudit;
        }
        if (!facts.fixtureOwnerMatches) return finish('denied', 'record_unavailable');
        const projection = comparisonRequired
          ? await repository.getComparison(scope, input.comparisonId)
          : await repository.discoverSuite(scope);
        if (!projection) return finish('missing', 'record_unavailable');
        const { complete, data, evidenceRefs } = projection;
        return complete === true
          ? finish('ok', 'retrieved', { data, evidenceRefs })
          : finish('incomplete', 'evidence_incomplete', { data, evidenceRefs });
      } catch {
        return finish('incomplete', 'service_unavailable');
      }
    };
  }
  return {
    discoverSuite: handler('b2a-discover-suite', false),
    getComparison: handler('b2a-get-comparison', true),
  };
}
