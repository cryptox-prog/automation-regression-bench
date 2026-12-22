# B2B Graph adapter contract

The Forge resolver confirms the trusted runtime account is an approved B2B operator and binds `api.asUser().requestTeamworkGraph`. It supplies the adapter with a request function, synthetic fixture configuration, fixture alias and query mode. The adapter has no dependency on the regression engine. It knows zero automation rules and uses read-only Graph queries.

| Output | Meaning |
|---|---|
| `source` | Configured Jira fixture ARI, object type and alias. The input ARI alone is insufficient evidence of Graph visibility. |
| `origin`, `mode` | Native Teamwork Graph and curated-team-space, persisted-team-space, or optional project-space traversal. |
| `candidates[]` | Each visible allowlisted page reference, ordered relationship path and `authority: unverified`. Labels are operator-assigned fixture aliases. An ARI binds a reference to the separately opened native record. |
| `teams[]` | Team references observed on the assigned-work-item relationship. These are routing context. Approval authority is unverified. |
| `retrievedAt` | UTC probe start timestamp. Index freshness remains unknown. |
| `completeness`, `uncertainty[]` | `bounded-visible-results`, `partial` or `unknown` with hop-specific causes. Even a terminal cursor covers only the returned visible set. |
| `authorization` | `visible-to-invoking-user` for observed page candidates, `explicit-denial` for a recognized denial, or `indeterminate` for ambiguous outcomes including empty rows. This is observation-level, without introspection of the user's full grants. |
| `receipts[]` | Operation, page number, HTTP status, normalized outcome, error count, row count and continuation flag. GraphQL errors on HTTP 200 invalidate that page. Traversal receipts exclude cursors, raw bodies and raw error strings. The fixed-input echo control can display bounded GraphQL error text to the signed-in approved operator for diagnosis. Redact identifiers before transferring any echo evidence. |

The preferred path traverses `AtlassianTeam → JiraWorkItem` in reverse, then `AtlassianTeam → ConfluenceSpace → ConfluencePage` forward. The project fallback reverses the issue-membership and Confluence-to-Jira edges and keeps reviewer attribution unknown. Both use configured, app-owned query keys. The curated team-space variant exercises the same middle hop through `spacesByAtlassianTeam`. All queries bind ARIs as variables. Result filtering in the probe restricts display to explicitly seeded objects, even if an authorized Graph result contains additional ones.

Connection reads follow `hasNextPage` even when a page has zero rows. Each hop has a maximum of eight requests at one row per page for controlled pagination. Invalid, missing or repeated cursors make the hop uncertain. A recognized denial suppresses candidates and team outputs. Other partial results remain contextual and cannot activate the example mapping. The resolver uses explicit fixture aliases and accepts neither arbitrary ARIs nor GraphQL from the browser.

The review example uses a predefined synthetic B2B-R1 mapping. It requires the user to open the source page, verify current approval/version and explicitly confirm. Confirmation re-queries the same context and checks the policy path. The five-minute UI age limit is an experiment setting. It does not measure indexing delay. The confirmation is ephemeral and records a user attestation, so it does not validate approval metadata or the Confluence version independently.

For main-app integration, call an equivalent user-context adapter from the review surface as an optional read. Persist a policy binding only after implementing source/version retrieval, reviewer authorization and current visibility checks for later display. Keep mapping and native execution separate. Missing or denied Graph context leaves normal suite selection, native execution and observed classifications available. No external endpoint, Rovo tool, MCP consumer, graph ingestion, external fetch, or app-level Graph cache is present in B2B. [Forge Graph API](https://developer.atlassian.com/platform/teamwork-graph/call-the-teamwork-graph-api/) · [Persisted connections](https://developer.atlassian.com/platform/teamwork-graph/persisted-cypher-queries/)
