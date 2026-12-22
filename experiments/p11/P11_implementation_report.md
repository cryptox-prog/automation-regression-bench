# P1.1 implementation report

**W1–W4 are implemented. The Forge project page and guarded suite ran successfully on development version 6.2.0.** The native standalone suite passed, including the new direct Priority scenario and an interrupted run reopened from its journal. The first signed-in P1.1 project-page attempt hit an iframe bridge timeout before suite setup. Hosted guarded execution, pinned rerun, revision comparison, in-flight reload and queued cancellation passed. Clean installation remains unverified.

| Workstream | Implemented | Validation |
|---|---|---|
| W1 · Library | Private scenario and suite libraries, duplicate, historical versions, immutable suite pins and confirmed archival. | Version creation, authorship isolation, archival and compatibility checked locally. The hosted page saved and reran pinned suites. |
| W2 · Onboarding | Supported metadata and permission discovery, explicit administrator designation, stable ID mapping, typed edit adapters and fixture edit metadata checks. | Live read-only E1A discovery. Local mapping rejection tests. Actual Priority adapter PUT on fresh E1A fixtures. Separate-site onboarding pending. |
| W3 · Execution | Sequential suite runs on distinct fixtures, immutable admissions and edit claims, reopen, safe queued cancellation, rerun and evidence. | Real Jira execution with standalone storage. Local interruption, expiry and concurrent claim checks. Hosted execution, same-run reload, and queued cancellation succeeded on E1A. The edit was observed once. |
| W4 · Comparison | Side-by-side terminal suite comparison using exact scenario versions and compatible mappings. | All classifications tested locally. P1.0 evidence produced one observed regression and two unchanged passing outcomes. Hosted comparison reported one observed regression and one unchanged pass. |
| W5/W6 preparation | Independent contracts for offline ingestion, sanitization, normalization, diff, dependencies, relevance and coverage suggestions. | Interfaces only. Source-informed from E1-A. Unknowns must stay explicit. |

## Native execution

The administrator restored guarded-on and verified the two scoped Jira rules. The application made no workflow or rule changes. The standalone guarded suite created E1A-31 for A and E1A-32 for the novel E scenario, each with HTTP 201 and one initiating HTTP 204 edit. E changed Priority directly to Low. Pending Review preserved To Do, with Due date blank. A finished before the E fixture was created.

A second standalone suite was deliberately interrupted after E1A-33's confirmed HTTP 204 edit. A new process reopened the same journal, cancelled queued C and observed E's pass through the deadline policy. C had no fixture or create claim. The receipt retained the original single edit. These are native Jira observations using the durable filesystem adapter. No hosted Forge KVS recovery or expanded native rule audit is implied. [Native execution ledger](P11_native_execution_results.csv) · [Scope attestation](evidence/scope-attestation.md)

## Release and compatibility

P1.0 records and native receipts remain preserved. Their owner can reopen and copy a pinned scenario after reauthorization. The new libraries and execution contracts use v2 keys and schemas. The current development upgrade removed the legacy issue panel and its unrelated service-desk scope. The app can be configured through supported Jira metadata and an explicit administrator designation. Reliable packaging and consent on a separate site remain open.

The project decision stands. No P1.1 administrator-effort benchmark was measured. The Custom UI project page passed its signed-in guarded run. Hosted recovery and cancellation passed. Fresh-site installation, broader failure testing and dependency release validation remain open. See [test results](P11_test_results.csv), [installation evidence](evidence/development-install.json), [storage notes](P11_storage_compatibility.md), [interface and parallel ownership contracts](P11_interface_contracts.md), [release blockers](P11_release_blockers.md), and [browser instructions](P11_browser_instructions.md).

The isolated dependency candidate removed the inherited npm findings and passed TypeScript validation. It has not been applied to the deployed lockfile. The editor and release bundle must be exercised with the patched tree before release. [Dependency candidate](evidence/dependency-candidate.json)

### Hosted browser attempt

Forge development version 6.0.0 presented a blank project page after reload and reopening from project navigation. The operator reported a 20-second iframe bridge handshake timeout. No run, fixture or native mutation resulted from this attempt. A clean-profile retry can help isolate the browser path before revising the app. [Browser evidence](evidence/forge-project-page-blocker.md)

The direct clean-profile retry remained blank. The reported 404s were for Jira preferences and user properties, and the CSP report concerned an image. No Forge asset failure was established. Development version 6.1.0 adds a separate read-only Custom UI connection check in Apps to distinguish static frame loading, script startup and signed-in resolver invocation. The diagnostic does not create issues or query suite records. On December 9 the Jira heading appeared, but the static diagnostic content never became visible and the same handshake timed out. No diagnostic invocation was made. [Diagnostic evidence](evidence/forge-project-page-blocker.md)

A subsequent Custom UI reload rendered its static frame and entry script. The timeout in the console could not be attributed to that reload. The diagnostic's click-triggered Forge Bridge import and signed-in resolver remain untested. [Diagnostic follow-up](evidence/forge-project-page-blocker.md)

The user confirmed that the read-only Custom UI resolver answered and Jira accepted the signed-in project browse check. Version 6.2.0 migrates the Bench project page to Custom UI with the same module identity, resolver, storage and scopes. TypeScript, the bundled resources, static React rendering and regression-engine tests passed. A new signed-in browser check is still needed to verify the migrated page and hosted suite recovery. [Development evidence](evidence/development-install.json)

### Hosted guarded suite passed

On December 9, the signed-in Bench 6.2.0 project page displayed Runs, Suites and Scenarios. Suite run `142561bf-0deb-4c98-a6b4-60c805d8ccbb` completed at 15:02:57 IST with two passes and no failures or unresolved cases. E1A-34 handled the direct Priority edit and remained To Do/Pending/Low. E1A-35 handled the Review-only edit and remained To Do/Accepted/Medium. Both cases satisfied their declared windows. Guarded-on remained enabled. This is operator-reported hosted suite validation. That initial run did not exercise interruption, cancellation or revision comparison. [Guarded suite summary](evidence/forge-guarded-e-c-operator.json)

### Hosted revision comparison and rerun

The Bench compared guarded run `142561bf-0deb-4c98-a6b4-60c805d8ccbb` with baseline-on run `91f14ac5-74a1-49fb-b150-ed12975bd061`. It found compatible versions and returned **observed-regression** for E and **unchanged-pass** for C. On E1A-38 an Automation for Jira change to Done followed the initiating Priority write while Review remained Pending. That was the forbidden transition. The Review-only controls retained their expected states. [Hosted comparison evidence](evidence/forge-hosted-revision-comparison.json)

Guarded rerun `2ae1f9dd-5b68-43ff-ae64-b6a8485a95d3` reused the pinned suite and passed both scenarios. The operator returned too late to reload during E and cancel queued C. C created its fixture. That rerun did not exercise hosted resume or queued cancellation. The recovery and cancellation outcome from the standalone filesystem journal remains separately validated. [Rerun evidence](evidence/forge-guarded-rerun-operator.json)

Guarded-on was restored. R1 showed an unpublished draft indicator after its editor was opened. The operator did not publish or discard the draft. Browser-agent timeouts and a non-unique Delete target were handled by checking live state before further action. No active human effort was measured.

A separate read-only Jira check returned complete histories and confirmed the run-specific fixture marker on all six hosted issues. E1A-38 records the user-origin Priority edit and the Automation for Jira status transition 2.311 seconds later. E1A-36 records one Priority edit. The two revision-comparison C fixtures show identical final fields. The cross-check corroborates issue behavior without borrowing any live-rule claim from issue history. [Jira cross-check](evidence/forge-comparison-jira-crosscheck.json)

### Hosted KVS recovery and cancellation passed

Run `076fed5a-31c4-499f-9c9a-f56872171484` started under Guarded-on. On December 9, E's initiating Priority edit occurred at 16:51:46.207 IST. The operator reloaded at 16:52:04.246, resumed the same run at 16:52:48.506, and requested cancellation of queued work at 16:52:55.086. E passed at 16:53:19.987, about 94 seconds after the initiating edit and within the declared 120-second window. Its history contained one Priority Medium → Low edit. The same hosted receipt recorded C as cancelled without a fixture. The operator launched one run and left guarded-on unchanged. This closes the hosted recovery and cancellation check for the tested path. It does not cover expired resumes or concurrent operator actions. [Hosted recovery receipt](evidence/forge-hosted-recovery-operator.json)

Read-only Jira REST returned E1A-40's matching fixture identity, expected fields, and a complete history with exactly one entry, ID 10148. A separate indexed Jira search returned zero visible E1A issues with the cancelled child's run label. This corroborates the hosted receipt, within the search caller's visibility. [Jira cross-check](evidence/forge-hosted-recovery-jira-crosscheck.json)
