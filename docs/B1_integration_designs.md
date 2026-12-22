# B1 — Integrated technical designs
**8 December 2026 | Proposed contracts and native verification plan; not implemented**

## 0. Source of truth and architecture

P1 architecture/domain/vertical-slice reports are the baseline. Existing runner verified against seven native Forge/REST pairs, not independently rerun here. P1.1 is in progress. The following interfaces are proposals, not claims about source files currently present. Preserve signed-in user Jira access, immutable run and mutation claims, seed verification, bounded observation, original-owner/current-project run access, no duplicate write on ambiguity and all five terminal classifications. See P1_domain_contracts.md. Do not rewrite the execution engine in a bonus work package.

```mermaid
flowchart TD
  U[Jira project page: admin supervises] --> S[Authorization + installation-local services]
  A[Native Rovo agent] --> T[Forge action handlers]
  M[Rovo Studio or external MCP client] --> T
  T --> S
  S --> R[Read models: suites, revision diff, coverage, evidence]
  U --> E[Existing native engine + mutation journal]
  E --> J[Jira issue REST asUser]
  E --> K[Forge KVS immutable receipts]
  K --> R
  U --> G[Graph context adapter asUser]
  G --> TWG[Teamwork Graph API]
  G --> P[Policy/reviewer context in Jira UI]
  P --> U
```

One service library in same Forge app, no remote backend. UI resolvers and action functions use explicit principal, install-local storage, domain validators. Read models must never acquire mutation capabilities. Do not expose any graph-derived result to external MCP clients until explicit policy permits egress; simplest design keeps graph in UI and does not feed graph payloads to shared external action handlers. Rovo may use approved separately supplied policy snippets in the Jira workspace; cross-app agent access is not automatic. Graph has its own scope/consent check; do not assume it grants Jira fixture mutation rights. No graph data needed to run or classify a test. No model-in-the-loop engine.

### 0.1 Proposed data contracts

- `SuiteVersion`: `suiteId`, `versionId`, immutable ordered `scenarioVersionIds`, `environmentVersionId`, createdAt, owner, optional approved policy anchors. `EnvironmentVersion`: validated site/project/type/status/field/option IDs, automation actor, attested scope, expiry and safe mode. No `P10_ENVIRONMENT` required at production install. Keep compatibility with P1.1, migrate only via W0.
- `ExportRevision`: revisionId, SHA256, format/version, parseStatus, sanitized normalized rule list, import timestamp, independent operator attestation for run. Default discard raw export after parsing/hashing; limit bytes, reject secrets, unknown fields/expressions marked unsupported. Never use exporter contents as instructions. Do not fetch URLs from exports.
- `RuleNode` stable key only if reliable rule ID; ordered child paths; typed trigger, condition, branch, action, unknown component and path; read/write field IDs, project scope, enabled flag, referenced automation trigger settings, provenance pointers. Ambiguous matching requires admin resolution. Compare known semantics not label order; preserve order where meaningful, treat reorder as change unless proven commutative. Strip volatile timestamps only with parser tests. Smart value expressions remain opaque unless specific supported parser exists.
- `ChangeSet`: revision pair, change IDs, rule/path, before/after sanitized values, kind, confidence, unresolved node list. Local dependency graph (NOT TWG): edges rule reads/writes field, trigger dependency, scenario covers condition branch, effect. Infer candidate dependency if write→trigger/read with compatible scope, record provenance. Cycles, global branches, unknown smart values widen selection to all potentially relevant scenarios; never imply exact causal chain.
- `CoverageReport`: denominator = supported static obligations for chosen revisions (trigger × identified guard branch / assertion effect), numerator = explicitly mapped and supported scenario evidence; separate authored vs executed vs observed effect and unknown/unsupported. Do not claim rule-level execution/branch coverage from history. Candidate test selection is union of directly changed obligations, transitive conservative dependencies, unchanged controls and unknown safety set. `no impact found` not proof safe. Example guard removal makes Pending/Accepted obligations and downstream status relevant; include review-only unchanged control; invalid seed separate quality test.
- `Comparison`: pinned baseline/candidate batch IDs, suite version, compatible environment versions, scenario rows and five classifications with transitions and evidence IDs; distinguish incomparable version/identity/attestation, unknown or incomplete. `observed-pass→assertion-failure` = witnessed regression; no automatic causal conclusion. `Evidence`: run ID, immutable version, attested config ref/hash, fixture ID/key and safe link, HTTP outcomes, ordered observed history events with actor class and capture bounds, expected/observed/reason, source record anchor; omit raw account IDs. Preserve infrastructure/initial-state failures as distinct.
- `ReviewContext`: changeRequest issue ID/ARI, approved mappings from policy requirement IDs to relevant field/guard obligations, graph source ARIs, relationship path, retrievedAt and completeness; no claim that real delivery work item is fixture. `Proposal`: independently drafted initial/edits/checkpoint/expectations, source refs, rationale and assumptions, missing IDs/constraints, deterministic validation errors, owner confirmation required. No AI-written version is approved by default.

## 1. Agents — qualifying native modules and workflows

[Rovo agent reference](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/) documents prompt, actions, conversation starters, optional Preview skills, Chat and Automation entry points. [Action reference](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/) documents `action` (not `rovo:action` in actual manifest), scalar input types string/integer/number/boolean, JSON or text output, payload and context arguments, 5 MB ceiling, GET/CREATE/UPDATE/DELETE/TRIGGER. Automation-triggered agents do not invoke mutating verbs. [Rovo agentConnector](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent-connector/) is externally hosted agent integration into Jira, not necessary to qualify. Avoid extra remote hosting/identity/LLM burden. [Rovo skill](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-skill/) Preview optional task playbooks; start with one native agent prompt, add only if it improves reuse. Rules explicitly allow native `rovo:agent` alone as module route; real actions make it competitive. Do not claim Jira assignment of native agent as external agent connector capability. [Bridge rovo API](https://developer.atlassian.com/platform/forge/apis-reference/ui-api-bridge/rovo/) optional UI launcher; sidebar agent is adequate, test launcher separately. [Organizer staff confirmation Nov 11](https://community.developer.atlassian.com/t/codegeist-2026-will-judges-test-sites-have-rovo-enabled-and-is-the-forge-llm-module-available-on-them/103823) confirms Rovo-enabled judging demo sites. Still check tenant visibility, Rovo credits/limits, account permissions and installation. No Forge LLM required.

### 1.1 Workflow A: requirements-to-executable test authoring

User: Jira automation maintainer entering “A Pending review must not become Done when due date changes; accepted work may complete. Priority still lowers.” The requirement is independent of current export. Agent calls environment/catalogue tool to obtain valid values and P1-supported inputs, retrieves suite/coverage, identifies missing branch or contradictory expectations, asks whether blank due date and 60s bound are intended. Proposes both seed/trigger and positive/negative assertion; validates with deterministic `validate-scenario-draft`. Outputs machine-readable draft and source requirement references; UI accepts copy/paste JSON or prefill via validated draft import; explicit human approval creates immutable version. No assumption of native structured agent→UI handoff. If no policy/expected outcome, ask instead of copying current rule into its own oracle. If unknown field or unsupported edit, label and refuse execution. Demonstrate creating novel case from a wording not in canned prompt, correcting one invalid value and running it via UI. Baseline: deterministic form validates and saves; cannot negotiate natural language ambiguity or suggest contrasted expectations without predefined template. Compare hands-on time, correctness of draft and review corrections against form alone, not against a weak manual strawman.

### 1.2 Workflow B: coverage gaps and change review

User provides baseline/candidate revision IDs and approved suite version; agent calls semantic diff, test selection and coverage tools. It identifies removal of Review guard, checks branch/effect obligations and whether Pending case exists. In a second suite missing Pending, agent proposes test that exposes regression (not a tautological assertion matching current candidate); recommends Accepted and Review-only controls, explains unsupported smart-value and unknown effects. If change request includes independently reviewed policy, cite it; else ask for intent. Deterministic UI owns exact diff, dependency selection, obligation counts, candidate IDs. Agent adds prioritization under stated release window, eliciting intent, suggesting executable examples and explaining tradeoffs, never overriding conservative selection. Demo two revisions and a different case/unknown component, not static narration.

### 1.3 Workflow C: regression investigator and release recommendation

User: “Why did this candidate fail when the baseline passed, can we promote?” Agent first pins comparison ID, fetches run A both revisions and evidence event IDs, checks same scenario version/environment mapping, compares expected To Do to observed Done/Pending and actual automation actor history. Calls diff for changed guard. Reports observed fact vs plausible hypothesis vs unverified attribution; recommends human inspect native rule audit, restore intended guard if confirmed, rerun same test and controls. If incomplete evidence or incompatible config, explicitly abstain and advise further checks. No rule writes, no claim of root cause; no autonomous promote. UI already shows exact transition and evidence; agent handles iterative investigation, alternate explanations and next actions across evidence, including user question about a control or invalid seed. Demo follow-up about a different run and ask about an absent run ID; correct refusal matters. Benchmark blind expected findings against UI-only reviewer, evidence precision and unsupported causal claims.

### 1.4 Optional fourth workflow: review brief at work-item handoff

Reviewer asks on a Jira change ticket for an evidence-grounded hold/review brief. App maps ticket to comparison via explicit user binding, fetches receipt, selection gaps and freshness. Agent drafts a change-review comment with cited IDs and review steps, but does not post; user manually posts if appropriate. “Observed checks pass” never “all safe.” If graph UI already exposes policy/team context, user can provide approved excerpts or link, not copy private graph records into external clients. Automation-triggered GET-only invocation is possible per docs, but optional and only on a separate review workflow, never inside the automation under test. Verify actor/context before using it; default fail closed on missing signed-in owner. No new automation required for eligibility.

## 2. Shared actions and MCP design

Use one `action` declaration/function per tool; reference same keys from `rovo:agent.actions` and `rovo:mcp.tools`. The manifest supports one MCP module, at most 50 actions, keys shorter than 64 characters, server name ≤30. [MCP module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) (Preview, updated Nov 24). Use no external network/remote for these actions. Manifest excerpt (merge into actual manifest; all listed actions generated from table; sample shows two full declarations, not deployable alone):

```yaml
app:
  # preserve actual app.id and runtime
  rovo:
    tag: arbench
    description: Review Jira automation regression suites and evidence
    keywords: [automation, regression, coverage, evidence]
modules:
  rovo:agent:
    - key: bench-review-agent
      name: Automation Bench Reviewer
      description: Draft test cases and investigate observed regressions
      prompt: resource:agent-prompts;review.txt
      conversationStarters:
        - Draft a test from my acceptance requirement
        - Find gaps for a revision change
        - Investigate a failed comparison
      actions: [bench-get-environment, bench-list-suites, bench-get-suite, bench-diff, bench-coverage, bench-select-tests, bench-get-comparison, bench-get-run-evidence, bench-validate-draft]
  rovo:mcp:
    - key: bench-mcp
      name: Automation Regression Bench
      tools: [bench-get-environment, bench-list-suites, bench-get-suite, bench-diff, bench-coverage, bench-select-tests, bench-get-comparison, bench-get-run-evidence, bench-validate-draft]
  action:
    - key: bench-get-comparison
      name: Get regression comparison
      function: get-comparison
      actionVerb: GET
      description: Read the pinned revision comparison and evidence links, never initiate tests.
      inputs:
        projectKey:
          title: Project key
          type: string
          required: true
          description: Authorized Bench project key
        comparisonId:
          title: Comparison ID
          type: string
          required: true
          description: Exact immutable comparison ID
    - key: bench-list-suites
      name: List regression suites
      function: list-suites
      actionVerb: GET
      description: List accessible immutable suite versions with latest comparison IDs.
      inputs:
        projectKey:
          title: Project key
          type: string
          required: true
          description: Authorized Bench project key
        cursor:
          title: Cursor
          type: string
          required: false
          description: Opaque continuation cursor from previous response
  function:
    - key: get-comparison
      handler: review-actions.getComparison
    - key: list-suites
      handler: review-actions.listSuites
resources:
  - key: agent-prompts
    path: resources/agent
```

`app.rovo` metadata required Jan 5 2027 for MCP (first day of judging), use now; tag ≤8, description ≤100, combined keywords ≤50. [Manifest metadata](https://developer.atlassian.com/platform/forge/manifest-reference/#rovo-metadata). `forge lint` using current CLI; verify prompt resource syntax and module names. Existing app scopes not given: keep verified minimal Jira REST scopes and `storage:app` (reported), candidate classic `read:jira-work`, `write:jira-work` only as required by endpoint docs, plus `report:personal-data` if reporting required. Do not blindly replace existing granular scopes. [Jira issue API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/), [permissions API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-permissions/), [Forge requestJira](https://developer.atlassian.com/platform/forge/apis-reference/fetch-api-product.requestjira/).

### 2.1 Action contracts (proposed)

All accept required `projectKey:string` (authorized target, not identity); listed remaining inputs scalar, required unless `?`. All GET because no persisted mutation, including pure validation. Cap page size server-side at 20 rows, payload target ≤32 KB; evidence pagination; stable ordering and cursor bound to principal/project/query. No arbitrary JQL, URLs, file uploads, user IDs or raw secret-bearing export. Handler key = tool key minus `bench-` except explicit example; handler names camelCase. Project keys resolve via installation-local registry. `revisionId` and `scenarioVersionId` are app IDs, not caller-supplied proof of existence. `GET` is manifest actionVerb, not HTTP endpoint. Optional `cursor` when response list.

| Action key | Inputs in addition to projectKey | Returned data and reason for use |
|---|---|---|
| bench-get-environment | environmentId:string | allowed field IDs/options, seed/edit limits, attestation status, safe mode, version; author valid test |
| bench-list-suites | cursor?:string | suite/version IDs, title, env ref, latest comparison IDs and times, next cursor; discover actual IDs |
| bench-get-suite | suiteVersionId:string, cursor?:string | immutable scenario versions, declared expectations/checkpoints, policy bindings, next cursor |
| bench-diff | baseRevisionId:string, candidateRevisionId:string, cursor?:string | sanitized change IDs/paths/before-after, parse status/unknown, provenance, next cursor |
| bench-coverage | suiteVersionId:string, revisionId:string, cursor?:string | supported obligations, authored/observed counts, missing branch/effect and unknowns; not rule coverage |
| bench-select-tests | suiteVersionId:string, baseRevisionId:string, candidateRevisionId:string, cursor?:string | selected candidate scenario IDs, reason/path/change ID, mandatory controls, uncertain fallback, omitted candidates with reason |
| bench-get-comparison | comparisonId:string | pinned suite and environments, attestation, base/candidate run IDs, transition summary, completeness, reviewLink; large per-case list capped with separate follow-up via run evidence (add cursor input if needed) |
| bench-get-run-evidence | runId:string, cursor?:string | exact scenario/ref, classification, reason, checkpoints, expected/observed, paged actor-class event IDs, fixture link, freshness, completeness |
| bench-validate-draft | environmentId:string, draftJson:string | parse and validate against current allowlist, normalized safe draft or field/errors; pure validation, no persistence, size/depth bound |

Example common response (illustrative based on P1 case, not actual tool receipt):

```json
{"schemaVersion":1,"status":"ok","data":{"comparisonId":"example-comp","scenarioVersionId":"example-A","transition":"observed-pass -> assertion-failure","expected":{"status":"To Do","review":"Pending"},"observed":{"status":"Done","review":"Pending"},"candidateChangeIds":["example-guard-change"],"causality":"unverified"},"evidenceRefs":[{"kind":"run","id":"example-run"}],"warnings":["Operator-attested reference, not live-rule hash"],"asOf":"2026-12-08T00:00:00Z"}
```

Common `status`: `ok`, `not-found-or-denied`, `invalid-input`, `incomplete`, `unavailable`, `incomparable`; consistent not-found-or-denied prevents ID existence leak. Return `data:null` on deny. `asOf` is retrieval time, distinct from run observedAt; no “latest” pass unless pinned and freshness labeled. Action descriptions explicitly instruct agent to obtain real IDs, cite evidence and not interpret incomplete as safe. Keep references clickable in Jira UI (native issue URL from validated site, app link verified on fresh install); no guessed app URL. Non-owners cannot read evidence under P1. If collaboration added, separate ACL with owner consent/current browse/issue security checks and revocation; until then demo reviewer as run owner, not fake team-wide access.

### 2.2 Authorization and limits

`export async function getComparison(payload, context)` reads principal accountId from trusted Forge context, verified site/install context from platform (exact fields differ by invocation; probe before implementation); do not authorize from LLM payload or issue key. Resolve target by installation KVS and verify cloud/project; `api.asUser().requestJira(route\`/rest/api/3/mypermissions?projectId=${projectId}&permissions=BROWSE_PROJECTS\`)` candidate check (verify actual API and scope), current visible fixture via issue GET; apply existing owner predicate and installation/environment project mapping to every read, before return, including comparison both sides and list projections. Missing identity/user token/consent → deny, no asApp fallback. If action context lacks project, explicit project key only identifies candidate, never permission. Use platform-bound installation KVS namespace; do not create site-independent caches. UI resolver auth and action auth share `Principal` construction, not trusting `getContext()` client data. Tests: owner allowed, colleague denied, different project/site denied, revoked Jira permission denied, guessed ID denied, consent missing, prompt injection as input, huge export/draft, malformed cursor. Log only correlation ID, tool name, result category, latency, version; avoid raw prompts, issue descriptions, graph contents, tokens/account IDs. Inputs untrusted even after agent consent. Source: [cloud app security requirements](https://developer.atlassian.com/platform/marketplace/security-requirements/), [action context docs](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/#writing-your-action).

No `start-run`, `delete-fixture`, `edit-rule`, `deploy`, or generic `requestJira` MCP tool. Current engine is browser-supervised and mutates fixtures after approval; an agent can't safely drive its user-led polling automatically. Provide UI run instructions; only if future genuinely safe need, use separate TRIGGER action with explicit consent, idempotency, authorized environment, write claim and offline identity verification, never mislabel as GET. Not in B1 release. No mutation to existing customer issues by agents.

### 2.3 Judge setup and demo (MCP)

1. Install exact production Forge app using ordinary shared link as admin (org admin if graph scopes present), complete Bench safe environment setup, run A/B/C or seed clearly labeled demo data separately from actual receipts. Capture real comparison ID from UI, use same user as run owner.
2. Open Rovo Studio, create custom agent, add tool(s) from Connected apps → Automation Regression Bench, publish agent, select it and ask for accessible suites, regression of candidate comparison, actual evidence. Confirm it invoked app tools and not generic Jira search via tool trace and safe Forge logs. See [hello world tutorial](https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/) and [Jira reader tutorial](https://developer.atlassian.com/platform/forge/read-jira-issues-with-a-rovo-mcp-tool/).
3. Independent MCP client path: admin.atlassian.com → Apps → Sites → site → Connected apps → this Forge app details → Tools → enable specific read tools. Default external exposure off, per installation. Endpoint `https://mcp.atlassian.com/forge/<appId>` where appId is UUID suffix of manifest app.id. Not RFC's older /v1/forge pattern. Example client command from current tutorial adapted: `claude mcp add --transport http bench-mcp https://mcp.atlassian.com/forge/<appId>` then `/mcp`, OAuth 2.1 browser sign in/site selection/scopes/tools consent. Use permitted client; don't require judges to pay for a specific third-party service; Studio is fallback. Confirm actual advertised names (metadata discovery grouping possible); list tools and run multi-tool sequence. Revoke exposure and test failure. Repeat wrong-user test. Provide exact deployed ID, not placeholder, in actual setup docs.
4. Prompt: “Find the suite for this release, compare its pinned revisions, show the failed case, exact expected/observed values and fixture reference; identify an untested obligation. Do not execute or modify anything.” Show structured tool return, evidence link, denial on fake ID and human follow-up. Optional open-source `skill.md` contains workflow and safe tool use, no embedded IDs/keys; qualifying rule permits but not requires it. Do not claim it is a Forge skill module unless declared and verified.

This is app-owned functionality exposed through Atlassian-managed MCP. Merely calling Atlassian general [Rovo MCP](https://developer.atlassian.com/cloud/rovo-mcp/) `https://mcp.atlassian.com/v2/mcp` or coding through [Forge developer MCP](https://developer.atlassian.com/platform/forge/ai-development-toolkit/forge-mcp/) does not qualify. Separate clients can query ordinary Jira but cannot reconstruct immutable Bench suites, attestation/obligations and comparison without app-specific tools. MCP is strongest when actual release-review agent composes its own task with Bench oracle, not when it parrots chat in a new window.

## 3. Teamwork Graph — connected review, not execution engine

### 3.1 Actual documented surface

[API object catalog](https://developer.atlassian.com/platform/teamwork-graph/api-reference/object-types/overview/), [relationship catalog](https://developer.atlassian.com/platform/teamwork-graph/api-reference/relationship-types/overview/), [scopes](https://developer.atlassian.com/platform/teamwork-graph/scopes/), [limitations](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/) and [changelog](https://developer.atlassian.com/platform/teamwork-graph/changelog/) establish Preview (not EAP-only in current docs), Jira/Confluence installation, organization-admin installation for graph scopes; object-level scopes and per-user visibility. No dedicated manifest module required for read API; use permissions scopes and backend `api.asUser().requestTeamworkGraph`. Admin can toggle individual scopes in Connected apps. Missing intermediate scope/permission yields omitted/empty results, not necessarily error. Do not claim absent relationship solely from empty result. Check GraphQL errors even on 200; handle pagination, incomplete/freshness, allowlisting or authorization errors. No generic arbitrary custom nodes/edges. Prefer no egress; graph docs explicitly describe no-egress policies/controls, so keep content within Atlassian and do not pass graph raw data to third-party MCP. Confirm exact current policies before any graph-derived export. [Preview lifecycle](https://developer.atlassian.com/platform/forge/whats-coming/) supports production Preview but schemas change, no guarantee per-tenant readiness.

| Actual types / supported path | Relevant scope(s) | Product decision, limitations |
|---|---|---|
| `JiraWorkItem` blocks/links/child `JiraWorkItem` | `read:graph:issue:jira` | Related change requests; ordinary Jira REST already returns links, insufficient alone |
| `AtlassianTeam` assigned Jira work item; `AtlassianUser` is in `AtlassianTeam` | `read:graph:team:atlassian`, `read:graph:issue:jira`, optional `read:graph:user:atlassian` | route reviewer to actual team; membership not approval authority |
| `AtlassianTeam` links space entity (`ConfluenceSpace` / `JiraSpace`); `ConfluenceSpace` has `ConfluencePage` | `read:graph:team:atlassian`, `read:graph:space:confluence`, `read:graph:page:confluence`, optional `read:graph:project:jira` | discover relevant policy candidate across products, confirm author/version and explicit human binding; no inferred policy authority |
| `ConfluencePage` / `ConfluenceSpace`, Confluence space links Jira space, related content | above plus project scope as needed | find release policy context; no arbitrary Jira-to-page edge assumption; use catalog and test actual data |
| `JiraWorkItem` impacts `CompassComponent`; team owns component | `read:graph:component:compass` plus issue/team | candidate impacted component owner; only if Compass data exists |
| `JiraWorkItem` links `ExternalCommit`, `ExternalBuild`, `ExternalBranch`, `ExternalFeatureFlag`; `ExternalPullRequest` has commit; repository has PR | `read:graph:commit:external`, `read:graph:build:external`, `read:graph:branch:external`, `read:graph:feature-flag:external`, `read:graph:pull-request:external`, `read:graph:repository:external` as needed | prioritize changed delivery paths; connector must populate edges; never infer direct issue→PR not in catalog |
| `ExternalService`, `ExternalDeployment`, `ExternalDocument`, `ExternalMessage` | `read:graph:service:external`, `read:graph:deployment:external`, `read:graph:document:external`, `read:graph:message:external` | connected external tooling context if supported relationships and permissions; no arbitrary Slack/GitHub contents |
| `AtlassianGoal`, `AtlassianProject` (not JiraSpace), Jira work item tracks project/contributes to goal | `read:graph:goal:atlassian`, `read:graph:project:atlassian` | review prioritization by approved initiative, not required |

### 3.2 Primary graph vertical slice: policy-aware change review

Setup disposable Jira+Confluence demo site; create *separate* Jira change request for rule revision (not execution fixture); assign engineering team via native Team field, link team to Confluence space containing an actual synthetic policy page “Review guard: Pending cannot complete; Accepted may complete on due-date change”. Give page meaningful independently written requirement IDs and current approval information. User selects change issue in Bench, binds revision pair (no live-rule read), and graph discovers team/space/policy candidates. Use real documented edges (not fabricated in private app storage). If team-space edge not materialized, alternate documented path Confluence space links Jira space (probe) or user-to-team then team-space, explicitly label weaker relation; do not claim it implies issue ownership. Baseline REST issue fields/links + user-entered static mapping does not discover team-linked policy in another product; compare same change request with no manual policy link, show graph returns candidate and role. User selects approved policy, explicitly maps requirement to Review field ID/guard branch; deterministic model adds Pending scenario to selected tests (or highlights missing test) and assigns suggested policy-owner review, not writes assignment. Then same suite actually witnesses guard-removal regression; reviewer sees policy source, graph relation path, evidence receipt and review required. Control: different team policy or restricted page; result withheld/unknown, not false coverage. Graph-only removal should alter which policy candidate/reviewer is offered, not native result. No need to retrieve full page body if title/link and user-approved content sufficient; [ConfluencePage](https://developer.atlassian.com/platform/teamwork-graph/api-reference/object-types/ConfluencePage/) documents `content` representation, verify selectable fields before using. Only allowed policy excerpts and approved bindings persisted, reauthorize every display or keep graph context ephemeral.

### 3.3 Exact query plan and execution

Start [curated query catalog](https://developer.atlassian.com/platform/teamwork-graph/curated-queries/) for known paths. New apps cannot use raw `cypherQuery` at runtime despite legacy examples in individual reference pages. [Persisted Cypher](https://developer.atlassian.com/platform/teamwork-graph/persisted-cypher-queries/) register app-owned query by TWG Labs `https://teamwork-graph.atlassian.com/query-builder` (preferred) or `POST https://<site>.atlassian.net/gateway/api/twg/cypher-queries` with appId/name/cypher/paramsSchema. Contributor access required. Query keys scoped to app ID, cannot reuse judge-copy keys from marketplace identity; register each identity; deploy registry, test propagation. Parameter type ARI. Use one hop at a time first, then joined traversal if supported and performant. Candidate Cypher, labels and edge names documented, reverse traversal and Confluence target variant to validate natively:

```cypher
MATCH (team:AtlassianTeam)-[:atlassian_team_assigned_jira_work_item]->(item:JiraWorkItem {ari:$issue})
RETURN team
```
```cypher
MATCH (team:AtlassianTeam {ari:$team})-[:atlassian_team_links_space_entity]->(space:ConfluenceSpace)
RETURN space
```
```cypher
MATCH (space:ConfluenceSpace {ari:$space})-[:confluence_space_has_confluence_page]->(page:ConfluencePage)
RETURN page
```

References: [assigned team](https://developer.atlassian.com/platform/teamwork-graph/api-reference/relationship-types/atlassian-team-assigned-jira-work-item/), [team-space](https://developer.atlassian.com/platform/teamwork-graph/api-reference/relationship-types/atlassian-team-links-space-entity/), [space-page](https://developer.atlassian.com/platform/teamwork-graph/api-reference/relationship-types/confluence-space-has-confluence-page/), [JiraWorkItem properties](https://developer.atlassian.com/platform/teamwork-graph/api-reference/object-types/JiraWorkItem/). ARIs resolved from known product/cloud IDs per object reference/ARI docs and verified in query builder; never guess based on issue key. Query builder plus runtime must show actual seeded object edges. If team linked-space setup unsupported in tenant, stop that path early and test alternative. Optional external connected GitHub/Bitbucket commit context only after native graph path passes.

Backend code sketch, using documented SDK signature and persisted `customQuery` schema; verify GraphQL fragments against actual schema and cursor handling:

```ts
import api from '@forge/api';
const query = `query BenchTeam($queryKey: String!, $queryParams: CypherRequestParams) {
  customQuery(queryKey:$queryKey, queryParams:$queryParams, first:25) {
    edges { node { columns { key value {
      __typename
      ... on CypherQueryResultNode { id data { __typename ... on AtlassianTeam { id displayName } } }
    } } } }
    pageInfo { hasNextPage endCursor }
  }
}`;
const r = await api.asUser().requestTeamworkGraph(query, {
  queryKey: registeredTeamQueryKey, queryParams: { issue: verifiedIssueAri }
});
const result = await r.json(); // enforce auth, check r.ok AND result.errors, pagination, types
```

Use `requestTeamworkGraph` from installed @forge/api; tutorial signature also accepts additional null/options/headers where needed. For space/page query select corresponding documented types/fields, not raw blobs. Page size max25; use `after` cursor, cap total graph results (e.g. 100), mark incomplete; no unrestricted query. [Forge tutorial](https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/). Minimum manifest scopes for three paths = issue/team/confluence space/page, org-admin grant and consent; optional user/project only if alternate query used. If cross-product agent access later needed, use [app compatibility](https://developer.atlassian.com/platform/forge/app-compatibility/) with separate installation/scope experiment; graph consumption from Jira app itself is documented, don't assume arbitrary Confluence REST from Jira-only agent.

### 3.4 Contribution — real possibility but not primary path

[graph:connector reference](https://developer.atlassian.com/platform/forge/manifest-reference/modules/teamwork-graph-connector/), [SDK tutorial](https://developer.atlassian.com/platform/teamwork-graph/build-a-teamwork-graph-connector/), [connector types](https://developer.atlassian.com/platform/teamwork-graph/connector-reference/object-types-connectors/overview/), [mapping](https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/). Standard `atlassian:test`, `atlassian:test-execution`, `atlassian:test-plan`, `atlassian:test-run`, `atlassian:test-status` types exist, but mapping explicitly says test-related connector objects are not currently queryable. Do not use imaginary custom test objects or relationships in query API; don't assume indexed in Search/Chat either. Verify actual target experience before commitment. If ingesting app-owned Bench records (connector docs describe external tools; applicability to same Forge app KVS needs experiment), native SDK `@forge/teamwork-graph` (tutorial stable ≥5.3.1), `graph:connector` with `key`, `name`, `icons`, `objectTypes`, `datasource` configuration, write/read/delete:object:jira, capabilities and auth/ACL model. See [object operations](https://developer.atlassian.com/platform/teamwork-graph/connector-reference/object-operations/overview/) and individual [test execution](https://developer.atlassian.com/platform/teamwork-graph/connector-reference/object-types-connectors/test-execution/), [test run](https://developer.atlassian.com/platform/teamwork-graph/connector-reference/object-types-connectors/test-run/) schemas, not arbitrary property names. Exact SDK operation/version and required fields validate in spike; no implemented connector claim.

Alternative genuine contribution: publish an explicitly opt-in sanitized human-readable regression review **document** (not masquerading tests as documents) with stable URL, title, approved content and association `issueIdOrKeys` to change request; docs map Document to ExternalDocument and show association creates a graph edge. [Document schema](https://developer.atlassian.com/platform/teamwork-graph/connector-reference/object-types-connectors/document/); [query mapping examples](https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/). Could enable Rovo search/review history alongside other connected artifacts if indexed and queryable. This is useful only if independently discoverable after sync and permission correct, not a token document made only for qualification. No duplicate Jira fixture records or fake deployment/builds. Do not send raw private P1 receipts.

Critical ACL: [permissions](https://developer.atlassian.com/platform/teamwork-graph/permissions/) and module docs: no end-user authentication in connector means workspace ACL (`ATLASSIAN_WORKSPACE`) rather than reliable private-user identity mapping. P1 receipts owner-only, so **never** publish them workspace-wide. Only use separately approved synthetic/public-to-workspace review artifact with explicit opt-in, or verify a faithful identity/ACL model first. Declare replication/sync capabilities honestly; support deletion/uninstall, source update, stable IDs and no duplicate records. Admin must connect datasource in Atlassian Administration. If no clear permitted audience, actual retrieval surface or ability to map owner ACL, defer contribution. Graph consumption alone qualifies; no need to risk private data. Connectors add integration setup, documentation, storage and sync burden.

## 4. Native experiments — gates, not tasks claimed completed

All run in disposable dev/demo sites after human approves, preferably separate spike app ID or isolated branch so P1.1 stable. Save exact CLI/SDK version, manifest and deployment receipt, account class, site/project alias, input IDs, output and errors; redact secrets. Then repeat on production shared ID in clean non-contributor site. Timeboxes are proposed max focused effort before choosing alternate path, not guaranteed.

| ID / cap | Experiment | Pass / decision on failure |
|---|---|---|
| R1 / 1–2h | native `rovo:agent` + `action` read one actual owner receipt; inspect context shape, asUser permission check and denial | visible agent, real result and no foreign receipt; if context unavailable do not weaken auth; keep UI and investigate docs |
| M1 / 1–2h | add `rovo:mcp` referencing same action, `app.rovo`; Studio custom agent invokes it; external exposure toggle, OAuth and client discovery | app-owned calls verified, deny other user. Studio sufficient exposure path if external client unavailable; no claim external verified |
| G1 / 2–4h | org-admin shared link, scope grant, echo, curated or persisted user→team query, revoke one scope; register and execute real issue→team→space→page | actual seeded edges and denied control, no raw graph egress; if multi-hop fails test documented alternative; if only Jira data, not competitive graph |
| G2 / 2–3h optional | verify external commit/build connected context, or own KVS→approved document/test ingestion on separate branch, delete and ACL test | must have actual destination/retrieval and safe permissions; otherwise no contributor feature |
| A1 / 2h | five policy prompts including novel case, ambiguous, unsupported field, contradictory expected outcome, injection | valid draft or explicit abstention, no auto-save, evidence ID trace; manual independent oracle |
| A2 / 2h | real regression, unchanged control, incomplete and wrong ID, changed suite version | no false safety/root cause/foreign access; compare with deterministic UI, record tool trace |
| I1 / 2h | production link fresh independent site/admin plus ordinary user, project setup from scratch, native run and comparison | no E1A hardcodes, no token, no contributor access; no unexpected side effects, consent and UI visible |
| I2 / 2h | browser close after claim, rate limit/ambiguous reply, reopen and recovery | no duplicate writes; unknown stays non-pass; actual fixture scope reviewed |
| I3 / 2h | if copy permitted, production judge/marketplace IDs built from same commit, register each graph query, validate MCP endpoints and fresh install | parity, real ticket, both IDs documented; otherwise no marketplace bonus |

## 5. Additional official references and constraints

- [Automation rule management](https://developer.atlassian.com/cloud/automation/rest/api-group-rule-management/) and [manual rule endpoints](https://developer.atlassian.com/cloud/automation/rest/api-group-manual-rules) — earlier E2-B reports Forge/OAuth exclusion; use supported export via UI and attested live revision, not private endpoints. [Import/export](https://support.atlassian.com/cloud-automation/docs/import-and-export-jira-automation-rules/); [audit](https://support.atlassian.com/cloud-automation/docs/view-execution-data-for-a-rule/). No verified supported rule audit retrieval in B1. Recheck actual endpoints in native spike only if justified.
- [Forge KVS](https://developer.atlassian.com/platform/forge/runtime-reference/storage-api/) and [limits](https://developer.atlassian.com/platform/forge/limits-invocation/) — keep bounded discrete observations, not long model calls in resolver; validate current package limits. [Forge privacy](https://developer.atlassian.com/platform/forge/user-privacy-guidelines/) and [logging](https://developer.atlassian.com/platform/forge/logging-guidelines/).
- [Rovo rules](https://codegeist2026.devpost.com/rules), [competition homepage](https://codegeist2026.devpost.com/); [acceptable use](https://www.atlassian.com/legal/acceptable-use-policy). Do not confuse documentation-supported feature with entitlement/native success. Source links are primary documentation except staff forum reply; exact manifest not linted in this research, query keys and actual receipts not generated. The proposed graph integration is credible from catalog but not demonstrated; if gate fails, explicitly omit bonus rather than represent fallback as graph.
