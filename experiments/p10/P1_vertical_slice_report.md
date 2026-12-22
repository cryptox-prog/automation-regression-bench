# P1.0 vertical-slice report

**Technical vertical slice passed. Product advantage remains inconclusive.** Forge 5.0.0 supported no-code authoring, versioned reuse, fresh fixtures and evidence review. Forge Bench and the equivalent standalone Jira REST runner agreed on all seven case/revision pairs. The spike established a code-free path. It did not measure repeat-cycle hands-on savings or setup payback.

| Decision area | Status | Evidence |
|---|---|---|
| Product workflow feasibility | PASS for the live vertical slice | The operator authored, edited, restored, ran and reviewed scenario A through the Forge project page and completed the remaining matrix. |
| Native execution correctness | PASS for the observed matrix | Seven Forge and seven REST runs matched the predeclared expectations. Jira independently corroborated the Forge fixture states and histories. |
| Test authoring and reuse | PASS | A was changed and restored without source or credential edits. A/B/C reused the same saved Forge versions across both revisions. |
| Fixture isolation | PASS within the observed Jira scope | The operator checked applicable Jira rules twice. Fourteen app-created or comparator-created issues stayed in E1A. The invalid-seed fixtures received no initiating edit. Studio and other integrations were not independently audited. |
| Product-level advantage | INCONCLUSIVE | The two runners matched. No paired manual/Forge active-human timings, comparative setup measurements or administrative adoption test. |
| Installation readiness | INCONCLUSIVE | Existing development install and operator project-page run worked. Fresh installation, new-user consent, live interruption recovery and dependency release findings remain open. |
| Remaining critical path | OPEN | Restore guarded-on, measure administrator effort, and validate installation reliability and release dependencies. |

## Live guarded comparator receipts

| Case | Fixture | Observed state and decision |
|---|---|---|
| A Pending blocks completion | E1A-18 | Due date edited, Priority Low, To Do / Pending. Observed pass. |
| B Accepted permits completion | E1A-17 | Due date edited, Priority Low, Done / Accepted. Observed pass. |
| C Review-only unchanged control | E1A-19 | Review Accepted, Priority Medium, To Do and Due date blank at checkpoint. Observed pass. |
| D Invalid seed | E1A-20 | Native creation started To Do while the seed required Done. The initial-state mismatch stopped execution before an initiating edit. |

All four create calls returned HTTP 201. A, B and C had one HTTP 204 edit apiece and complete bounded issue history. D stopped after post-setup verification. No existing fixture was edited. No rule or workflow was changed by P1. The evidence shows observed issue changes and the authenticated actor classes. Expanded native audit for these four REST runs has not been captured. [Native results](P1_native_execution_results.csv) · [Scope evidence](evidence/scope-attestation.md)

## Verification and limits

- E0 and E2-A supplied the prior resolver and issue REST transport. E1-A supplied actual guarded and unguarded references and stable field semantics. Neither set of trials was rerun as historical confirmation. [E2-A report](../e2a/E2A_feasibility_report.md) · [E2-B decision report](../e1a/docs/E2B_portfolio_recovery.md)
- TypeScript checks passed. A synthetic engine smoke covered both revisions, controlled invalid seed, missing effect, the lost mutation response path, late resume and concurrent operation claims. That is implementation verification with no Jira writes. The four standalone receipts above are native evidence. [Local smoke](evidence/local-smoke.json)
- The install upgrade added `storage:app`, retaining signed-in user Jira access. The same development app remains installed on the authorized site. Prior iframe handshake failures are disclosed. Development deployment is separate from user-facing render and a clean judge install. [Deployment evidence](evidence/development-deployment.json) · [Prior panel blocker](../e2a/evidence/forge-panel-blocker.md)
- The standalone guarded comparisons ran on independent fixtures in parallel. No active-human timing or manual effort savings were measured. This keeps the 30% repeat-cycle and three-rerun payback targets open. Technical equivalence and code-free authoring in the planned UI are different hypotheses. [Workflow comparison](P1_workflow_comparison.csv)

See [architecture](P1_architecture.md), [domain contracts](P1_domain_contracts.md), [risk register](P1_risk_register.md), and [exact operating and comparison steps](P1_remaining_implementation_plan.md).

### First signed-in Bench run

The operator saved Template A, saved a changed equality expectation as a new version, then restored and saved the intended inequality. The Forge run used restored scenario version `7069cd5a-55d8-4066-978b-e4a2a533e4e0` with guarded-on. Fixture creation returned HTTP 201 and the initiating edit returned HTTP 204. E1A-21 held To Do/Pending/Low at the 60.956-second checkpoint. This is live evidence of no-code editing, version save, automatic fixtures and supervised native execution through Forge. The report supplies the executed version ID. Intermediate version IDs and expanded rule audit are unreported. [Operator receipt](evidence/forge-a-guarded-operator.json)

An independent Jira REST read returned the expected run-specific issue summary and label plus the same final state. The complete history held two records, the initiating Due date edit and Automation for Jira moving Priority from Medium to Low. No status transition appeared in the fetched history. The independent read corroborates the observed native outcome. [Jira cross-check](evidence/forge-a-guarded-crosscheck.json)

### Live Forge matrix across revisions

The operator reported all seven Forge Bench trials across guarded and unguarded revisions, including the earlier guarded A. Case A used the exact same saved version and changed from observed pass to assertion failure when the Review guard was removed. Cases B and C reused their saved versions and passed under both revisions. Case D stopped at an initial-state mismatch after fixture creation and before an initiating edit. All five initiating edits in the six follow-up runs returned HTTP 204. The six-run elapsed total was approximately 444 seconds, including fixture setup and waiting. Active operator time was not measured. The operator checked both E1A and Global automation scope and left baseline-on live for standalone comparison. [Operator receipts](evidence/forge-followup-operator.json)

Independent Jira REST reads corroborated all six follow-up fixture identities, current field values and complete issue changelogs. Baseline A ended Done/Pending with the initiating edit and two downstream Automation for Jira changes. B ended Done/Accepted and C stayed To Do/Accepted/Medium in both revisions. D still had a blank Due date and empty changelog. [Forge matrix Jira cross-check](evidence/forge-matrix-crosscheck.json)


## Final technical comparison

| Case | Guarded-on Bench / REST | Baseline-on Bench / REST |
|---|---|---|
| A · Pending review blocks completion | Both pass. To Do/Pending/Low. | Both fail. Done/Pending/Low. |
| B · Accepted review permits completion | Both pass. Done/Accepted/Low. | Both pass. Done/Accepted/Low. |
| C · Review-only unchanged control | Both pass. To Do/Accepted/Medium. | Both pass. To Do/Accepted/Medium. |
| D · Invalid seed | Both reject the seed before the initiating edit. | Outside the predeclared matrix. |

The standalone baseline-on runs used fresh E1A-30, E1A-28 and E1A-29 for A, B and C respectively. Each accepted issue creation and a single initiating edit. Baseline A failed its status assertion even though the underlying Due date and automated Priority changes succeeded. Baseline C changed only Review in the tracked history. The reported Forge version identities were equal across both rule revisions. The standalone scenarios used equivalent declared inputs and checkpoints. [Native result ledger](P1_native_execution_results.csv)

The account used by the direct scoped token is separately authenticated from the signed-in Forge user. The two main methods used the same runtime semantics and fixture eligibility checks. The 444-second Forge aggregate includes creation, execution and waiting. Standalone cases ran in parallel. The totals cannot establish a relative speedup. The manual grid is documented and historical manual evidence exists, but there were zero timed matched manual tasks in P1. The E2-B target of approximately 30% repeat-cycle hands-on savings and three-rerun payback is untested. [Comparison sheet](P1_workflow_comparison.csv)

The demonstrated product distinction is that the operator could author, change and reuse expectations in Jira without touching source or configuring a separate API token. There is no measured superiority over a well-configured REST or low-code workflow. This supports carrying the working slice into a timed administrator pilot, with competitive validation and production readiness still open.

Baseline-on remained active at close-out for the confirmed comparator batch. Restore Review equals Accepted in the disposable R2 through Jira UI, keeping Allow flow trigger enabled. The runner did not change the automation configuration. Leave the fixtures available for audit.
