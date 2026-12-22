# B2B native Teamwork Graph feasibility

**10 December 2026 · Jira deployment and browser handoff**

B2B is ready for a controlled tenant trial. Signed-in native Graph access is confirmed. Cross-product feasibility remains unverified. The isolated Forge source, query definitions, review adapter and browser handoff are in this directory. The isolated app was registered and installed in Jira Development. No test records were created and no automation was run.

| Decision | Status | Evidence required |
|---|---|---|
| Actual native Graph access | Confirmed for echo, schema and one app-owned persisted query | Jira install, signed-in matching echo, validation error on HTTP 200, and live curated/custom field names. The revised Jira-to-team query executed against a synthetic no-match ARI and returned zero rows. Data-bearing execution remains pending. |
| Reproducible cross-product retrieval | Documented path, unverified in the tenant | Two fresh Forge invocations showing the same synthetic issue, team, space and policy via actual native edges, with pagination. |
| Meaningful improvement to the review decision | Controlled hypothesis | Policy discovery changes proposed coverage or reviewer routing compared with the same unlinked Jira issue; comparison with an explicitly maintained mapping. |
| Defensible permission handling | Local controls exercised; platform checks pending | Effective scope grants, disable/restore results, second-user visibility comparison where feasible, and evidence that uncertain results retain the review gate. |
| Credible main-app integration path | Adapter seam implemented; release decision pending | Native observations above plus an installation path for intended users. Graph remains an optional input to review. |

## Documentary findings and local verification

Atlassian documents Preview access using Forge user context, organization-admin installation for apps with Graph scopes and permission-filtered reads. A missing object scope can produce a successful GraphQL response with fewer or zero rows. The local CLI 16.0.0 manifest vocabulary accepts the four names for Jira issues, Atlassian teams, Confluence spaces and pages. Forge accepted the Jira installation with all four requested scopes listed. Effective grants and Confluence visibility remain unverified. The probe pins and locally inspected `@forge/api` 8.6.0, which exposes the required backend method, and uses `@forge/bridge` 7.4.0 for the resolver UI. The official API tutorial did not identify an earliest supported backend package version. B2B therefore verifies the pinned package locally and will verify its runtime behavior on the tenant. [API tutorial](https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/) · [Scopes](https://developer.atlassian.com/platform/teamwork-graph/scopes/) · [Installation requirements](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/)

The documented relationship catalog supports the assigned-team, team-links-space and Confluence-space-has-page edges. The available curated catalog includes `spacesByAtlassianTeam`. B2B uses it for the middle hop and provides a persisted equivalent for comparison. The Jira-to-team and space-to-page queries use app-owned persisted definitions at runtime. Each traversal starts with an operator-verified synthetic fixture and takes an ARI parameter. The probe asks for one row per page to test actual continuation with a small fixture. The optional project path uses the Graph's Confluence-space-to-Jira-space relationship and Jira project membership. It can yield a policy candidate and leaves team attribution unknown. [Curated catalog](https://developer.atlassian.com/platform/teamwork-graph/curated-queries/) · [Relationship catalog](https://developer.atlassian.com/platform/teamwork-graph/api-reference/relationship-types/overview/) · [Persisted Cypher](https://developer.atlassian.com/platform/teamwork-graph/persisted-cypher-queries/)

The build ran with Node 24 and the pinned B2A dependency tree copied into B2B. Offline `npm ci` lacked a cached transitive dependency. Local tests exercised partial data with a GraphQL denial on HTTP 200, empty paginated results, unrelated fixture filtering, bad cursors, malformed responses and expiration before mapping. Those calls used injected responses. [Local verification](evidence/local-validation.txt)

## What Graph could contribute

| Method | Control on the same change request |
|---|---|
| Jira REST issue links and remote links | Start with neither link type pointing to the policy. REST can read links already attached to the issue. Jira's Team field can already support team routing and should be acknowledged when assessing reviewer value. |
| Human-maintained policy mapping | Provide the same exact approved source version and mapping for the issue. It should reproduce coverage and routing after setup. Its maintenance burden comes from authoring and keeping the binding current. |
| Native Graph | Discover a candidate from the native team and space associations without a policy link on the ticket. The user opens the discovered page and confirms B2B-R1 against its approved version. The connected path can explain why the policy surfaced. |

In the scenario the change removes the Review guard before the Done transition on a due-date update. The fixed baseline suite already contains an Accepted positive case. The discovered policy can surface a missing Pending case that expects To Do to remain unchanged and make the Accepted case relevant as a positive control. The team is a reviewer-routing suggestion. A person still verifies policy authority and confirms the proposed mapping. The synthetic B2B UI uses predefined scenarios and produces a review recommendation without executing or editing the live rule. Until G07 is observed, the comparison is a design and yields no measured improvement.

An approved policy mapping may be as effective as Graph for a known, maintained source. Graph earns its place if the native path surfaces relevant cross-product context without pre-entering the per-issue association, reproduces for permitted users, and improves the review enough to justify the admin install. The source setup in this probe includes a synthetic fixture allowlist and a predefined requirement, so it measures discovery of a known candidate under controlled conditions. General policy ranking and binding persistence remain proposed.

## Native observations

The signed-in browser operator confirmed Jira and Confluence access on the same demo site, a native Confluence space control on a team profile, access to Connected apps as an organization admin, and TWG Labs with the correct site selected. The app was absent from the installation inventory and the later MOBL layout check confirmed the native Team field. Query submission and execution were outside this preflight. The CSV records this UI receipt separately from pending native API and installation cases. Forge deployed and installed B2B Development 2.0.0 in Jira. The registration endpoint returned HTTP 401 for the supplied Forge credential. The signed-in operator verified all three primary persisted definitions in TWG Labs Saved queries under B2B. Runtime query execution remains pending. The first browser calls failed in the Forge resolver before reaching Teamwork Graph. Development 2.1.0 reached GraphQL in a signed-in echo retest and received HTTP 200 with one GraphQL error. Echo did not match. Development 2.2.0 surfaced the Graph service’s operation-name requirement. The corrected deployment was followed by a matching echo, the expected validation error on HTTP 200, and a live catalog listing both Graph query fields. The browser UI supplied no version marker. These receipts establish native connectivity and schema visibility. Data-bearing curated and persisted executions remain pending. [Registration and initial probes](evidence/browser-registration-2026-12-10.md) Forge suggested an additional Confluence install, which remains pending evidence that Jira-only Graph access needs it. MOBL fixture writes are on hold because the browser operator saw enabled project and multi-space flows and could not verify their trigger coverage. The release decision remains open. [Live setup](evidence/live-setup-2026-12-10.md) · [Browser preflight](evidence/browser-preflight-2026-12-10.md)

If both consumption paths fail, leave Graph out of release review while retaining ordinary testing. Revisit Graph contribution only if there is an approved, independently discoverable review document with a faithful source ACL and a demonstrated downstream consumer. Atlassian's ingestion mapping currently excludes test-related types from API queries. B2B has no ingestion implementation. [Queryable ingested objects](https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/) · [Connector permissions](https://developer.atlassian.com/platform/teamwork-graph/permissions/)

The revised app-owned Jira-to-team query passed the signed-in no-match smoke test after removing the extra ARI sort. The result was HTTP 200 with zero errors and a terminal empty first page. A second cursor page and all data-bearing relationship and permission controls still require an approved fixture project. MOBL remains on hold. [Runtime receipt](evidence/live-setup-2026-12-10.md)


## Current-site closeout

The browser operator inspected all 25 existing Jira projects and found no approved disposable fixture project. View-only inspection confirmed a global enabled work-item-created trigger. Its Employee Transfer request-type condition appears to exclude ordinary Tasks from the subtask action, but the creation event could still reach the trigger. This fails the experiment's automation constraint. Fixture work on this site is closed as blocked. [Browser safety evidence](evidence/browser-preflight-2026-12-10.md)

| Decision | Current conclusion |
|---|---|
| Native Graph access | Yes. Signed-in Forge echo and catalog succeeded. The revised app-owned persisted Jira-to-team query returned a terminal zero-row response for a synthetic non-record. |
| Reproducible cross-product retrieval | Unverified. No data-bearing relationship or continuation page was exercised. |
| Review decision improvement | Unverified. The controlled decision and REST/manual comparisons are specified. The connected source discovery and user-confirmed mapping remain untested in the tenant. |
| Permission handling | Local error handling and conservative empty-result behavior were exercised. Native scope revocation and second-account restricted-content checks remain unverified. |
| Main application integration path | The optional adapter seam is technically plausible. Keep main-app integration gated on data-bearing and authorization proof. |

The existing browser and Forge receipts close the access spike. Further native work requires an explicitly approved disposable Jira + Confluence environment with verified automation safety and authorized fixture creation. The demo-site B2B installation and saved queries remain available for reference.
