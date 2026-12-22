# Operating the slice and closing the milestone

## Prepare the development app

From the workspace root:

```sh
cd p10
npm ci
npm run typecheck
npm run build:rest
node scripts/smoke.cjs
forge deploy --environment development --approve MAJOR_VERSION_RULE
forge install --upgrade --environment development --site codegeist-dev26-prana.atlassian.net --product Jira
```

Use the existing authorized Forge app and the appropriate authenticated development CLI session. The existing development environment can retain its configured `P10_ENVIRONMENT` variable. If provisioning another authorized environment, supply its reviewed JSON configuration through Forge variables, then deploy. It needs `read:jira-work`, `write:jira-work`, and `storage:app` for Bench. The preserved E0/E2-A issue probe also declares `read:servicedesk-request`. [Forge environment variables](https://developer.atlassian.com/platform/forge/cli-reference/variables-set/) · [Forge storage](https://developer.atlassian.com/platform/forge/storage-reference/kvs/)

## Browser trial

1. In disposable **E1A**, open **Automation Regression Bench** from project navigation. Approve the scope prompt if asked. If the project page fails to render, open it once in the approved clean browser profile and record the exact console error if it recurs.
2. Verify the live configuration in project and Global automation. With **guarded-on**, R2 must contain **Priority equals Low** and **Review equals Accepted**, then **Transition to Done**. Both flows are enabled and R2 allows automation-origin triggers. Check any known additional integration before accepting scope.
3. Choose template A and **Save scenario version**. Make a reversible assertion edit in the UI, save again, then restore the original A expectation and save the version to compare. Record author and edit effort. No source or API credential change is needed.
4. Select the guarded-on configuration reference. Type **I verified live revision, rule scope and side effects** and click **Run saved scenario**. The app creates and verifies the Task and edits Due date. Wait for final evidence. Save the displayed receipt, issue key, and if available the expanded native audit. Use **Open a saved run** to inspect or resume. Confirm the same revision before resuming with the designated text.
5. Save and run templates B and C. For the invalid-seed control, load A as a new draft, rename it D, set **starting Status = Done** and save. Creation still uses the workflow's native default. The runner must return an initial-state mismatch before sending any initiating edit.
6. When authorized, restore baseline-on manually by removing only **Review equals Accepted** from R2, then verify the scope again. Rerun the same version of scenarios A, B and C using the baseline-on reference. A should fail while B and C remain passes. Re-add the guard after both comparison arms finish. The app itself does not change rules.

## Comparator operating steps

B0 uses the same predeclared matrix below. For each trial start with a new E1A Task using the same seed. Verify its state and history after setup. Make the same sole initiating edit. Confirm the native effect and inspect the final values and changes after 60 seconds. Allow up to 90 seconds for missing expected evidence. Collect expanded native R1 and R2 audit entries where applicable.

| Case | Starting Status / Review / Priority / Due date | Edit | Guarded-on expected | Baseline-on expected |
|---|---|---|---|---|
| A | To Do / Pending / Medium / blank | Due date → 2026-12-22 | Low and remains outside Done | Low and Done/Pending fails |
| B | To Do / Accepted / Medium / blank | Due date → 2026-12-22 | Low and Done | Low and Done |
| C | To Do / Pending / Medium / blank | Review → Accepted | To Do and Medium, no observed Done transition | Same unchanged control |
| D | Declared Done / Pending / Medium / blank, created in native default | Stop if initial state differs | Initial-state mismatch before edit | Same non-pass |

B1 can run the files in `config/scenarios` or a saved UI specification copied via **View saved specification**. Configure `P10_REST_ACTOR_ACCOUNT_ID` with the verified Jira account ID of the scoped token. Keep credentials in the workspace root `.env`. From `p10`:

```sh
npm run build:rest
node .rest-build/scripts/rest.js run config/e1a.json config/scenarios/a-pending.json guarded 'I verified live revision, rule scope and side effects'
node .rest-build/scripts/rest.js inspect config/e1a.json RUN_ID
node .rest-build/scripts/rest.js resume config/e1a.json RUN_ID guarded 'I verified live revision, rule scope and side effects'
```

A completed assertion failure exits 1. An indeterminate or interrupted run exits 2. The runner saves local journals under ignored `.bench/` and emits a sanitized receipt. Collect evidence before deleting fixtures. The operator must approve cleanup and verify the app-created label and recorded key.

For a product gate, pair five equivalent manual/Bench tasks and counterbalance order. Pause active timers during wait and record configuration work separately. Include initial setup, authoring, modifying a field expectation, safe fixture operations, starting the repeat, retrieving the result, diagnosing a failure, and missing-effect handling. Compare median repeat-cycle active effort against the 30% target and total setup payback by the third comparable run. Include a REST author/edit/replay comparison for an admin without an existing harness. Mark developer-proxy timing as such.

## Release critical path

- Capture E1A Forge UI authoring and version-reuse receipts for the matrix. Exercise one interrupted browser run with stored receipts and one invalid seed.
- Measure relative effort with the same scenario assets. Establish non-programmer workflow advantage before extending scope.
- Resolve the dependency findings, renderer reliability and fresh tenant field mapping and consent. Rehearse clean installation only when separately authorized.
- Confirm fixture retention, safety across global rules, timeout handling under realistic latency, and transparent unavailable evidence.
