# B2B TWG Labs and Jira probe observations

10 December 2026, site `one-atlas-yeam.atlassian.net`. The browser operator verified these entries in TWG Labs Saved queries under **B2B Native Graph Probe**.

| Definition | Verified saved (IST) |
|---|---|
| `b2b-issue-team` | 20:05:23 |
| `b2b-team-space` | 20:09:22 |
| `b2b-space-page` | 20:10:16 |

The initial team-space attempt appended text from the preceding query and was rejected by validation. The operator cleared the editor, verified the exact definition and saved it. A synthetic sample ARI was unnecessary. The Saved queries list did not show a version or content hash. The query keys were not transferred.

The Jira UI loaded, but echo, the GraphQL error control and the catalog all displayed “Forge invocation failed. Capture the native app message and time.” No consent prompt appeared. Forge Development logs show the resolver's initialization failed in `src/index.js` with a TypeError when invoking the imported resolver namespace as a constructor. The three failures were logged at 14:31:17.762Z, 14:31:52.242Z and 14:41:10.975Z. The failed invocations produced no Graph response. This records a Forge failure before the Graph SDK call.

## Resolver fix

Forge lint passed and Development **2.1.0** deployed successfully with the same manifest scopes. The resolver now uses the named `makeResolver` export and the SDK uses the named `asUser` export. A local import verified the handler export, and five adapter tests passed, including preserving Forge's authentication challenge for the consent flow. A signed-in browser retest remains pending.

## Development 2.1.0 echo retest

The browser started Graph echo at 20:38:08.281 IST (15:08:08.281Z). The app returned a receipt stamped 15:08:17.163Z with HTTP 200, `graphql-error`, one GraphQL error and `echoMatched: false`. This confirms the signed-in Forge resolver reached the GraphQL endpoint and received an error envelope. Successful Graph access and its failure cause remain unverified. The validation and catalog probes were skipped on this pass.

Development **2.2.0** deployed successfully after five local tests and a clean Forge lint. The fixed-input echo now exposes bounded error diagnostics only inside the approved Jira probe. Native retest pending.

## Development 2.2.0 operation-name rejection

The browser reported HTTP 200, `graphql-error`, and one error for each probe. Echo at 20:47:18.567 IST did not match, the deliberate validation test at 21:12:42.797 IST did not establish schema validation, and the catalog at 21:13:05.819 IST returned no fields. The echo diagnostic had a null code and reported that the operation name must have a company prefix of at least three characters and an operation of at least four characters, separated by an underscore, up to 100 characters total. This was a request-format failure. The fixtures and settings remained untouched.

Development **2.3.0** deployed with explicit GraphQL operation names for all probe and traversal requests. Forge lint and six local tests passed. The runtime retest is pending.

## Successful signed-in Graph probe

On 10 December 2026 the signed-in browser operator opened the Jira app on `one-atlas-yeam.atlassian.net` and observed the following responses. Forge had deployed Development 2.3.0. The probe UI did not display its version, so these browser receipts do not independently identify the running version.

| Operation | Receipt time (IST, UTC+05:30) | HTTP | Outcome | Errors | Detail |
|---|---|---|---|---|---|
| Graph echo | 22:50:31.459 | 200 | ok | 0 | `echoMatched: true` |
| GraphQL validation error control | 22:51:21.339 | 200 | graphql-error | 1 | Deliberately invalid query returned a GraphQL error. |
| Graph query catalog | 22:51:27.558 | 200 | ok | 0 | Both `spacesByAtlassianTeam` and `customQuery` were listed. |

This establishes native user-context Teamwork Graph access from the Jira-installed probe, GraphQL error handling on HTTP 200, and runtime schema visibility. Curated and app-owned query execution, relation hydration, pagination, and permission filtering remain untested. Fixtures and settings were untouched.
