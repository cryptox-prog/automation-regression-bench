# Domain contracts v1

The source of record is `src/domain.ts`. The standalone runner accepts the same scenario definition that the editor saves. User-entered labels resolve to Jira identities through the authorized environment catalogue.

| Contract | Persisted fields and invariants |
|---|---|
| Environment | Schema, cloud/project/type IDs, project key, scoped Review field ID, automation account ID, status/priority/option labels and IDs, allowed configuration references. |
| Scenario | Schema, stable scenario ID, immutable version UUID, saved time, title, verified initial values, one or two ordered edits. |
| Starting state | Jira IDs for Status, Priority and Review, with Due date blank. Jira supplies the default initial Status. The declared Status is checked after creation. |
| Edit | Set Due date to an ISO date or Review to a configured option ID. The new value must differ from the verified pre-edit state. |
| Checkpoint | Minimum observation age and deadline in seconds. Literal equals and does-not-equal assertions, required automation changes, forbidden automation changes. The final checkpoint has at least one terminal assertion. |
| Configuration | Label and SHA-256 of a named reference export, operator attestation and confirmation time. The engine's input identifies the reference file and the person who started the run. It has no live-rule hash. |
| Run | UUID, owner, project, timestamp, immutable scenario version and configuration snapshot. Creation and each edit have separate immutable claims and results. |
| Fixture | Jira issue ID and key plus run-specific summary and label, project ID and work type. The identity is checked on every read. |
| Native observation | Issue status and values, bounded complete changelog with stable event IDs and actor class, time of capture and HTTP statuses. Tracked changes must reconcile forward from the preceding checkpoint. Raw private account IDs are omitted from displayed evidence. |
| Classification | `observed-pass`, `assertion-failure`, `inconclusive`, `initial-state-mismatch`, or `infrastructure-failure`. Must include reason and terminal time. |

A pass requires complete evidence, exactly one attributable initiating history change, matching tracked state and history, any required effects, no captured forbidden effect and passing assertions at the declared checkpoint. An explicit forbidden effect can fail early. Missing required evidence, unexpected tracked changes, inconsistent state/history or an expired observation cannot pass. A rule completing after the deadline and a hidden or non-changelog effect are outside observed coverage. The bounded negative control relies on a complete available history plus the stable checkpoint state. It has no permanent quiescence guarantee.

Fixture setup has a 12-second initial settle period. The actual seed is verified and a second read precedes the initiating mutation. A different observed seed or unexpected setup changes stop execution before the initiating edit. This catches the tested field effects. Jira's audit remains necessary to identify rule-level execution or actions without field changes. One mutation claim wins, Jira's call is never deliberately retried, and immutable terminal evidence freezes the result.
