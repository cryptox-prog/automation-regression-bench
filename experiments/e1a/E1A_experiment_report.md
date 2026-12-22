# E1-A Jira automation behavioral analysis

**Decision: No-go for advancing C02 as a state-space search project on this evidence.** Jira export ingestion and the literal-rule cascade passed the technical screen. The conventional guard-aware baseline matched every evaluable supported case and produced the reproducible pilot witness. The suite showed observed gaps in Jira semantics and analyzer coverage. The incremental value of search on broader workflows remains inconclusive. C10 served as the native oracle and has no demonstrated standalone advantage.

## Evidence and experiment design

The setup follows C1 E1/E3 and C2 V02/T03, using C10 as a native scenario comparator. The Due date → Priority cascade adapts an Atlassian support example for the C1 invariant `Done implies Review Accepted`. The proposed transition and Review conditions are synthetic additions. There is no authentic administrator workflow sample or commercial trial result. [Atlassian cascade example](https://support.atlassian.com/automation/kb/rules-dont-get-triggered-if-the-trigger-came-from-another-rule/)

Four pilot and six self-held-out cases are specified before execution. The event-order cases differ in user edits at checkpoints. They do not require any assumption about native concurrent scheduling. Expected labels are hypotheses. The pilot uses confirmed native status and field mappings and fingerprints for the three configurations. The B2 helper creates an operator checklist without revealing expected labels and can classify captured state observations.

## Questions for the decision

| Question | Current finding |
|---|---|
| Does the model work against real Jira automation? | The export-derived literal model matched seven of seven supported, evaluable cases. The unguarded positive reproduced three times. |
| Is sophisticated search necessary? | The supported serial cascade and the two checkpointed event orders were explained by forward propagation. The native evidence gave no reason to implement a separate search engine. |
| Does it add value over strong baselines? | No incremental benefit demonstrated. Human effort and commercial parity were unmeasured. |
| What remains unsupported? | Smart values, creation events, same-value behavior beyond the single observed edit, actor/workflow restrictions, asynchronous guard snapshots, and concurrent rule scheduling. |
| Should C02 advance? | No-go for the search-centric project as tested. Any redesign needs a distinct operational problem that conventional propagation misses. |
| Does C10 independently add value? | Native replay added evidence on Jira semantics and supported cases outside the model. Standalone value over a systematic manual grid was unmeasured. |

The on/off export pair, repeatable positive runs and three controls support the tested pilot interactions. H3 requires a fair comparison against guard-aware forward propagation and the native grid. See [replay instructions](E1A_reproduction_instructions.md), [case definitions](E1A_case_definitions.json), and the [support matrix](E1A_semantics_support_matrix.csv).

## Jira credential preflight

The Jira REST permission check on the E0 tenant returned HTTP 200 with `ADMINISTER=false`. The known E0 issue and its changelog both returned HTTP 404. This does not distinguish an issue that is missing from one the credential cannot see. These checks were read-only and did not execute any automation trial. The native export still requires a global Jira administrator. Before API-driven replay, confirm that the Jira credential can read and edit an issue in the actual disposable E1-A project. See the [sanitized preflight](evidence/jira-read-preflight.json).

A follow-up identity check returned HTTP 401 from `/rest/api/3/myself`, and `/project/E0TEST` returned HTTP 404. The permissions endpoint's HTTP 200 does not establish that the request was authenticated. Global admin privileges for the intended Jira account remain unverified. Resolve authentication before interpreting the project and issue visibility results. See the [sanitized follow-up](evidence/jira-visibility-check.json).

The scoped-token retry through Atlassian's Jira REST gateway resolved the visibility failures. The project, issue and changelog returned HTTP 200, with five history entries, and the permissions check returned `ADMINISTER=true`. The identity endpoint still returned HTTP 401. Read access and global Jira admin permission were established through the successful calls. Native rule export and audited automation trials remain pending. See the [scoped-token check](evidence/jira-scoped-token-check.json).

## Native setup reported by the operator

The operator created `E1A`, a private, team-managed Kanban space, and enabled both pilot flows as specified. The native starting status is **To Do** and the target is **Done**. The space has no Review field. No issues had been created or edited at the time of the report.

The operator generated both native export jobs. Chrome reported `ERR_BLOCKED_BY_CLIENT` for both downloads, so no artifact was available for inspection. The operator verified that R2 remained enabled with **Only user actions can trigger this flow**. Retain that setting until the off export is captured, then toggle on and export the same two rules again. The reported UI configuration is distinct from inspected export evidence.

Before scoring the review invariant, configure an explicit Review value in the disposable space and capture its native field and option mappings. A missing Review field is insufficient evidence that review was pending. Freeze those mappings and the To Do status translation before the final comparison.

The scoped-token REST preflight returned HTTP 200 for `E1A` and reported Browse, Create, Edit and Transition permissions in that space. Endpoint write scopes remain unverified until a write is attempted. This permission check does not establish the automation actor's workflow access. See the [E1A project preflight](evidence/jira-e1a-readiness.json).

On retry, the global Automation UI reported **2 out of 2 flows completed**. The failure occurred after clicking **Done** on the export progress screen, when Chrome blocked the download with `ERR_BLOCKED_BY_CLIENT`. The root cause of the client block is unverified. R2 is still enabled for user actions only. Review is pending setup and the board remains empty. Resume by collecting the off export before changing R2.

## Native off export inspected

The first genuine Cloud export was recovered and inspected. Its root contains `cloud` and `rules` and includes exactly the two enabled E1-A rules. Both have `canOtherRuleTrigger: false`. R1 triggers on Due date and sets Priority to ID `4`. R2 triggers on Priority, compares it to ID `4`, and transitions to the status named Done. The export exposes rule and component identifiers, component schema versions, actor structure and rule scope. The sanitized evidence preserves JSON structure and pseudonymizes account, tenant and metadata values. See [baseline-off.json](evidence/baseline-off.json) and the [support matrix](E1A_semantics_support_matrix.csv).

This is partial H1 evidence. The on export is needed to confirm the toggle mapping across revisions. Native runtime behavior and the actor's ability to make the transition are still untested.

## Native export pair compared

The second browser download matched the workspace file `2.json` byte for byte. R2's `canOtherRuleTrigger` changed from false to true. Both rules remain enabled and R1 is identical. The other R2 differences are its checksum value, tag entries and update timestamp. Scope, actor, trigger, condition and action are identical across the pair. The comparison establishes the export representation of the setting. Runtime behavior still requires native replay. See [baseline-on.json](evidence/baseline-on.json) and [baseline-off.json](evidence/baseline-off.json).

A read-only Jira preflight confirmed that Task creation metadata exposes Review (`customfield_10058`), Due date and Priority in E1A. The standalone priority lookup returned HTTP 401, so that call did not independently verify priority IDs. No fixture issue was created in this check. See [fixture metadata](evidence/jira-e1a-fixture-metadata.json).

### A01 prediction recorded before replay

Use the on export and a fresh E1A Task with status To Do, Review Pending, Priority Medium and Due date unset. Make one user-origin edit to set Due date and record the checkpoint. Expected chain: R1 changes Priority to Low, R2 receives the automation-origin change and its Low guard passes, then the configured actor transitions the Task to Done with Review still Pending. This would be a new invariant violation if the starting state and correlated audit support the chain. Capture failures, missing entries or contradictory observations as recorded. This prediction is a pilot expectation, not a completed model result.

### A01 trial 1 observed

E1A-1 transitioned To Do → Done while Review remained Pending. The operator reported a single due-date edit and successful R1 and R2 runs, with the intermediate Priority change Medium → Low. This matches the pilot prediction for one trial. It does not establish repeatability or incremental value over the baselines. See the [reported expanded audit evidence](evidence/A01-trial-1-audit.md) and [trial row](E1A_raw_results.csv).

An independent [REST state and changelog capture](evidence/A01-trial-1-rest.json) returned HTTP 200 and corroborated the final Done/Low/Pending state. The three history entries were Due date at 23:02:53.504 IST, Priority at 23:02:55.854 IST, and Status at 23:02:58.151 IST. The last two were attributed to Automation for Jira. The UI audit step timestamp and the changelog timestamp refer to different records.

### Pilot repeats and controls

The four pilot cases matched their expected outcomes across six executions. The baseline produced Done with Pending three times. With retriggering off, R1 changed Priority and no matching R2 run was observed through the 83-second recheck. With the Review guard, Pending stayed To Do and Accepted reached Done. The A02 audit status was Success even though the Review condition stopped the transition. Active operator effort was unrecorded. The browser initially blocked the guarded export. A later successful download supplied the configuration fingerprint. See the [follow-up audit evidence](evidence/pilot-followup-audit.md).

The acyclic cascade and literal guards give forward propagation enough information to explain the pilot. No incremental benefit from more sophisticated search has been demonstrated. The project-selection decision remains inconclusive pending held-out cases.

### Guarded export recovered

The recovered Cloud export matches the retained configuration described in the guarded audit. R2 remains enabled with `canOtherRuleTrigger: true`. Its ordered components are Priority equals ID 4, Review equals Accepted by name, and transition to Done. Compared with baseline-on, R1 is identical and the previously present R2 trigger, guard and action payloads, actor and scope are unchanged. Both guarded trial rows now reference the SHA-256 of the sanitized, subsequently captured revision. See the [guarded export](evidence/guarded-on.json).

## Retrospective pilot baseline comparison

The TypeScript baseline reads the actual Jira component payloads and requires the observed schema versions, project scope and actor. B0 records structural dependencies, automation-origin eligibility, write conflicts and loops in the two-rule graph. B1 propagates the initiating edit and each enabled, guard-compatible downstream write through the observed serial cascade. It records the field changes and guard decisions with exported component IDs. Its narrow support is limited to the confirmed pilot actor, field/status mappings and checkpoint semantics. Same-value action writes, concurrent work and unfamiliar export structures produce unsupported results.

| Case | Native B2 | B0 structural | B1 guard-aware |
|---|---|---|---|
| A01 | New violation in 3/3 runs | Actionable cascade warning | Modeled violation, 4 valuations |
| A02 | Review blocked Done | Incorrect warning at this initial state | No violation within modeled sequence, 3 valuations |
| A03 | To Do at the 83-second recheck | No structural warning | No violation within modeled sequence, 3 valuations |
| A04 | Done with Accepted | No structural warning | No violation within modeled sequence, 4 valuations |

B0 identified the positive case and issued one incorrect warning across the three controls. B1 matched all four pilot outcomes and generated a causal trace for A01. This was a retrospective comparison on development fixtures. There was no fair human-effort measurement or independent held-out comparison. Code timings measure only per-case computation and are too small to interpret as an operational advantage.

A separate M search was unnecessary for this pilot. In its serialized supported subset there is at most one successor at each step, so breadth-first search would follow the same chain as propagation. Any decision to add search should be grounded in native evidence of branching behavior relevant to the invariant. The wider decision remains inconclusive pending held-out evidence, and C10 has no measured advantage over a well-designed manual grid.

Reproduce with `node e1a/src/pilot-baselines.ts` from the experiments directory. See the [baseline outputs](evidence/pilot-baselines.json) and [raw comparison rows](E1A_raw_results.csv).

## Held-out edit order

A07 reached Done and A08 stayed To Do. Neither showed an invariant violation. In A08, R2 evaluated Pending at the Due date checkpoint and the later Review edit did not trigger either rule within the observation window. The same guard-aware evaluator returned the correct distinct final statuses. The runner gained a two-edit input adapter after native observations were reported. The result is a retrospective holdout check with no change to rule evaluation. B0 flagged both because its structural warning does not evaluate the guard sequence. No search advantage was observed. See [native checkpoints](evidence/edit-order-audit.md) and [baseline traces](evidence/edit-order-baselines.json).

Six distinct cases now have native evidence across eight trial executions. A05, A06, A09 and A10 remain. Same-value writes and actor restrictions still lack native evidence. The decision remains inconclusive under the original comparative criteria.

## Held-out same-value write and already-invalid seed

A05's creation fired R2 before the experiment's verified initial state. After the operator reset the Task to To Do, the initiating Due date edit caused R1 to succeed while Priority remained Low. No new R2 run was visible through the 90-second recheck. The unchanged B1 correctly abstained on the unverified same-value write behavior. The native observation is specific to the tested Edit work item action and configuration. Issue creation is excluded from the modeled initiating events and can itself produce a relevant event while preparing a fixture.

A06 started Done/Pending, so the outcome was an initial violation. R1 changed Priority to Low and R2 reported a transition to Done on the already-Done issue. The invariant was already violated before either rule ran. B1 classified the initial violation from the starting state. B0 reported a structural risk in both cases without attributing an initial versus new violation. See [native evidence](evidence/noop-initial-audit.md) and [baseline outputs](evidence/noop-initial-baselines.json).

Eight distinct cases now have native evidence across ten executions. A09 and A10 remain. The evidence does not establish an advantage for search over forward propagation. A05 demonstrates a fidelity gap resolved by native testing for this action, independent of the search algorithm.

## Unsupported comparator export

The A10 Cloud export shows an enabled R2 whose literal Priority guard is followed by `jira.comparator.condition` v1 comparing `{{issue.priority.name}}` to Low, then the existing Done transition. R1 and the other R2 behavioral components and scope match baseline-on. Both local methods share the typed importer, which rejected that comparator before analysis and produced an explicit unsupported result. This verifies abstention on a genuine export. The native A10 outcome and A09 blocker are recorded below. See [sanitized export](evidence/unsupported-on.json) and [abstention output](evidence/unsupported-baseline.json).

## Final benchmark disposition

A10 executed the smart-value comparator successfully and produced a second distinct unsafe configuration. REST corroborated that E1A-11 ended Done/Pending, with the history recording Due date set, Medium → Low, then To Do → Done. The importer explicitly abstained. A09 was blocked in workflow setup by “Unable to load rule.” No restriction was published, and no issue or denial evidence was produced. See [operator evidence](evidence/unsupported-restricted-audit.md) and [A10 REST capture](evidence/A10-trial-1-rest.json).

| Method | Case-level result |
|---|---|
| B0 | Actionable warning on A01. Warned on four cases without a new violation (A02, A05, A07, A08) and did not distinguish an initial violation from a structural risk on A06. Shared importer abstained on A10. |
| B1 | Seven supported cases matched, including the initial violation and both edit orders. A05 and A10 were explicit unsupported results. Zero false bounded-clear results in the tested supported cases. A09 was unevaluable because the workflow restriction could not be set up. |
| B2 | Nine cases executed in eleven runs. New violations on A01 and A10, with A01 reproduced three times. Initial violation on A06. Six cases had no new violation observed. A09 was blocked before replay. |
| M | No separate search engine was implemented. The pilot and checkpointed event sequences had one supported successor per step. Search offered no additional witness on that subset. |

H1 survived for the observed literal export subset. H2 survived for the tested serial cascade, and A05/A10 show where native execution supplies evidence the typed baseline lacks. H3 was not demonstrated. The supported fixture is synthetic, the held-out protocol was visible to the implementer, and the local comparisons were retrospective. Human-effort parity, commercial parity, concurrent scheduling and wider workflow generalization remain unresolved. The result supports stopping the proposed search build at this selection gate, while retaining the literal baseline and native replay as reusable experimental tools.
