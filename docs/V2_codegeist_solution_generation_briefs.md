# Codegeist 2026 — Conditional problem briefs for independent solution generation

**Version 2.0 | 2 December 2026 | No final project selection.**

## F/H. Standardized problem specifications for independent solution-generation agents

These briefs are deliberately solution-neutral. Required inputs are minimum facts; a candidate may obtain them differently if authorized and reproducible. Outputs specify user decisions, not a UI or architecture. All briefs inherit shared protocol below. The companion `codegeist_solution_generation_briefs.md` contains just this section and common requirements for distribution. IDs P01–P05 are new; do not confuse S1 O01 with independent I-O1.

### Shared protocol for all briefs

1. Identify target role, exact decision, trigger, input provenance, operational consequences and narrow failure. Do not expand to a platform, dashboard or universal AI system. Explicitly name out-of-scope cases.
2. Core uses genuine Forge and a qualifying native integration. No assumed paid entitlement, external enterprise API, telemetry feed, PHI, proprietary corpus, Preview API, or graph access. Structured imports allowed when authentic target workflow can provide them; synthetic data is a labeled evaluation fixture, not proof of access or demand. If using both Jira and Confluence/JSM, verify compatible deployment and scopes (AUD-045); no silent permission bypass.
3. Test actual authorized and denied users, inaccessible/deleted artifacts, incomplete history, and clean second-site installation. Missing evidence must not become a favorable result. A reviewer retains authority; no automatic legal/compliance/safety certification or production changes.
4. Strong baseline must include native configurable workflow and relevant commercial incumbent where available; compare same information and privileges, same scenario, setup and maintenance effort, reviewer steps, errors and latency. If competitor inaccessible, distinguish documentary comparison from trial. Compare against a simple human/table baseline too, but not just that.
5. Proposed small labeled fixture: 18–30 balanced cases, independently prepared/checked or hold out several cases from solution generator. Include positives, negatives, irrelevant changes, unknown/permissions and boundary conditions. Exact deterministic rules should match all supported known cases on the fixture; zero false favorable results on deliberately missing essential facts is a **release gate**, not a statistical guarantee. Report denominators and failure breakdown, not only accuracy. For human-review timing use at least five paired tasks, alternate order, report setup separately, and show raw/median results. A 25% median reduction is a useful planning heuristic inherited from S1, not an empirical target or mandatory universal rule: a previously undetectable consequential violation can be sufficient even if no time saving. Define minimum meaningful improvement before testing; no fabricated ROI or prevented incidents.
6. Distinguish problem validity, modeled computation and field effectiveness. Synthetic tests can prove implementation on supported cases, not demand. Demo a coherent workflow with one realistic triggering change, evidence and decision, one legitimate counterexample, one unknown. Prepare sub-five-minute video and install/configuration instructions. Five equal judging criteria; technical implementation first tie-break. Reserve several days for evaluation, UI and submission.
7. Advancement gates in each brief must be documented pass/fail before substantive solution proposals; if unmet, explicitly label hypothetical/hold, not a passing decision. Agents may suggest different approaches after gates; do not require AI, Teamwork Graph, MCP, a particular UI, algorithm or storage choice. Cost cap must be chosen by user; no paid provisioning assumed. No final project selection in this handoff.

### P01 — Cross-object approval evidence applicability

**Crosswalk:** I-O1 / S1 O09. Business teams. Evidence: AUD-014/019/043/045/050/052; S1 W02/03/04/36; N07–09/12/13/23.

**User and decision:** Procurement or change approver, after a request was approved and one explicitly relied-upon linked specification or work record changes. Decide whether review is required under the recorded approval policy, not whether the original legal approval is void. Failure: approval badge remains despite a material change in evidence; alternatively harmless change causes unnecessary review.

**Support and counterevidence:** Native approval and vendor drift detection establish recognizable workflow, not frequency. Approval Drift already handles selected request fields, policy and unknown; native Confluence/Jira branches can reset or notify across objects; Linked Docs Review advertises change-linked document review. No exact target-workflow comparative failure measured. If policy mandates every revision to reapprove, simple reset is adequate.

**Required input:** approval ID, actor/decision/time, exact bound evidence version or prospective approved scope, current version, typed policy-defined material attributes, explicit links, identity/visibility. Do not infer approved evidence from current links or timestamp alone. JSM request approvals, Jira issue/changelog and Confluence version APIs are plausible; prospective binding permitted if historical data is insufficient and workflow naturally occurs after installation.

**Desired output:** affected approval, bound versus current artifact/version, scoped difference and source, review required / no material change within known scope / unknown. Separate actual native approval state. Edge cases: link changed after approval, cosmetic change, revoked approval, multiple approvers, denied page, stale snapshot, superseded spec. No automatic invalidation or unrestricted NLP judgment.

**Baselines:** Approval Drift, native approval and cross-product/linked Automation, version-based reapproval, explicit field checklist. Compare identical policy; measure missed material changes, unnecessary reviews, correct unknowns, number of manual lookups/configuration.

**Acceptance/evaluation:** 24 labeled cases (8 relevant, 8 irrelevant, 8 incomplete/ambiguous); all supported known deterministic cases correct, none falsely clear when scope unknown. Demonstrate one linked-artifact case current-state or all-edit rule handles poorly at comparable setup; reviewer validates materiality. No claim of measured real audit loss.

**Gate B/T04:** before generation, establish one authorized real approval flow with exact binding or credible prospective capture, including denied case, and one differentiating scenario against Automation/Approval Drift. If neither binding nor meaningful delta exists, defer. If only local-field drift remains, eliminate formulation. **Why promising:** tight decision, native work context, bounded logic and strong demonstration conditional on gate; possible app-owned MCP or Rovo review only if adds value. No direct assumption of Graph.

### P02 — Cross-rule automation behavioral counterexamples

**Crosswalk:** I-O6 / S1 O03. Software teams/Jira administrators. Evidence: AUD-039/040/049/050/052; S1 W10–13; N02–06.

**User and decision:** Jira administrator before enabling or editing a rule interacting with one or two other rules. Decide whether a specified operational invariant can be violated within supported behavior. Failure: conflicting writes/retriggers or unintended state transition appears only from interaction; a static loop warning is not necessarily a real violation.

**Support and counterevidence:** native documented rule examples and failure troubleshooting, real static analyzer products. RuleSignal static risk review and Risk Analyzer export/audit correlation cover inventory and risk; native test/audit can resolve simple cases. No independent evidence of widespread cross-rule errors or exact lack of behavior trace.

**Required input:** administrator-authorized JSON export from isolated Jira Cloud site; declared rule enabled/retrigger settings, supported triggers, conditions and state-changing actions, relevant starting issue fields and allowed events, explicit invariant. Scope to 2–3 rules; no requirement for entire instance. Do not retain exported secrets. Rule-management endpoint unsupported for Forge/OAuth2 (N02); export is supported (N03). Native audit and actual issue state ground truth.

**Desired output:** concrete violating event/condition/state sequence with rule IDs and invariant, or no counterexample within the stated modeled bound, or unsupported/unknown. Clearly label modeled versus observed trace; not proof of absence of errors in production. Out of scope: arbitrary smart values, external requests, uncontrolled branches, unsupported asynchronous behavior, arbitrary scheduling. No production execution.

**Baselines:** RuleSignal, Risk Analyzer, native automation audit and isolated manual trial, simple static trigger/write overlap or graph cycle check. Same exports and invariant.

**Acceptance/evaluation:** 20 fixtures (8 faults, 6 valid within model, 6 unsupported), target ≥90% modeled-fault recall and precision (report integer counts; with 8 positive cases this effectively requires all 8 for recall), no unsupported false-safe label, reproduce at least three distinct predicted traces in sandbox with expected end state and native logs. If order nondeterministic, distinguish feasible trace versus guaranteed behavior. Use actual exported data, not a handmade DSL standing in for Jira.

**Gate B/T03:** actual exports parse required fields; two or three supported-rule interactions can be reproduced and at least one is not an equivalent static analyzer result or trivial native check. Stop if required semantics missing or modeling too broad. **Why promising:** distinct computational question, objective evidence and technical substance; risks are semantic fidelity and limited scope. Potential reusable MCP check only if appropriate; no need for live rule API, graph or AI.

### P03 — Corrective-action evidence assurance

**Crosswalk:** I-O2 / S1 O02, with narrower default scope. Software teams. Evidence: AUD-016/043/050/052; W09/44/45; R3 S04; N10/N19.

**User and decision:** Service owner/SRE at incident corrective-action closure or verification review. Decide if the stated preventive requirement has applicable verification evidence; optionally whether a predefined recurrence/exposure criterion was met. Failure: done work treated as verified improvement without evidence or valid scope; zero observed recurrence when no meaningful observation occurred.

**Support and counterevidence:** SRE postmortem practice and JSM track actions; Rootly explicitly recommends closure evidence and repeat metrics, Vanta tests incident tickets. Good organizational practice or a required evidence field may be sufficient. No verified comparative gap, no observed reduction in actual incidents.

**Required input:** originating incident/class, corrective action, reviewer-specified verification criterion, linked test/drill/configuration evidence and version/deployment applicability; optional exposure, observation window, recurrence count and stable class definition from authorized structured source. Denominator must reflect eligible opportunity for recurrence, not just total tickets. Jira/JSM work links/history likely; production telemetry not assumed.

**Desired output:** implemented/not implemented, evidence satisfies criterion / fails criterion / awaiting evidence / insufficient or superseded; source and rationale. Optional exposure extension reports counts/window and comparability, not causal effectiveness. Edge cases: no traffic, small observation count, changed incident definition, overlapping mitigations, missing evidence, approved risk acceptance. No prediction, universal root-cause inference, or preventive guarantee.

**Baselines:** required verification link/checklist, JSM PIR or Rootly follow-up and spreadsheet; Vanta evidence tracking. Compare actual criterion validity, not ticket status. If a single field achieves same outcome, stop.

**Acceptance/evaluation:** 24 cases incl. closure without evidence, wrong-version evidence, applicable evidence, accepted exception, unknown; if exposure branch, include zero/low and incomparable exposure, repeated incidents. All supported deterministic evidence checks correct, no false verified when evidence missing; one real review case where checklist alone fails, measure review time/steps. Longitudinal outcomes out of scope.

**Gate B/T05:** practitioner identifies one real preventive claim, relevant evidence and current gap; verify actual source fields. If exposure data not available, omit extension; if only generic checklist remains, defer entire brief. **Why promising:** tangible operational decision with accessible Jira links, credible impact story and measurable evidence review, provided it is more than follow-up management. Optional app-owned MCP/Rovo query if useful; no paid observability assumption.

### P04 — Historical cross-object mandatory control conformance

**Crosswalk:** S1 O10 / narrower alternative to I-O3. Business teams. Evidence: AUD-039/043/045/050/052; W14/15/35/36; N08/12–16/22.

**User and decision:** Procurement or change-process controller when a fulfillment/change closes, determine whether required approval on a related request occurred before the controlled act, accounting for authorized waiver. Failure: current statuses all look valid, yet approval was late or attached to the wrong case at the time. Not a generic current readiness validator or process-mining dashboard.

**Support and counterevidence:** process conformance established and Cloud Process Advisor advertises compliance findings and handoff analysis; native validators/Automation and JMWE expressions cover many current-state cases; Ketryx and Celonis adjacent. No observed exact cross-object gap. Historical witness is only defensible distinction, not graph visualization.

**Required input:** approved invariant, stable request and fulfillment IDs, event history and reliable order, relation as of controlled action, approval event, waiver scope/authority where used. Do not infer past roles from current membership; restrict to explicit event authority or verified source. Forge same-site link events N16 support prospective capture only if needed; conventional changelog API N13. No historical completeness assumption.

**Desired output:** control witnessed / violated / insufficient with chronological source events, relevant relationship and explicit waiver if valid. If policy itself ambiguous or event times tie, do not claim compliance. Edge cases: late approval, changed link, reopen, valid waiver, denied request, event gaps and ordering ambiguity. No automatic certification, broad worker monitoring or universal conformance.

**Baselines:** native approval gate, linked expressions, simple event-date table/JQL plus Automation; Process Advisor Cloud free (up to 500 advertised) and object-centric process-mining reference. Compare prevention vs retrospective detection distinctly: if preventive control is practical, historical detective app may have no value.

**Acceptance/evaluation:** 30 traces (10 violation, 10 valid, 10 unknown/waiver), exact known-state decisions, zero false compliant on missing evidence, one scenario whose historical witness is useful despite all current states valid. Record configuration and review steps. No claims about population control failure frequency.

**Gate B/T06:** demonstrate actual time-of-event relation/approval evidence (or meaningful prospective boundary) plus a nontrivial historical case where validator/prevention and Process Advisor do not give comparable result. If no historical record and prospective capture not operationally useful, defer. **Why promising:** native work history, chronological decision rather than semantic guessing, potentially strong evidence explanation. Risk higher than earlier I-O3. A native workflow-only solution may win the comparison and invalidate it.

### P05 — Supplier interface revision compatibility

**Crosswalk:** I-O8 / S1 O17. Specialized industries, category depends on actual target. Evidence: AUD-020/045/050/052; R3 I04 IND-007–009; W20/23/34/39–41; N20.

**User and decision:** Systems/interface engineer accepting a supplier revision for a component with agreed technical interface requirements. Decide if changed guarantees remain compatible with consuming system constraints and identify work requiring review. Failure: two valid local specifications become incompatible across handoff despite individual progress.

**Support and counterevidence:** NASA interface management procedural guidance supports importance in its setting; formal ALM/MBSE already checks typed interface compatibility, System Composer N20 documents typed units/structure and compile-time checks, Jama suspect flags, Ansys analysis. No evidence of unmet demand in smaller Jira-resident supplier workflows. Spreadsheet may suffice. Do not imply universal engineering compatibility or safety approval.

**Required input:** authorized versioned structured interface records, producer guarantee and consumer acceptable sets, units, direction, mandatory fields, relation between components and Jira work. Restrict to one authentic interface family with explicit compatibility convention. For guaranteed compatibility require supplier possible/guaranteed output set within consumer accepted set when that is the agreed semantics; nonempty overlap alone is not enough. Unit conversion and tolerance definitions approved by reviewer; no drawings parsing. If records external, show lawful low-friction import or no claim of native data.

**Desired output:** compatible under stated model / incompatible parameter witness / unknown, normalized units, version and affected linked work. Edge cases: boundary values, open/closed ranges, missing units, incompatible enums, version replacement, optional field and direction. Do not provide manufacturing safety certification or replace engineering signoff.

**Baselines:** engineer spreadsheet or explicit checklist, Jama/easeRequirements suspect tracking, System Composer/DOORS/Ansys formal tooling. Distinguish numerical comparison from end-to-end change review. Formal math alone is not innovation.

**Acceptance/evaluation:** 30 independently labeled pair cases (10 incompatible, 10 compatible, 10 unknown/edge), exact supported arithmetic, no unknown labeled compatible, affected-item trace accurate, demonstrate practical reduction in recheck or a missing handoff witness. Domain reviewer confirms scenario and expected labels before claiming realism.

**Gate B/T07:** one actual Jira/Confluence supplier/interface workflow and approved typed sample schema or public example reviewed by domain engineer; demonstrate a meaningful gap or setup advantage relative to spreadsheet/MBSE handoff. If no accessible records or reviewer, defer. **Why promising:** different decision mechanism, low infrastructure need, reproducible ground truth, strong industry story if authentic. No automatic track-scarcity preference.


## Source pointers (shared and brief-specific)

Original AUD and W identifiers retained in briefs. N sources below were checked in comparative review; W and AUD material is inherited.

- N01: Official Codegeist rules — https://codegeist2026.devpost.com/rules

- N02: Automation rule-management REST API — https://developer.atlassian.com/cloud/automation/rest/api-group-rule-management/

- N03: Native automation export — https://support.atlassian.com/cloud-automation/docs/import-and-export-jira-automation-rules/

- N04: RuleSignal — https://marketplace.atlassian.com/apps/2379367775

- N05: Automation Usage & Risk Analyzer — https://marketplace.atlassian.com/apps/2915436104/automation-usage-risk-analyzer-for-jira?hosting=cloud&tab=overview

- N06: Atlassian example of linked-item automation — https://support.atlassian.com/automation/kb/update-linked-issues-status-when-the-linked-issue-status-is-changed/

- N07: Approval Drift for JSM Cloud — https://marketplace.atlassian.com/apps/3309130465/approval-drift-for-jsm

- N08: Native Jira automation branches — https://support.atlassian.com/cloud-automation/docs/jira-automation-branches/

- N09: Confluence automation branches — https://support.atlassian.com/cloud-automation/docs/branches-in-confluence-automation/

- N10: Rootly action items — https://rootly.com/incident-postmortems/action-items

- N11: Ketryx engineering controls — https://support.ketryx.com/hc/en-us/articles/25424500670221-What-types-of-automated-documentation-checks-including-traceability-are-available

- N12: JSM request approvals REST — https://developer.atlassian.com/cloud/jira/service-desk/rest/api-group-request/

- N13: Jira issue/changelog API — https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/

- N14: JMWE Cloud Linked Issues Validator — https://appfire.atlassian.net/wiki/spaces/JMWEC/pages/466323119

- N15: Process Advisor Free Cloud — https://marketplace.atlassian.com/apps/2562083436/process-advisor?hosting=cloud&tab=overview

- N16: Forge Jira link events — https://developer.atlassian.com/platform/forge/events-reference/jira/

- N17: Ironclad obligation edit — https://support.ironcladapp.com/hc/en-us/articles/41822340618775-Edit-an-Obligation

- N18: Vanta Jira integration — https://help.vanta.com/en/articles/14441707-jira-integration-guide

- N19: Vanta incident ticket tests — https://help.vanta.com/en/articles/11345519-tracking-incident-management-and-resolution-tickets-in-vanta-jira

- N20: MathWorks System Composer port interfaces — https://www.mathworks.com/help/systemcomposer/ug/define-port-interfaces-between-components.html

- N21: Vanta scope and test changes — https://help.vanta.com/en/articles/11346086-why-does-my-test-count-change

- N22: Native JSM workflow editor — https://support.atlassian.com/jira-service-management-cloud/docs/using-the-new-workflow-editor/

- N23: Linked Docs Review — https://marketplace.atlassian.com/apps/2245805503/linked-docs-review?hosting=cloud&tab=overview

### S1 source URLs for retained briefs

- O02 (W09 W44 W45; AUD-016 AUD-043 AUD-050 AUD-052): https://rootly.com/incident-postmortems/action-items; https://support.atlassian.com/jira-service-management-cloud/docs/incident-prevention-centre-in-service-collection/; https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/; https://developer.atlassian.com/cloud/jira/platform/changelog/; https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/; https://marketplace.atlassian.com/apps/3279603535/content-coherence-for-confluence; https://marketplace.atlassian.com/apps/1195326431/evergreen-ai-content-audit-for-confluence; https://ccm.institute/research/publications/details/contract-intelligence-2026-revisiting-the-10-contracting-pitfalls; https://community.atlassian.com/forums/discussion/3269282/how-do-teams-handle-conflicting-documentation-and-define-the-authoritative-source-in-confluence; https://marketplace.atlassian.com/apps/2529426787/dora-register-of-information; https://incident.io/changelog/2022-10-04; https://support.atlassian.com/jira-service-management-cloud/docs/what-are-post-incident-reviews/

- O03 (W10 W11 W12 W13; AUD-039 AUD-040 AUD-049 AUD-050): https://support.atlassian.com/cloud-automation/docs/import-and-export-jira-automation-rules/; https://support.atlassian.com/jira/kb/automation-rules-missing-from-export-file/; https://marketplace.atlassian.com/apps/2379367775; https://marketplace.atlassian.com/apps/2915436104/automation-usage-risk-analyzer-for-jira; https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/; https://developer.atlassian.com/platform/forge/limits-invocation/; https://developer.atlassian.com/platform/forge/distribute-your-apps/; https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/; https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/; https://marketplace.atlassian.com/apps/3279603535/content-coherence-for-confluence; https://marketplace.atlassian.com/apps/1195326431/evergreen-ai-content-audit-for-confluence

- O09 (W02 W03 W04 W36; AUD-014 AUD-019 AUD-043 AUD-045): https://marketplace.atlassian.com/apps/3309130465/approval-drift-for-jsm; https://marketplace.atlassian.com/apps/1982391444; https://support.atlassian.com/confluence-cloud/docs/request-and-manage-approvals-in-confluence/; https://marketplace.atlassian.com/apps/1220490/approval-path-for-jira; https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/; https://developer.atlassian.com/cloud/jira/platform/changelog/; https://developer.atlassian.com/platform/forge/app-compatibility/; https://developer.atlassian.com/platform/forge/distribute-your-apps/; https://developer.atlassian.com/platform/marketplace/listing-forge-apps/

- O10 (W14 W15 W35 W36; AUD-039 AUD-043 AUD-045 AUD-050): https://marketplace.atlassian.com/apps/1230330/process-advisor-enterprise; https://help.celonis.com/cpm46/en/conformance-checker; https://support.ketryx.com/hc/en-us/articles/25424500670221-What-types-of-automated-documentation-checks-including-traceability-are-available; https://marketplace.atlassian.com/apps/1220490/approval-path-for-jira; https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/; https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/; https://developer.atlassian.com/cloud/jira/platform/changelog/; https://developer.atlassian.com/platform/forge/app-compatibility/; https://developer.atlassian.com/platform/forge/distribute-your-apps/; https://developer.atlassian.com/platform/marketplace/listing-forge-apps/; https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/; https://marketplace.atlassian.com/apps/3279603535/content-coherence-for-confluence; https://marketplace.atlassian.com/apps/1195326431/evergreen-ai-content-audit-for-confluence

- O17 (W20 W23 W34 W39 W40 W41; AUD-020 AUD-045 AUD-050): https://easesolutions.atlassian.net/wiki/spaces/R4JC/pages/2234220545; https://help.jamasoftware.com/en/reference/quick-find/find-suspect-links.html; https://marketplace.atlassian.com/apps/1228398/ketryx-connector-for-jira; https://help.jamasoftware.com/en/manage-content/coverage-and-traceability/relationships/clear-suspect-links.html; https://developer.atlassian.com/platform/forge/app-compatibility/; https://developer.atlassian.com/platform/forge/distribute-your-apps/; https://developer.atlassian.com/platform/marketplace/listing-forge-apps/; https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/; https://marketplace.atlassian.com/apps/3279603535/content-coherence-for-confluence; https://marketplace.atlassian.com/apps/1195326431/evergreen-ai-content-audit-for-confluence; https://it.mathworks.com/help/systemcomposer/ug/assign-interfaces-to-ports.html; https://www.mathworks.com/help/systemcomposer/ref/interfaceeditor.html; https://ansyshelp.ansys.com/public/Views/Secured/ModelCenter/v261/en/ModelCenter_MBSE_Help/ModelCenter_MBSE/core_concepts/core_requirements.html

## Pre-solution gates (summary)

T01: eligibility, authorized native read and fresh install. T02: authentic example and inadequacy. T03–T07: brief-specific gate described above. If blocked, hold; do not claim validation. Compare against strongest baseline before committing. No final project selection.
