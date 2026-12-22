# E1-B native approval and historical control validation

**C01 — no-go for advancement in E1-B, defer.** Forge read a real pending approval round. The available caller could not complete the round, and the fixture cannot renew it. Exact attestation binding and comparative advantage remain inconclusive.

**C04 — no-go for advancement in E1-B, defer.** Two archived Jira fixtures recover the action-time relation. Native approval completeness and the live same-current-state distinction remain unverified. SQLite matched the reference on both synthetic paired outcomes.

I treated `e1ab/docs` as `e1b/docs`, the directory present in the workspace. The review used its E0 reproduction instructions and capability matrix, the E0 probe report and archived responses, E1-A's scoped credential findings, and the candidate portfolio, experiment register, and validation protocols for C01 and C04. The latter specify E2/T04/V01 and E5/T06/V04. The parent technical and competitive assessments identify native prevention and protected-field mirroring as strong comparators.

## Native access findings

A read-only check through the Atlassian API gateway returned HTTP 200 for E0TEST-5. It is a **[System] Service request with approvals** work item in **Waiting for approval**. Request Type, Approvers and Approver groups were returned empty. The Approvals field was omitted. The caller's transition list returned only **Cancel request**. The workflow-scheme read returned 401, so the published approval rules, eligibility exclusions and renewal path require inspection in the admin UI. The JSM request and approval list also returned 401 using that credential. The credential's JSM failure and the fixture's missing fields are distinct blockers. [Sanitized live preflight](evidence/direct-fixture-preflight.json)

The deployed E0 resolver already requests approvals via Forge `asUser()` and its manifest includes the documented classic read scope. A signed-in operator must repair the fixture, open the issue panel and collect the pending response. The panel was reviewed from source. The operator opened it in Jira, but the UI did not reach the point where a resolver read could be invoked. No approval or Jira mutation was performed. [Resolver source](../e01/forge-probe/src/index.ts) · [JSM REST authorization](https://developer.atlassian.com/cloud/jira/service-desk/rest/api-group-request/)

## Follow-up fixture discovery

The browser agent reported **No matches found** in the Request Type picker, saw the selected account under **Excluded approvers**, then cleared it. The browser agent opened the Forge panel but did not see **List approvals**. No resolver HTTP result was captured. The checked-in panel renders that button independently of request fields, so the missing button is a separate loading or installation symptom with an unverified cause. [Browser report record](E1B_approval_round_evidence.json) · [Panel source](../e01/forge-probe/src/panel.tsx)

A direct scoped Jira search saw five E0TEST issues and one populated request type, **Get IT help** (request type `1`), on work type `10001`. E0TEST-5 uses `10002`. The JSM service desk, request type catalog, and customer list all returned HTTP 401. Existing visible issue data establishes the mismatch for Get IT help. The full request type catalog and eligible account roster still require the signed-in project admin. [Discovery evidence](evidence/fixture-discovery.json)

## Browser retry

The operator reported that the Forge panel on E0TEST-1 stayed on loading placeholders. The issue read, approval list and consent controls never appeared, and there was no resolver response. The workflow editor offered only **Add Existing**, exposed no copy action, and gave the operator no verified way to attach an isolated workflow. The published workflow excludes the current account on E0TEST-5 and the operator found no return path into approval. The hidden **E1-B Approval Test** request type remains in E0TEST. The operator made no additional changes. [Browser retry evidence](E1B_approval_round_evidence.json)

## Forge positive control after reload

The operator reported that the panel controls rendered on E0TEST-1 after reload. **Read this issue** returned HTTP 200 in Forge user context. No consent prompt appeared. Browser DevTools diagnostics were unverified. The earlier loading symptom did not recur on this attempt. **List approvals** also rendered. [Sanitized Forge positive control](evidence/forge-issue-positive-control.json)

The operator invoked **List approvals** on unchanged E0TEST-5 at offset 0. The Forge resolver returned HTTP 404 and its generic HTTP error envelope. No round ID or pagination was available. This response does not distinguish a request configuration issue from request visibility or another endpoint condition. E0TEST-1, which has a confirmed **Get IT help** request type, returned HTTP 200 with an empty final page (start 0, size 0, limit 10, isLastPage true). This establishes approval-list access under Forge user context for that configured request. Pending-round content, detail, and multi-page behavior remain unverified. [Configured request control](evidence/forge-approval-list-positive-control.json) [Approval list baseline](evidence/forge-approval-list-baseline.json)

## Pending round after request-type assignment

The operator verified that **E1-B Approval Test** maps to work type 10002, assigned it to E0TEST-5, and confirmed it persisted after reload. Approvers and workflow rules stayed unchanged. The Forge list changed from 404 to 200 and returned one final page containing round `1`, **Waiting for approval**, with final decision `pending` and recorded creation time. The list showed no approvers and `canAnswerApproval=false` for the caller. The detail endpoint returned HTTP 200 for round 1 and matched the listed round, decision, creation time, and caller eligibility. The response omitted completion time while pending. Completion, repeat-round identity and retention remain open. [Pending list](evidence/forge-approval-list-pending.json) · [Pending detail](evidence/forge-approval-detail-pending.json)

## Final workflow verification

The operator verified that the published E0TEST-5 workflow excludes the reporter, the only available account. Round 1 has no approvers and the Forge response reports `canAnswerApproval=false`. **Approved** moves the request to **Waiting for support**. **Create Issue** is the only entry into **Waiting for approval**, so this fixture cannot create a second round on the same request through its published workflow. The operator stopped without submitting approval or making additional fixture or workflow changes. These results establish fixture limits. Platform-wide completion and renewal behavior remain untested. [Final workflow evidence](E1B_approval_round_evidence.json)

## Outcomes

| Gate | Outcome | Evidence |
| --- | --- | --- |
| Native approval access | Pass for pending list and detail | E0TEST-5 returned one pending native round after assigning its request type. Detail returned the same round. |
| Round identity and retention | Inconclusive | Round 1 observed pending. The caller is excluded, and the published workflow has no same-request return path. |
| Approval scope attestation | Inconclusive | 12 offline controls matched expected outcomes. Actual round binding and continuity are unverified. |
| Historical relation reconstruction | Pass, bounded | Ordinary link history `10006` recovered E0TEST-2 while current link is E0TEST-3. Parent history `10013` recovered issue `10001` while current parent is `10002`. Both were sequential E0 fixtures with known initial relation state. |
| Historical approval completeness | Inconclusive | Earlier valid rounds, revocations, retention, pagination and exception coverage are unverified. |
| C01 comparative advantage | Inconclusive | Structured review table matched all 12 synthetic controls. Native frozen-field workflow and commercial comparators remain unexecuted. |
| C04 comparative advantage | Inconclusive | Reference and SQL agreed on the synthetic pair. Native prevention, historized field and process mining comparisons remain unexecuted. |
| Authorization safety | Inconclusive | E0's missing-key control remains separate. No live two-account denial or resolver leakage check was performed. |

## Interpretation

For C01 the local fixed-schema hash fingerprints the reviewed source and revision. The synthetic inputs exercise request, round and actor matching, typed policy comparison, source replacement, renewed round, wrong actor, missing or denied source, and an unverified approval boundary. The continuity flag is an assumed input in that trial. Establishing it from Jira requires authoritative source revision coverage or an enforceable freeze. An authenticated separate endorsement would record what the approver reviewed under the declared policy. Its relevance to reliance and its connection to the native decision require independent evidence.

For C04 the reference joined the request at the controlled action time to policy-valid approval intervals. Both archived E0 replay cases correctly yield insufficient for conformance because they lack approval evidence. Eleven synthetic cases matched the expected outcomes, including ties, multiple relationships, relink, earlier valid or expired rounds, missing history, denial and uncovered exceptions. The synthetic early and late cases share the same current relation and current approval state. SQLite reproduced the early witnessed and late violated outcomes using the same complete intervals. A live late approval can support a violation only with sufficient coverage to rule out earlier valid approval and exceptions. The test action was a Jira transition. No authentic external action history or practitioner review was available.

Round 1 pending list and detail are captured. Reopening the native trial requires an eligible approver and a disposable workflow with an explicit return path. The remaining comparisons require identical facts and permissions plus observed capture and review effort. Commercial parity and enterprise demand remain unknown. [Reproduction](E1B_reproduction_instructions.md) · [Raw outcomes](E1B_raw_results.csv) · [Comparators](E1B_comparator_results.csv) · [Capability matrix](E1B_updated_capability_matrix.csv)
