# B2B live setup

10 December 2026. Target `one-atlas-yeam.atlassian.net`. Explicit user authorization covered B2B Development registration, deployment, installation with four Graph scopes, and the three primary persisted queries.

| Operation | Observed outcome |
|---|---|
| Forge authentication | Forge CLI 16.0.0 `whoami` succeeded with the configured Forge operator on the approved network path. |
| App registration | Forge registered **B2B Native Graph Probe** in the existing Developer Space and created its standard environments. |
| Probe configuration | The encrypted Development variable was set with one approved operator binding and no fixture data. |
| Forge lint | No issues found. |
| Persisted registration endpoint | `POST /gateway/api/twg/cypher-queries` returned HTTP 401 for `b2b-issue-team` at 2026-12-10T13:58:54.123Z with the supplied Forge credential. No query key returned. The two other definitions were not submitted with the rejected authentication. Signed-in TWG Labs is the next registration path. |
| Forge deploy | Development version **2.0.0** deployed successfully. Packaging, upload, and manifest validation completed. |
| Jira install | Forge completed installation on the approved site and listed all four scopes: `read:graph:issue:jira`, `read:graph:team:atlassian`, `read:graph:space:confluence`, and `read:graph:page:confluence`. Effective grants still require Connected apps or runtime verification. |
| Cross-product CLI advisory | Forge recommended installing on Confluence because the manifest spans products. The authorized Jira install succeeded. No additional product installation was performed. The Jira-only Graph read must be tested first. |

No test records or native links were created. No automation ran. P1.1 and the existing Forge installs were untouched.

## Read-only fixture preflight

The B2B Jira Development installation was listed as up to date on the approved site. The documented tenant lookup and the Jira REST metadata lookup for `MOBL` each returned HTTP 200. The public Automation REST rule summary endpoint returned HTTP 401 with the available Jira credential. The Jira project's internal identifier was retained in private operator context. These calls did not modify settings, records or rules. An authenticated read-only rule inventory is still needed before fixture writes.

## Persisted query smoke-test configuration

The three saved query keys were supplied in the ignored local configuration. All passed UUID shape and uniqueness checks. Forge accepted the encrypted Development binding. The probe requests the persisted Jira-to-team traversal against a reserved synthetic no-match source. The other two keys are configured for the eventual connected test. The configuration and evidence contain no authored Jira fixture. Six local tests passed and the browser bundle rebuilt.

Forge lint passed and Development **2.4.0** deployed successfully. Signed-in smoke test pending.

The first 2.4.0 browser smoke attempt was blocked before invocation. Jira displayed the app heading, but the browser operator could not see the probe controls after reloading or opening the sidebar entry. The local built HTML matched its source and contained both selectors, the run button, and the synthetic no-match option. Forge still listed the Jira Development installation as up to date (major version 2). No smoke-test Graph receipt was produced, and the cause of the rendering issue is unverified.

## Forge frame DNS diagnosis

The Firefox screenshot shows `dnsNotFound` for the Forge iframe document on `*.cdn.prod.atlassian-dev.net`. Local system lookup and ordinary curl reproduced DNS failure for the exact host. Public DNS returned status 0 with two DNS answers. A one-request curl address override reached the host over HTTPS and received HTTP 422 at the unsigned root. This confirms transport reachability once DNS resolves. No signed frame URL was used. The specific cause of system DNS failure and signed-in frame recovery are still unverified.

P1.1 tracked a comparable blank frame and recovered first through a reload of its Custom UI diagnostic, then successfully ran its migrated Custom UI project page. B2A recorded a recurring handshake problem on its original site. Those historical receipts did not establish DNS as their cause. Atlassian documents that the Forge CDN domain may need to be allowed. [Atlassian app access](https://support.atlassian.com/organization-administration/docs/installing-and-managing-app-access/)

### Browser recovery · 11 December 2026 IST

The user reported that the B2B Jira probe loaded on a later attempt after an estimated wait of a few hours. The exact recovery time and any intervening browser or network changes were not reported. This establishes that the earlier launch failure cleared on a later attempt. It does not establish why DNS recovered or whether waiting alone resolved it. No persisted-query receipt was reported yet.

### First persisted no-match receipt · 11 December 2026 IST

At 12:01:16.559 IST, the no-match probe returned a first-page `issueTeam` receipt with HTTP 200 and two GraphQL errors. Row count and continuation were null. Authorization was indeterminate, completeness was unknown, and review stayed in `context-needs-verification`. This shows the request returned a GraphQL envelope. It does not establish successful execution or an empty result.

Development 2.5.0 deployed after a clean Forge lint and six passing local tests. The signed-in synthetic no-match control now exposes bounded diagnostic code and message fields for its first hop. Ordinary fixture traversal receipts still expose only normalized errors.

### Persisted error detail · 11 December 2026 IST

The 12:04:19.403 IST retest returned `Field not found: [ari]` and a non-null propagation error at `/graphStore/cypherQueryV2`. No result or page metadata was returned. The original definition used ARI both in the starting object match and as a sort property on the returned node. The revised definitions retain the documented ARI predicate and remove the extra ordering. The revised definitions need new registrations and a runtime retest before the hypothesis can be confirmed.

The signed-in browser operator verified all three v2 definitions in TWG Labs under **B2B Native Graph Probe**. Each registration declared a required ARI parameter named `id`. The operator left the key panels open for private transfer. The original definitions were retained, and the optional project fallback was untouched. No fixtures were created and no automation was executed. Runtime verification awaits the replacement keys.

Forge accepted the encrypted Development configuration containing the three privately supplied v2 query keys. The keys were distinct and passed UUID shape validation. Forge lint passed and Development **2.6.0** deployed successfully. The synthetic no-match runtime retest remains pending.

### Revised persisted query passed

On 11 December 2026 IST, after the Development 2.6.0 deployment, the user reported the synthetic no-match `issueTeam` page-one receipt. HTTP 200, outcome `ok`, zero GraphQL errors, zero rows, and `hasNextPage: false`. The supplied receipt has no exact timestamp or independent version marker. It establishes successful app-owned persisted query execution and terminal pagination metadata for the reserved synthetic non-record. It does not exercise subsequent pages or establish that any real relationship is present or absent.
