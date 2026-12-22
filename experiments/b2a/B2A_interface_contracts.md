# B2A read interface

| Action key | Inputs | Bounded projection |
|---|---|---|
| `b2a-discover-suite` | `projectKey`, uppercase Jira project key | One suite, its immutable version, scenario count, and pinned comparison IDs |
| `b2a-get-comparison` | `projectKey`, `comparisonId` UUID | One comparison, one pinned scenario version, optional candidate observation, classification and evidence references |

Both manifest consumers reference the same action declarations and the same function exports. The Forge adapter hands the service only the authoritative second action argument and the Forge runtime context. Model inputs and nested payload context cannot supply identity. The principal accepts the documented action `context.accountId` or generic Forge `context.principal.accountId` from the same authoritative second argument. Conflicting values fail closed. The principal also requires `getAppContext().installationAri.installationId`. Deployment configuration binds the allowed installation, project key and numeric project ID and fixture owner. The forged or wrong project key cannot change the Jira request target. The Jira adapter uses `asUser()` to compare `myself` to the trusted account ID and check current project `BROWSE_PROJECTS`. The owner gate is independent of project permission. [Forge action arguments](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/#writing-your-action) · [Forge function context](https://developer.atlassian.com/platform/forge/function-reference/arguments/#context-schema) · [Forge runtime context](https://developer.atlassian.com/platform/forge/runtime-reference/app-context-api/) · [Jira permission check](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-permissions/)

The repository receives `{installationId, accountId, projectKey, projectId}` after authorization. `discoverSuite(scope)` and `getComparison(scope, id)` return `undefined` or `{complete, data, evidenceRefs}`. Each reference contains an immutable `id` and a `kind` of `suite-version` or `run`. The fixture adapter has one suite and two exact-match comparison IDs. The complete synthetic example has the same scenario version on both sides, with `observed-pass` changing to `assertion-failure` and comparison classification `observed-regression`. The incomplete example has no candidate observation and classification `unresolved`. Both illustrate the P1/P1.1 read contracts. Neither requires a Jira test fixture.

| Status | Meaning |
|---|---|
| `ok` | Authorized projection retrieved |
| `invalid` | Required input missing or malformed |
| `denied` | Identity, installation, scope, Jira permission or owner check denied access |
| `missing` | Exact record absent within the authorized scope |
| `incomplete` | Partial evidence, permission unavailable, service unavailable or output exceeded budget |

Every result includes `schemaVersion: 1`, `provenance`, a random `traceId`, `status`, `reason` and `evidenceRefs`. Only retrieved or intentionally partial evidence includes `data`. The serialized application envelope is capped at 8,192 UTF-8 bytes. Oversize responses withhold their entire projection. Logs include the action key, correlation ID, app version, identity-presence flags and limited Jira check outcomes. The logs omit prompts, account and installation IDs, tokens and Jira response bodies.

A P1.1 repository adapter must enforce scope on all looked-up records and both comparison sides, resolve the versions pinned by P1.1, and revalidate restricted issue fixtures under the current Jira user. Build presentation projections from existing repositories and classifications. Where one side cannot be verified, apply P1.1 access and evidence rules before returning any projection. Use installation-local storage and real provenance with append-only P1.1 evidence references. The synthetic fixtures have no export hash, operator attestation, rule audit, or native changelog.
