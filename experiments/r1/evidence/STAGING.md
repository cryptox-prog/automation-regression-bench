# Staging receipt · 19 December 2026

Forge CLI 16.0.0, app ID ending b284c. The existing CLI app name is e01-platform-probe. The Jira project page is Automation Regression Bench.

| Check | Observed result |
| --- | --- |
| Preflight | one-atlas-yeam staging major 3 current, arb-judge-p12 major 2 outdated |
| Forge lint | 0 errors, 0 warnings, 1 major-version approval for scope change |
| Deployment | Forge reported successful staging 4.0.0 deployment with one approval acknowledged |
| Installation | Upgrade complete on one-atlas-yeam.atlassian.net Jira. Additional scope manage:jira-configuration. CLI warned this is a development app on a production site. |
| Post-upgrade | Forge installation list shows major 4 up-to-date on one-atlas-yeam. No other install targeted. |
| Production | No deployment, upgrade or distribution change |
| Local verification | TypeScript and Custom UI builds passed. 26 tests passed, plus inherited synthetic smoke. Browser flow completed at widths 380 and 1120 with overflow checks and a keyboard focus check. |
| Hosted verification | No authenticated Jira UI session available through the connected tools. No new Jira project, automation import, fixture mutation, native result, clean Free installation or external agent retrieval claimed. |

The [historical staging 3.1.0 receipt](../../p11/evidence/p3/arbp2-native-acceptance-2026-12-18.md) records guarded suite f0ae6a45-8d7d-49c0-b02a-377ca97b58db and candidate cdf85fb2-f59c-4898-bc97-b78a81c09521. ARBP2-8 stayed To Do and ARBP2-10 reached Done for Pending. ARBP2-9 and ARBP2-11 both reached Done for Accepted. The operator restored the guard. Those records predate the redesign.

## Staging 4.1.0 · 19 December 2026

Forge lint passed and the staging deployment succeeded. The Revisions picker passed local Chromium keyboard selection at 380px and drag-and-drop at 1120px. Hosted picker verification remains open.

## 20 December 2026 · 4.2.0

Forge CLI 16.0.0 timed out twice during upload. The official 16.2.0 CLI with IPv4 preferred completed lint, upload, manifest validation and deployment. Forge reported staging 4.2.0. The subsequent installation list showed one-atlas-yeam major 4 up-to-date and arb-judge-p12 major 2 outdated. No production deployment or installation upgrade was performed.

[Walkthrough handoff](../WALKTHROUGH.md) · [32 local tests and smoke](walkthrough-tests.log) · [Source and UI hashes](walkthrough.sha256)

Chromium with the local test bridge passed at 380 and 1120 pixels. Tests checked the emitted /jira/settings/automation#/rule-list and /browse/LAB-1 paths. Jira's live response was not tested. The background worker has local journal and delivery tests only. No new live Jira regression outcome is claimed.

## 20 December 2026 · P3.5 / 4.3.0

Forge CLI 16.2.0 reported no lint issues and successful staging deployment of 4.3.0. The staging environment listing showed 2026-12-20T10:07:21.383Z. The installation listing showed one-atlas-yeam major 4 up-to-date and arb-judge-p12 major 2 outdated. No production deployment or change in external agent exposure. See [P3.5](../P35.md) for native evidence provenance, local browser tests and release gates.

## 20 December 2026 · P3.5 / 4.4.0

Forge lint passed and the CLI confirmed 4.4.0 deployed to staging. The installation check showed one-atlas-yeam major 4 up-to-date and arb-judge-p12 major 2 outdated. No scope changes, installation upgrades or production changes were made.

The refreshed developer credential was used locally for Jira identity, scope and fixture checks and an independent recovery. Only ARBP2-22 and ARBP2-23 were created and edited. The application received no token. The operator's restored automation produced the expected results. Jira histories for ARBP2-18 through ARBP2-23 were rechecked, including matching the export actor against Jira's changes. This did not create a hosted recovery record or attest to the exact private hosted suite. See [native evidence](../P35.md#native-evidence-and-recovery) and [the recovery review](example-recovery-review.md).

The standalone recorded sample made no remote requests during local Chromium testing at 380 and 1120 pixels. The local project flow also passed both widths. The signed-in staging UI, independent native family, independent Free install and external coding agent workflow still require verification. [Test output](p35-recovery-tests.log) · [Checksums](p35-recovery.sha256) · [Rollback](../P35.md#rollback)

## 20 December 2026 · Experience redesign / 4.5.0

Forge lint passed. The CLI confirmed 4.5.0 deployed to staging, with one-atlas-yeam on major 4 up-to-date and arb-judge-p12 on major 2 outdated. No production deployment, new scopes, fixture writes or automation changes were part of this redesign.

The seven sections now use task-oriented navigation, a separate version comparison and library, a test case selector, coverage counts and grouped execution history. The shared Results and recorded sample components show compact outcomes and expandable evidence. Investigation and timeline copies revalidate the selected live review. Free text and raw account IDs are withheld from the copied evidence.

[Local screenshots](browser/EXPERIENCE.md) · [38 tests and smoke](experience-tests.log) · [Checksums](experience.sha256) · [Rollback to 4.4.0](../P35.md#rollback)

Offline tests include conditional field edits and issue creation with a different option catalogue. A second isolated test project and export are still needed for native execution. Verify signed-in Jira layout, clipboard behavior and the hosted recovery flow. The independent installation and video remain deferred.

## 21 December 2026 · Staging 4.6.0

Forge timed out during the initial lint request. The retry passed lint and deployed 4.6.0. Forge reported one-atlas-yeam up to date. The update covers suggested test controls, disclosure arrows, labels for duplicate versions, count grammar, compact navigation, scroll restoration and the three-stage sample beginning at Original.

[Local browser captures](polish-screenshots.zip) · [38 tests](polish-tests.log) · [Checksums](polish.sha256). The local browser tests verified the disclosure state, duplicate version labels, stage progression, compact navigation and desktop scroll restoration. No authenticated hosted browser run. ARBTEST2 was checked read-only and had no visible issues. A new automation export and external MCP connection remain outstanding.

## 21 December 2026 · Staging 4.7.0

Forge lint passed and staging deployment succeeded. [ARBTEST2 compatibility](ARBTEST2.md) · [39 tests](dates-tests.log). No native run or Jira writes. Restore the 4.6.0 source snapshot to roll back the importer.

## 21 December 2026 · Staging 4.8.0

Forge CLI reported a successful deployment of 4.8.0 and no lint issues. The existing one-atlas-yeam Jira staging installation reported major 4 up to date. This release uses the existing scopes. Production, external access, automation rules and Jira work items were unchanged.

The guided workflow now supports native expressions and nested branches on observable actions, paired related work items, focused and pairwise input selection, a test budget, and optional suggestions for forbidden or required final values. Unconfirmed suggestions have no effect on the verdict. The [walkthrough](../P35.md#generating-and-reviewing-native-tests) describes the limits.

- TypeScript, the Custom UI build, [55 automated tests with no skips](native-support.log), synthetic transport smoke and [14 offline mutations](mutations.json) passed.
- Chromium with a test bridge passed at 380, 920 and 1120 pixels, including [nested editing](browser/920-branch.png), [budgeted pairs](browser/920-pairwise.png), [suggestion review](browser/920-scenarios.png), replay and recovery. The standalone sample made zero remote requests. Both original ARBTEST2 date exports passed the separate editor round trip.
- [ARBTEST2](ARBTEST2.md) was checked with read-only Jira metadata and local plan generation. Automatic checks cannot attest to a live branch execution, native expression result or hosted browser session. The May 27 candidate still awaits a separate native run.

[Source snapshot](staging-4.8.0-source.tar.gz) · [SHA-256](rollback-4.8.sha256) · [Previous release and rollback precautions](../P35.md#rollback)

## 22 December 2026 · Staging 4.9.0

Forge deployed 4.9.0 and reported the existing one-atlas-yeam Jira installation up to date on major 4. No permissions or stored records changed. Field and workflow compatibility checks are separate from manual isolation. The execution heading distinguishes each active lane from the activation handoff, paused runs and terminal states.

[55 tests and smoke](polish48.log) passed with no skips. The 14 mutation checks passed. The type check, UI build and Forge lint passed. Chromium exercised 380, 920 and 1120 pixel layouts, the original completion handoff, expansion and collapse, expectation approval, manual copy fallback, and a separate cross-origin iframe using real clipboard reads and writes for both actions with synthetic evidence.

Both buttons copied the expected content in an isolated Chromium cross-origin iframe, including the recovery fixture in the timeline and the review text in the investigation. The signed-in ARBTEST2 tab showed the existing 14-case comparison before refresh. Jira showed its loading placeholder after deployment and repeated navigation. Hosted clipboard and handoff validation are still pending. No rule, fixture or plan mutations were performed in Jira.

## 22 December 2026 · Staging 4.10.0

Forge deployed 4.10.0 on retry after packaging was interrupted. [56 passing tests](cleanup-tests.log), 14 mutation checks, type checking, UI build and lint passed. Chromium verified the [50-case dropdown](browser/1120-large-picker.png), [Edit alignment](browser/920-suites.png), session reset and clipboard handling with a local bridge. The execution limit remains 16. Removal requires a new creator receipt, current lead and administrator checks and typed key confirmation. Removal checks used simulated records. No live deletion or hosted browser run was performed for this version.
