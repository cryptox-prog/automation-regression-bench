# E2-A · Native Jira Automation regression testing

**Decision: Do not advance the Forge product on this spike.** Native Forge execution and reusable regression testing passed the technical screen. A standalone Jira REST script produced the same decision on the same two configurations. Product-level advantage remains inconclusive because active administrator effort and fresh deployment were unmeasured.

## Results by question

| Question | Status | Evidence |
|---|---|---|
| Native execution feasibility | PASS | Forge asUser and standalone REST each accepted the initiating edit with HTTP 204. Both trials produced the observed native cascade on separate E1A fixtures. |
| Repeatable regression testing | PASS | The same REG-01 spec distinguished the two verified configurations on fresh Forge fixtures. The guarded terminal check passed at 61 seconds. This is a two-revision feasibility result. |
| Observation semantics | PASS | Terminal failure and bounded settle-window pass were both demonstrated through Forge. The guarded native audit confirmed why the transition stopped. Timeout behavior was verified locally and the standalone transport also encountered a real interrupted request. |
| Product-level advantage | INCONCLUSIVE | Standalone REST uses the same eligibility checks, spec and observation code. Both transports agreed on both configurations. No paired active-human timings or evidence of reduced setup burden were collected. |
| Safety and deployment feasibility | INCONCLUSIVE | Scope is pinned to the development tenant, E1A project ID, Task type, fixed test title and starting values. Applicable global automation remains an administrator check. Development version 4.0.0 was deployed and the existing site installation upgraded with write:jira-work. The existing user completed both runs. Fresh-user consent, reliable panel rendering and clean judge setup remain untested. |
| Remaining implementation cost | INCONCLUSIVE | The spike narrows implementation to fixture lifecycle, durable observation, isolation and install reliability. The 6–10 developer-day estimate is unmeasured. |

## Reuse and feasibility setup

- E1-A supplied the four sanitized revision exports, real field IDs, the literal guard-aware comparator, and audited examples. Use the guarded and baseline-on exports as reference identities. Their SHA-256 fingerprints identify the saved files. The runner accepts an operator-selected revision and cannot verify the live rule revision through supported issue APIs. Keep evidence of the UI check with each run. E1-A’s smart-value case provides a third configuration without adding any expression interpretation. [E1-A report](../e1a/E1A_experiment_report.md)
- The existing E0 issue panel already uses a backend Forge resolver with `api.asUser()`. The E2-A copy keeps the prior module and app identity, and adds `write:jira-work` for the Issue API edit. The dedicated handler uses the context issue key and verifies project, fixture name and exact starting state again before submitting the one allowed field edit. Installation and user consent are separate from project edit permissions. [Forge Jira authentication](https://developer.atlassian.com/platform/forge/apis-reference/fetch-api-product.requestjira/) · [Jira issue endpoints](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/)
- A panel action starts the edit, then polls in separate short invocations. A server invocation never sleeps. A completed priority effect and observed Done/Pending fail the assertion. A pass requires the priority effect and To Do at or after the 60-second checkpoint. Unresolved effects by 90 seconds are inconclusive. Losing the browser session or an ambiguous edit response requires history inspection before retrying. Jira history corroborates changed fields and author. Native audit evidence is collected separately for rule identity and actual execution steps. A terminal pass has the declared observation bound. [Forge invocation limits](https://developer.atlassian.com/platform/forge/limits-invocation/) · [Automation audit log](https://support.atlassian.com/cloud-automation/docs/view-execution-data-for-a-rule/)

## Native execution procedure

1. Verify the currently enabled R1/R2 graph and applicable global or multi-space rules before each configuration change and test. Use the E1A-only Due date → Priority rule and the Priority → Done rule. Confirm the exact priority guard, optional Review guard, actor and retrigger setting. If other rules can act on the fixture or produce unapproved external effects, stop the live run.
2. Create or designate a fresh E1A Task titled `E2A REG-01`. Verify To Do, Review Pending, Priority Medium and Due date blank after seeding. Leave the old E1-A trial issues untouched. For each method and revision use a separate fresh fixture.
3. Open **E0.1 Platform Probe** on the fixture. After confirming the revision and scope, type `E1A scope verified` and select the corresponding run button. Save the JSON receipt with API status, issue key, timestamps, snapshot and history. Capture expanded R1 and R2 audits where available and include the original total wait.
4. On the second configuration, change only R2’s **Review equals Accepted** guard before the Done action. Keep **Allow flow trigger** on. Capture the confirmed revision, then run the same spec on another fresh task. Restore the authorized revision after the experiment. If verifying the smart-value comparison, use a separate fresh fixture and save the matching configuration evidence.
5. Run the standalone comparator on its own equivalent fixtures. From the experiments directory, use `node e2a/src/rest-runner.ts check E1A-N baseline` for read-only validation or `node e2a/src/rest-runner.ts run E1A-N baseline --scope-confirmed` after explicitly verifying authorization, revision and rule scope. A CLI exit status of 1 indicates an observed assertion failure on a completed run. An inconclusive live run exits 2.
6. Leave test issues for audit. Record setup operations and active time separately from waiting. For a fair product comparison, counterbalance configuration and method order, give the manual comparator the same scenario table and use the same project roles, inputs, window and evidence requirements.

## Two-week implementation assessment

A plausible spike successor would need an admin-managed isolated space, explicit rule/actor attestations, a durable run receipt with resumable bounded observations, safe fixture provisioning and a manual cleanup or retention policy. Global applicable rules and actions that can email, call webhooks, or change other resources cannot be ruled out from issue state alone. Keep those configurations outside the initial demonstration until an administrator can inspect them. The read-before-write guard reduces accidental edits. Jira issue edits are not atomic with the rule configuration or preflight, so keep fixtures exclusively assigned to each run.

For planning only, allow roughly 1–2 developer days for fixture lifecycle and configuration evidence, 2–3 for durable execution and observation, 1–2 for adversarial isolation and failure-path validation, and 2–3 for fresh installation, judge rehearsal and measured comparator trials. This is an estimate, not a measured cost. If installation or safety cannot be demonstrated, avoid allocating product build time based on the existing native evidence alone.

- [REG-01 specification](E2A_test_specifications.json)
- [Native execution results](E2A_native_execution_results.csv)
- [Comparator results](E2A_comparator_results.csv)

## Checks completed during the spike

The installation lookup identified development version 3 on the authorized site before the changes. Bundling initially failed on Forge response typing and UI bridge response typing. Both the Forge copy and standalone script passed local TypeScript checks after corrections. Forge deployed 4.0.0 to development and upgraded the existing Jira installation with write:jira-work. No independent installation was tested. [Deployment and scope evidence](evidence/forge-development-upgrade.json)

The standalone REST transport returned HTTP 200 for a read-only check of E1A-1. The runner recognized that it was outside the designated E2-A fixture definition and refused eligibility. No changelog read or issue write was made for that check. A local simulated transport using adapted earlier E1-A history also exercised the single-write path, rejection of already used issues, checkpointed pass, observed failure and missing-effect abstention. These simulations are code verification. [Sanitized REST check](evidence/rest-existing-fixture-check.json)

The operator verified baseline-on and found only the two E1A-scoped flows in both project Automation and Jira Global automation with All flows selected. A Studio access error interrupted the operator before fixture creation. The Jira admin inventory is sufficient for the planned Jira-scoped check on this disposable space. Any known additional integration remains subject to verification. This check does not count as a Forge invocation. [Operator scope evidence](evidence/baseline-scope-review.md)

### First paired-comparison attempt

Jira REST confirmed the original Forge fixture E1A-12 still had the expected seed and no changelog entries. The operator reported a zero-height panel. The Forge CLI log query returned no records for the requested window. The original render cause remains unresolved. The panel was simplified to remove the frontend product-context hook. Trusted backend tenant, issue and fixture checks still gate the edit. [Forge panel blocker](evidence/forge-panel-blocker.md) · [Read-only E1A-12 check](evidence/rest-e1a-12-check.json)

For an independent baseline run, supported Jira REST created E1A-13 (HTTP 201), verified the starting state (issue and history HTTP 200) and set Due date (HTTP 204). After about six seconds, the runner observed Done/Pending and classified an assertion failure. The three Jira changelog entries record the initiating edit and Automation for Jira changing Priority Medium → Low and Status To Do → Done. The live audit has not been collected, so individual rule execution is inferred from the verified configuration and history. This establishes a strong standalone baseline with the existing scoped token. [REST create evidence](evidence/rest-baseline-fixture-create.json) · [REST trial evidence](evidence/rest-baseline-e1a-13.json)

Forge deployed the simplified panel as development version 4.1.0 without new permissions. Forge applies minor updates automatically within the installed major version. A browser open and user-context invocation are still needed to verify rendering and native execution. [Deployment evidence](evidence/forge-development-upgrade.json) · [Forge version behavior](https://developer.atlassian.com/platform/forge/versions/)

The retry on E1A-12 after deployment of 4.1.0 again left the panel blank. The browser console recorded a 20-second iframe bridge handshake timeout. No initiating edit or Forge receipt was recorded. The published Atlassian browser troubleshooting procedure suggests comparing against an extension-free window; it does not establish the cause of this error. The Forge arm is blocked pending a working user-context surface. The REST arm retains its observed baseline failure. A guarded REST run can complete that arm without treating it as Forge evidence. [Retry evidence](evidence/forge-panel-blocker.md) · [Atlassian browser troubleshooting](https://support.atlassian.com/atlassian-knowledge-base/kb/browser-troubleshooting-guide/)

### Forge baseline succeeded

The user supplied the E1A-12 panel receipt after the two prior iframe failures. The Forge user-context edit returned HTTP 204, the initial and final issue and history reads returned HTTP 200, and one poll after 6.893 seconds detected Done while Review remained Pending. The history records the initiating Due date edit at 16:49:37.838 IST on December 8, followed by Automation for Jira changing Priority at 16:49:40.708 and Status at 16:49:43.338. This establishes native execution through the intended Forge path for the unguarded configuration. The earlier iframe failure cause remains unverified. The panel and standalone script produced the same baseline outcome. The guarded Forge and REST trials, native rule run IDs and active human effort are pending. [Forge panel receipt](evidence/forge-baseline-e1a-12.json)

An independent REST read returned exactly the same final fields and three changelog entries as the Forge panel. It corroborates the native outcome. The panel receipt supplies the evidence of the Forge invocation. [REST cross-check](evidence/forge-baseline-e1a-12-crosscheck.json)

### Forge guarded run succeeded

On fresh E1A-14, the same REG-01 specification returned HTTP 204 for the edit and observed To Do/Pending/Low after 61.003 seconds. Independent REST returned the same final fields and changelog entries. The expanded native audit confirmed that R1 edited Priority and that R2 passed Priority, failed Review, and skipped the transition. This is a verified bounded terminal pass and complements the unguarded terminal failure. The export hash identifies the saved guarded reference. The operator's explicit configuration check and native audit supply the live attribution. [Forge receipt](evidence/forge-guarded-e1a-14.json) · [Native audit](evidence/forge-guarded-e1a-14-audit.md) · [REST cross-check](evidence/forge-guarded-e1a-14-crosscheck.json)

The first guarded REST run on E1A-15 returned inconclusive after a request failed or timed out. The exact stage and HTTP edit status were not captured. Read-only recovery showed the Due date edit had persisted, Automation for Jira moved Priority to Low, and the Task stayed To Do/Pending. The edit was not submitted again on this fixture. I adjusted the standalone driver to retain any captured start receipt and retry transient observation transport failures within its bounded window. The Forge application and shared assertion semantics were unchanged. [Interrupted run](evidence/rest-guarded-e1a-15.json) · [Recovery check](evidence/rest-guarded-e1a-15-recovery.json)


## Paired comparison and close-out

| Revision | Forge user context | Standalone Jira REST |
|---|---|---|
| Unguarded | E1A-12, Done/Pending, failure at 6.893 s | E1A-13, Done/Pending, failure at 6.046 s |
| Guarded | E1A-14, To Do/Pending/Low, pass at 61.003 s | E1A-16, To Do/Pending/Low, pass at 65.972 s |

The successful REST retry returned HTTP 204 and matched the Forge pass after the same checkpoint. It used a new fixture rather than resubmitting the ambiguous earlier write. All four completed runs applied the same REG-01 inputs and expectation. Both origin paths yielded downstream automation in the observed configurations. The Forge and REST caller identities were not independently established to be the same Jira account. The wall-clock figures are observation times, not active operator effort or a comparative speed result. The two Forge iframe failures and one standalone request interruption remain in the raw ledger. [Guarded REST retry](evidence/rest-guarded-retry.json)

A reusable manual test table still requires someone to seed a Task, make the initiating edit, wait, and inspect the issue and audit. It can interpret arbitrary native automation results, including the E1-A smart-value case. The E1-A manual runs provide that historical reference. An equivalent timed manual sequence was not executed in E2-A. B1 and Forge both reused the same spec and evaluator. The script also provisioned its own fixtures through supported Jira REST. The Forge panel took one run action after setup and scope confirmation, but used manually created fixtures and required an installation upgrade. The local script requires a scoped token. Forge uses the signed-in user's authority without a separate token for the panel operator.

Existing guard-aware propagation supplies an immediate, appropriate prediction for both revisions when the export and semantics are available. Native replay adds confirmation of runtime execution and can observe cases the literal interpreter cannot represent. The E2-A runner did not repeat the optional smart-value case because the paired native execution question was already answered. No speedup, lower maintenance, or easier repeat installation was established. Keep the reusable test and evidence collector for follow-up, with Forge investment contingent on an administrator workflow advantage demonstrated against the existing script.
