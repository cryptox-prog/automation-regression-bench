# Automation Regression Bench · staging 4.10.0
See [the current walkthrough and release gates](P35.md) for the latest changes.

The redesign is installed on **one-atlas-yeam** in Forge staging. It has passed local contract and browser tests. The independent 4.2.0 walkthrough verified Pair 3 and background execution through a refresh. The [independent native recovery](P35.md#native-evidence-and-recovery) matched both original outcomes. The hosted linked-recovery workflow still needs a signed-in walkthrough. Keep production on its existing release.

- [Installation and validation record](evidence/STAGING.md)
- [Guided demo and native acceptance walkthrough](DEMO.md)
- [Local test output](evidence/native-support.log) and [browser captures](evidence/browser/EXPERIENCE.md)
- [Previous native receipt](../p11/evidence/p3/arbp2-native-acceptance-2026-12-18.md)

## Build and operate

Use Node 24 with the locked dependencies in this directory. The inherited tests read the adjacent e1a exports and p10 results. Keep these private test inputs out of the deployed UI. The Forge runtime uses the signed-in user's permissions. The app requires no user-supplied tokens or Rovo subscription.

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
npm run build:ui
forge lint --environment staging --non-interactive
```

For the optional local browser check install playwright-core and its matching Chromium separately, make the package resolvable through NODE_PATH if needed, and set CHROME_PATH to the executable. Run `node tests/browser.cjs`. This builds the same React entry with a local bridge alias, exercises a real saved pair against an in-memory test transport, and accelerates observation time. No test bridge is bundled by the deployment build.

For an authorized staging update use `forge deploy --environment staging --non-interactive`. Review any new approval and consent requests before accepting them. The 4.0.0 upgrade used `--approve MAJOR_VERSION_RULE` for project creation and `forge install --upgrade --environment staging --site one-atlas-yeam.atlassian.net --product Jira --non-interactive --confirm-scopes`. Check `forge install list --environment staging --non-interactive`. A clean install requires an authorized separate tenant. Do not use an uninstall to simulate one. Production and judge distribution require separate approval.

## What works in the new path

| Area | Implemented | Limits and checks still required |
| --- | --- | --- |
| Workspace | Current Jira project, owner-private versions, first baseline, promotion, rename, candidate parent, latest saved pair, project creation and ownership ledger | Enter through a project page. Requires Jira global administration, project administration and browse. Verify the Kanban template, lead, actual consent and access on the target plan. No automatic project replication. |
| Revisions | Local file inspection, related-rule selection, retained source, revision download, editing of existing branches and expressions, and reuse of flat components | A local file may contain up to 5 MiB. The selected export must fit 48,000 bytes, 12 uniquely named rules, 20 top-level components per rule, 100 total nodes per rule and 12 nesting levels. Check native re-import and activation in Jira. |
| Analysis | Creation and single-field change triggers, grouped conditions, nested IF, ELSE IF and ELSE, smart-value loops, chained actions, possible cycles, numeric and date boundaries, focused or pairwise coverage, and suggested expectations | Jira evaluates expressions. Input coverage cannot establish branch execution. Connections, unbounded related targets, cycles and unsupported actions are blocked. Only enabled revisions can run. |
| Replay | A fresh work item per case and version, with an optional linked item, parent or subtask. Check status, Priority, dates, numeric, text and single-select custom fields, assignments, labels, descriptions and visible test comments | Use one relationship per comparison. Verify field mappings and isolation. Bench creates the fixtures and applies the initiating edits. Jira performs configured actions. Dynamic text and private outputs are compared by fingerprint. |
| Evidence | Frozen suite snapshot, at most 16 cases, ten observed fields, exact ordered revisions and environment fingerprint, timeline, Jira links and paired outcomes | Suite versions are workspace serials. Scenarios are saved inside suite snapshots. No independent guided scenario library, archive, drag ordering, dashboard-wide search or independent pairing of arbitrary runs. Previous library remains available. |
| Integrations | Existing authorized P2 Rovo and MCP readers and previous Bench controls retained | Guided reviews require fresh owner, admin, pin and fixture checks. External retrieval remains to be verified. |

The cap on journal work is 190 create/read/edit checkpoints per lane. Creation settles for at least five seconds. Each edit is observed after a selectable 15, 30 or 60 seconds. More than 60 seconds late fails closed. A pause does not stop deadlines. Changelogs must fit one complete page of 100 records and 120 tracked changes. The runner compares observed state and ordered field changes, including pseudonymous author differences. Fixture keys, dates of observation and generated summaries are excluded. An accepted expectation can forbid a value throughout the observed history or require a value at the final observation. Unaccepted suggestions have no effect on a verdict. Declared changes apply to the whole scenario and cannot override a forbidden value. Missing observations are inconclusive. An unchanged result can also mean neither revision acted.

## Access, retention and migration

- The resolver derives cloud, project and owner from trusted context, rechecks Jira permissions, and scopes storage to the installation and existing hashed project/user prefix. The guided path adds keys beginning with `guided:`. There is no backfill or destructive migration. Existing metadata-only references remain metadata. The previous workspace uses the original authorization and storage contracts.
- The source and artifact use Forge secret storage. The owner-scoped index lets the privacy erasure handler delete secret values. KVS holds the supported model, actor references, names, pins, observations and claims. Names and observed text must be non-sensitive. The local and server filters are conservative checks, not comprehensive secret detection. Inspect exports before upload. Do not upload credentials, private payloads or external integrations. Retained raw files are not sent to Rovo or MCP.
- Saved versions and evidence persist until erasure or platform retention applies. Clear session resets the current view and unsaved selections. Saved plans, version history and Jira issues remain available. The separate project trash action requires the original creator record, administrator rights, matching project ID, key, sandbox name and project lead, and typed key confirmation. Older projects lack a creator record and are excluded. No permanent purge or individual fixture deletion control is provided. Owner erasure does not provide full lifecycle reporting for all people named inside exports. Review third-party account retention, orphaned secret indexes, payload limits and storage consumption before a public release. The guided serial limit is 200 per record type. Large histories can still encounter invocation or response limits.
- A single-project source does not prove isolation. Scope, incoming global rules, actor permissions, notifications, workflow post-functions, downstream integrations and the exact active revision require administrator review on each lane. Do not run if any are uncertain. The app cannot independently establish the active hash. A new sandbox does not isolate site-wide automations.
- No automatic retries of an admitted mutation. If an invocation stops after its claim, inspect the saved timeline and search the disposable project for the generated Regression Bench summary. Reconcile the work item and history before freezing a fresh pair. An interrupted create can lack a visible marker. Cancellation stops future work when observed. In-flight Jira operations can finish.
- For manual cleanup stop pending runs, disable test rules, confirm no in-flight effects, preserve the evidence needed, and match the project, type, issue ID and exact generated summary with the saved receipt. Require separate explicit approval before any deletion. Keep existing projects intact. Only remove a verified disposable sandbox after reviewing its entire contents and saving any evidence you need. Removing or moving a fixture can make its evidence unavailable.

## Large drafts and cleanup

The Test Cases picker shows buttons for up to 49 cases. At 50 cases, a numbered dropdown replaces the grid. The Test Plans list keeps its checkboxes and aligned Edit controls. Select at most 16 cases to freeze each plan.

Both cleanup controls are in Test Environment. Clear session affects only this open workspace view. Reloading can reopen the latest saved plan. Moving an eligible sandbox to Jira trash removes access to the whole project for all users and can make retained evidence inaccessible. The request uses the authenticated administrator and Jira’s enableUndo option. No permanent-delete fallback is sent.

## Release checklist

- **P0 partial** — guided revisions, supported editing and handoff, environment discovery, generation, replay and differential comparison are implemented. Pair 3 and its independent recovery verified the Review cascade. The [second rule family](evidence/ARBTEST2.md) has a native baseline. Verify its modified rule, additional edit round-trips, ordered edits, interrupted writes, second-user denial, permission consent and independent Jira Free installation before release.
- **P1 partial** — pairwise inputs, suggestions, native expressions, related fixtures and bounded observations have local tests. Native verification of the expanded rules is pending. Broader actions, reusable standalone scenario versions, additional assertions, cleanup and hosted Rovo verification remain open.
- **P2 deferred** — concurrent trials, scheduled or webhook triggers, external-effect verification, broader editor and causal inference.
- **Release held** — no new production release, sharing link, eligibility determination or judge outcome.

## Rollback

Use the [staging rollback instructions](P35.md#rollback) first. The archives below are historical.

Verify `sha256sum -c SHA256SUMS` inside [the previous staging archive directory](../p11/evidence/p4/) or [production rollback directory](../p11/evidence/p2/rollback/). Both sets passed verification on 19 December. Use the 3.2.0 candidate archive for the previous staging source. Rebuild in isolation per [the prior runbook](../p11/P4_RELEASE_ROLLBACK.md). Preserve the app ID, installation and KVS. An approved rollback deployment creates a new release and may require another consent if scopes change. The older UI will not display guided records. Do not remove the guided secret erasure handler while guided data exists.

## Platform references

[Automation API restrictions](https://developer.atlassian.com/cloud/automation/rest/api-group-rule-management/) · [Credential rules](https://developer.atlassian.com/platform/marketplace/security-requirements-faq/) · [Native import and export](https://support.atlassian.com/cloud-automation/docs/import-and-export-jira-automation-rules/) · [Project REST API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-projects/) · [KVS limits](https://developer.atlassian.com/platform/forge/limits-kvs-ce/)
