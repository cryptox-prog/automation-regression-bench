# P1.2 independent native acceptance

Judge-side browser operator receipt supplied December 12, 2026. Production 3.0.0 ran in the new ARBJ project on `jasonevans0071.atlassian.net` (Jira Free). The operator reported completing fresh environment setup and authoring the two-case pinned suite. The same suite ran E then C under both revisions.

| Revision | Run ID | Export SHA-256 | Counts |
|---|---|---|---|
| Guarded-on | `4aaadf27-9ab9-4b84-95d1-65701589be6e` | `4899d8badaecdc97a5077f20ed87a2544e6f0575b835d33b0143ce37b7ebdc95` | 2 pass, 0 fail, 0 unresolved |
| Baseline-on | `da234c09-25fe-4378-9add-2373373c73b3` | `c68098ea374822cd3411055c5e2ce0e5c8f1a265d38e2afa92aaa0e4b02ba6ab` | 1 pass, 1 fail, 0 unresolved |

Pinned suite `db88db11-472a-4982-a4db-145dc239e8d3`, E `7e857a3a-47da-4919-9e7c-98257d57bd5a`, C `e6043143-1290-47db-a695-d3a7ec259e07`. Bench reported compatible runs with identical pins, E as `observed-regression` and C as `unchanged-pass`.

| Fixture | Case | Bench outcome | Final Status / Review / Priority |
|---|---|---|---|
| ARBJ-2 | Guarded E | observed-pass | To Do / Pending / Low |
| ARBJ-3 | Guarded C | observed-pass | To Do / Accepted / Medium |
| ARBJ-4 | Baseline E | assertion-failure | Done / Pending / Low |
| ARBJ-5 | Baseline C | observed-pass | To Do / Accepted / Medium |

The operator independently inspected all four histories in Jira. Only ARBJ-4 showed the Automation for Jira transition from To Do to Done. Guarded E showed the initiator’s Medium-to-Low edit. The C control changed Review to Accepted without changing Priority or status.

The operator removed only **Review equals Accepted** from R2 for baseline and restored and published it after the run. R2 was verified enabled, ARBJ-only, using Automation for Jira and allowing flow triggers. The sample project and Jira Free subscription were untouched. The export fingerprints identify operator-attested references. The app did not validate the active rules against those exports.
