# Codegeist 2026 — Algorithmic systems engineering proposal portfolio

**Independent solution-generation report | 3 December 2026 (IST) | SG-CS v1.0**

**Decision status: conditional research candidates, not a project selection.** All five V2 problem gates remain open. This report proposes implementable mechanisms and preregistered falsifiers; it does not certify market gaps, tenant access, competitor inferiority or experimental results.

## 1. Executive assessment

The strongest technical opportunities in V2 are not better organizational search. They are **computations over explicitly scoped evidence**: finite-state reachability, approval applicability under changes, temporal control witnesses, verification evidence coverage, and directional interface compatibility. None requires an LLM or a general-purpose knowledge graph. The important advantage is a reproducible decision with a counterexample or source witness, not a more convincing natural-language explanation.

| ID | Proposal | Decision computed | Main track | Disposition |
|---|---|---|---|---|
| CS02 / P02 | **RuleWitness** | Find a bounded, reachable violation across actual Jira Automation rules | Software teams | Deep design; first technical falsifier, HOLD T03 |
| CS01 / P01 | **ScopeSeal** | Check whether explicitly bound approval evidence is still applicable | Business teams | Deep design; first workflow falsifier, HOLD T04 |
| CS04 / P04 | **ControlChronicle** | Determine whether authorization existed before a particular fulfillment act | Business teams | Deep design; conditional on historical data and incumbent parity, HOLD T06 |
| CS03 / P03 | **ProofOfFix** | Check whether corrective-action verification evidence covers the actual claimed version and cases | Software teams | Conditional narrower design, HOLD T05 |
| CS05 / P05 | **InterfaceDelta** | Check supplier guarantee containment against consumers and route affected review work | Specialized industries | Conditional domain-gated design, HOLD T07 |

Five distinct proposals are sufficient; no artificial sixth variant is added. The numbering preserves V2 mappings. The three deep designs are choices about investigation value and computational diversity, not estimates of winning probability. P05 has attractive mathematical simplicity but much worse unverified workflow/data access; P03 may be the cheapest to build if authentic evidence is available, but a checklist is a formidable baseline.

**Cash-prize strategy:** fund cheap invalidation first, then one complete application. A working narrowly scoped Forge product with honest limitations, observable input variation, strong comparator and a compelling end-to-end demonstration is preferable to an expansive architecture that cannot be installed. Target a main track based on the actual user; treat bonus eligibility as optional and subordinate to viability. Do not infer category scarcity or odds from the number of awards or registrations.

## 2. Evidence, provenance, and competition constraints

### 2.1 Input hierarchy and method

The supplied `Codegeist_2026_corrected_evidence_register.csv` (AUD-001–052) governs audited claims. `Codegeist_2026_independent_audit.md` explains the adjudications and gaps. V2 `codegeist_adversarial_comparative_report.md`, `codegeist_solution_generation_briefs.md` and `codegeist_adversarial_comparison_matrix.csv` govern problem scope, comparator selection and T01–T07 gates. S1 `codegeist_opportunity_synthesis.md` and `codegeist_opportunity_matrix.csv` supply the O-series crosswalk and discarded opportunities; R2/R3/R4 are supporting competitive, problem and platform discovery. `codegeist_historical_submissions.csv` is secondary descriptive material; S1 identifies its outcome-visible, nonrandom coding and incomplete controls. No historical win predictor is used. Overlap among reports is not independent validation.

Evidence labels used throughout:

- **D:** documented precise capability or restriction; not a successful live call.
- **V:** vendor-advertised feature; not independently benchmarked.
- **I:** inherited evidence or qualitative domain support, not newly verified in this report.
- **A:** design assumption, engineering estimate or analytical deduction.
- **H:** falsifiable residual advantage or demand hypothesis; no demonstrated superiority.
- **U:** unknown, not tested or not accessible. A missing listing feature is not proof of absence.

The new public-document checks in §12 reopen selected high-consequence sources (rules, rule export/restrictions, Jira/JSM API, Forge modules and pricing, named competitors, literature). No authenticated tenant, export, review participant, trial, live API invocation or implementation benchmark was available to this agent. No T01–T07 operational gate is recorded as passed. The fictional examples below are **designed evaluation cases**, not customer stories. A conditional design may be written before a gate passes, but no substantive build is authorized by this report. No claims of frequency, financial loss, actual prevented incidents, commercial adoption or prize probability are established.

### 2.2 Official constraints (D; [S01], AUD-001–009)

Official deadline: 22 December 2026, noon PST / **23 December 2026, 01:30 IST**; judging 5 January–3 February 2027 per supplied timeline. $120,000 total cash awards: nine grand-prize slots (three per track: $15k/$8k/$5k) and 24 bonus slots (six $1.5k per category). At most one grand and one bonus cash prize per submission; slots are not unique-winner counts. Verify personal eligibility, distribution, dates and any amendments before submission. Stage one is viability; stage two has five equally weighted criteria, technological implementation first tie-break, followed by design, potential impact, innovation and presentation. A genuine Forge app, qualifying integration, install link, complete configuration/testing instructions and public video are necessary. Keep the video under five minutes; this is a recommendation, not a blanket disqualification threshold. Multiple submissions must be substantially distinct; not recommended under this time budget.

Bonus routes: functional Rovo agent/action/skill as required by rules, app-owned MCP tools, actual Teamwork Graph ingestion or consumption, Marketplace published or submitted listing. Calling the stock MCP server or building a private graph does not qualify. Ordinary sharing link may cease working after Marketplace listing/submission/licensing; AUD-009's separate unlicensed app workaround is not confirmed by organizers as same-entry compliance. Do not jeopardize judge access. No bonus is earned by this report. See §10.

### 2.3 Rejected opportunity expansion

V2 holds release evidence (O01), policy applicability (O08), contract amendments (O11) and SLA attribution (O13) for research. Do not promote them just to diversify: release traceability already faces Ketryx/Xray/easeRequirements; policy precedence requires authoritative scoped rules and real examples; contract obligations face Ironclad and inaccessible commercial records; SLA allocation needs trustworthy elapsed-time ownership and stronger comparator work. Simple handoff readiness (I-O3 variant) is removed: native workflow validation and linked-issue expressions may suffice. DORA register validation faces direct Cloud apps and changed regulator acceptance evidence (AUD-025 etc.). Generic dependency mapping, schedule optimization, stale-doc detection, summaries, contradiction chat and generic incident dashboards duplicate substantial native/market capabilities. Do not convert P05 into a general MBSE platform or P03 into release certification. P01/P04 share some data adapters but answer different questions; combining them before validation would dilute a demonstrable decision.

## 3. Shared engineering and test contract

### 3.1 Minimal architecture and permissions

Use Jira Cloud as primary product in all candidates, adding JSM only for native request approvals or incident records where available. A Jira/JSM same-site implementation is not a claim that every JSM operation is accessible to every user. Keep Confluence, Bitbucket and external systems optional; if a real workflow needs them, gate linked product compatibility and consent (AUD-045), or use authorized structured imports with explicit provenance and weaker confidence. Do not invent a public API for internal product capabilities. No Remote, containers, vector database, scheduled polling, paid subscription, hosted model or graph entitlement is required in the MVP.

```text
Jira admin/project/issue surface (Custom UI; React + TypeScript)
  -> Forge resolver: identity/context/authorization, input validation
     -> product REST asUser() (paginated; allowlisted fields, stable IDs)
     -> normalized source records + coverage/permission state
     -> pure deterministic TS engine (unit-testable outside Forge)
     -> typed verdict + witness + provenance + model/version/bounds
     -> installation-scoped KVS only when necessary
  <- accessible witness UI and explicit refresh; no automatic work transitions
```

P02 parses sanitized export locally in admin UI to avoid storing secrets; optional normalized Jira context is fetched as current admin. P01/P03 need bounded user-attested snapshots in app storage. P04 can compute on demand from complete supported histories; no continuous claim. P05 stores approved schema and explicitly reviewed revisions. Use `jira:adminPage` for P02; `jira:issuePanel` for per-item decisions and `jira:projectPage` for queue/configuration where necessary; `function` + resolver + `resources` for Custom UI [S05]. Use classic `read:jira-work` for issue retrieval/history, `read:servicedesk-request` for native JSM approval reads, `storage:app` for `@forge/kvs` where used. `read:jira-user` may be required for identity and admin permission operations; determine exact operation scope via docs, forge lint and least-privilege live tests, rather than broad grants. No `write:jira-work` for core; sandbox seed script or judge manually creates items with their own authorized account. No production automation changes, admin impersonation, or raw API token in app.

Documented APIs (D; no authenticated calls):

| Purpose | Operation | Dependency / boundary |
|---|---|---|
| Work item | `GET /rest/api/3/issue/{issueIdOrKey}?fields=...` | Browse project + issue security, stable numeric ID; current links/status not history |
| History | `GET /rest/api/3/issue/{issueIdOrKey}/changelog` | Paginate, oldest first; completeness of recorded facts ≠ complete world history |
| Bulk history (optional) | `POST /rest/api/3/changelog/bulkfetch` | AUD-043 documented limits, do not require bulk for 2–30 cases |
| Search (optional) | `POST /rest/api/3/search/jql` | Enhanced JQL, next-page token, access restricted; explicit issue keys fallback |
| Identity/authorization | `GET /rest/api/3/myself`; `GET /rest/api/3/mypermissions` | Check current user and required project permissions; live verify admin permission semantics |
| JSM approval list/detail | `GET /rest/servicedeskapi/request/{issueIdOrKey}/approval`; `GET /rest/servicedeskapi/request/{issueIdOrKey}/approval/{approvalId}` | Read scope + permission to see request; native response does not prove evidence version seen |
| Confluence optional | `GET /wiki/api/v2/pages/{id}`; page version APIs | Current/historical content availability and app compatibility require separate spike; no native approval API assumed |
| Rule management | Automation REST `GET /rest/v1/rule/{ruleUuid}` on public Automation base | **Forge/OAuth2 excluded**; do not use. Native JSON export/import documented; schema not guaranteed |
| Link capture optional | Forge `trigger` subscribed to Jira issue link created/deleted events | Documented event family, validate exact payload/time and IDs, duplicates/order/loss; not a history reconstruction guarantee |

The permissions list is a proposed minimal scope set, not a tested deployable manifest. An illustrative Jira-only scaffold (exact runtime and resource build directory from current CLI template):

```yaml
modules:
  jira:issuePanel:
    - key: witness-panel
      resource: ui
      resolver:
        function: resolver
      title: Evidence witness
  function:
    - key: resolver
      handler: index.handler
resources:
  - key: ui
    path: static/ui/dist
permissions:
  scopes:
    - read:jira-work
    - storage:app
# app.id and app.runtime supplied by Forge CLI registration/template.
# Add read:servicedesk-request only for the native approval branch.
```

Do not confuse UI display conditions with authorization. Server verifies principal/context and project permissions before reading or writing snapshots/configuration; uses `asUser()` reads for every source on each display. Derived results may leak inaccessible content even without raw text. Require visibility of **all** required inputs (including original linked objects, policy and source record) before displaying a detailed witness or snapshot; otherwise return generic `insufficient` without revealing restricted object IDs, existence, counts, or values. Handle 401/403/404 indistinguishably in UI where appropriate; do not turn hidden into absent. Restrict configuration and attestations to explicitly authorized roles; maintain source actor and authority at event time if needed. For stored historical values, current object visibility alone may not authorize historical content; restrict to explicit snapshot participants or trusted review role plus live source access, and test revoked access. App-owned storage is tenant-isolated but is not automatically per-user ACL-protected. Keys include stable object IDs, model/policy version and reviewer if appropriate. Use append-oriented records, idempotent IDs, no user-supplied tenant identifiers, bounded retention (proposed 30 days for transient analyses; policy-specific review records with explicit deletion). No tamper-proof ledger or compliance claim. Re-read source revision before attestation; mark changed during read unknown; no atomic cross-object read guarantee. Store minimal typed values/provenance, never credentials or full proprietary dumps. Respect pagination, 429 Retry-After, timeouts, partial results and app access rules.

### 3.2 Resource bounds and cost assumptions

Initial caps: 30 work objects, 1,000 recorded events per task, 2–3 rules, 1–3 issues in P02, 20,000 explored states, 10 transitions by default, 2 MB sanitized export parsing limit, maximum 100 typed fields per approval. Use conservative interactive budgets (engine ≤2 seconds on reference dev machine, resolver wall time target ≤5 seconds for normal task; 15-second soft abort; measured separately from network). Forge interactive limit documented as 25 seconds in AUD-040; no promise of throughput. Stop with explicit partial/unknown on cap, never 'pass'. Prefer batching/caching only when permission and freshness safe. Async Forge consumer functions (documented longer timeout where eligible) are optional after measurement, not baseline. Avoid expensive full-site history reads.

[S10] documents included monthly function allowance 200,000 GB-s and overage $0.000025/GB-s; example hypothetical 2,000 invocations × 2 GB × 2 s = 8,000 GB-s, below compute allowance if no other app usage. An additional 40,000 GB-s beyond allowance costs $1 at that rate; storage reads/writes, logs, SQL and other meters are separate. Zero paid API tokens, zero external hosting; target $0 incremental cost in dev/judge scale if free product/Forge allowances suffice; $0–10 total discretionary engineering contingency is an estimate, **not an approved budget or guaranteed cap**. Verify usage dashboard, site expiry, product tiers, billing changes and approval before any paid use. Rovo credits and MCP/Graph entitlement may add costs, especially current billing transition (AUD-048); exclude from base. Maintain available judge installation throughout judging, no reliance on expiring paid trial.

### 3.3 Evaluation protocol (applies to each proposal)

1. T01: create a trivial real Forge install, authorized read, denied read and clean independent-site installation. T02: one actual dated deidentified workflow or authentic public example with reviewer, last occurrence, baseline and material consequence; ask for counterexample where incumbent works. No gate pass based on fixture only. Log sources/versions and acquisition permission.
2. Preregister scope, fixture seed, labels, baselines, minimum worthwhile improvement and stop conditions before tuning. Have a practitioner or independent reviewer label 18–30 cases; reserve ≥25% held out, including benign controls, realistic errors, incomplete/denied data. A generated label by the implementation itself is not independent truth. Use manually calculated/reference results and sandbox observations. Separate **known-model correctness**, **coverage of authentic inputs**, **real replay fidelity**, and **workflow usefulness**.
3. Give strongest baseline identical records, privileges and time. Include its best configuration, not deliberately weak defaults. Report setup and maintenance, actions/lookups, median and raw paired review times (≥5 tasks, alternating order, same participant(s), practice task), false favorable and false unfavorable decisions, unknown rates and supported subset. A proposed ≥25% median review time improvement or a material unique witness is a decision heuristic, not an observed effect. If unable to access competitor, label documentary comparison and keep parity open. Never publish performance/ROI claims from that comparison.
4. Release gate: zero false favorable verdicts on deliberately missing essential facts; all known deterministic cases correct within the declared supported subset (P02 modeled precision/recall thresholds specified separately). Report coverage, denominators, confusion matrix including abstentions; unknown is not correct by default for an answerable case. For small samples even zero observed errors cannot establish zero population risk. Run actual permission revocation, deletion, pagination, concurrent changes, duplicate/reordered events where relevant, timeout, malformed import and clean install. No hidden synthetic data presented as real.
5. Keep a reproducibility package: source commit, manifest and install link, schema, example export/seed instructions, expected verdicts and independent labels, `npm test`, baseline procedure and raw results, exact scope/version, denied-user demonstration, cost meter and known limitations. Judges should modify an input and obtain a changed result, not watch a hardcoded path.

## 4. CS02 / P02 — RuleWitness (deep design)

### A–C. Product, target, scenario

**RuleWitness — a preflight checker that turns interacting Jira Automation exports into bounded behavioral counterexamples.** Jira administrators or software team platform owners reviewing an edit to a small group of interacting rules before enabling them. The decision is whether a stated operational invariant can be violated from specified starting states and permitted initiating events. Not a global audit score, rule builder, production executor or general distributed-system verifier.

Designed example: a change team uses a `ready-for-triage` marker. R1 reacts to a marker change and sets priority Low for routine work. R2 reacts to a priority change and transitions In Progress work to Done if Low, with rule-triggering enabled. The desired invariant is `Done implies Review=Accepted`. An item starts In Progress/High/Not reviewed. A user adds the marker; R1 changes priority, R2 closes it without the review. Neither rule is cyclic. A repair adds the review guard to R2 (or a native validator if practical). A benign case: R2 only acts in a state unreachable from R1, so a static overlap warning need not imply a violation. A third case uses unsupported smart values and yields unknown. These rule semantics are hypotheses to reproduce on an isolated Jira site; not an assertion of actual export representation or platform behavior.

### D/J. Approaches and computational mechanism

| Approach | Strength | Decision |
|---|---|---|
| Trigger/write graph, SCC/cycle check, overlapping field accesses | Cheap and covers large rule inventory | Implement as baseline, not product: can miss acyclic bad sequences and over-warn on incompatible predicates |
| Scripted sandbox scenarios with audit logs | Actual behavior under observed inputs | Strong conventional baseline and replay oracle; limited exploration, setup and order coverage |
| Explicit-state bounded reachability | Shortest modeled safety witness; can include guards, enabling flags and state | Preferred, narrowly bounded; established model checking [S18] |
| SAT/SMT bounded model checking | More compact constraints for many symbolic values | Defer; encoding fidelity, dependencies and debugging exceed initial scope |
| Full event-driven simulator or LLM interpretation | Could cover more rule constructs superficially | Reject for MVP: semantics undocumented/complex; hallucinated or ungrounded safety results |

**Formalization.** A finite transition system `(S, Init, T, Bad)`; state includes per-issue field values, pending event tokens (type, source, issue ID, before/after values or trigger snapshot where supported), rule execution phase if needed, and remaining user event budget. Each configured field has a finite domain of exact observed/declared enum values plus explicitly modeled other values only when predicate equivalence is justified. A rule has trigger match, actor/scope assumptions, guard, allowed retrigger source, effect; only deterministic supported equality/inequality on finite enums, field writes and tested transitions. MVP single issue, 2–3 rules, one action per rule, no smart values/branches/web requests/schedules; linked issues as extension after evidence. Do not assume rule action atomicity unless supported by test; restrict initial scope to verified single-step semantics or mark unknown when snapshot/re-fetch differences matter. Rule actor ability and workflow transition permissions are explicit preconditions, not inferred from admin permissions.

For user events `U` and internal events, `T(s)` enumerates allowed next transitions, including legal scheduling choices when observed/justified. Distinguish trace possible in exact supported model from speculative trace under over-approximation. `Bad(s)` is a user-chosen simple conjunction or implication violation (e.g. Done AND not reviewed). A supported finite graph can be explored exhaustively within depth d. There is no unconditional proof of production safety. If pending-event limits exclude possible transitions, or state cap reached, report inconclusive, never no-counterexample. If the model uses over-approximation, found traces are candidates requiring replay; absence only concerns that conservative model if all true transitions included, a claim not established here.

```text
check(export, initStates, allowedEvents, invariant, d, cap):
  ir, coverage = parse_and_validate(export)       # whitelist tested component types
  if any relevant unsupported behavior or required context missing: return UNKNOWN
  Q = FIFO((initial, 0) for initial in initStates)
  seen = canonical complete states; parent = predecessor + transition
  while Q not empty:
    s, depth = Q.pop_front()
    if violates(s, invariant): return MODEL_WITNESS(backtrack(parent, s))
    if depth == d: continue                      # check bad even at depth d
    for t in modeled_enabled_transitions(s, ir, allowedEvents):
      if transition semantics unknown or exceeds model capacity: return INCONCLUSIVE
      s2 = apply(t, s)                           # no real Jira side effects
      if s2 not in seen:
        if len(seen) == cap: return INCONCLUSIVE
        add state + parent; Q.push((s2, depth+1))
  return NO_COUNTEREXAMPLE_WITHIN_BOUND(d, model_version, assumptions)
```

Canonicalization must retain pending event multiplicity, snapshots, event budget and ordering when semantically relevant; never merge merely equal issue fields. BFS visits each reachable state first at minimum depth, so one predecessor gives a shortest modeled step trace for unit-cost transitions, not necessarily shortest wall-time or most likely. If transition generation depends on remaining horizon beyond state, include that state component or avoid pruning. For `n` issues with `f` fields domain sizes `m_i`, raw valuation space `(∏m_i)^n`; queue states add up to `Σ_{j=0..q} E^j` for E event types/values and q bound, plus phases and external budget. Exponential state explosion in variables and event bound. Worst case O(b^d) states for branching b; O(V+E_graph) search time ignoring transition construction/hash cost, O(V) states memory; transition generation roughly O(r × guard/action size + user-event choices) per state. Bound measured states and time; no untested partial-order reduction. Later dependency slicing by sound read/write dependencies and disjoint event effects may help; do not discard a producer of a relevant event.

Illustrative witness (not observed):

| Step | Event/action | Priority | Status | Review |
|---|---|---|---|---|
| 0 | initial | High | In Progress | Pending |
| 1 | user marker update | High | In Progress | Pending |
| 2 | R1 field update | Low | In Progress | Pending |
| 3 | R2 transition | Low | Done | Pending |

Show exact originating rule and condition, field changes, invariant broken, source export ID and assumptions. Compare repaired export using same input, not hardcoded 'fixed' badge. Audit playback is manual in sandbox only. Non-deterministic scheduling is not a guarantee that every run violates; distinguish possible, observed, and unmodeled.

### E–G. Architecture, APIs, data

`jira:adminPage` Custom UI file input, parser/engine in isolated browser code (no network or persistence of raw file); admin verifies source project, chooses initial issue via Forge resolver `GET issue` (read:jira-work), selects fields/allowed input events and predicate using typed form. Optional sanitized normalized model + result saved only with explicit consent and admin checks (`storage:app`). Use `GET issue/{id}/transitions` only if needed for current available transitions; current user's transitions do not establish actor access. Test with configured sandbox actor and workflow. Native Automation export [S02] and audit UI [S03] supply actual rule/log data. REST rule-management is explicitly excluded for Forge/OAuth2 [S02]; do not use admin API token proxy. Export format fields in public REST payload example are not proof export matches; inspect real export. Some rules can be missing from export; require declaration of selected complete rule set, no claim whole-site coverage. Filter credentials, connection metadata, URLs, emails and unsupported actions before analysis, never log raw file. If sanitized rule content cannot be interpreted, stop. App remains genuinely Jira integrated by live authorized initial state, project/field mapping and trace back to actual issues rather than just standalone file viewer.

### H–I. Differentiation and strongest alternatives

RuleSignal advertises preflight export auditing, loops, duplicate execution paths, limits and remediation, locally with zero Jira scopes [S11]. Automation Usage & Risk Analyzer advertises local risk/dependency/usage analysis; V2 reports export/audit correlation [S12]. Native run logs provide step evidence; trigger settings and workflow validators may solve individual bugs. These are substantive baselines. **H:** conditional reachability under guards, specific initial states and declared invariant produces more actionable and selective results than static warnings at similar effort. It adds a concrete state witness and a bounded comparison after repair, not merely another warning. Why might this remain inadequately implemented? Semantic fidelity and state explosion make universal dynamic analysis expensive; incumbents may deliberately prioritize broad risk detection and privacy. This is an explanation hypothesis, not a proven absence or vendor limitation. Innovation source: established model checking adapted to real Jira export and live context. AI removed: unchanged; polish removed: technical value survives but a typed invariant builder and comprehensible trace are necessary product design. Hard-to-reproduce part: trustworthy translation + replay corpus, not BFS. Worse when exports stale, smart-value-heavy, cross-system, native validator prevents issue, or a single test/static rule suffices. If a pairwise rule composition table detects the same issues at equivalent effort, prefer it or drop project. No need for general model checker.

### K–M. Failure, experiment, and demonstration

**T03 falsifier (2–4 hours before build).** Create 2–3 harmless real rules in isolated site. Export actual JSON. Confirm rule enabled state, actor/scope, trigger type, guards, writes, retrigger flags and supported action semantics. Execute a candidate violation and benign control, record issue history and audit. Compare RuleSignal/Risk Analyzer with same export if accessible; otherwise document feature parity unknown. Try straightforward native guard/validator and manual test. Stop if export lacks necessary semantics, supported subset too narrow, predicted sequence cannot be replayed, or static/native baseline provides equivalent decision/witness with no material added effort. T03 remains OPEN; not passed by public documentation.

**Central H2:** a bounded guard-aware model can find real multi-rule violations missed or ambiguously flagged by strongest practical static preflight, without producing spurious favorable outcomes. Preregister 20 groups: eight fault, six supported valid within bound, six unsupported. At least 5 held out, including distinct rule families, not just value variants. Build reference interpreter or hand trace from known actual rules and run sandbox where feasible; include disabled downstream rule, incompatible guard, no-op update, cycle with no invariant violation, acyclic bad chain, same-trigger ordering ambiguity, unsupported component, actor denial. Use equal configured rule set and explicit invariant across all methods. Static baseline returns risks, so map only if analyst can derive actual invariant witness; measure analyst time separately. Run ≥3 distinct predicted traces in real sandbox and capture logs, repeat order-dependent traces and record frequency without asserting probabilities. Required modeled recall ≥90% (8/8 if eight positives), precision ≥90% (8 true positives and ≤0 false positives with this denominator); report integer counts and valid negatives separately, coverage 14 supported of 20 designed, zero unsupported false-safe. Aim ≥1 materially useful nontrivial witness beyond best baseline or ≥25% median paired review-time reduction with noninferior decisions. Reject if competitor has equivalent reachable trace feature, faithful model needs unsupported semantics, replay contradicts predicted traces, or gain disappears against native configuration. 0.5–1.5 days for labeled evaluation plus gate; confounders: chosen bound, artificial narrow rules, actor permissions, export completeness, snapshot timing, trial availability, analyst familiarity, same rule family leakage. No production-scale claim.

Metrics: precision/recall on supported known cases, unknown calibration/coverage, explored-state counts, latency and memory, witness length, real replay success per trace, baseline setup/maintenance and review time. Performance test with 100/1k/20k reached states and cap. Demo 0:00 admin selects export+actual issue; 0:40 sets invariant; 1:15 counterexample and source; 2:00 sandbox logs already recorded, show observed state; 2:40 load modified export and benign path; 3:15 unsupported example; 3:40 clean install/data instructions and measured results. Do not run production rules.

### N–R. Delivery and competition

Software teams. Technical implementation strong conditional on semantic fidelity; design requires clear trace and supported boundary; impact unverified until admin authentic case; innovation conditional on parity; presentation strong because a before/after counterexample is legible. Optional MCP read-only `check_normalized_rule_model` tool could support admin workflow but raw export privacy and tool authorization are blockers; not required. No Graph integration. Marketplace path conditional on install-link resolution. Estimate 8–11 focused build days after gate (parser/IR 2–3, engine/tests 2–3, integration 1–2, UI/replay 2–3), plus shared QA/submission. Costs $0 target, $0–10 contingency if authorized, no LLM/Remote. MVP: import authentic selected 2–3 rule exports, typed supported map, live issue context, user invariant, bounded trace/unknown, repair compare, sandbox replay evidence, fresh install. Extensions: second issue/link branch only after fidelity, sound dependency slice, invariant templates or MCP. Reject broad smart values, full-site scan, autonomous remediation. The research challenge is real platform semantics; implementation of bounded BFS itself is straightforward.

## 5. CS01 / P01 — ScopeSeal (deep design)

### A–C. Product, target, scenario

**ScopeSeal — version-bound approval evidence with policy-scoped delta checks across linked work objects.** A procurement approver or change controller wants to know whether a previously granted approval needs review after a relied-upon specification changes, without treating every edit as material. Native approval remains a recorded fact; the app reports a separate applicability decision, never revokes or grants native approval automatically.

Designed workflow: JSM request BUY-24 authorizes procurement using linked Jira specification SPEC-17. Reviewer explicitly binds supplier ID, approved quantity and maximum unit price (integer minor currency units; fixed currency) plus approved substitute policy, policy revision and exact specification revision. The approval is recorded, then SPEC-17 receives a typographical description change: no material change under recorded policy. A later quantity increase exceeds the approved bound: review required, with exact old/new values and affected approval. The linked specification is replaced by another ID with matching values: review required if identity material, otherwise unknown until explicit policy governs substitution. If the specification is hidden from this viewer, show only insufficient. No claim a real procurement team uses these exact fields; verify T04 and T02.

### D/J. Approaches and computation

| Approach | Advantage | Decision |
|---|---|---|
| Reapprove on every edit or reset via native Automation | Simple safe policy where all revisions material | Strong baseline; can be sufficient |
| Hash selected fields in approval issue | Low-cost local drift check | Existing overlap; reject as proposal |
| Explicit typed evidence binding + semantic-policy comparison | Distinguish material from harmless delta across objects | Preferred; no AI required |
| Graph of evidence dependencies and change propagation | Faster multi-approval impact review | Optional indexed reverse lookup; no graph engine needed |
| LLM semantic equivalence of arbitrary documents | Handles unstructured policy superficially | Reject authoritative use; uncertain materiality, inaccessible data, auditability |

Let approval record `a=(requestId, approvalId, actor, decisionTime, policyVersion, B, attestation)` where `B` is a set of explicitly bound objects and typed projections: `(objectId, sourceRevision, selectedValues, relation, captureTime)`. A policy P defines predicate `accept(B,C)` for current evidence C, e.g. identity equal, currency equal, quantity ≤ approved maximum, price ≤ maximum, substitution in allowed IDs; equality predicates for material attributes. A snapshot hash over canonical sorted JSON identifies the stored payload but is **not** proof a human read it, nor proof of source immutability. Use a type-preserving canonicalization (no implicit string→number casts, decimal fixed-scale integers, normalize only reviewer-approved unordered sets, explicit null vs missing). Versioned policy must be recorded; do not silently reinterpret historical approvals under new policy. If policy revision changes and policy applicability is unresolved, mark review required or unknown as explicitly configured; no implicit grandfathering.

**Critical binding problem:** GET native approvals does not include proof of linked evidence version at approval time. Do not reconstruct B from current links or matching timestamp. Preferred prospective workflow: authorized approver explicitly reviews and attests displayed exact evidence tuple in app, with server re-reading relevant revision/values before accepting; native decision and identity/time are linked only after reading matching approval ID and actor response. If native decision predates attestation, different actor, intervening drift, or scope not declared, native-bound status remains unknown. Even matching identity/time cannot prove the native approval UI was based on that tuple. Present the app attestation as the explicit evidence-binding act and native decision as a distinct recorded act. One approver and one pending native approval only for MVP; require explicit reviewer agreement this two-step workflow is operationally acceptable. A simpler fallback is an **app-owned scope endorsement** independent of native approval, with visible separate status; if this changes the real decision or is redundant, drop the candidate. Do not claim transactional atomicity across JSM and Jira. Record capture times and snapshot ID, repeat source reads if versions change, result refers to observed revision vector at time of check.

```text
compare(approval, current, viewer, policy):
  if not authorized_all_required_sources(viewer): return GENERIC_UNKNOWN
  if !explicit_binding_valid(approval) or native_state_unresolved: return UNKNOWN
  if policy not confirmed for this approval or current read incomplete: return UNKNOWN
  for bound object and required relationship:
    if object is replaced/removed:
      evaluate explicit replacement rule; else UNKNOWN
    if revision is inconsistent during read: return UNKNOWN
    validate types and required values, normalize declared units
  differences = evaluate_each_policy_predicate(bound_values, current_values)
  if known material violation: return REVIEW_REQUIRED(witness, other_unknowns)
  if any essential predicate unknown: return UNKNOWN
  return NO_MATERIAL_CHANGE_WITHIN_RECORDED_SCOPE(source_revisions, differences)
```

Three-valued decision uses confirmed violations even with unrelated unknowns only when all necessary inputs for that violation are visible and binding valid. If a required source denied, never reveal detailed findings to that viewer. A true known violation is enough for review, but no favorable result unless complete. Native revoked/denied approval is displayed as such; not applicable even if evidence unchanged. No statement of legal validity. Compute O(k + l) for k typed attributes, l bound relationships (plus canonical sort O(k log k), set membership O(1) expected via hash sets). For batch checks with A approvals and B unique linked objects, reverse index `objectId -> approvalIds` reduces affected candidate lookup to O(outdegree); validate every permission and current revision on access. Full scans O(total evidence size); MVP on-demand one request avoids event reliability and index complexity. A DAG is not required. If policy includes cross-field arithmetic, use small explicit expressions with exact numeric types, not `eval` or user code. Constraint implication/SAT only useful for complex policies, not MVP.

**Example predicate table:** original supplier S1, approved maximum quantity 10, max price 2500 cents USD, allowed currency USD. Current quantity 8 and price 2400 passes if policy explicitly allows reduction; quantity 12 triggers review; same numeric price in EUR is not comparable without a policy-defined conversion; missing approved bound is unknown. Cosmetic description is deliberately out of scope only with reviewer-defined field selection. Policy may require total cap too; if specified, check exact integer multiplication; don't assume independent field maxima imply total constraint.

### E–G. Architecture, APIs, data

Jira/JSM same site, `jira:issuePanel` on request and `jira:projectPage` for review queue (queue optional). `GET issue` for stable linked spec ID, fields, updated and current relation; paginated `GET changelog` where necessary for revision or change evidence; `GET JSM request approval` list/detail (scope `read:servicedesk-request`) for native record and actor/decision; Jira `read:jira-work`, `storage:app` for approved binding/policy records; read user scope only as necessary. Store policy version, binding digest, revision identifier (for Jira use exact selected value tuple plus observed timestamp/history ID where supported, not fictitious Jira document version API), reviewer identity, evidence relation and status. Admin creates 1 policy schema and maps fields to actual Jira custom field IDs; typed UI explains the rule to approver. Use `api.asUser()` for fresh source reads. If approval record or identity/time granularity inadequate, require explicit separate app endorsement and do not claim native binding. If denied case fails, stop.

Optional Confluence spec version reads through supported v2 pages/version API only after compatibility, plan and permissions spike. Native Confluence approval API access is not established (AUD-014); no dependency. A typed spec in a second Jira issue supplies cross-object advantage without multi-product deployment. Authentic data requirement is a real workflow where approved scope is versioned, policy distinguishes meaningful changes, and users accept capture. Free/JSM developer site access and actual field configuration untested. No guessed approved values from ticket text, no upload of sensitive procurement data. A structured authorized import with exact source revision is possible only if real reviewer workflow can attest it and manage stale records.

### H–I. Differentiation and strongest alternatives

Approval Drift for JSM already advertises selected-field change review, separate native state, unknown cases and manual review [S13; AUD-019]. Linked Docs Review advertises change-linked document review [S14, inherited]. Native Jira/Confluence Automation branches can act across linked objects [S14], so cross-object detection alone is not novelty. **H:** explicit attested scope + typed relational constraints across objects reduces both needless review and missed material change at comparable setup versus native reset and local drift. A single native linked-rule with a copied quantity ceiling may deliver same value; demonstrate a real case with policy/revision evidence and more than one materiality category where maintaining copies or policy-specific rules is burdensome. Possible explanation for remaining gap: product stores current status and history separately, and the evidence-binding act is not standardized; different policies and object permissions complicate general solution. Not proof incumbents omit this exact feature. Advantage arises from explicit data capture + scoped rules + review workflow, not cryptography or novel algorithm. Without AI unchanged; without fancy UI a checklist-like witness is enough, but the attestation must be understandable. Hard to reproduce: low-friction correct binding, reusable typed policy and source-permission model, not hash or field diff. Worse than native when every revision material, only local fields matter, existing automation already stores exact approved baseline, or reviewers dislike second attestation. If a spreadsheet or 2 native rules reproduce decision and reviewer steps, defer.

### K–M. Failure, experiment, and demonstration

T04 (2–4h): provision JSM request workflow, create linked typed spec, attempt actual native approval reads before and after approval. Check actor identity/time, policy binding procedure and source revision using authorized and denied users. Run harmless edit, material edit, replacement link, revocation; inspect Approval Drift trial or document comparison and configure native cross-object reset/copy comparison. Require one meaningful gap and accepted prospective binding. If no native entitlement, use Jira-only explicit endorsement only if authentic target process uses it; else hold. T04 OPEN. Do not call timestamps an approved snapshot.

H1 falsifier: 24 cases (8 material changes, 8 benign, 8 incomplete/ambiguous) independently labeled under a real explicit policy, ≥6 holdouts. Include boundary equality, policy version change, actor mismatch, race, stale capture, missing links, hidden source, superseded artifact, optional vs required field, native revocation. Same policy and data provided to native version reset, configured linked Automation with snapshot fields, Approval Drift if available and human checklist. Measure material-change recall, unnecessary-review rate, false favorable on unknown, coverage, correct provenance, setup/maintenance rules, repeated reviewer time. All 16 known deterministic cases exact; 0/8 falsely favorable unknown; record unsupported fraction rather than exclude inconvenient cases. Require at least one meaningful linked materiality distinction not captured at comparable setup, or ≥25% median review time improvement without inferior decisions. Stop if all-edit reset is policy, binding cannot be trusted, native equivalent easy, or additional review burden outweighs gain. 0.5–1 day evaluation after 2–4h gate; confounders synthetic field policies, incumbent configuration expertise, attestation labor omitted from timing, plan differences, source edits during test. Count binding time and maintenance separately from follow-up review.

Demo: native approval remains approved, app shows scope record; edit irrelevant field and refresh no material change; alter quantity and refresh exact witness; restore or approve new scope explicitly; switch denied user and show generic unknown. Show actual editable data and compare native all-change rule; label seeded test. UI surfaces approval state, observed revisions, policy version, reviewer attestation, old/new typed attributes and action 'request human review' (no automatic transition). Target 5s normal refresh and bounded reads; record real latency.

### N–R. Delivery and competition

Business teams. Technical value moderately high if correct evidence binding and permissions, not if a diff widget. Design/impact/presentation strong if workflow realistic and one clear before/after; innovation contingent on parity. Optional read-only MCP `get_approval_applicability(requestId)` or Rovo action returning verdict/witness under same permission contract; no natural-language override. No Graph dependency or claim. Marketplace only after install-link gate. 7–10 focused build days (binding/policy 3, Jira/JSM adapter 2, UI 2, safety/race handling 1–3) plus QA/submission. $0 target, no paid LLM, storage small; product entitlement risk separate. MVP single site, one request type, one approver, one linked spec type, typed field constraints, exact explicit attestation, current native state distinct, material/benign/unknown witness, denied test. Extensions reverse index and batch queue, policy templates, second artifact type, Confluence only if justified, optional MCP. Research difficulty is approval semantics and parity, not deterministic comparison.

## 6. CS04 / P04 — ControlChronicle (deep design)

### A–C. Product, target, scenario

**ControlChronicle — retrospective control witness for multi-object approval-before-fulfillment rules.** Procurement/change process controller examining a closed fulfillment work item. Answer whether a mandatory authorization was recorded on the correct related request *before* the controlled act, or a valid scoped waiver existed. Unlike P01 this concerns historical order and association, not whether approved contents are still appropriate.

Designed example: a purchase request PR-7 is approved at 11:10, linked fulfillment F-9 marked ordered at 11:00. A different PR-8 approved at 10:30 is linked at 11:20 to F-9. Current statuses and current link both look good. Historical witness shows actual relation PR-7 at order time and late approval. Legitimate example: PR-7 was approved before order, then link later moved for unrelated reasons; historical control witnessed. Unknown case: relation changes at same timestamp as order with no reliable causal order, or relevant approval history inaccessible. Waiver requires explicit authorization at time, scope includes exact action/object and valid interval; no current-role inference. Controlled act is recorded Jira transition, **not physical purchase or deployment proof**. If policy is already enforced universally by a native validator, a retrospective check may add little.

### D/J. Approaches and computational mechanism

| Approach | Advantage | Decision |
|---|---|---|
| Native transition validator / linked condition | Prevents violation at point of action | Strongest if controllable workflow; prefer prevention in that setting |
| Spreadsheet dates or JQL + native Automation | Easy for stable relations | Baseline; may handle simple approval-before-close |
| Event log temporal join with three-valued evidence | Exact historical source witness on limited policies | Preferred; simple, avoids full process mining |
| Object-centric process mining/conformance | Broad multi-object patterns, deviations and KPIs | Strong competitor/reference; too broad for MVP |
| Full LTL/Declare engine, probabilistic event order | General policy and missing-order inference | Reject for MVP; ambiguous facts should be unknown, not assigned guessed probability |

Define event `e=(id, kind, objectIds, source, timestamp interval, sourceSequence, actor, attributes)`; relation history `R(f,p,[start,end))`, approval state intervals `A(p,approved,[start,end))` (if revocations matter), policy `P=(version, effective time, required relationship role, act types, approval rule, waiver rule)`. For each act event `c` on fulfillment f, evaluate `exists p, a: R(f,p,t_c^-) ∧ A(p,approved,t_c^-) ∧ a≺c ∧ authority(a,P)` or authorized waiver `w` preceding c with matching scope and interval. MVP one required related request; multiple ambiguous matches unknown unless policy declares all/any and evidence covers set. `≺` is strict known-before, not arbitrary timestamp sorting. Use source-proven local sequence or disjoint time intervals; cross-object timestamps only if precision/order sufficient. If ties or incomparable intervals affect truth, unknown. Waiver only valid if authority is recorded explicitly at event time, not current group membership. Approval revocation/reopen policy explicitly stated (state immediately before act vs one prior decision); first MVP choose state before act and exact policy. Each occurrence of reopened fulfillment act is evaluated separately; don't use last transition only.

**Three-valued semantics with coverage:** model admissible histories consistent with recorded events and known completeness boundary. `WITNESSED` if all admissible histories satisfy the control, `VIOLATED` if all violate and negative evidence is adequate, `INSUFFICIENT` otherwise. Exact enumeration can be exponential in partial-order linear extensions; MVP does not enumerate. For supported total-order per involved records and unambiguous relevant joins, compute exactly; if relevant tie/unknown, conservative abstention (even if a more powerful checker could resolve). A missing approval event is not proof of absence unless source coverage for required interval and approval/revocation kinds is established. A known late approval alone does not rule out an earlier one without complete approval history. No universal historical completeness assumption (AUD-043). A known wrong-case relationship requires reliable relation history; current link never substituted.

```text
for fulfillment in selected_scope:
  read authorized source histories, pagination and coverage metadata
  if any essential source inaccessible: emit generic INSUFFICIENT; continue
  reconstruct relation intervals from explicitly historized relationship field
  reconstruct approval intervals from authoritative recorded decisions/revocations
  for act in each controlled transition occurrence:
    P = known policy version effective at act
    if not P or insufficient relation/order/source coverage: UNKNOWN; continue
    p = relation_immediately_before(act)
    if p ambiguous: UNKNOWN; continue
    approval = last applicable decision strictly before act
    waiver = last valid scoped authorization before act
    if reliably witnessed approval or waiver, and no ambiguous overriding event:
      WITNESSED(source IDs, relationship interval, act, policy)
    else if complete required approval/waiver history and absence/denial established:
      VIOLATED(source evidence, covered interval, act, policy)
    else: INSUFFICIENT
```

Use sorting O(M log M) for M events and scan O(M) per partition after normalization, indexed interval lookup O(log M) per act, total O(M log M + C log M) for C acts (with constant number of relations per act); memory O(M). If already ordered, streaming merge O(M+C) for bounded sets, but pagination and ties require validation. Avoid O(C×M) naive join as data grows. General arbitrary object-centric conformance can be harder; narrow known policy is tractable (see OC-PM research [S19]). A DAG partial order can be evaluated by reachability O(V+E) per ordering question, optional for actual causal source IDs. Do not introduce fabricated causal edges. Runtime-verification semantics distinguish truth in logs from truth in world.

Illustrative event table (seeded):

| Time | Object | Event | Evidence interpretation |
|---|---|---|---|
| 10:00 | F-9 | relation PR-7 assigned | authoritative historized request-ID field |
| 10:30 | PR-8 | approved | wrong request at act time |
| 11:00 | F-9 | Ordered | controlled act |
| 11:10 | PR-7 | approved | after act |
| 11:20 | F-9 | relation changed to PR-8 | current link misleading |

Result violation only if approval/waiver history covers prior interval. Render chronological evidence with stable IDs and no fabricated negative event: 'no applicable approval in verified covered interval' rather than 'approval definitely never occurred.'

### E–G. Architecture, API, data

`jira:projectPage` small case review list and `jira:issuePanel` optional; `read:jira-work`, JSM `read:servicedesk-request` if actual approvals are used, `storage:app` policy config/coverage marker. GET issue + paginated changelog on fulfillment and historical related requests; GET JSM approval list/detail for records and decision time; do not assume list contains all earlier approval cycles or actor authority. Preferred authentic same-Jira workflow uses a dedicated stable `authorizationRequestId` field whose changes are recorded with usable IDs (confirm actual from/to history). This is not necessarily a default Jira field; map existing field or configure prospectively if natural. A verified approval workflow status event may be used only if it actually represents authorized approval under policy, not a generic Done status. If history cannot represent relation/decision, prospective app capture of explicit relation changes + control authorization is alternative; start coverage at known installation baseline, idempotent event ingestion, event IDs, record source vs receive time, detect reconciliation mismatches and any gap. Forge link-created/deleted event family documented [S08] but payload/timing/delivery coverage and scope untested; do not treat missed transient A→B→A as detectable by current-state reconciliation. No favorable retrospective inference pre-installation. No cross-product reliance, no graph subscription. A current link scan is not a valid fallback for P04.

Data requirements: one authentic controller decision with stable relation, exact act/approval type, complete relevant event coverage and waiver policy. Users may have access to fulfillment but not original request; return generic unknown. Validate known negative evidence via source-specific completeness argument and policy (e.g., all approval-cycle records from creation, documented semantics or bounded app-owned process). If native list incomplete and prospective workflow not useful, T06 fails. Policy config must distinguish recorded actor authority from admin's present access. Raw histories read as user, no persist all; if source access revoked never reveal old historical witness. Store only case config and explicitly scoped data if prospective. Use append-only by application convention, not immutable external audit log.

### H–I. Differentiation and strongest alternatives

Process Advisor Cloud advertises real workflow analysis, variations, compliance/process checks and free analysis up to 500 items [S15, V2 N15]; JMWE Linked Issues Validator and JSM workflow gates cover prevention [S16, inherited]. Celonis and object-centric process mining already address multi-object conformance; Ketryx offers traceability checks in its domain. **H:** a small controller can obtain precise time-of-act relationship+approval witness with less data preparation and fewer lookups than a general mining system, for cases not practically prevented at execution. Distinction is historical temporal join and bounded evidence semantics, not process mining itself. It may not be implemented in some workflow apps because prevention uses current facts and because historic link/event coverage is difficult; process-mining tools may already cover it. No proof of inadequacy. A simple table join may be equivalent when association never changes; benchmark that. Worse where a validator can prevent all cases at low cost, event data missing, actions outside Jira, complex many-to-many policy, or mining product supports this exact query. No AI, low UI demands (legible timeline crucial). Hard to reproduce: correct evidence reconstruction with explicit coverage and authority, not SQL syntax. If native prevention fully meets decision or Process Advisor gives exact witness with similar configuration, defer.

### K–M. Failure, experiment, and demonstration

T06 (2–4h): create authentic-like isolated request + fulfillment workflow; use actual field histories and approval endpoints; test late approval, changed relation, reopen, waiver, equal timestamp, denied access. Verify chronology/negative evidence coverage and whether current relationship is reconstructible. Compare practical prevention via native gate/JMWE and retrospective Process Advisor Cloud trial, or documentary parity unknown if unavailable. Need one case where retrospective witness is useful despite prevention/current states. If no historical source and prospective capture adds no operational value, stop; no current-state readiness pivot. T06 OPEN.

H4 falsifier: 30 labeled traces (10 violation, 10 witnessed, 10 unknown/waiver edge, valid waiver label decided before test), ≥8 held out, include changing links before/after, tied timestamps, multiple approvals/revoke, late waiver, wrong scope, missing pages, denied request, deleted item, reopen, policy change. Independent labels from actual sandbox event observations and manual timeline, not current status. Same inputs to spreadsheet date+relation join (including history where available), configured native guard and Process Advisor if accessible. Evaluate prevention separately: hypothetical validator blocks act ≠ detector finds historical case; record when prevention is feasible and defeats use case. Exact known decisions, zero falsely witnessed unknown, correct event attribution, ≥1 substantive historical witness not provided comparably or ≥25% median review time improvement without weaker decisions. Measure reconstruction coverage, manual lookups, setup time, latency by event count, number of ambiguous abstentions. Stop if missing/ambiguous data dominate authentic target, current validator is practical, or a plain join with current tools suffices. 0.5–1.5 days fixture/reviewer evaluation after gate. Confounders: synthetic link churn, native prevention disabled to manufacture fault, incomplete export, timestamp precision, wrong policy interpretation, user access, commercial configuration expertise.

Demo: current states both approved/closed; click reconstruct and show original historical relation, late decision, exact transition ID, policy and negative coverage; contrast valid earlier approval and unknown relation; demonstrate denied user. Do not claim physical act or legal compliance. Show altered test history through new real work-item transitions, not edited hardcoded timeline. Use compact time-of-act witness panel, one configuration screen.

### N–R. Delivery and competition

Business teams (procurement/change controllers). Implementation meaningful if relation coverage solved; design accessible timeline; impact credible only with actual detective-control need; innovation moderate/uncertain due mature process-mining; presentation good if one surprising chronology. Optional read-only MCP `get_control_witness(fulfillmentId, actId)` with ACL; no Graph requirement. Marketplace conditional. 8–11 focused build days (history adapters 2–3, policy/interval engine 2, coverage/authority 2, UI/test 2–4), plus shared QA. If prospective capture required add 2–3 days and cut queue/bonus or defer. $0 target; no external service; optional commercial competitor trial cannot be required during judging. MVP one policy, one historical relation field, approval before controlled transition, explicit waiver or no-waiver policy, 10–30 cases, source timeline and unknown, no generic process dashboard. Extensions multiple act types, batch queries, OCEL export (real privacy check), incremental ingestion only if useful. Underlying computation easy for total order, research challenge is observability and faithful temporal meaning.

## 7. CS03 / P03 — ProofOfFix

### A–C. Product, problem, target and usage

**ProofOfFix — check whether preventive corrective-action claims are supported by applicable, versioned verification evidence rather than ticket closure.** Target: SRE/service owner reviewing an incident follow-up before declaring the corrective requirement verified. Implementation completion and verification sufficiency are separate decisions. No causal claim of reduced future incidents, root-cause inference, deployment scanner or monitoring integration required.

Designed scenario: an incident revealed that a worker incorrectly processed a duplicate event. Corrective action claims release `worker-2.4` rejects duplicates under sequential and concurrent delivery. Jira action is Done and links a passing test record for sequential delivery on 2.3. The reviewer sets the two required cases and exact target version; app identifies missing applicable test evidence. A later authorized test run record for 2.4 covers both and is accepted by reviewer. An approved exception for concurrent delivery is shown separately, not counted as passed. Missing version or hidden record yields insufficient. This fixture is illustrative; practitioner must confirm actual corrective claim, required evidence and accessibility.

### D/J. Explored approaches, computational mechanism

- **Checklist or required evidence link:** best simple baseline; enough when review burden low and no meaningful version/case applicability issue.
- **Typed coverage of claims by test/verification records:** preferred. Establish evidence constraints rather than text similarity. `Claim=(actionId, serviceId, targetVersion, requiredCases, criterionVersion)`, `Evidence=(sourceId, sourceRevision, testRunId, serviceId, testedVersion, caseId, outcome, observedAt, reviewerAccepted)`; actual schema approved by SRE. If environment/configuration matters, require explicit match. No implicit semantic version ordering or 'newer implies covers'. Exact matching is sufficient for MVP.
- **Boolean proof DAG of obligations:** optionally use AND of required cases and OR of explicitly equivalent verification methods, with source witness for each. No generic theorem prover; one conjunction for MVP. Version changes invalidate applicable evidence until rechecked. Evidence links alone cannot prove a test was run; distinguish recorded result from independently validated execution.
- **Telemetry recurrence/exposure analysis:** optional only after authentic denominators/windows available. Counts of eligible opportunities `n` and recurrences `x` support descriptive `x/n` when n>0, not causal attribution. If n=0 or classification changed, unknown. For zero recurrences and independent identical Bernoulli opportunities, one-sided exact 95% upper rate `1-0.05^(1/n)`; n=10 gives ~0.259, n=1000 ~0.00299. Independence/comparability unverified in incident streams; do not display inferential bound if assumption not defensible. No telemetry or exposure required for core.
- **LLM summary/classification:** optional draft suggested criteria only with reviewer validation; reject for verdict. No external tokens.

Algorithm: index accepted evidence by `(serviceId, targetVersion, caseId, criterionVersion, relevantEnvironment)`; for each required case, collect explicitly applicable records, validate provenance and completeness, emit PASS if reviewer-accepted pass with no unresolved conflicting applicable record under declared precedence, FAIL if applicable authoritative failing result, AWAITING if known absent evidence, UNKNOWN for missing provenance/permission/ambiguity or conflicting results. Overall verified iff all required cases pass and implementation state appropriate; any known authoritative failure means fails criterion (with unknowns separately), all other gaps insufficient/awaiting. A later test does not silently supersede earlier evidence unless policy defines run selection and order; do not cherry-pick passes. Waiver is explicit risk acceptance, not pass. Complexity O(E+K) expected for E records and K required cases; sort run times O(E log E) if policy chooses latest eligible result. Minimal uncovered set is simply required cases without qualifying witness. Optimization of smallest set of multi-case tests is set cover (NP-hard in general) but unnecessary for checking; greedy suggestion only as extension if useful.

### E–G. Architecture, documented APIs, data

`jira:issuePanel` for incident corrective action and optional `jira:projectPage` for review list; same Jira/JSM site. Resolver `GET issue`, links/selected fields and `GET changelog` for record revisions, optional JSM request reads if necessary; `read:jira-work`, `storage:app`, `read:servicedesk-request` only if used. Store criterion version + explicit accepted evidence reference/version and reviewer. Typed evidence can be Jira issue custom fields or authorized structured test export (CSV/JSON), with source revision/run ID and reviewer attestation. Show imported vs native provenance; do not assume access to Xray, CI/CD telemetry, deployment metadata, production logs or private APIs. If real proof only in external service, either verified low-friction authorized import or defer; a hand-entered arbitrary 'pass' is not persuasive. Validate denied linked evidence and stale snapshot. Re-check criterion and source values on view. No write scope, no transition validator in core.

### H–I. Differentiation, competitors, limits

Rootly emphasizes action items, evidence of completion and recurrence measures [S17]; JSM post-incident review tracks follow-ups; Vanta Jira tests cover incident-ticket tracking [S17 inherited]; Ketryx/Xray and native test-management approaches overlap version-specific verification. **H:** version/case applicability check detects a stale or incomplete evidence record that a required-link workflow accepts, without requiring broad ALM or telemetry. Why might it remain? follow-up tools track work ownership and verification may be recorded elsewhere; typed claims are not necessarily standardized. This is not a proven incumbent gap. Strong comparator is a well-specified checklist with exact target versions/cases and manual review, not a naive Done badge. Advantage: formal coverage + source linking + freshness, not AI. No AI/polish required for logic; concise uncovered-case UI helps. Hard to reproduce: actual criteria/data conventions, conflict handling and permissions; core join easy. Worse when criteria qualitative, evidence already integrated in test manager, reviewer effort to structure records exceeds savings, or no real stale-evidence cases. If a mandatory version field/checklist suffices, drop; do not turn into generic incident management.

### K–M. Falsification, evaluation, demo

T05 (1–2h plus practitioner availability): find actual preventive claim, source test/drill/config record and specific wrong-version or missing-case failure. Verify actual accessible fields; compare Rootly/JSM workflow and typed checklist. If only generic closure follow-up or no source evidence, defer. If no exposure, omit exposure extension, not entire core. T05 OPEN.

H3: typed evidence coverage yields fewer false verified decisions or less review effort than an equivalent checklist with same facts. 24 cases: 8 valid applicable, 8 known fails/gaps, 8 unknown/waiver/edge; ≥6 holdout, independent labels, include wrong service, wrong build, environment mismatch, contradictory tests, latest valid failure, incomplete criterion, denied evidence, accepted exception and version supersession. At least one real case where linked evidence alone is misleading, compare explicit strong checklist and JSM/Rootly if accessible; use paired ≥5 reviews with order alternation. Exact deterministic supported verdicts, 0 false verified missing cases, coverage of authentic records, source precision, ≥1 material witness beyond configured comparator or ≥25% median review effort reduction including setup reported separately. Reject if fields not accessible, equivalent checklist yields same steps, or criteria need subjective unautomatable assessment. Confounders: synthetic exact identifiers, reviewer familiarity, re-testing cost not measured, chosen evidence precedence, test record truth. Estimate 0.5–1 day for evaluation. No incident reduction metric in MVP; never infer prevention from test coverage.

Demo: Jira Done action with stale test, app shows two obligations and one wrong-version pass; attach/select new applicable record and refresh; show verified-within-criterion vs accepted exception vs missing/unknown. Show source links and actual field update, not generated recommendation. Optional exposure demo only if real data available; no causal claim.

### N–R. Delivery, competition, MVP and extension

Software teams. Technical depth moderate (typed proof coverage, provenance); design good, impact understandable if authentic case, innovation uncertain due test/incident vendors, presentation clear but risk of looking like checklist. Optional read-only `check_corrective_evidence(actionId)` MCP or Rovo action at closure review, no automatic closure. Marketplace conditional; Graph not required. 5–8 build days plus shared testing, 1–2 criterion UI, 1–2 source adapter, 1 checker, 1–2 UI and validation. $0 target, no paid API or telemetry. MVP one incident/action type, explicit 2–5 obligations, real structured record mapping or authentic import, exact applicability, status distinction, source/unknown and reviewer authority, denied test and clean install. Extensions reusable criteria, explicit equivalence rules, real exposure analysis with statistical caveats, optional test system integration if permitted. Underlying computational problem simple; authenticity and parity dominate risk.

## 8. CS05 / P05 — InterfaceDelta

### A–C. Product, target, scenario

**InterfaceDelta — directional supplier revision compatibility checks with Jira-linked consumer review witnesses.** Target: systems/interface engineer in a specific manufacturing or other specialized supplier workflow where versioned typed interface records actually travel through Jira/Confluence or an authorized structured handoff. Decision: whether revised provider guarantees fit each consumer's declared admissible set and which linked work requires review. Not engineering design verification, safety approval, drawing parser or universal ALM.

Designed example only: a digital industrial sensor gateway specifies a message sampling interval guarantee [90,110] ms; two consumers accept [80,120] and [95,115] ms respectively. Initial guarantee [100,105] passed both. Revision [90,110] is accepted by consumer A, not guaranteed for B because 90 ms is outside B's allowed set; both have nonempty overlap, which is insufficient. A subsequent [0.100,0.105] s is equivalent to [100,105] ms if reviewer-approved exact unit conversion. Missing units/unknown revision yields insufficient. Use digital timing to avoid implying certification of physical engineering systems. The schema, values, tolerance interpretation and real workflow require domain reviewer, not an invented market.

### D/J. Computational alternatives and mechanism

- Spreadsheet range and enum comparison: compelling baseline, sufficient for few stable interfaces; formal math alone is not novelty.
- Versioned independent interval/enum containment with witness and explicit consumer relation: preferred only if handoff scope and review tracking adds meaningful value.
- General constraint implication: for correlated linear inequalities, compatibility is `∀x: G(x) => A(x)` equivalently unsatisfiability of `G(x) ∧ ¬A(x)`. LP over rational closed polyhedra can optimize linear consumer inequalities; general mixed discrete constraints/SAT/SMT may be NP-hard. Reject MVP correlated/multidimensional dependencies, nonlinear tolerances and physical simulation; a simple independent interval checker cannot certify them.
- Graph impact propagation: explicit producer→consumer edges identify direct affected work. Multi-hop reachability O(V+E) can find potentially affected downstream objects only if semantics of propagation declared; no inferred incompatibility across hops. Defer.
- Document embeddings/LLM extraction: optional draft import assistance after evidence, never trusted compatibility verdict; reject for core.

For a directed producer guarantee set `G` and accepted set `A`, require nonempty valid G and `G ⊆ A` for guaranteed compatibility under agreed semantics. For closed intervals `G=[g_l,g_u]`, `A=[a_l,a_u]`, pass iff `a_l≤g_l≤g_u≤a_u` (and A well formed). Open endpoints need explicit inclusion rules: equality at lower/upper bound fails if G includes endpoint A excludes. For rational units use exact conversion with dimension and scale; avoid float boundary errors. Enums require subset after reviewer-approved symbol mapping. Missing required field, contradictory empty guarantee, incompatible units/direction, unrecognized mapping, correlated constraints or undefined optionality => UNKNOWN (invalid data separately). Known outside witness e.g. `g_l<a_l` yields concrete admissible G value outside A for that dimension; if guarantees are independent product sets, containment iff all required dimensions contained. Do not use marginal intervals to claim exact joint guarantee if correlated constraints known. A widened bound may be conservative relative to physical output; this only checks recorded contractual guarantee. Distinguish provider outputs and consumer inputs; reverse inclusion for the opposite agreed direction only if explicit. Complexity O(p) for p scalar bounds plus enum set sizes, O(d×p) across d direct consumers, O(d) impact records; no optimization necessary. Store stable schema IDs, version, dimension/unit, endpoint flags, enum set, direction and approved reviewer source. Version replacement requires explicit same-interface identity or unknown.

### E–G. Architecture, data, platform and permissions

`jira:issuePanel` on supplier revision and `jira:projectPage` for compatibility/review queue. `GET issue`/links/changelog, `read:jira-work`, `storage:app` for approved schema/revision records and provenance, asUser access to all source objects. Jira fields or approved JSON/CSV records bound to actual work IDs. No access assumption to CAD/PLM/MBSE/DOORS, no API scraping, no paid MathWorks. Use manually authored validated schema and one actual interface family; import from public or authorized deidentified record with approved semantics and version. If actual records only drawings or proprietary inaccessible data, stop. Confluence optional only after cross-product test, no native version-binding assumption. On review, compare revisions with direct linked consumers, show incompatible parameter and source/version, human review decision separate; don't modify work. Data confidentiality and source ACL apply to imported revisions too (owner-defined authorized review group + source access when native). One typed family sufficient.

### H–I. Differentiation and alternatives

System Composer formally defines directed component interfaces with type, dimensions, units and data structure [S20], and V2 notes compile-time checking. Jama/easeRequirements suspect links and Ansys/DOORS formal engineering tools already support typed traceability or interface workflows [S21 inherited]. **H:** small supplier-review team operating in Jira can check directional guarantee compatibility and affected work without moving to full modeling environment, and with fewer missed consumer reviews than spreadsheet+suspect link workflow. Why might gap exist? interface records often live in dedicated systems and Jira lacks explicit domain semantics; however dedicated tools may already integrate or a spreadsheet may be optimal. Advantage is constrained adaptation and traceable review routing, not novel interval theory. No AI needed; a plain parameter comparison table suffices for computation. Hard-to-reproduce part is validated domain schema and actual workflow integration, not arithmetic. Worse if engineers use MBSE already, correlated/nonlinear constraints important, physical modeling needed or records not typed. No domain review/no data = no specialized industry proposal; do not rebrand a generic numerical calculator as manufacturing. No engineering or safety certification.

### K–M. Experiment, metrics, demo

T07 (1–3h plus reviewer availability): obtain real/public authorized supplier interface revision and domain engineer confirmation of input representation, direction, units and affected Jira work. Verify authentic target workflow and one meaningful gap vs spreadsheet/MBSE handoff; test five cases inc. units, outside witness, missing field, boundary, reversed direction. If reviewer unavailable, no typed records, or spreadsheet equally easy, defer. T07 OPEN.

H5: explicit guarantee containment + versioned direct impact witness improves review accuracy or reduces duplicate checking vs equivalent spreadsheet and suspect-link workflow. 30 cases (10 incompatible, 10 compatible, 10 unknown/boundary/edge, edge labels predeclared), ≥8 holdout, independently calculated rational reference and engineer-reviewed semantics. Include open endpoints, exact equality, unit dimensions, enum subset, reversed direction, required missing value, empty interval, replaced ID, correlated model out of scope, inaccessible consumer. Same information to formula-equipped spreadsheet and actual tool if available; measure exact arithmetic decisions, consumer-ID recall/precision, erroneous compatible on unknown, setup and review steps, paired timing. Exact supported cases, zero unknown compatible, correct linked work, ≥1 material missed review witness or ≥25% median review effort reduction without weaker decisions. Reject if authentic schema requires unsupported correlated semantics or no integration/setup advantage. 0.5–1 day evaluation after gate. Confounders: artificially independent intervals, simplistic units, spreadsheet expertise, model tool license, developer domain ignorance, reviewer availability. No claim of avoided manufacturing defects.

Demo: real approved schema with version diff; show supplier revision widening interval, consumer A stays compatible, B fails with exact witness, correct work items; edit units or boundary and recompute; missing or denied source unknown. Display formal scope and engineer signoff remains required. Use seeded public/authorized records with declared provenance and actual Jira work links.

### N–R. Delivery and competition

Specialized industries only after domain gate; otherwise not a credible vertical. Technical value moderate (exact semantics, unit normalization and impact); design/presentation strong with realistic interface and meaningful witness; potential impact and novelty weakly evidenced, conditional. Optional read-only MCP `check_interface_revision(revisionId)` used by engineer/agent for review, not physical signoff; Graph optional only if actual qualifying meaningful use, no private graph credit. Marketplace conditional. 5–8 focused build days after authentic schema (1–2 schema/import, 1 checker/tests, 1–2 Jira integration, 2 UI and review). $0 target; no commercial license requirement for judge; budget/availability of comparator unknown. MVP single interface family, 2–5 typed independent parameters, 2–5 linked consumers, exact conversion/subset witnesses, explicit review state, version/source links, unknown/denied test. Extensions approved additional unit types, declared constraints via rational LP only if real need and time, direct review queue, optional structured export. Research math easy; domain and adoption hard. No unsupported simulation or general compatibility claim.

## 9. Comparative assessment and falsifier portfolio

### 9.1 Evidence versus subjective assessment

All five have **documented or inherited support for problem class** (native products/competitors recognize similar workflows) but no confirmed exact residual comparative gap. Actual frequency/severity in target segments and demand are U. Evidence ratings below are judgments of relevance, not market measurements: M = moderate broad problem evidence, L = limited specific workflow evidence. Feasibility, effort, demo, judging fit and differentiation potential are A/H, not verified. H/M/L denote favorable potential conditional on named gates; effort days are focused solo build days excluding common gates and final QA. No weighted aggregate or total rank.

| Dimension | RuleWitness | ScopeSeal | ControlChronicle | ProofOfFix | InterfaceDelta |
|---|---|---|---|---|---|
| Problem importance (A, conditional consequences) | M–H rule correctness | H approval scope | H control chronology | H corrective assurance | H if real supplier interface |
| Evidence strength broad / exact (I/U) | M / L | M / L | M / L | M / L | L–M / L |
| Differentiation potential (H) | H if faithful reachability, parity open | M–H binding/delta, parity open | M witness, mining overlap | M–L checklist/test tools | M–L workflow, formal tools |
| Feasibility (A; gates open) | M, parser fidelity | M–H, binding/access | M–L, coverage | M–H, source schema | H algorithm / L domain |
| Build effort (A) | 8–11d | 7–10d | 8–11d | 5–8d | 5–8d after domain gate |
| Data accessibility (A/U) | M native export, actual format U | M Jira/JSM, binding U | M–L history and relation U | M–L evidence records U | L authorized typed schema U |
| Objective measurability (A) | H replay + model | H exact policy | H known event trace | H coverage | H exact math |
| Demonstration potential (A) | H counterexample | H before/after approval | H surprising history | M–H evidence gap | H if authentic domain |
| Atlassian-specific advantage (H) | H rule format + live issue | H native approval + work links | H actual work history | M action+evidence links | M handoff routing, external data |
| Judging alignment (A) | H technical/presentation | H design/impact potential | M–H technical/impact | M, checklist risk | M–H if authentic |
| Track (proposed) | Software | Business | Business | Software | Specialized |
| Bonus eligibility (conditional) | MCP/Rovo or Marketplace | MCP/Rovo or Marketplace | MCP/Rovo or Marketplace | MCP/Rovo or Marketplace | MCP/Rovo or Marketplace |
| Cost (A) | $0 target | $0 target | $0 target | $0 target | $0 target |
| Remaining uncertainty (U, high all) | semantics, parity, rule actor | exact binding, parity, attestation adoption | source coverage, prevention/mining parity | real evidence and checklist parity | reviewer, data, spreadsheet/MBSE parity |

### 9.2 Official judging criteria — separate from viability

| Proposal | Technological implementation | Design | Potential impact | Innovation | Presentation | Polish within time (A) |
|---|---|---|---|---|---|---|
| RuleWitness | H if actual parser + observed traces | M typed invariant UX | M–H authentic admin case needed | H potential counterexamples beyond static | H shortest trace + repair | M; semantic debugging risk |
| ScopeSeal | M–H snapshot/typed policy and ACL | H coherent decision | H conditional procurement case | M–H scope beyond drift | H edit contrast | M–H if one approver |
| ControlChronicle | H historical join with coverage | M–H timeline | H detective control need conditional | M process mining established | H state vs past | M–L if data gaps |
| ProofOfFix | M coverage + provenance | H review workflow | H if real SRE evidence gap | M–L established test tracking | M–H visible gap | H if data accessible |
| InterfaceDelta | M exact directional constraints | M–H impact table | H only if real industry case | M–L formal tooling mature | H witness with units | H code / L authentic data |

These are qualitative prospective scores (A/H), not judge scores or probabilities. Each is subject to pass/fail viability. P02's high technical potential does not make it a winner if model fidelity fails. P05's track does not imply less competition. All must deliver full functional product, not benchmark alone. Historical records provide counterexamples to mandatory AI/complexity/team-size beliefs, no causal scoring evidence (AUD-011/012; S1 methodology).

### 9.3 Minimal falsifier summary (pre-build)

| Gate | Cheapest decisive test | Stop condition | Focused effort (A) |
|---|---|---|---|
| T01 all | authorized Jira read + denied case + second-site install | cannot install/authorize/eligibility unclear | 1–3h |
| T02 all | real dated case and reviewer, exact input + current baseline | no evidence of exact workflow; hold | 30–60m per available role |
| T03 P02 | actual export parse + 2–3 interactions + static parity | missing semantics, no reproducible distinct witness | 2–4h |
| T04 P01 | actual approval + explicit binding + two changes + denied | only current state or native equivalent | 2–4h |
| T06 P04 | history reconstruction + baseline prevention/mining | no reliable chronology or detective need | 2–4h |
| T05 P03 | actual claim/source criterion vs checklist | no meaningful version/case applicability | 1–2h |
| T07 P05 | authentic typed revision and domain reviewer | no data/reviewer or spreadsheet parity | 1–3h |

None executed. Do not sum and run all tests. Allocate 12–18 focused hours over 2–3 days, prioritize reachable evidence. Decision log per candidate: status OPEN/PASS/FAIL/HOLD, date, authentic source or fixture label, actual API response status and sanitized schema, denied case, baseline version/config, observations, threshold, decision and remaining uncertainty. PASS requires actual evidence, not written hypothesis. If comparator inaccessible, do not record demonstrated superiority; may remain conditional if a sufficiently compelling authentic workflow and native comparison exists for critic review.

## 10. Bonus-prize and delivery strategy

No AI core is required for any proposal. A reusable read-only tool can legitimately expose deterministic results to an agent only when user workflow warrants it. Candidate tool signatures described per proposal are design ideas, not implemented modules. `rovo:mcp` uses action-backed tools; check current module/action syntax, permissions, admin enablement, external MCP client and `app.rovo` metadata deadline 5 Jan 2027 (AUD-038, [S09]); actual judge tenant enablement U. Rovo agent/actions may be useful to call same engine, not to decide truth; current credit policy/tier, action limitations (AUD-039/048) and user access require test. For P02, tool must take sanitized normalized model or authorized stored analysis, not raw export secrets; may have less value than admin UI. For P01/P04, tool can answer a request context with source witness if permission checks preserved, but avoid bonus-only wrapper. Graph requires actual supported graph query/connector with meaningful data, admin access/partial response controls and documented scopes (AUD-032–037); none inherently needs it. Do not add Graph just for eligibility. Use no preview API as core. Marketplace submission conditional on written organizer clarification and verified installation path; defer if link jeopardized. Choose at most one bonus integration after core/QA; ensure bonus works and demonstrate it, not just manifest. No budget authorized for optional credits.

### 10.1 Schedule (one eventual project, not five)

- **Dec 3–5:** T01 + T02, timebox T03/T04 and one reachable alternative gate; document failure and leave others held. Validate free/demo tenant, product entitlement and expiration. Ask actual reviewer if available; no fabricated confirmation.
- **Dec 6–15:** one eventually selected narrow MVP (by decision owner after critics); day 1–2 data adapters and fixtures; day 3–5 pure engine + unit tests; day 6–8 UI/integration; day 9–10 edge/permission and reproducible sample. If 11-day plan, consume Dec 16, not video buffer. Stop after day 3 if authentic source impossible; switch only to already gated candidate and drastically narrow.
- **Dec 16–19:** independent labels/heldouts, native comparator, actual clean install, permission/error tests, polish. Optional bonus only if core accepted by Dec 18 and 1–2 days available; otherwise drop. Track real usage; freeze feature scope.
- **Dec 20–22:** video and written explanation, install/config instructions, publish and verify link from independent context, submission before Dec 22 evening IST if feasible (official deadline Dec 23 01:30 IST). Keep site/dependencies valid through judging. Do not rely on developer-local server.

Time assumptions: ~20 calendar days, focused work availability unverified, academic obligations can reduce hours. If fewer than ~60–80 focused hours available, cut all bonus/multi-product work and choose only smallest passing core. Time estimates not measured. Shared eval and presentation 4–6 days including buffer, gate stage 2–3 days. Reuse test setup, not an expansive common platform. No separate simultaneous entries.

### 10.2 Minimum polish / judging evidence

First screen describes decision and scope, testable input configuration, one click compute, result with observed/model provenance, next human action and source links. Provide demo seed mode clearly labeled and genuine live user flow; no judge-only hardcoded answer. Design: readable 3-way verdict with text/icon not color alone, concise witness with expandable details, keyboard/contrast/error states, no raw JSON default. Technical: deterministic pure functions, versioned schema, adversarial fixtures, actual changed input and denied test, measured latency and limits. Impact: actual reviewer example and comparator results, no invented annual savings. Innovation: specific mechanism compared with incumbent, no blanket claims of market uniqueness. Presentation: <5-minute video (recommended) covering actual issue, decision, counterexample or evidence, benign/unknown case, measured result and install guidance. Publish methodology/test corpus with authorization and license notices; never include real restricted records/secrets.

## 11. Provisional shortlist for independent criticism (no selection)

**Primary investigation set, not ranked by winning odds:** RuleWitness and ScopeSeal. They have different failure risks and tracks; cheap early falsifiers target the most consequential assumptions. RuleWitness is most attractive under faithful export/model semantics and a gap beyond static review. ScopeSeal is attractive under accepted explicit binding and a real materiality policy with cross-object data. Neither is authorized to build until gate.

**Conditional third deep candidate:** ControlChronicle if chronology can be reconstructed, negative evidence coverage established, and detective control needed despite prevention. If actual history inadequate, defer rather than a current-readiness validator. It is technically interesting but mature process-mining overlap and observability make it less safe under scarce time.

**Alternative under time/data assumptions:** ProofOfFix if a service owner supplies a real structured verification gap and checklist loses; lower code effort buys evaluation and UI time. InterfaceDelta if an authentic supplier workflow and domain engineer available immediately; otherwise defer regardless of elegant computation or potential specialized track. This preserves V2's five distinct conditional problems and does not replace failed ones automatically.

Questions for independent critic: (1) Can the strongest comparator deliver the *same decision* with equal facts and configuration? (2) Is the exact event or approval binding authentic? (3) Is unknown handled consistently and not over-abstaining? (4) Does target user accept added capture? (5) Is the model sufficiently faithful and useful to justify scope? (6) Is the demo reproducible by judges with free/available access? (7) Does optional bonus improve workflow, or only eligibility? (8) Can a much simpler native configuration win? A failed answer should narrow, defer or reject, not add AI. No final hackathon project chosen.

## 12. Source register and limitations

Selected primary sources reopened 3 Dec 2026 via public web, except explicitly inherited links. These support documented/advertised facts, not actual product efficacy. All report designs, thresholds, fixtures and scores are original proposals (A/H). Cross-reference V2 N and S1 W/AUD for full traceable evidence. No PDF analysis needed; literature references below use article/abstract pages, not an asserted full-text review.

- **S01** Official rules (reopened, judging and bonus/prize sections): https://codegeist2026.devpost.com/rules — equal stage-two criteria, tie-break, qualifying submissions and non-additive prizes. Timeline and prize structure also AUD-001–009.
- **S02** Automation management REST restriction and native export (reopened): https://developer.atlassian.com/cloud/automation/rest/api-group-rule-management/ ; https://support.atlassian.com/cloud-automation/docs/import-and-export-jira-automation-rules/ . Export actual schema remains U.
- **S03** Native rule settings, actions and execution logs (reopened via current docs/search excerpts): https://support.atlassian.com/cloud-automation/docs/what-are-rule-details-in-atlassian-automation/ ; https://support.atlassian.com/cloud-automation/docs/jira-automation-actions/ ; https://support.atlassian.com/cloud-automation/docs/view-execution-data-for-a-rule/ . Retrigger option, logged runs, action semantics require sandbox test.
- **S04** Jira issue/history REST and JSM request approvals (reopened): https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/ ; https://developer.atlassian.com/cloud/jira/service-desk/rest/api-group-request/ ; https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-search/ ; https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-permissions/ . Exact approval read scopes documented; no historical evidence binding claim.
- **S05** Forge Jira page/panel modules (reopened): https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-admin-page/ ; https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-issue-panel/ ; https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-project-page/ . Proposed manifest requires actual lint/install.
- **S06** Jira scopes and user-context API (reopened): https://developer.atlassian.com/platform/forge/manifest-reference/scopes-product-jira/ ; https://developer.atlassian.com/platform/forge/apis-reference/fetch-api-product.requestjira/ ; https://developer.atlassian.com/platform/forge/apis-reference/ui-api-bridge/requestJira/ ; https://developer.atlassian.com/platform/forge/storage-reference/kvs/ . Scope isn't substitute for user authorization.
- **S07** Confluence optional/cross-product distribution (inherited AUD-014/045, V2): https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-page/ ; https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-version/ ; https://developer.atlassian.com/platform/forge/app-compatibility/ ; https://developer.atlassian.com/platform/forge/distribute-your-apps/ . No tested cross-product installation or page approval API.
- **S08** Jira Forge events (reopened): https://developer.atlassian.com/platform/forge/events-reference/jira/ . Link event family documented in V2 N16; actual payload/reconciliation untested. Invocation limits inherited AUD-040: https://developer.atlassian.com/platform/forge/limits-invocation/ .
- **S09** MCP module (reopened): https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/ ; Rovo action (inherited): https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/ ; Graph restrictions inherited AUD-032–037: https://developer.atlassian.com/platform/teamwork-graph/ .
- **S10** Forge consumption pricing (reopened): https://developer.atlassian.com/platform/forge/forge-platform-pricing/ . Function allowance and overage confirmed; resource estimate not measured; product billing separate.
- **S11** RuleSignal (reopened vendor listing): https://marketplace.atlassian.com/apps/2379367775 — static/preflight and local analysis advertised; no trial, exact reachability parity unknown.
- **S12** Automation Usage & Risk Analyzer (reopened vendor listing): https://marketplace.atlassian.com/apps/2915436104/automation-usage-risk-analyzer-for-jira — local risks/dependencies/usage, audit correlation inherited V2. No trial.
- **S13** Approval Drift (reopened vendor listing; AUD-019): https://marketplace.atlassian.com/apps/3309130465/approval-drift-for-jsm — selected fields and separate review; cross-object parity unknown.
- **S14** Linked Docs Review and native branches (inherited V2 N08/09/23): https://marketplace.atlassian.com/apps/2245805503/linked-docs-review ; https://support.atlassian.com/cloud-automation/docs/jira-automation-branches/ ; https://support.atlassian.com/cloud-automation/docs/branches-in-confluence-automation/ .
- **S15** Process Advisor Cloud (reopened vendor listing): https://marketplace.atlassian.com/apps/2562083436/process-advisor — workflow behavior and free analysis up to advertised 500 items; exact historical join parity U.
- **S16** JMWE Linked Issues Validator, native JSM workflow, Ketryx and Celonis (inherited V2 N11/14/22, S1 W-series): https://appfire.atlassian.net/wiki/spaces/JMWEC/pages/466323119 ; https://support.atlassian.com/jira-service-management-cloud/docs/using-the-new-workflow-editor/ ; https://support.ketryx.com/hc/en-us/articles/25424500670221-What-types-of-automated-documentation-checks-including-traceability-are-available ; https://help.celonis.com/cpm46/en/conformance-checker .
- **S17** Rootly action items (reopened): https://rootly.com/incident-postmortems/action-items ; JSM PIR and Vanta tests (inherited V2/S1): https://support.atlassian.com/jira-service-management-cloud/docs/what-are-post-incident-reviews/ ; https://help.vanta.com/en/articles/11345519-tracking-incident-management-and-resolution-tickets-in-vanta-jira . Closure tracking/evidence practice not proof of actual outcome.
- **S18** Established model checking: Gerard J. Holzmann, *The SPIN Model Checker: Primer and Reference Manual* (Addison-Wesley, 2003); SPIN site https://spinroot.com/ ; depth-bounded explicit-state search and state explosion are standard, not novel research contribution. BFS proof given in §4; no reliance on external solver or literature benchmark.
- **S19** Object-centric process mining research: *OC-PM: analyzing object-centric event logs and process models*, https://link.springer.com/article/10.1007/s10009-022-00668-w (search abstract inspected); *Partial order resolution of event logs for process conformance checking*, https://www.sciencedirect.com/science/article/pii/S0167923620301020 (search abstract inspected). Related literature demonstrates established field, not product novelty or performance guarantee.
- **S20** MathWorks System Composer, typed directed port interfaces (reopened): https://www.mathworks.com/help/systemcomposer/ug/define-port-interfaces-between-components.html . Actual compile compatibility and vendor interoperability not tested.
- **S21** Jama suspect links/easeRequirements and MBSE (inherited V2 W/N): https://help.jamasoftware.com/en/reference/quick-find/find-suspect-links.html ; https://easesolutions.atlassian.net/wiki/spaces/R4JC/pages/2234220545 ; https://ansyshelp.ansys.com/public/Views/Secured/ModelCenter/v261/en/ModelCenter_MBSE_Help/ModelCenter_MBSE/core_concepts/core_requirements.html .

**Limitations and decisions without explicit guidance:** this is a conditional design report, not a completed experimental study or exhaustive market survey. Public documentation and select listings reopened; other comparator facts inherited and identified as such. No authentic export, actual site/install/permission tests, interviews, product trials, independently labeled corpus, runtime measurement or evidence of field impact. All T gates remain open and all exact residual gaps unknown. Proposed default Jira-only/native-first approach, TypeScript/Custom UI, bounds, costs, labels, schedules, decision heuristics, depth allocation and optional bonus pathways are engineering choices for critique, not user mandates. Zero-cost target contingent on entitlements; no paid spend approved. No final selection or numeric win estimates. The machine-readable matrix companion records conditional subjective assessments and evidence limits separately.
