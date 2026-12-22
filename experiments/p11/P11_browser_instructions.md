# Browser validation on the existing development installation

Use the signed-in E1A Jira admin session and the authorized disposable project. If the project page is blank, try the approved clean browser profile once and record the exact console error. The E0 issue panel was removed from this product build.

## Hosted suite

1. Open **E1A → Automation Regression Bench** in project navigation. Approve the scope prompt if shown. Verify guarded-on is live, both flows are enabled and E1A-scoped, and R2 still allows automation triggers. Keep both guards in place.
2. In **Scenarios**, save the A, B, C and **E · Direct Priority edit honors review** templates. E changes Priority directly and checks that a pending review remains open. Load historical scenario versions if checking a version edit.
3. In **Suites**, name the suite **E1A guarded smoke**, add a workflow description, select each scenario and exact version, and click **Add pinned scenario**. Save the suite version. Reload or refresh a list if a newly saved version takes a moment to appear.
4. In **Runs**, choose the suite and pinned version, choose **Guarded-on**, type **I verified live revision, rule scope and side effects**, and click **Run pinned suite**. Keep the page open for the first full run.
5. Open a scenario receipt and the suite evidence. Record the run ID, suite and scenario versions, per-case results and fresh fixture keys. Collect expanded Jira audit on E if available to verify the user-origin Priority trigger.

## Interruption and cancellation

Use a smaller suite with E first and C second. Start guarded-on. When E's native history shows the initiating Priority edit and C is still queued, reload the browser. Open the saved run, select the same configuration, enter the attestation and click **Resume saved suite** within E's checkpoint deadline. Verify the fixture shows one initiating edit.

To test cancellation, type **Cancel queued work** and use that button while E is active and C is queued. Keep observation open or resume it. The admitted E may finish. C should end cancelled without a fixture. An observation interrupted beyond the deadline can correctly return inconclusive.

## Revision comparison

Use **Compare** with two completed runs. Running the same suite under the same configuration can verify unchanged passing results. Comparing with a cancelled run can verify unresolved results. A cross-revision native comparison requires an explicitly authorized manual rule change and the same pinned suite version in both runs. Restore the guard afterward. P1.1's local comparison also checks the real P1.0 ledger without new unguarded writes.

## Product onboarding

From a separately authorized disposable project, use **Environment → Discover issue types**. Select the fixture type, discovered single-select field, starting and completion statuses, Review options and priorities. An accessible disposable issue with native automation history can supply the actor ID. A verified automation account ID can also be entered. Type **Designate this as a disposable regression project** and save as a Jira global admin. Record an export reference under **Runs** and check current scope before the first edit. This path requires no deployment variable or source change and remains untested on a separate install.

## Build and standalone comparison

From `p11`, use `npm ci`, `npm run typecheck`, `npm test`, and `npm run build:ui`. To update the existing installation use `forge deploy --environment development --approve MAJOR_VERSION_RULE` then `forge install --upgrade --environment development --site codegeist-dev26-prana.atlassian.net --product Jira`.

With the authorized scoped token and verified Jira account ID in `P10_REST_ACTOR_ACCOUNT_ID` (or the existing private P1.0 actor file):

```sh
npm run build:rest
node .rest-build/scripts/rest.js plan-suite config/e1a.json A,E > config/local-suite.json
node .rest-build/scripts/rest.js run-suite config/e1a.json config/local-suite.json guarded 'I verified live revision, rule scope and side effects'
node .rest-build/scripts/rest.js inspect-suite config/e1a.json RUN_ID
node .rest-build/scripts/rest.js resume-suite config/e1a.json RUN_ID guarded 'I verified live revision, rule scope and side effects'
```

A saved suite specification from the UI is also accepted. The standalone tool stores the durable journal under ignored `.bench/` and omits the owner account ID from its displayed receipt.

## Read-only connection check for blank rendering

From Jira’s main Apps navigation, open **Bench connection check**. Record which of these you see: **Static Forge frame loaded**, **Browser script started**, or the result after clicking **Check Forge connection**. If rendering stops before one of those stages, record where it stops. If safe to share, include only the host and status of a failed Forge iframe or JavaScript request. Do not share signed URLs. This check never executes a regression run.

To rebuild both Custom UI resources before development deployment, run `npm run build:ui` from `p11` using the Node installation that contains the Forge CLI. Set `P11_FORGE_CLI_ROOT` if the CLI resides elsewhere.
