# Independent evidence audit — Atlassian Codegeist 2026
**As of:** 2 December 2026 | **Decision owner:** subsequent opportunity-synthesis stage | **Disposition:** conditional approval for exploratory synthesis, not project selection.

## A. Executive assessment

This audit evaluates whether the supplied research can support subsequent decisions for a solo developer with approximately three weeks and a cash-prize objective. It does not select a track, rank opportunities, propose projects, or calculate win probabilities.

**Principal finding:** official competition requirements and a substantial set of documented capabilities are credible. Claims of comparative product inadequacy, commercial importance of particular residual workflows, and historical winning predictors are substantially weaker. A capability that exists is not necessarily effective, accessible, deployable, or competitively advantageous. Conversely, failure to find a capability is not evidence of its absence.

### Material corrections and decision gates

1. **Input mismatch:** R1.md is a competitive intelligence report, not the dedicated historical winner study described in the brief. R1's HIST-001–008 and follow-up FUP-017 do not substitute for historical outcome research. R1 and R2 substantially overlap. Four files do not equal four independent evidence streams.
2. **Prize and eligibility:** $120,000; 9 grand and 24 bonus award slots; one grand plus one bonus per submission. Stage 1 is pass/fail viability before five equally weighted scored criteria. An ordinary Forge share link may be lost after Marketplace submission; the documented unlicensed-copy workaround requires organizer confirmation. Bitbucket informational listings are a specific exception.
3. **Competitive incompleteness:** two DORA-specific Jira Cloud applications omitted from the supplied reports are direct competitors in an investigated domain. This disproves a comprehensive/no-direct-solution interpretation, not the existence of residual user needs.
4. **Time-sensitive enterprise evidence:** Dutch AFM reports EBA acceptance of its reporting population's DORA registers at 94% in 2026 versus 40% in 2025. These are distinct measurements from the 2024 ESA voluntary dry run; they materially weaken extrapolation of the historical low pass rate into current market demand.
5. **Technical correction:** R4 TG-025 asserts a current one-app ingestion/consumer prohibition absent from the current Teamwork Graph overview, which uses an and/or formulation. Combined runtime support must still be tested.
6. **No authenticated experiments:** no independent tenant access, actual install, permission test, benchmark, controlled commercial product comparison or customer interview was conducted by the original reports or this audit. Documentary support is not experimental validation.

| Evidence dimension | Reliability | Permitted use |
|---|---|---|
| Official rules and prize structure | High | Hard constraints, subject to amendments and personal eligibility |
| Documented native product capability | High for narrowly scoped feature claims | Competitive exclusions and overlap checks |
| Technical docs | Moderately high | Establish supported pathways and known boundaries |
| Competitive landscape | Moderate | Initial search and counterexamples; not exhaustive |
| Enterprise problem existence | Moderate | Generate hypotheses about specific observed workflows |
| Actual deployability | Low–moderate | Experimental gates, not established feasibility |
| Residual gap/market need | Low | Conditional hypotheses only |
| Historical winning patterns | Insufficient | Examples only, not comparative predictors |
| Cash-prize probability | Not established | No numeric probability or ranking |

### Scope and method

All four original Markdown files were inspected directly. Original line numbers in the register refer to their physical source lines (1-based); IDs disambiguate when formatting changes. R2's GAP-001 is a field-style ID rather than a pipe-table row. Claims were prioritized by the consequences of being wrong: P0 = eligibility, deployment, architectural exclusion, or major evidence reversal; P1 = consequential overlap/impact/methodological assumptions; P2 = lower consequence. Related original findings are grouped where evidence and decision consequences overlap. Mixed rows explicitly identify which subclaim is corrected; a row status is not a blanket adjudication of every adjacent finding.

Primary-source verification used current organizer rules, official platform and product documentation, original research/regulatory publications, and vendors' own listings/docs. A vendor is a primary source of what it advertises, not an independent source of efficacy. Independent regulator data and original engineering studies answer different questions than product documentation. Live pages may change; direct URLs are supplied rather than indirect citation snippets. The evidence register explicitly identifies search-excerpt-only/partial access. Official EBA PDF text was retrieved, but its screenshot could not be obtained; the AFM PDF page 3 was checked visually. The WorldCC full methodology was not available in the opened public summary. No exhaustive competitor census or claim-by-claim verification of every long appendix was possible; unlisted claims remain unaudited, not implicitly verified. The number of register rows is not an estimate of source-report error rate.

**Status definitions:** Verified = primary source supports the precise claim in context; Partially supported = core claim supported but scope, access or qualification unresolved; Unsupported = offered evidence does not establish the inference; Contradicted by evidence = a source directly conflicts with the specified assertion or expressly labeled downstream inference; Unverifiable with currently available information = essential evidence inaccessible or requires live testing. High/medium/low confidence refers to the adjudication and stated scope, not likelihood of winning. No empirical probability estimates were created.

## B. Individual report assessments

### R1 — actual competitive intelligence report, not historical report
**Source:** R1.md, title and scope lines 1–3; HIST-001–008 at lines 2990–2997; follow-up FUP-017.
**Strengths:** distinguishes product feature from enterprise outcome; acknowledges marketplace installations are not revenue or satisfaction; identifies emerging overlap in content coherence and approval drift; treats historical participant counts cautiously.
**Weaknesses:** misses the requested subject area: no structured winner/nonwinner dataset, feature coding, denominator, team-size analysis or year-by-year normalization. Is not an independent corroboration of R2's competitive review. Broad conclusions about maturity and redundancy frequently rely on product documentation and analyst deduction rather than field tests. Its labels can be read as stronger than their cited support.
**Disposition:** moderate reliability for advertised competitive functionality; insufficient for historical patterns. Retain precise overlap observations; do not use R1 to infer what wins.

### R2 — competitive intelligence and capability gap
**Strengths:** broad Cloud-focused search across native products, Marketplace, outside enterprise vendors and roadmap; identifies native Jira acceptance-criteria review, autoscheduling, early-access incident prevention, semantic knowledge products; distinguishes absence of reviewed evidence from absolute absence. GAP-001 is a useful example of cautious residual wording.
**Weaknesses:** no reproducible search protocol including exact search dates, queries, synonyms, screening decisions and coverage by workflow; no comparative trials. Direct DORA apps missed by all reports. Vendor listing snapshots are noisy. R2 CG-006 misstates recommended video length as a mandatory cutoff. Its apparent agreement with R1 largely comes from the same Atlassian and vendor sources.
**Disposition:** moderate as a discovery inventory, high for individually confirmed narrow features, low for residual-market claims. Preserve explicit evidence boundaries.

### R3 — enterprise problem discovery
**Strengths:** separates problem validity, maturity, intrinsic difficulty, platform suitability and demonstrability; includes regulators, original studies, and qualitative community evidence; explicit crosswalk across 48 problem statements at lines 3373–3432 and residual confidence summary at lines 3434–3483 (0 high, 17 medium, 31 low). Avoids claiming every regulatory obligation or product gap is a validated opportunity.
**Weaknesses:** discovery leans toward problems already visible in Atlassian/AI discourse and regulated artifacts. Many observations demonstrate existence rather than frequency, severity, budget or unmet demand. Historical Google data, voluntary DORA dry run, and conditional WorldCC erosion estimates do not generalize to current target organizations. Current AFM results and direct DORA competitors are missing. Community threads can overrepresent dissatisfied or engaged users; the conflicting-documentation question itself was a research inquiry. No firsthand workflow observations.
**Disposition:** moderate for narrowly attributed problem existence, low for current prevalence, residual solution inadequacy and commercial opportunity. R3's own confidence caveats should be preserved in synthesis, not stripped away.

### R4 — technical ecosystem and architectural feasibility
**Strengths:** strongest distinction among product/developer/deployable/hackathon-feasible capability; explicit invocation limits, storage quotas, product scopes, agent permissions and cross-product constraints; identifies preview and authorization hazards; recognizes that estimates are not benchmarks. Its COR appendix should supersede earlier claims where specified.
**Weaknesses:** TG-025 current-doc assertion is stale/incorrect at audit time. Marketplace link issue needs Bitbucket exception and organizer confirmation. Some exact quotas, billing details and preview assertions depend on dynamic references and tenant context. SDK examples and architecture tables are not proof of installability; estimates for costs, compute and development duration lack measurements. Cross-product identity, unattended graph reads and derived permission enforcement remain untested. Rovo/MCP metadata change coincides with judging and must be treated operationally.
**Disposition:** moderately high for audited documentation; low–moderate for end-to-end deployability. Use it as a constraint checklist, not as permission to commit to an architecture.

### Methodological bias matrix

| Risk | R1 | R2 | R3 | R4 | Required correction |
|---|---|---|---|---|---|
| Survivorship | Historical success mentions lack unsuccessful comparators; visible incumbents dominate | Visible surviving products dominate | Publicly reported failures and complaints | Documented supported paths omit failed deployments | Include nonwinners, unsuccessful and abandoned tools, failure logs |
| Selection | Overlapping competitor sources and missing history | No reproducible search coverage; DORA miss | Convenience sources, regulated/AI-visible problems | Feature selection favors newly promoted capabilities | Prespecify inclusion, search logs, negative results |
| Confirmation | Narrative of context and residual decision gaps | Search organized by prior gap taxonomy | Evidence chosen for plausible problem classes | Feasibility descriptions can anchor on attractive APIs | Seek disconfirming products, satisfied users, unsupported endpoints |
| Recency | Recent vendor announcements not maturity proof | Roadmap can dominate established products | Mix of old studies and current regulations; misses AFM | Fast-changing preview docs and deadlines | Date event and publication; separate GA, preview, announcement |
| Unsupported generalization | Product coverage to maturity | No evidence found to no solution risk | Local statistics to universal pain risk | Supported interface to all tenants risk | Explicit population, entitlement, workload and confidence |
| False precision | Install counts and snapshot registration | Snapshot counts, categorical redundancy | Exact historical percentages without transferable denominator | Quotas exact; cost/time estimates not measurements | Keep units, denominators, intervals and estimate labels |
| Vendor marketing | High exposure | High exposure | Moderate; partly regulatory and user evidence | Official docs authoritative for supported contract, not performance | Confirm features independently where efficacy matters |
| Correlation/causation | No winning association test | Feature presence ≠ pain resolution | Erosion ≠ causal effect of software; correlation ≠ root cause | Successful access ≠ complete data | Use controlled comparisons and causal humility |
| Product vs developer access | Explicitly noted, not tested | Generally noted | Plausibility assumptions | Strong conceptual split; practical tests missing | Endpoint/identity/installation proof |
| Undiscovered vs unsolved | Explicit caveat but completeness gap | Direct competitor omission | Residual gaps not independently established | Unsupported access ≠ impossible architecture | Search exact workflow synonyms and adjacent products; test before excluding |

No evidence of deliberate manipulation was established. These are exposure risks and methodological limitations, not accusations about the researchers' intent.

## C. Corrected evidence register

Each entry includes original IDs and claim text where located, adjudication, correction, evidence and limitation, direct sources, decision consequence and remaining test. The CSV companion contains the same entries for machine use. A new audit entry clearly distinguishes an inferred downstream claim from a literal original report claim.

**Register coverage:** 52 grouped entries — Verified: 24; Contradicted by evidence: 4; Partially supported: 18; Unverifiable with currently available information: 4; Unsupported: 2. Counts describe audit entries, not independent evidence or report error rates.

### AUD-001 — Verified (P0; High)
**Original IDs:** R1:CG-001 R3:COMP-001 R4:CG-001. **Source locations:** R1.md:2473 (CG-001); R3.md:2948 (COMP-001); R4.md:3775 (CG-001).

**Original claim(s):** R1:CG-001: Codegeist 2026 requires an application built on Forge that integrates with at least one eligible Atlassian product or capability. | R3:COMP-001: Codegeist 2026 offers a $120,000 cash prize pool. | R4:CG-001: The submission period ends on 22 December 2026 at noon Pacific Time, equivalent to 23 December at 1:30 AM IST. Established by Section 1 of the rules.

**Corrected claim:** A genuine Forge implementation and at least one qualifying integration are baseline requirements; graph/agent/MCP are optional for base eligibility.

**Supporting evidence:** Official rules submission requirements.

**Contradicting evidence / limit:** A third-party service cannot substitute for Forge; theme/viability also required.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Treat as hard gate.


### AUD-002 — Verified (P0; High)
**Original IDs:** R1:CG-002 R1:CG-004 R1:CG-005 R4:CG-013. **Source locations:** R1.md:2474 (CG-002); R1.md:2476 (CG-004); R1.md:2477 (CG-005); R4.md:3787 (CG-013).

**Original claim(s):** R1:CG-002: The competition advertises $120,000 in cash prizes across primary and bonus categories. | R1:CG-004: Software teams, business teams and specialized industries are the three principal submission categories. | R1:CG-005: Bonus awards cover Rovo or assignable agents, MCP integration, Teamwork Graph integration and Marketplace publishing. | R4:CG-013: Each of the four bonus categories has six $1,500 awards.

**Corrected claim:** $120,000 total; 9 grand-prize slots ($84,000) and 24 bonus slots ($36,000).

**Supporting evidence:** Official rules prize table: three categories each $15k/$8k/$5k; four bonuses each six $1.5k.

**Contradicting evidence / limit:** 33 award slots, not necessarily 33 unique winning entries; awards subject to rules.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Use exact payout structure, not equal probability assumptions.


### AUD-003 — Verified (P0; High)
**Original IDs:** R1:HIST-006 R4:CG-014. **Source locations:** R1.md:2995 (HIST-006); R4.md:3788 (CG-014).

**Original claim(s):** R1:HIST-006: A single submission can win at most one grand prize and one bonus prize. | R4:CG-014: A single submission can win no more than one grand prize and one bonus prize.

**Corrected claim:** One grand and one bonus maximum per submission; maximum listed combined cash award $16,500.

**Supporting evidence:** Rules prize restrictions.

**Contradicting evidence / limit:** Multiple bonus eligibilities are not additive payouts; no assumption of independent chances.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Reject additive bonus payout models.


### AUD-004 — Verified (P0; High)
**Original IDs:** R1:CG-003. **Source locations:** R1.md:2475 (CG-003).

**Original claim(s):** R1:CG-003: The submission deadline is December 22, 2026, at noon PST, corresponding to December 23 at 1:30 AM IST.

**Corrected claim:** Dec 22 2026 noon PST = Dec 23 2026 01:30 IST. Judging extends into 2027.

**Supporting evidence:** Official timeline.

**Contradicting evidence / limit:** Reserve submission and operational continuity time; dates can be amended.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules> · <https://codegeist2026.devpost.com/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Freeze release early and maintain dependencies through judging.


### AUD-005 — Contradicted by evidence (P0; High)
**Original IDs:** R1:CG-006 R4:CG-008 R2:CG-006. **Source locations:** R1.md:2478 (CG-006); R4.md:3782 (CG-008); R2.md:2518 (CG-006).

**Original claim(s):** R1:CG-006: Submitted applications must be installable in a judge's test environment and function consistently with their demonstrations. | R4:CG-008: A demonstration video must be publicly visible on YouTube. Under five minutes is recommended rather than an absolute duration prohibition. | R2:CG-006: Submission requires a public demonstration video shorter than five minutes.

**Corrected claim:** A public YouTube demonstration video is required; under five minutes is recommended, not a hard eligibility cutoff. Functional installation, configuration and test instructions are required.

**Supporting evidence:** Rules explicitly distinguish recommendation and mandatory materials.

**Contradicting evidence / limit:** Contradiction applies to R2 duration claim; R4 is correct. Judges need not watch beyond five minutes.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Avoid inventing a disqualification criterion; keep video within recommendation.


### AUD-006 — Verified (P0; High)
**Original IDs:** R1:HIST-005 R4:CG-016 R4:CG-017 R4:CG-018. **Source locations:** R1.md:2994 (HIST-005); R4.md:3790 (CG-016); R4.md:3791 (CG-017); R4.md:3792 (CG-018).

**Original claim(s):** R1:HIST-005: The competition uses five equally weighted judging criteria after an initial viability screening. | R4:CG-016: Initial judging includes a pass/fail viability assessment before scored judging. | R4:CG-017: Technology, design, potential impact, innovation and presentation receive equal stated weighting in Stage Two. | R4:CG-018: A shallow wrapper or single hardcoded demonstration path is explicitly disfavored by the technical implementation criterion.

**Corrected claim:** Stage 1 is pass/fail viability; stage 2 technology/design/impact/innovation/presentation equally weighted; technical implementation is first tie-break criterion.

**Supporting evidence:** Rules judging section.

**Contradicting evidence / limit:** Tie-break order does not confer greater ordinary weighting. No evidence that extra API integrations increase scores.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Preserve the installability gate and balanced scoring.


### AUD-007 — Partially supported (P0; High)
**Original IDs:** R4:CG-007 R4:CG-015 R4:CG-019. **Source locations:** R4.md:3781 (CG-007); R4.md:3789 (CG-015); R4.md:3793 (CG-019).

**Original claim(s):** R4:CG-007: Forge Remote and external infrastructure are permitted in principle because Forge supports them and the competition rules contain no general external-hosting prohibition. | R4:CG-015: The same entrant may submit multiple distinct submissions. | R4:CG-019: Post-deadline changes to submitted materials are restricted.

**Corrected claim:** Authorized third-party components and genuine Forge hybrid architectures are permitted in principle. Distinct submissions permitted. Existing work must meet update/rebuild conditions during period.

**Supporting evidence:** Rules permit authorized integrations and qualifying existing projects; specify distinct entries and post-deadline restrictions.

**Contradicting evidence / limit:** No blanket authorization for any hybrid or any reused code; individual eligibility and unusual arrangements require checking.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Do not assume pre-existing project or multiple near-identical entries qualify. Verify age, residence, conflicts, ownership and terms.


### AUD-008 — Verified (P0; High)
**Original IDs:** R4:CG-009 R4:CG-010 R4:CG-011 R4:CG-012. **Source locations:** R4.md:3783 (CG-009); R4.md:3784 (CG-010); R4.md:3785 (CG-011); R4.md:3786 (CG-012).

**Original claim(s):** R4:CG-009: An ordinary `rovo:agent`, qualifying `rovo:agentConnector`, or specified reusable agent skill/action functionality can satisfy the agent bonus requirement. | R4:CG-010: MCP bonus eligibility requires application-owned tools exposed using `rovo:mcp`. | R4:CG-011: Teamwork Graph bonus eligibility can be satisfied by contributing data, consuming the API, or both. | R4:CG-012: Marketplace publication or submission for review can qualify for the Marketplace bonus.

**Corrected claim:** Agent, app-owned MCP tools, actual Graph ingestion/consumption, or Marketplace listing/review submission are the relevant bonus routes.

**Supporting evidence:** Rules enumerate module/functional requirements and proof of Marketplace submission.

**Contradicting evidence / limit:** Calling existing Atlassian MCP server alone or building private graph is insufficient.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules> · <https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Only count substantiated bonus eligibility.


### AUD-009 — Partially supported (P0; High)
**Original IDs:** R4:CG-020 R4:DV-012 R1:HIST-007. **Source locations:** R4.md:3794 (CG-020); R4.md:4226 (DV-012); R1.md:2996 (HIST-007).

**Original claim(s):** R4:CG-020: The normal installation-link mechanism becomes unavailable after Marketplace submission or applicable licensing configuration. | R4:DV-012: The documented distribution workaround for Marketplace-submitted apps is a separate unlicensed application copy. | R1:HIST-007: Marketplace bonus eligibility includes applications submitted for listing, not exclusively already-approved public listings.

**Corrected claim:** Ordinary Forge sharing links become unavailable after applicable listing/licensing; separate unlicensed copy is documented. Bitbucket informational listings are an exception.

**Supporting evidence:** Forge distribution guide and Marketplace listing guide. Rules permit review ticket.

**Contradicting evidence / limit:** The organizer has not confirmed that two app identities satisfy the same-entry installation requirement; exception means restriction is not universal.

**Direct primary sources:** <https://codegeist2026.devpost.com/rules> · <https://developer.atlassian.com/platform/forge/distribute-your-apps/> · <https://developer.atlassian.com/platform/marketplace/listing-forge-apps/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Treat installation plus Marketplace path as unproven together.

**Remaining test:** Obtain organizer confirmation; perform clean install of same code and record app IDs/ticket.


### AUD-010 — Unverifiable with currently available information (P1; High on denominator limitation; low on snapshot)
**Original IDs:** R1:CG-007. **Source locations:** R1.md:2479 (CG-007).

**Original claim(s):** R1:CG-007: The competition page displayed 6,834 registered participants.

**Corrected claim:** 6,834 is an alleged point-in-time registration count; later observed homepage count was 6,858. Neither is completed eligible submissions.

**Supporting evidence:** Live homepage gives changing count.

**Contradicting evidence / limit:** No dated snapshot verifies exact earlier count; no conversion denominator.

**Direct primary sources:** <https://codegeist2026.devpost.com/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Do not estimate prize odds from registered participants.


### AUD-011 — Partially supported (P0; High for examples; low for associations)
**Original IDs:** R1:HIST-001 R1:HIST-002 R1:HIST-003 R1:HIST-004. **Source locations:** R1.md:2990 (HIST-001); R1.md:2991 (HIST-002); R1.md:2992 (HIST-003); R1.md:2993 (HIST-004).

**Original claim(s):** R1:HIST-001: Previous Codegeist competitions maintain public project galleries that can establish conceptual precedents. | R1:HIST-002: Previous Codegeist projects include concepts overlapping with graph exploration, AI-assisted documentation and incident response. | R1:HIST-003: Historical winners can provide evidence about successful presentation, design and technical implementation patterns. | R1:HIST-004: Current registered participant counts are insufficient to estimate prize-winning probability.

**Corrected claim:** Historical galleries and winner announcements establish examples, not predictors. Solo success is possible: FlowDingo 2022 is a documented example; Tably 2023 credits one author.

**Supporting evidence:** Organizer posts 2022–2025 and project pages; different themes/categories across years.

**Contradicting evidence / limit:** Expected historical-winner report absent. No eligible nonwinner comparison, team verification census or scores.

**Direct primary sources:** <https://www.atlassian.com/blog/developers/codegeist-2022-hackathon-winners> · <https://www.atlassian.com/blog/developers/codegeist-unleashed-2023-winners> · <https://www.atlassian.com/blog/developers/codegeist-2024-winners> · <https://www.atlassian.com/blog/development/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition> · <https://devpost.com/software/flowdingo-issue-workflow-visualisation-for-jira-cloud> · <https://devpost.com/software/tably-turn-confluence-pages-into-databases> · <https://devpost.com/software/secure-notes-for-jira-coegvb>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Do not infer winning patterns or solo odds; reconstruct historical comparison.


### AUD-012 — Unsupported (P1; High)
**Original IDs:** New audit finding. **Source locations:** New audit entry.

**Original claim(s):** Implied intended deliverable: determine historical characteristics associated with winning; no such quantitative analysis supplied.

**Corrected claim:** No reliable estimate of relative win probability by problem, implementation method, team size or track is available.

**Supporting evidence:** Official winners demonstrate diversity; historical galleries permit a future denominator study.

**Contradicting evidence / limit:** Winner-only analysis conditions on outcome and cannot establish prevalence among nonwinners.

**Direct primary sources:** <https://www.atlassian.com/blog/developers/codegeist-2022-hackathon-winners> · <https://www.atlassian.com/blog/developers/codegeist-unleashed-2023-winners> · <https://www.atlassian.com/blog/developers/codegeist-2024-winners> · <https://www.atlassian.com/blog/development/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition> · <https://codegeistunleashed.devpost.com/project-gallery> · <https://codegeist.devpost.com/project-gallery> · <https://codegeistxawr.devpost.com/project-gallery>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Reject historical ranking heuristics presented as statistical findings.


### AUD-013 — Verified (P1; High)
**Original IDs:** R1:NAT-002 R2:NAT-002 R2:NAT-003 R3:NAT-001. **Source locations:** R1.md:2496 (NAT-002); R2.md:2547 (NAT-002); R2.md:2548 (NAT-003); R3.md:2972 (NAT-001).

**Original claim(s):** R1:NAT-002: Advanced planning, dependencies and resource management already have native Jira functionality. | R2:NAT-002: Jira's auto-scheduler considers dependencies, team capacity, priorities and estimates. | R2:NAT-003: Jira's auto-scheduler ignores specified cyclical-dependency cases. | R3:NAT-001: Jira Plans supports cross-team planning and dependency-aware scheduling.

**Corrected claim:** Jira Plans has dependency/capacity/estimate-aware auto-scheduling on eligible higher tiers; documented cyclic dependencies can be ignored.

**Supporting evidence:** Atlassian auto-scheduler documentation.

**Contradicting evidence / limit:** No proof of optimality, hidden dependency discovery or forecasting calibration.

**Direct primary sources:** <https://support.atlassian.com/jira-software-cloud/docs/how-does-the-auto-scheduler-in-advanced-roadmaps-work/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Native overlap is real; do not equate ordinary scheduling with novel functionality.


### AUD-014 — Verified (P1; High)
**Original IDs:** R3:NAT-006. **Source locations:** R3.md:2977 (NAT-006).

**Original claim(s):** R3:NAT-006: Confluence provides formal document approvals and controls over publication.

**Corrected claim:** Confluence native approvals exist for eligible Premium/Enterprise pages, with publishing controls and review history.

**Supporting evidence:** Atlassian approval support page.

**Contradicting evidence / limit:** Not all content types (e.g. live docs/blogs), no proof of Forge-accessible approval API.

**Direct primary sources:** <https://support.atlassian.com/confluence-cloud/docs/request-and-manage-approvals-in-confluence/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Do not treat ordinary page approval as white space; independently test access.


### AUD-015 — Verified (P0; High for functionality; medium for entitlement)
**Original IDs:** R1:NAT-008 R2:NAT-009 R2:NAT-010 R2:NAT-011 R3:NAT-012. **Source locations:** R1.md:2502 (NAT-008); R2.md:2587 (NAT-009); R2.md:2588 (NAT-010); R2.md:2589 (NAT-011); R3.md:2992 (NAT-012).

**Original claim(s):** R1:NAT-008: Atlassian provides native AI-assisted code review. | R2:NAT-009: Native Code Reviewer can evaluate linked Jira acceptance criteria against a pull request. Official support documentation explicitly describes this feature. | R2:NAT-010: Acceptance-criteria checking is enabled by default in the applicable Bitbucket configuration. | R2:NAT-011: Empty work-item descriptions can prevent acceptance-criteria extraction from otherwise populated fields. | R3:NAT-012: Native Code Reviewer can compare PR changes against acceptance criteria in linked Jira work.

**Corrected claim:** Native Rovo code review checks linked Jira acceptance criteria; applicable Bitbucket configuration enables checks by default; issue/branch linking and description matter.

**Supporting evidence:** Atlassian acceptance criteria documentation describes outcomes including manual verification.

**Contradicting evidence / limit:** Tier wording on support page is not wholly consistent; no proof of universal availability or formal correctness.

**Direct primary sources:** <https://support.atlassian.com/rovo/docs/check-acceptance-criteria-in-a-code-review/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Direct overlap invalidates broad Jira-aware review novelty. Check tenant entitlements.


### AUD-016 — Partially supported (P1; High for EAP; medium for tenant)
**Original IDs:** R2:NAT-017 R3:NAT-009. **Source locations:** R2.md:2624 (NAT-017); R3.md:2980 (NAT-009).

**Original claim(s):** R2:NAT-017: Incident Prevention Center provides AI-assisted preventive change-management capabilities. | R3:NAT-009: JSM's Incident Prevention Center includes AI-assisted change-risk analysis.

**Corrected claim:** Incident Prevention Center is documented open early access on eligible Service Collection tiers; includes change risk and service context.

**Supporting evidence:** Detailed Atlassian support page.

**Contradicting evidence / limit:** Marketing beta language does not establish GA or judge tenant entitlement; no calibrated accuracy evidence.

**Direct primary sources:** <https://support.atlassian.com/jira-service-management-cloud/docs/incident-prevention-centre-in-service-collection/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Count as credible roadmap/competitive overlap, not guaranteed accessible platform capability.


### AUD-017 — Verified (P1; High for advertised existence; low for effectiveness)
**Original IDs:** R1:EMG-001 R1:EMG-002 R2:MKT-012 R2:MKT-013. **Source locations:** R1.md:2621 (EMG-001); R1.md:2622 (EMG-002); R2.md:2882 (MKT-012); R2.md:2883 (MKT-013).

**Original claim(s):** R1:EMG-001: Content Coherence advertises semantic contradiction and duplicate detection for Confluence, in addition to structural hygiene checks. | R1:EMG-002: Content Coherence uses prefiltered candidate page pairs and an Atlassian-hosted model; its free early-access semantic report covers the 1,000 most recently updated pages. | R2:MKT-012: Content Coherence advertises identification of contradictory, duplicate, stale and other problematic Confluence content. Marketplace listing confirms direct competitive overlap. | R2:MKT-013: Content Coherence reportedly uses candidate filtering and excerpt comparisons, with bounded free semantic-analysis coverage.

**Corrected claim:** Content Coherence advertises semantic contradictions/duplicates and candidate excerpts; listing describes recent-page limit for early access.

**Supporting evidence:** Marketplace vendor listing, observed small installation count and no reviews.

**Contradicting evidence / limit:** Advertised capability not validated accuracy, scale, production maturity or adoption.

**Direct primary sources:** <https://marketplace.atlassian.com/apps/3279603535/content-coherence-for-confluence>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Cannot claim contradiction detection has no direct competitor.


### AUD-018 — Verified (P1; High for existence; low for performance)
**Original IDs:** R1:EMG-003 R1:EMG-004 R2:MKT-014 R2:MKT-015. **Source locations:** R1.md:2623 (EMG-003); R1.md:2624 (EMG-004); R2.md:2884 (MKT-014); R2.md:2885 (MKT-015).

**Original claim(s):** R1:EMG-003: Evergreen AI advertises contradictory-content detection, outdated references and evidence-supported human review. | R1:EMG-004: Evergreen AI uses a monthly analysis budget, supports English and does not automatically rewrite or archive pages. | R2:MKT-014: Evergreen AI advertises claim-oriented Confluence content auditing. | R2:MKT-015: Evergreen AI reportedly provides contradiction evidence and incremental scanning.

**Corrected claim:** Evergreen advertises AI content audits including conflicts, excerpts/confidence and owner resolution.

**Supporting evidence:** Marketplace vendor listing.

**Contradicting evidence / limit:** No controlled tests; small install snapshot is not demand or dissatisfaction evidence.

**Direct primary sources:** <https://marketplace.atlassian.com/apps/1195326431/evergreen-ai-content-audit-for-confluence>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Compare narrowly scoped workflows, not just feature labels.


### AUD-019 — Partially supported (P1; Medium)
**Original IDs:** R1:EMG-008 R1:EMG-009. **Source locations:** R1.md:2628 (EMG-008); R1.md:2629 (EMG-009).

**Original claim(s):** R1:EMG-008: Approval Drift checks whether selected Jira fields changed after native JSM approval. | R1:EMG-009: Approval Drift supports up to 12 selected fields, manual batches of 1–200 requests, bounded history reads and no scheduled monitoring.

**Corrected claim:** Approval Drift advertises change-after-approval detection with a bounded set of fields and manually initiated batches.

**Supporting evidence:** Marketplace listing describes 12 monitored fields and 1–200 batch size.

**Contradicting evidence / limit:** Listing and synthetic screenshots do not establish end-to-end monitoring, runtime accuracy or absence of scheduled option in every version.

**Direct primary sources:** <https://marketplace.atlassian.com/apps/3309130465/approval-drift-for-jsm>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Treat as direct competitive counterexample; test exact feature limits.


### AUD-020 — Verified (P1; High for feature)
**Original IDs:** R1:EXT-005 R2:EXT-006 R2:EXT-007. **Source locations:** R1.md:2723 (EXT-005); R2.md:3052 (EXT-006); R2.md:3053 (EXT-007).

**Original claim(s):** R1:EXT-005: Jama Connect supports suspect-link detection for requirements relationships. | R2:EXT-006: Jama Connect flags downstream relationships as suspect following changes to associated upstream requirements. | R2:EXT-007: Jama Connect supports manual review and clearance of suspect relationships.

**Corrected claim:** Jama Connect supports suspect relationship flags when configured content changes and manual clearing.

**Supporting evidence:** Vendor product help for suspect links.

**Contradicting evidence / limit:** Flagging changed artifacts is not equivalent to semantic or runtime correctness; no independent effectiveness benchmark.

**Direct primary sources:** <https://help.jamasoftware.com/en/manage-content/coverage-and-traceability/relationships/clear-suspect-links.html>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Reject broad claim that impact tracing is absent; semantic residual remains hypothesis.


### AUD-021 — Partially supported (P1; Medium)
**Original IDs:** R1:EXT-013 R1:EXT-014 R1:EXT-015 R1:EXT-016. **Source locations:** R1.md:2731 (EXT-013); R1.md:2732 (EXT-014); R1.md:2733 (EXT-015); R1.md:2734 (EXT-016).

**Original claim(s):** R1:EXT-013: Ironclad documents integration patterns for launching contract workflows from Jira. | R1:EXT-014: Ironclad documents synchronization of Jira approvals and metadata into contract workflows. | R1:EXT-015: Ironclad supports obligation management integrated with SAP procurement workflows. | R1:EXT-016: Ironclad uses AI to extract obligations from signed contracts.

**Corrected claim:** Ironclad documents custom Jira automation integration and selected AI extraction/SAP Ariba synchronization.

**Supporting evidence:** Developer integration guide and July 2026 release notes.

**Contradicting evidence / limit:** Example is not universal out-of-box Jira integration or coverage of all contract obligations.

**Direct primary sources:** <https://developer.ironcladapp.com/docs/jira-software-cloud-jira-automation> · <https://support.ironcladapp.com/en-us/articles/18170752-what-s-new-in-ironclad-july-2026>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Check actual integration burden and field-level overlap before claims of inadequacy.


### AUD-022 — Partially supported (P1; Medium)
**Original IDs:** R3:IND-003 R3:IND-006. **Source locations:** R3.md:3235 (IND-003); R3.md:3238 (IND-006).

**Original claim(s):** R3:IND-003: Manufacturing quality-system software already provides substantial corrective-action and risk-management functionality. I01/I03 | R3:IND-006: Regulated software-development products already offer Jira-integrated verification and risk workflows. I03

**Corrected claim:** Ketryx advertises regulated-lifecycle and Jira connector functionality.

**Supporting evidence:** Vendor connector page.

**Contradicting evidence / limit:** Does not certify a customer, establish regulator acceptance or prove compliance outcomes.

**Direct primary sources:** <https://www.ketryx.com/capabilities/jira-connector> · <https://www.fda.gov/medical-devices/postmarket-requirements-devices/quality-management-system-regulation-qmsr>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Treat competitive overlap as real; no compliance guarantee.


### AUD-023 — Verified (P0; High on reported study; low on generalization)
**Original IDs:** R3:IND-011 R3:IND-012 R3:IND-013 R3:IND-014. **Source locations:** R3.md:3252 (IND-011); R3.md:3253 (IND-012); R3.md:3254 (IND-013); R3.md:3255 (IND-014).

**Original claim(s):** R3:IND-011: European financial-sector authorities publish technical checks, validation rules and templates for DORA registers of information. I06 | R3:IND-012: The 2024 DORA dry run demonstrated actual difficulties meeting register data-quality requirements. I06 | R3:IND-013: Only 6.5% of analyzed registers passed every data-quality check in the 2024 dry run. I06 | R3:IND-014: Half of the remaining analyzed registers failed fewer than five of 116 checks. I06

**Corrected claim:** 2024 DORA dry run: among 947 registers passing integration checks, 6.5% passed all 116 checks; missing mandatory data accounted for 86% of errors. Voluntary best-efforts exercise.

**Supporting evidence:** Original ESA exercise report (PDF text).

**Contradicting evidence / limit:** Not 6.5% of all financial institutions; separate counts 1,039 reporting entities and 3,447 entities covered on consolidated basis; not current-year demand.

**Direct primary sources:** <https://www.eba.europa.eu/sites/default/files/2024-12/c1454b59-15cc-445e-be14-966e3338cedc/ESA%202024%2035%20DORA%20Dry%20Run%20exercise%20summary%20report%20for%20publication.pdf>

**Source access:** Official PDF text retrieved; screenshot attempt unavailable for this PDF.. **Downstream consequence:** Use as historical reporting friction only.


### AUD-024 — Contradicted by evidence (P0; High for AFM result)
**Original IDs:** New audit finding. **Source locations:** New audit entry.

**Original claim(s):** Potential downstream inference from R3 I06 and historical DORA failure evidence: reporting remains generally highly inadequate today.

**Corrected claim:** Historical failure rates cannot be extrapolated as current widespread DORA register failure. Dutch AFM reports EBA acceptance rose from 40% in 2025 to 94% in 2026 for its reporting population.

**Supporting evidence:** AFM DORA Update 7, July 2026, p. 3 (visual check).

**Contradicting evidence / limit:** Different population and outcome from 2024 all-checks dry run; cannot calculate a matched EU-wide change. Improvement may reflect learning, resubmissions and service providers.

**Direct primary sources:** <https://www.afm.nl/~/profmedia/files/publicaties/2026/dora-update-7-en.pdf> · <https://www.eba.europa.eu/sites/default/files/2024-12/c1454b59-15cc-445e-be14-966e3338cedc/ESA%202024%2035%20DORA%20Dry%20Run%20exercise%20summary%20report%20for%20publication.pdf>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Downgrade current unmet demand; obtain current segment-specific failure causes.


### AUD-025 — Contradicted by evidence (P0; High for existence; low for efficacy)
**Original IDs:** New audit finding. **Source locations:** New audit entry.

**Original claim(s):** R1–R3 competitive landscape omits direct DORA register apps; any inference that the investigated domain lacks direct Jira solutions is unsafe.

**Corrected claim:** At least two direct Jira Cloud DORA register products exist: DynSup Labs and maplee. Both advertise register organization/export; maplee advertises validation and all 15 templates.

**Supporting evidence:** Opened both Marketplace listings; search of supplied text for names and IDs found neither.

**Contradicting evidence / limit:** Vendor claims only; neither proves adequacy or broad adoption. Contradicts a comprehensive/no-direct-product interpretation, not a claim that all needs are met.

**Direct primary sources:** <https://marketplace.atlassian.com/apps/2541850235/dora-register-of-information-for-jira> · <https://marketplace.atlassian.com/apps/2529426787/dora-register-of-information>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Reopen competitive investigation of DORA register workflows.


### AUD-026 — Verified (P1; High for attributed claim; low for wider inference)
**Original IDs:** R3:BIZ-008 R3:BIZ-009 R3:BIZ-010. **Source locations:** R3.md:3190 (BIZ-008); R3.md:3191 (BIZ-009); R3.md:3192 (BIZ-010).

**Original claim(s):** R3:BIZ-008: WorldCC's 2026 contracting research reports nearly 9% average value erosion among organizations that measure it. B05 | R3:BIZ-009: The referenced research involved 162 organizations and 40 practitioner interviews. B05 | R3:BIZ-010: Significant contract-value erosion occurs after contract signature. B05

**Corrected claim:** WorldCC/CCM 2026 reports nearly 9% average value erosion among organizations measuring it; study overview describes 162 organizations and 40 interviews.

**Supporting evidence:** Research publisher summary.

**Contradicting evidence / limit:** Metric-specific denominator, sampling and distribution unavailable from summary; not 9% of revenue for all firms, not attributable to Jira or a specific workflow.

**Direct primary sources:** <https://ccm.institute/research/publications/details/contract-intelligence-2026-revisiting-the-10-contracting-pitfalls>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Do not convert into TAM, ROI or representative pain frequency.


### AUD-027 — Unsupported (P1; Medium)
**Original IDs:** R3:BIZ-011. **Source locations:** R3.md:3193 (BIZ-011).

**Original claim(s):** R3:BIZ-011: Linking contractual obligations to operational evidence could address a subset of post-signature execution problems. B05

**Corrected claim:** A contract-to-delivery execution gap is plausible but the cited contracting study alone does not quantify the portion caused by this workflow or recoverable through software.

**Supporting evidence:** WorldCC supports existence of reported erosion.

**Contradicting evidence / limit:** Alternative causes include commercial terms, negotiation, incentives, pricing and organizational governance.

**Direct primary sources:** <https://ccm.institute/research/publications/details/contract-intelligence-2026-revisiting-the-10-contracting-pitfalls> · <https://developer.ironcladapp.com/docs/jira-software-cloud-jira-automation>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Require workflow-specific evidence before impact calculations.


### AUD-028 — Verified (P1; High for historical result)
**Original IDs:** R3:SW-005 R3:SW-006. **Source locations:** R3.md:3145 (SW-005); R3.md:3146 (SW-006).

**Original claim(s):** R3:SW-005: Flaky tests materially interfered with regression signals at Google. S03 | R3:SW-006: Approximately 84% of Google's observed pass-to-fail transitions involved flaky tests in its 2016 reported environment. S03

**Corrected claim:** Google reported in 2016 that 84% of pass-to-fail transitions in its post-submit CI were associated with flaky tests; about 1.5% of test runs had flaky results.

**Supporting evidence:** Google Testing Blog original report.

**Contradicting evidence / limit:** Different denominators; single firm, older infrastructure; not present-day cross-industry frequency.

**Direct primary sources:** <https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Evidence of a real class of problem only.


### AUD-029 — Partially supported (P1; Medium)
**Original IDs:** R3:BIZ-001 R3:BIZ-002. **Source locations:** R3.md:3183 (BIZ-001); R3.md:3184 (BIZ-002).

**Original claim(s):** R3:BIZ-001: Conflicting Confluence instructions and determining authoritative sources have been discussed publicly. B01 | R3:BIZ-002: A documented workaround involves content ownership, manually resolving conflicting instructions and archiving superseded versions. B01

**Corrected claim:** An Atlassian Community discussion documents at least one practitioner describing recurring conflicting documentation and manual ownership/governance.

**Supporting evidence:** Opened original discussion and response.

**Contradicting evidence / limit:** Original question is a research inquiry, not itself an independent customer incident; one response, no prevalence estimate.

**Direct primary sources:** <https://community.atlassian.com/forums/discussion/3269282/how-do-teams-handle-conflicting-documentation-and-define-the-authoritative-source-in-confluence>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Retain qualitative existence, not broad frequency or WTP.


### AUD-030 — Verified (P1; High)
**Original IDs:** R3:IND-001. **Source locations:** R3.md:3233 (IND-001).

**Original claim(s):** R3:IND-001: FDA's QMSR became effective on 2 February 2026 and incorporates ISO 13485:2016. I01/I03

**Corrected claim:** FDA QMSR effective Feb 2 2026 incorporates ISO 13485:2016 by reference.

**Supporting evidence:** FDA regulator page.

**Contradicting evidence / limit:** Regulatory obligation is not evidence of software market gap or automatic compliance from tooling.

**Direct primary sources:** <https://www.fda.gov/medical-devices/postmarket-requirements-devices/quality-management-system-regulation-qmsr>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Separate regulatory scope from software claims.


### AUD-031 — Partially supported (P1; High for enforcement statement)
**Original IDs:** R3:IND-022 R3:IND-023. **Source locations:** R3.md:3281 (IND-022); R3.md:3282 (IND-023).

**Original claim(s):** R3:IND-022: FDA food traceability requirements involve structured records associated with critical tracking events. I10 | R3:IND-023: FDA has been directed not to enforce the Food Traceability Rule before 20 July 2028. I10

**Corrected claim:** FDA food traceability rule exists; enforcement not before July 20 2028 pursuant to congressional direction.

**Supporting evidence:** FDA current rule page distinguishes proposed extension and enforcement.

**Contradicting evidence / limit:** Rule does not apply to all foods or businesses; urgency cannot be based solely on original deadline.

**Direct primary sources:** <https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-requirements-additional-traceability-records-certain-foods>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Check jurisdiction, covered entities and date before claiming urgent demand.


### AUD-032 — Verified (P0; High)
**Original IDs:** R1:TECH-001 R3:PLAT-001 R4:TG-001 R4:TG-002 R4:TG-026. **Source locations:** R1.md:2540 (TECH-001); R3.md:3019 (PLAT-001); R4.md:4020 (TG-001); R4.md:4021 (TG-002); R4.md:4045 (TG-026).

**Original claim(s):** R1:TECH-001: Teamwork Graph API is available through Forge's Preview release phase. | R3:PLAT-001: Teamwork Graph provides a unified developer API for supported connected information. | R4:TG-001: Teamwork Graph exposes a common model of typed objects and typed relationships. | R4:TG-002: The public graph API uses GraphQL and supports documented cross-product objects and traversals. | R4:TG-026: The graph API is documented as supporting apps installed into Jira or Confluence, while connectors are described as Jira-only.

**Corrected claim:** Public Teamwork Graph query API is Preview, Forge-only and documented for Jira/Confluence installs; connector route Jira-only.

**Supporting evidence:** Graph overview/API/limitations.

**Contradicting evidence / limit:** Product-internal Rovo visibility not equivalent to public object/relationship coverage.

**Direct primary sources:** <https://developer.atlassian.com/platform/teamwork-graph/> · <https://developer.atlassian.com/platform/teamwork-graph/api-reference/overview/> · <https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Do not assume universal cross-product access.


### AUD-033 — Verified (P0; High)
**Original IDs:** R4:TG-006 R4:TG-007 R4:TG-008 R4:TG-009. **Source locations:** R4.md:4025 (TG-006); R4.md:4026 (TG-007); R4.md:4027 (TG-008); R4.md:4028 (TG-009).

**Original claim(s):** R4:TG-006: New applications cannot use raw `cypherQuery`. | R4:TG-007: Persisted Cypher permits application-owned queries to be registered and executed through a `queryKey` and runtime parameters. | R4:TG-008: Persisted queries are owned by an application, and registration requires contributor access. | R4:TG-009: Arbitrary runtime-generated graph query execution is not supported by the new-app raw-Cypher route.

**Corrected claim:** Raw Cypher unavailable to new apps; registered persisted queries use queryKey and runtime parameters, registration by app contributors.

**Supporting evidence:** Graph API and persisted Cypher guide.

**Contradicting evidence / limit:** Not arbitrary runtime query generation; registered query coverage/limits need testing.

**Direct primary sources:** <https://developer.atlassian.com/platform/teamwork-graph/api-reference/overview/> · <https://developer.atlassian.com/platform/teamwork-graph/persisted-cypher-queries/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Plan query contracts before relying on graph algorithms.


### AUD-034 — Partially supported (P0; High for documented user route; low for offline)
**Original IDs:** R4:TG-013 R4:TG-014 R4:TG-016 R4:TG-017 R4:TG-018. **Source locations:** R4.md:4032 (TG-013); R4.md:4033 (TG-014); R4.md:4035 (TG-016); R4.md:4036 (TG-017); R4.md:4037 (TG-018).

**Original claim(s):** R4:TG-013: Graph installation requires organization administrator permission according to the limitations reference. | R4:TG-014: `requestTeamworkGraph` supports frontend requests using the current user identity. | R4:TG-016: Forge apps cannot use app-identity Teamwork Graph queries through the documented API. | R4:TG-017: Offline impersonation for unattended graph access remains unverified. | R4:TG-018: Continuous graph-only synchronization using ordinary scheduled `asApp()` reads is not a dependable supported architecture.

**Corrected claim:** Graph reads are documented as user-context requests; org-admin authorization required. Unattended offline impersonation is unresolved.

**Supporting evidence:** Graph limitations and bridge request reference.

**Contradicting evidence / limit:** Do not infer app-identity/background read capability from ordinary Forge APIs; documentation is not a runtime test.

**Direct primary sources:** <https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/> · <https://developer.atlassian.com/platform/forge/apis-reference/ui-api-bridge/requestTeamworkGraph/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Block unattended graph-only architecture until tested.

**Remaining test:** Run asUser interactive, scheduled, asApp and offline supported paths on separate tenant; test authorization.


### AUD-035 — Verified (P0; High)
**Original IDs:** R4:TG-019 R4:TG-020 R4:TG-021 R4:TG-022 R4:TG-012. **Source locations:** R4.md:4038 (TG-019); R4.md:4039 (TG-020); R4.md:4040 (TG-021); R4.md:4041 (TG-022); R4.md:4031 (TG-012).

**Original claim(s):** R4:TG-019: Teamwork Graph connectors can ingest supported external objects and relationships. | R4:TG-020: Connector ingestion is limited to defined schemas and relationship mechanisms. | R4:TG-021: Connector-ingested objects can be queried through the API when equivalent read-side types and relationships exist. | R4:TG-022: Some ingestion-side object and relationship types lack equivalent queryable API types. | R4:TG-012: Missing or disabled graph scopes can result in partial or empty successful responses.

**Corrected claim:** Connector ingestion and query schema differ. Querying ingested data works only for supported read-side mappings; incomplete or empty successful responses possible.

**Supporting evidence:** Graph ingest/query docs and limits.

**Contradicting evidence / limit:** HTTP success does not imply completeness; indexing freshness and permissions need tests.

**Direct primary sources:** <https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/> · <https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Require fixtures and completeness checks.


### AUD-036 — Contradicted by evidence (P0; High for current documentation; medium for actual support)
**Original IDs:** R4:TG-025. **Source locations:** R4.md:4044 (TG-025).

**Original claim(s):** R4:TG-025: The current Teamwork Graph overview explicitly states that one app cannot simultaneously act as both API consumer and custom connector.

**Corrected claim:** Current overview presents connector and consumption as and/or paths; it no longer states the claimed one-app prohibition.

**Supporting evidence:** Current Graph overview.

**Contradicting evidence / limit:** Absence of prohibition is not proof of combined manifest/deploy/runtime success or historical wording.

**Direct primary sources:** <https://developer.atlassian.com/platform/teamwork-graph/> · <https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Remove categorical exclusion; do not assume combined architecture works.

**Remaining test:** One minimal app declares both routes, ingests synthetic object and queries mapped object as permitted user.


### AUD-037 — Partially supported (P0; High for policy; medium for concrete permitted path)
**Original IDs:** R4:TG-027. **Source locations:** R4.md:4046 (TG-027).

**Original claim(s):** R4:TG-027: Atlassian documents a policy direction against egress of data retrieved through the Teamwork Graph API.

**Corrected claim:** Graph egress restrictions/policy direction are documented; current preview and planned enforcement must be distinguished.

**Supporting evidence:** Graph limitations page discusses Runs on Atlassian and future egress controls.

**Contradicting evidence / limit:** Not a blanket rule prohibiting every remote app or every unrelated data transfer.

**Direct primary sources:** <https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Keep graph-derived data in approved boundaries pending explicit clarification.


### AUD-038 — Verified (P0; High)
**Original IDs:** R4:MC-001 R4:MC-002 R4:MC-003 R4:MC-004 R4:MC-005 R4:MC-006 R4:MC-007. **Source locations:** R4.md:4101 (MC-001); R4.md:4102 (MC-002); R4.md:4103 (MC-003); R4.md:4104 (MC-004); R4.md:4105 (MC-005); R4.md:4106 (MC-006); R4.md:4107 (MC-007).

**Original claim(s):** R4:MC-001: Forge supports application-owned MCP tools through `rovo:mcp`. | R4:MC-002: Application-owned tools are backed by Forge actions rather than arbitrary exposure of every backend function. | R4:MC-003: The documented module permits one `rovo:mcp` module per application, with a bounded number of tools. | R4:MC-004: External MCP clients require an administrator to enable relevant tool exposure in Connected Apps. | R4:MC-005: The Forge MCP architecture supports connections from third-party compatible AI clients. | R4:MC-006: MCP tools remain restricted by the application's installation and authorized product context. | R4:MC-007: Starting 5 January 2027, new deployments defining `rovo:mcp` require `app.rovo` metadata.

**Corrected claim:** App-owned MCP tools use rovo:mcp, backed by actions; one module; external exposure depends on admin/configuration and preview support. New deploys defining it require app.rovo metadata from Jan 5 2027.

**Supporting evidence:** Manifest module documentation.

**Contradicting evidence / limit:** No proof an existing installation automatically breaks Jan 5; not all tools or clients are accessible without setup.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/> · <https://codegeist2026.devpost.com/rules>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Validate judge access and future redeploy metadata before judging.


### AUD-039 — Verified (P1; High)
**Original IDs:** R4:RV-010. **Source locations:** R4.md:4086 (RV-010).

**Original claim(s):** R4:RV-010: Agents invoked by automation rules cannot invoke actions classified as `CREATE`, `UPDATE`, `DELETE` or `TRIGGER`.

**Corrected claim:** Automation-invoked Rovo agents cannot invoke actions classified CREATE, UPDATE, DELETE or TRIGGER.

**Supporting evidence:** Rovo action module docs.

**Contradicting evidence / limit:** This is not prohibition on all Forge custom automation actions.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Separate conversational action permissions and automation mechanisms.


### AUD-040 — Verified (P0; High)
**Original IDs:** R4:CL-001 R4:CL-002 R4:CL-003 R4:CL-004 R4:CL-007 R4:CL-008. **Source locations:** R4.md:3862 (CL-001); R4.md:3863 (CL-002); R4.md:3864 (CL-003); R4.md:3865 (CL-004); R4.md:3868 (CL-007); R4.md:3869 (CL-008).

**Original claim(s):** R4:CL-001: Ordinary interactive Forge functions have a 25-second execution limit. | R4:CL-002: Eligible consumer-only or scheduled-only functions support up to 900 seconds with `timeoutSeconds`; default background timeout is 55 seconds. | R4:CL-003: Web triggers and ordinary Rovo actions have a 55-second execution limit. | R4:CL-004: Forge Remote event handlers must acknowledge within five seconds. | R4:CL-007: Maximum outbound request duration for appropriately configured asynchronous execution is 180 seconds. | R4:CL-008: Per-invocation external egress allowance is 100 requests per configured runtime minute, rounded upward, with documented exclusions for Jira/Confluence request APIs.

**Corrected claim:** Ordinary function 25 s; documented web/action/connector 55 s; qualifying consumer-only or scheduled-only up to 900 s with timeoutSeconds, default 55 s; remote event acknowledgement 5 s, async outbound duration 180 s.

**Supporting evidence:** Forge invocation limits.

**Contradicting evidence / limit:** Not all functions can run 15 minutes; egress allowances and exceptions differ by route. No throughput benchmarks.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/limits-invocation/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Use exact invocation class; measure end-to-end not just computation.


### AUD-041 — Verified (P1; High)
**Original IDs:** R4:ST-007 R4:ST-008 R4:ST-009 R4:ST-010. **Source locations:** R4.md:3992 (ST-007); R4.md:3993 (ST-008); R4.md:3994 (ST-009); R4.md:3995 (ST-010).

**Original claim(s):** R4:ST-007: Forge SQL storage capacity is 128 MiB in development, 256 MiB in staging and 1 GiB in production per installation. | R4:ST-008: Forge SQL permits 200 tables, 150 DML requests per second and 25 DDL requests per minute per installation. | R4:ST-009: Forge SQL has a 62.5-second aggregate execution budget per minute and a 16 MiB query-memory limit. | R4:ST-010: Forge SQL SELECT operations have a five-second timeout; data modifications have ten seconds; DDL has twenty seconds.

**Corrected claim:** SQL per installation: 1 GiB prod, 256 MiB staging, 128 MiB dev; 200 tables; 150 DML/s and 25 DDL/min; 62.5 s aggregate execution/min; 16 MiB query memory; SELECT 5 s and data changes 10 s.

**Supporting evidence:** Forge SQL limits page.

**Contradicting evidence / limit:** Quotas not performance guarantees; concurrent workload and query complexity may bind first.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/limits-sql/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Validate workload sizes, rate handling and storage isolation.


### AUD-042 — Partially supported (P0; Medium)
**Original IDs:** R4:OR-001. **Source locations:** R4.md:3961 (OR-001).

**Original claim(s):** R4:OR-001: Certain published Teams REST endpoints explicitly exclude Forge and OAuth 2.0 applications.

**Corrected claim:** Published Teams REST endpoints appear to exclude Forge and OAuth2 apps; verify the specific endpoint, not only existence of public REST.

**Supporting evidence:** Official reference search excerpt states exclusion.

**Contradicting evidence / limit:** Direct open rendered index without complete restriction text; endpoint-level runtime remains unverified.

**Direct primary sources:** <https://developer.atlassian.com/platform/teams/rest/v1/api-group-teams-public-api/>

**Source access:** Official search excerpt; direct reference page incomplete.. **Downstream consequence:** Do not depend on Teams REST until explicit access is proven.

**Remaining test:** Call exact endpoint with intended identity; inspect documented auth.


### AUD-043 — Partially supported (P1; Medium)
**Original IDs:** R4:JR-004 R4:JR-005 R4:JR-012. **Source locations:** R4.md:3900 (JR-004); R4.md:3901 (JR-005); R4.md:3908 (JR-012).

**Original claim(s):** R4:JR-004: `POST /rest/api/3/changelog/bulkfetch` supports histories for up to 1,000 issues and filtering by up to ten field IDs. | R4:JR-005: Optimized issue bulk-fetch requests can now retrieve up to 1,000 issues. | R4:JR-012: Complete historical snapshots of arbitrary organizational state cannot be assumed reconstructible from Jira changelogs alone.

**Corrected claim:** Bulk changelog limits of 1,000 issues and 10 field IDs are documented; optimized bulk issue retrieval can reach 1,000 under conditions. Recorded history is not full organizational state.

**Supporting evidence:** Jira REST reference and changelog.

**Contradicting evidence / limit:** Exact optimized bulk limit conditional; search extracts not full endpoint re-verification; pagination, permissions, missing history matter.

**Direct primary sources:** <https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/> · <https://developer.atlassian.com/cloud/jira/platform/changelog/>

**Source access:** REST reference opened; numerical/optimized limits also supported by official search extracts.. **Downstream consequence:** Do not infer a complete historical snapshot or one-call enterprise retrieval.


### AUD-044 — Partially supported (P0; High for feature; medium for duration/coverage)
**Original IDs:** R4:DV-001 R4:DV-002 R4:DV-003 R4:TG-031. **Source locations:** R4.md:4215 (DV-001); R4.md:4216 (DV-002); R4.md:4217 (DV-003); R4.md:4050 (TG-031).

**Original claim(s):** R4:DV-001: Forge supports provisioning seeded demonstration development sites using `forge site provision`. | R4:DV-002: Demo sites are allocated one active site per developer, normally lasting 90 days. | R4:DV-003: `forge install --demo-site` supports installation onto the current demonstration site. | R4:TG-031: A populated graph schema is not guaranteed by access to a seeded demonstration site.

**Corrected claim:** Forge supports seeded demo-site provisioning and installation; default term reported as 90 days.

**Supporting evidence:** Demo-site documentation.

**Contradicting evidence / limit:** Seeded Graph object coverage, Bitbucket support, tenant entitlement and admin approval are not guaranteed by site creation.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Provision early; inspect data and build controlled fixtures.

**Remaining test:** Provision, inspect actual Graph schema and product availability.


### AUD-045 — Partially supported (P0; Medium)
**Original IDs:** R4:XP-001 R4:XP-003 R4:XP-004 R4:XP-005 R4:XP-006. **Source locations:** R4.md:3841 (XP-001); R4.md:3843 (XP-003); R4.md:3844 (XP-004); R4.md:3845 (XP-005); R4.md:3846 (XP-006).

**Original claim(s):** R4:XP-001: The established linked-product model supports Jira and Confluence, with one required application and another optional. | R4:XP-003: A multi-product app with a required Atlassian application must be listed as paid if distributed through Marketplace using that model. | R4:XP-004: Global Apps introduce optional-only links and support for Jira, Confluence and Bitbucket connections in EAP. | R4:XP-005: A deployed Global App cannot freely switch between optional-only and required-link compatibility models. | R4:XP-006: Same-site product coexistence does not automatically grant a Forge agent or MCP tool direct access to every installed product.

**Corrected claim:** Established linked-product model and Global Apps EAP have different compatibility/distribution rules; cross-product access not implied by same-site coexistence.

**Supporting evidence:** Compatibility guide search extracts; distribution/listing pages.

**Contradicting evidence / limit:** Documentation wording on multi-product listing availability differs. Global Apps/Bitbucket EAP access not established.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/app-compatibility/> · <https://developer.atlassian.com/platform/forge/distribute-your-apps/> · <https://developer.atlassian.com/platform/marketplace/listing-forge-apps/>

**Source access:** Distribution/listing opened; compatibility guide search excerpt.. **Downstream consequence:** Test exact installation context before promising multi-product reads.


### AUD-046 — Partially supported (P1; Medium)
**Original IDs:** R4:CO-001 R4:CO-002 R4:CO-014. **Source locations:** R4.md:4177 (CO-001); R4.md:4178 (CO-002); R4.md:4190 (CO-014).

**Original claim(s):** R4:CO-001: Forge uses consumption-based developer pricing with included monthly allowances. | R4:CO-002: Forge functions include 200,000 GB-seconds monthly per app; overage costs $0.000025 per GB-second. | R4:CO-014: The estimated $0–10 development/demo costs for modest native architectures are planning estimates.

**Corrected claim:** Forge consumption pricing includes monthly allowances; 200,000 GB-s function allowance and $0.000025/GB-s overage published. $0–10 is an estimate, not a measured budget.

**Supporting evidence:** Official Forge pricing.

**Contradicting evidence / limit:** App-specific usage, LLM, external services and tenant tier charges omitted from a compute-only estimate.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/forge-platform-pricing/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Measure resource consumption; cap recurring charges.


### AUD-047 — Partially supported (P1; Medium)
**Original IDs:** R4:AI-001 R4:AI-002 R4:AI-011 R4:AI-012. **Source locations:** R4.md:4153 (AI-001); R4.md:4154 (AI-002); R4.md:4163 (AI-011); R4.md:4164 (AI-012).

**Original claim(s):** R4:AI-001: Forge provides programmatic Atlassian-hosted LLM inference through `@forge/llm`. | R4:AI-002: The API supports model discovery, chat and streaming operations. | R4:AI-011: Forge LLM is billed according to model-specific input and output token usage. | R4:AI-012: Forge LLM has no general included free token allowance.

**Corrected claim:** Forge hosted LLM API exists; model discovery and token billing documented; no general included free token allowance identified.

**Supporting evidence:** Official API/pricing search extracts.

**Contradicting evidence / limit:** Specific model entitlement, price, latency, quotas and API behavior not directly tested.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/runtime-reference/forge-llms-api-reference/> · <https://developer.atlassian.com/platform/forge/runtime-reference/forge-llms-api-pricing/>

**Source access:** Official search extracts; full endpoint/pricing page not independently opened in this audit.. **Downstream consequence:** Do not budget LLM calls as free or assume model availability.


### AUD-048 — Partially supported (P1; Medium)
**Original IDs:** R4:CO-011 R4:CO-012. **Source locations:** R4.md:4187 (CO-011); R4.md:4188 (CO-012).

**Original claim(s):** R4:CO-011: Rovo pay-as-you-go billing is scheduled to take effect on 3 December 2026. | R4:CO-012: Credit consumption can affect Rovo, Teamwork Graph and MCP functionality even when developer-side Forge charges are minimal.

**Corrected claim:** Rovo usage limits document Dec 3 2026 pay-as-you-go start; Rovo credits and developer-side Forge charges distinct.

**Supporting evidence:** Official Rovo usage documentation search extract.

**Contradicting evidence / limit:** As of Dec 2, scheduled future effective date; actual billing and graph/MCP cost coverage depend on plan, credits and policy.

**Direct primary sources:** <https://support.atlassian.com/rovo/docs/rovo-usage-limits/> · <https://developer.atlassian.com/platform/forge/forge-platform-pricing/>

**Source access:** Official search extract; full Rovo usage page not independently opened.. **Downstream consequence:** Confirm tenant and developer billing separately.


### AUD-049 — Unverifiable with currently available information (P0; High that tests are missing; low for workload feasibility)
**Original IDs:** R4:CL-013 R4:CL-014 R4:DV-013. **Source locations:** R4.md:3874 (CL-013); R4.md:3875 (CL-014); R4.md:4227 (DV-013).

**Original claim(s):** R4:CL-013: Medium-sized linear-time graph algorithms should be feasible inside ordinary Forge compute. | R4:CL-014: Bounded optimization and constraint-solving workloads can use background functions, compatible JS/WASM libraries or Remote. | R4:DV-013: A clean installation should succeed without developer-local state, hardcoded site IDs or developer-only permissions.

**Corrected claim:** Algorithmic feasibility and clean installation are engineering hypotheses until exercised.

**Supporting evidence:** Forge compute and distribution support relevant mechanisms.

**Contradicting evidence / limit:** No live tenant, benchmark, independent user installation or measured resource utilization in reports or audit.

**Direct primary sources:** <https://developer.atlassian.com/platform/forge/limits-invocation/> · <https://developer.atlassian.com/platform/forge/distribute-your-apps/> · <https://developer.atlassian.com/platform/forge/provision-a-demo-development-site/>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Gate any consequential architecture on measured proof.

**Remaining test:** Deploy minimal vertical capability, measure realistic loads, retry and install with a separate user.


### AUD-050 — Verified (P1; High for distinction)
**Original IDs:** R3:INF-005 R3:INF-007 R3:INF-010 R3:INF-015. **Source locations:** R3.md:3347 (INF-005); R3.md:3349 (INF-007); R3.md:3352 (INF-010); R3.md:3357 (INF-015).

**Original claim(s):** R3:INF-005: Improved retrieval does not inherently establish correctness, authority or evidence sufficiency. | R3:INF-007: Unknown data cannot reliably be treated as evidence that a condition is satisfied. | R3:INF-010: Synthetic data can demonstrate correctness against known test conditions but cannot prove commercial adoption or production effectiveness. | R3:INF-015: Actual hackathon category saturation and probability of winning are unknown.

**Corrected claim:** Retrieval is distinct from correctness; missing data limits inference; synthetic tests establish controlled behavior but not market demand. Saturation is unknown.

**Supporting evidence:** Methodological logic; Graph mapping limits and vendor listings illustrate.

**Contradicting evidence / limit:** No external study establishes how much residual pain remains in a target segment.

**Direct primary sources:** <https://developer.atlassian.com/platform/teamwork-graph/querying-ingested-data/> · <https://marketplace.atlassian.com/apps/3279603535/content-coherence-for-confluence> · <https://marketplace.atlassian.com/apps/1195326431/evergreen-ai-content-audit-for-confluence>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Keep demand, correctness, access and market gap separately scored.


### AUD-051 — Unverifiable with currently available information (P1; Medium)
**Original IDs:** R2:GAP-001. **Source locations:** R2.md (GAP-001; section/field-style reference).

**Original claim(s):** R2 GAP-001: reviewed evidence does not establish comprehensive semantic consistency validation across requirements, implementation, tests, operational documentation and delivered outcomes.

**Corrected claim:** Comprehensive semantic consistency across requirements, code, tests, operations and outcomes has not been established by the reviewed evidence.

**Supporting evidence:** Native acceptance criteria and Jama suspect-link evidence support partial functionality.

**Contradicting evidence / limit:** No complete market census or head-to-head test; absence of evidence cannot establish absence of a solution.

**Direct primary sources:** <https://support.atlassian.com/rovo/docs/check-acceptance-criteria-in-a-code-review/> · <https://help.jamasoftware.com/en/manage-content/coverage-and-traceability/relationships/clear-suspect-links.html> · <https://www.ketryx.com/capabilities/jira-connector>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Carry forward as residual hypothesis only.


### AUD-052 — Unverifiable with currently available information (P1; High on missing evidence)
**Original IDs:** New audit finding. **Source locations:** New audit entry.

**Original claim(s):** Cross-report residual-gap/market adequacy conclusions; R3 explicitly labels 0 high-confidence residual gaps, 17 medium, 31 low.

**Corrected claim:** No reliable comparative effectiveness, willingness-to-pay, or population prevalence estimate established for the proposed residual gaps.

**Supporting evidence:** Specific qualitative and vendor evidence supports problem plausibility and existing features.

**Contradicting evidence / limit:** No primary user study or controlled market/product benchmark in source reports.

**Direct primary sources:** <https://ccm.institute/research/publications/details/contract-intelligence-2026-revisiting-the-10-contracting-pitfalls> · <https://community.atlassian.com/forums/discussion/3269282/how-do-teams-handle-conflicting-documentation-and-define-the-authoritative-source-in-confluence> · <https://marketplace.atlassian.com/apps/3279603535/content-coherence-for-confluence> · <https://marketplace.atlassian.com/apps/2529426787/dora-register-of-information>

**Source access:** Primary page opened; documentary evidence. **Downstream consequence:** Do not convert residual gap hypotheses into validated opportunity scores.


## D. Cross-report contradiction and dependency matrix

| Link | Classification | Resolution and downstream dependency |
|---|---|---|
| Expected R1 vs actual R1 | Direct deliverable mismatch | No historical comparison dataset; all win-pattern conclusions must remain provisional. R1/R2 competitive agreement cannot replace this stream. |
| R2 CG-006 vs R4 CG-008 and official rules | Direct contradiction | Under five minutes is recommended; public YouTube video mandatory. Follow rule, not R2's stricter wording. |
| R4 TG-025 vs current Graph overview and R4 CG-011 | Direct current-document contradiction / apparent rule tension | Rule allows ingestion or consumption or both; current docs no categorical one-app ban. Bonus rule itself does not establish runtime composition. Test combined manifest. |
| R4 CG-020/DV-012 vs R1 HIST-007, R2/R3 Marketplace bonus | Reconcilable conditional dependency | Review ticket can qualify while normal share link becomes unavailable. Separate copy documented; Bitbucket informational exception; organizer must approve identity arrangement. |
| R2 native code review vs R3 S02/S12 requirements residuals | Partial invalidation | Simple Jira acceptance-criteria-aware review is native; deeper verified cross-artifact semantics not established as absent. Narrow scope and compare actual workflow. |
| R1/R2 Content Coherence/Evergreen vs R3 B01 knowledge conflicts | Reconciliable, not gap proof | Detection already advertised. Need evidence of unresolved authority, correctness, scope, or workflow outcome; one user report alone insufficient. |
| R1 Approval Drift vs R3 post-approval consistency problem | Direct overlap, not contradiction of pain | Existing drift detection narrows residual; require real unserved workflow and field/trigger comparison. |
| R1/R2 Jama and Ketryx vs R3 regulated traceability problems | Partial invalidation | Existing artifact traceability and regulated connectors defeat generic absence claims; specific gaps require comparison and user evidence. |
| R3 I06 DORA historical report vs AFM and new Marketplace apps | Material challenge | 2024 low all-checks pass rate not current failure estimate; direct products exist. Revalidate segment and residual before relying on importance. |
| R3 B05 contract erosion vs R1/R2 Ironclad | Reconcilable | Erosion exists conditionally, existing contract integration capabilities exist. Neither establishes that operational gap drives erosion or recoverable value. |
| R2/R3 native Incident Prevention Center vs R4 availability caveats | Reconcilable | Vendor direction and feature claims can affect differentiation while EAP prevents reliable judge access. |
| R1–R3 Graph connectivity vs R4 Graph scope/admin/identity constraints | Dependency | Product-level context is only useful to a Forge app if required types, relationships, permissions and install route are supported; missing data cannot be inferred away. |
| R4 seeded site vs R3 synthetic demonstrability | Dependency | Synthetic site can support controlled proof; seeded graph/product data, separate-install success and real demand remain distinct. |
| R4 Rovo action automation vs generic automation claims in R1–R3 | Dependency | Native agent invocation is not equivalent to authorized mutating actions via automation; use exact documented route. |
| R4 compute/SQL quotas vs R3 complex problem feasibility | Dependency | Quotas bound implementation, not completion times or correctness; load and permission tests required. |
| R1/R2/R3 native product/Graph claims | Shared-source agreement | Same Atlassian support/developer references, not independent replications. Count source once; each report's deduction may be independent reasoning but not independent empirical evidence. |
| R3 regulatory studies vs additional AFM evidence | Independent but different populations/measures | Both credible in scope; not matched time series. Separate country, year, endpoint, denominator. |

**Critical dependency chain:** rule eligibility → documented endpoint/module → entitlement and user identity → available representative data → working separate-tenant install → measured correctness/performance → valid comparator → observed user outcome → credible judging claim. No later link can repair failure of an earlier hard gate. Historical prize competitiveness is a separate uncertain variable, not a function of technical feasibility alone.

## E. Findings that must not be used in subsequent decisions

Exclude the following propositions, whether explicitly asserted or produced by overinterpreting qualified findings. This is a quarantine list, not a statement that every proposition was asserted verbatim by a researcher.

- A particular feature, platform, industry, team size or track is statistically associated with winning. No comparative dataset exists.
- 33 unique winners among 6,834 entrants, or any prize probability derived from dividing those values. Award stacking, multiple submissions and eligibility/registration denominators invalidate the calculation.
- Bonus integrations each deliver an independently additive $1,500 expected payout; more integrations guarantee higher scores.
- A video over five minutes is automatically disqualified; technology has greater ordinary judging weight merely because it is the first tie-break.
- A Marketplace submission always preserves the judge installation link, or the separate-copy workaround has been organizer-approved; conversely that the restriction applies to every listing including the Bitbucket informational exception.
- A Teamwork Graph app is categorically prohibited from being both consumer and connector on current docs; or that combined support is now proven.
- Full Graph context, arbitrary runtime Cypher, unattended `asApp()` graph queries, comprehensive historical snapshots, or direct REST access to every Graph object.
- A vendor's internal capability or published product UI guarantees a supported Forge API, correct identity or access in a clean judge tenant.
- Native review, scheduling, document approval, semantic conflict detection, approval drift or traceability are absent categories. Narrow residual differences must be demonstrated.
- DORA register tooling has no direct Jira competitors; 2024 dry-run low pass rate establishes current widespread noncompliance or high demand.
- 94% AFM acceptance proves EU-wide DORA success or no residual pain. Different populations and definitions matter.
- WorldCC erosion is universally 9% of revenue, is caused by deficient Jira/contract coordination, or is recoverable by an application.
- Google's 84% transition statistic represents 84% of all tests, projects or present-day enterprises.
- Regulatory obligation alone establishes urgency, willingness to pay or a product's ability to ensure regulatory compliance.
- Marketplace installation counts, review absence, vendor claims, or synthetic demonstrations establish satisfaction, efficacy, revenue, demand or market size.
- The estimated $0–10 native app cost, quoted latency, development time or theoretical algorithm complexity is a tested deployment budget.
- Missing source coverage is proof of absence; four reports citing the same source is four independent confirmations.

## F. Findings sufficiently supported for subsequent analysis

**Retain as hard constraints:** competition dates, actual Forge requirement, one eligible integration, viable install/testing instructions, public video, equal scored weights, one-grand/one-bonus limit and exact bonus routes (AUD-001–009). Check rule amendments and personal eligibility before submission.

**Retain as competitive evidence, not performance evidence:** Jira Plans scheduling, native Confluence approvals, linked Jira acceptance-criteria review, early-access incident prevention, Content Coherence, Evergreen, Approval Drift, Jama suspect links, Ironclad custom integration, Ketryx advertised functionality, two DORA direct products (AUD-013–025). Feature existence can falsify broad novelty; product adequacy needs tests.

**Retain as bounded problem evidence:** ESA historical voluntary dry run with correct denominator; AFM's current national reporting outcome; WorldCC's conditional survey finding; Google historical engineering case; one practitioner report; actual regulatory requirements and dates (AUD-023–031). None establishes target-market frequency or recoverable value.

**Retain as technical constraints and test targets:** Graph preview, supported schema/permission boundaries, user-context reads, mapped connector queries, raw vs persisted Cypher, policy caution on egress, MCP tool exposure and Jan 5 metadata, Rovo mutating action restriction, invocation/SQL limits, documented seeded-site route (AUD-032–044). Preserve caveats on exact entitlement, identity and version.

**Retain methodological principles:** synthetic proof demonstrates correctness under specified conditions, not adoption; retrieving information does not establish truth; absence of evidence is not absence of a solution; an app may be feature-differentiated without being commercially differentiated; public winner examples establish possibility, not odds.

## G. Prioritized backlog of unresolved research questions

Priorities reflect the consequence of an incorrect assumption, not a ranking of projects. Do not execute every domain-specific investigation before synthesis; select relevant conditional tests once hypotheses are narrowed.

| ID | Priority / scope | Exact question | Evidence necessary / method | Cost of proceeding unresolved |
|---|---|---|---|---|
| Q01 | P0, all submissions | Does organizer accept distinct Marketplace-reviewed app ID and unlicensed judge copy as same entry? Which submission proof and installation link are expected? | Written organizer answer referencing current rules; clean-install test with both app IDs. | Bonus or base eligibility failure. |
| Q02 | P0, all submissions | Can a non-contributor judge install, configure and execute without developer-local state or paid/EAP entitlements? | Two-account clean production install with documented prerequisites; screenshots/logs and repeat test. Experiment. | Stage 1 failure. |
| Q03 | P0, historical stream | Among comparable eligible submissions, which observable characteristics differ between winners and nonwinners, including verified team size? | Organizer galleries and announcements 2022–25, missing/eligibility log, coded comparators and stratified analysis. Research; score data may remain private. | Unfounded assumptions about competition strategy. |
| Q04 | P0, if Graph required | Does a single newly deployed Forge app support both connector ingestion and mapped Graph reads? | Minimal manifest deploy/install, ingest one mapped object, query as user; official clarification if rejected. Experiment. | Wrong architectural exclusion or failed dependency. |
| Q05 | P0, unattended Graph | Is there a supported offline user impersonation route and what scopes, revocation, audit and consent apply? | Exact endpoint docs and supported API experiment under scheduled execution; permission negative tests. | Background feature impossible or insecure. |
| Q06 | P0, cross-product access | Which exact product links, app identities, tenants, module types and plans expose required endpoints? | Endpoint-by-endpoint access matrix, installed and missing product tests, Global Apps EAP verification. | Missing APIs in judge environment. |
| Q07 | P0, data privacy | Can Graph-derived objects be stored, displayed, cached, or sent to approved external services under current preview terms? | Written Atlassian policy interpretation; manifest/egress restrictions; two-user authorization test. | Data leakage or policy breach. |
| Q08 | P0, if MCP/agent required | Can external client discover and invoke app-owned tool in judge-like tenant? What Jan 5 metadata is required, and are intended actions allowed by invocation type? | Manifest with metadata, separate-user discovery and invocation; automation mutation negative test. | Inaccessible bonus functionality or judging failure. |
| Q09 | P0, any residual market claim | Which user, specific workflow and failure remains poorly served despite current incumbents? | Reproducible competitor search, actual comparison of feature+workflow+outcome, 3–5 independent role-specific interviews or equivalent primary cases. | Novelty/impact claims collapse. |
| Q10 | P0, DORA-specific conditional | What current failures persist for which regulated segment after 2026 learning and available DORA apps? | Current national/EU supervisor publications with denominators; test both direct apps against current validation templates; interview reporting practitioners. | Outdated demand and redundant functionality. |
| Q11 | P1, requirements/knowledge/approval conditional | Where exactly do native review, Jama, Coherence, Evergreen and Approval Drift fail under the same representative cases? | Same ground-truth fixtures, product access and documented results; if paid access unavailable, record unknown not failure. | False differentiation. |
| Q12 | P1, commercial claims | Frequency, severity, time loss, ownership, budget and substitute cost for the specific workflow? | Direct role interviews, logs or primary survey with relevant denominator and segment; avoid universal estimates. | Weak impact claims, misleading ROI. |
| Q13 | P1, workload | At bounded demonstration and larger realistic sizes, what are P50/P95 latency, errors, 429 rate, storage, credits and costs? | Repeat load tests, usage/billing dashboard, logs with fixture size and environment. | Timeouts, overspend, unreliable demonstration. |
| Q14 | P1, historical reconstruction | Which history/relationship fields are unavailable, permission-filtered, edited or delayed? | Compare known ground truth before/after events, pagination, scoped users, retry and reconciliation tests. | Incorrect analyses based on partial records. |
| Q15 | P1, tenant provisioning | What seeded objects/products/tiers and longevity actually exist, and can controlled fixtures be created reproducibly? | Provision site, list installed products and Graph object counts, verify permissions; independent install guide. | Demo not reproducible. |
| Q16 | P1, pricing | Which account pays for Forge, Rovo credits, LLM and third-party charges through judging? | Current official prices, dashboard, configured caps and actual measured workload. | Unexpected costs or disabled service during judging. |
| Q17 | P1, external systems | Are competitor integrations native, custom services, unavailable in Cloud, or merely announced? | Integration docs, version/plan, app trial where available. | Misclassified differentiation or access. |
| Q18 | P1, regulatory scope | Which exact legal obligations, effective/enforcement dates, populations and validation requirements apply? | Regulator primary text and qualified specialist review for chosen domain. | Incorrect compliance/urgency claims. |
| Q19 | P2, secondary market metrics | Can reliable customer counts, market share and pricing be established beyond Marketplace snapshots? | Audited commercial data or disclosed surveys; unavailable private figures remain unknown. | Weak market sizing; relatively minor for a short hackathon if impact evidence is otherwise credible. |

### Consequential completeness gaps versus optional research

**Consequential:** missing historical nonwinner dataset; no reproducible competitor screening; new direct DORA products; current problem-specific evidence and buyer/workflow validation; endpoint permission and installability; platform maturity and egress; realistic demo data and correctness. Underexplored domains for *coverage checking*, not proposed opportunities: ordinary service desk workflow and frontline/nontechnical users; identity/access and administrative governance; accessibility/internationalization; procurement/vendor operations; smaller organizations and low-tier constraints; data retention/security; cross-product migration and change management. Search existing native and adjacent tools before treating any of these as gaps. Audit has not established these domains are underserved.

**Lower consequence:** exhaustive feature-by-feature catalog across thousands of listings, complete decade-long history, precise TAM, every UI module and every pricing tier, private revenue estimates. These may be interesting, but do not substitute for representative cases and hard gates in a short competition. Competitor coverage should focus on functional equivalents, including products without Atlassian branding, alternative manual processes, built-in automation, and solutions available on other platforms.

## H. Specialist investigations and proof-of-capability protocols

### H1. Historical comparison specialist — required missing stream
Reconstruct 2022–2025 by year and actual judging rules, not a pooled winner-only list. Organizer records:
- [2022 winners](https://www.atlassian.com/blog/developers/codegeist-2022-hackathon-winners); [FlowDingo entry](https://devpost.com/software/flowdingo-issue-workflow-visualisation-for-jira-cloud): solo winner is an existence proof.
- [2023 winners](https://www.atlassian.com/blog/developers/codegeist-unleashed-2023-winners); [Tably entry](https://devpost.com/software/tably-turn-confluence-pages-into-databases); [2023 gallery](https://codegeistunleashed.devpost.com/project-gallery): AI-focused year, one credited Tably author, not necessarily proof of no external help.
- [2024 winners](https://www.atlassian.com/blog/developers/codegeist-2024-winners); [2024 gallery](https://codegeist.devpost.com/project-gallery): different categories and examples such as Runbook Rabbit, Compass Whiteboard, Capable Images for Confluence.
- [2025 winners](https://www.atlassian.com/blog/development/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition); [Secure Notes entry](https://devpost.com/software/secure-notes-for-jira-coegvb); [2025 gallery](https://codegeistxawr.devpost.com/project-gallery): software first prize Secure Notes, other winners span diverse workflows, with different bonus conditions.

Minimum protocol: construct a dataset of winners and a random/stratified sample of nonwinners from each comparable gallery; include an explicit eligibility-unknown flag. Predefine feature labels (e.g., documented use case, evidence of implementation, demonstration, integrations), blinded-to-outcome coding where feasible, team size unknown when ambiguous, award deduplication, and independent re-coding of a subset. Report cell counts, denominators, exact confidence intervals if appropriate, missingness and sensitivity to classification. Avoid hypothesis mining, multiple comparison overconfidence and causal interpretation. Different years' criteria and themes preclude naive pooling; judges' individual scores and unsubmitted projects may remain unavailable. If a reliable denominator cannot be recovered, report descriptive case studies only. No claim about 2026 probabilities is supported by this preliminary reconstruction.

### H2. Competitive intelligence specialist — negative evidence protocol
For each specific workflow under consideration later, log date, exact queries, synonyms and exclusions. Search native docs, marketplace, general web, external software and announced roadmap separately. Distinguish GA, beta, EAP, preview, Data Center, Cloud, plan, vendor marketing, and observed tested behavior. Use a comparator matrix: user/task/input/output/accuracy/coverage/permissions/setup/cost, and record explicit evidence of unmet cases. Missing documentation is unknown, not a missing feature. Try to find evidence that the incumbent works well; do not only look for complaints. A competitor can be relevant without solving the entire enterprise problem.

### H3. Problem and demand specialist
Interview or collect primary cases from the actual role and target segment. Ask for most recent occurrence, steps taken, frequency over a stated interval, time and operational impact, existing tools, why workarounds persist, and who owns resolution. Seek satisfied users and disconfirming examples. Validate severity through artifacts, not leading questions. Small interviews support qualitative insight only. Where access to practitioners is not possible, keep the problem hypothesis conditional rather than substituting vendor ROI numbers or regulator statistics.

### H4. Forge specialist — acceptance tests
All experiments below are narrowly scoped capability tests, not product designs. Run only those relevant to later opportunity hypotheses; reserve a small early validation window (suggested 1–2 days for initial gates; not a measured development estimate). All evidence should include manifest, version, CLI/deployment result, environment/plan, identity, test fixture, expected result, actual result, timestamp and errors. Do not use private enterprise data.

| Test | Procedure and measurable pass condition |
|---|---|
| T01 Clean install | Production deploy; external account not app contributor opens share link; grants expected permissions; follows setup from scratch; executes core capability without local services. Record both success and denied path. |
| T02 Graph composition | Same app manifest includes supported connector and API consumption; ingest controlled mapped object, wait measured sync, query expected ID/relationship. Missing mapping and missing scope negative fixtures. Pass only if install and end-to-end read succeed. |
| T03 Identity & leakage | User A can access fixture, user B cannot; test source read, derived storage, UI, exports, actions and cache; revoke access and repeat. Pass if B receives no restricted contents or derived leakage and revocation behavior documented. |
| T04 Offline Graph | Trigger scheduled function using intended identity and only officially supported impersonation mechanisms; observe explicit results and revocation behavior. No success assumed for asApp or offline use. |
| T05 Cross-product | Install target product combination, query required endpoints with intended identities, test missing product and restricted site. Record exact response codes, scopes, supported vs unsupported. |
| T06 MCP/Rovo | Declare metadata and tool; admin enables exposure where required; independent authorized user discovers and invokes; unauthorized user denied; test automated mutation restriction; repeat using clean tenant. |
| T07 Resource envelope | Load bounded fixture sizes and repeated requests; collect latency, error counts, 429/retry, timeout, storage and metered credits; include cold start and concurrent invocations; require stated correctness against fixture. |
| T08 History/completeness | Generate controlled transitions, edits, deletion and permission changes; compare returned data/pagination/events to known ground truth. Log absent history rather than inventing reconstruction. |
| T09 Distribution | Written organizer clarification for Marketplace copy, app identity and proof; verify link availability after relevant configuration and listing state. Do not jeopardize main installation route for test. |
| T10 Judging continuity | Verify clean install after release freeze, account/tier/credit expiry dates, secrets, public video and instructions; no dependence on developer tunnel; plan operation through judging. |

Security: follow least privilege; no unrestricted graph egress pending policy clarity; do not treat `asApp` as user authorization; preserve tenant isolation; sanitize log data; separate test and production secrets. For regulatory claims, consult appropriate domain specialist before representing software outputs as compliance determinations.

## I. Readiness to proceed to opportunity synthesis

**Conditional yes for exploratory synthesis; no for irreversible selection, ranking by win probability, or asserting validated market gaps.**

The source set supports a hypothesis inventory and negative filtering of obvious native or third-party duplication. It supports rule-based constraints, documentary technical gates, and a plan for validating uncertainties. It does not establish comparative market need, historical predictors, or implementation feasibility for particular combinations of APIs.

For each later hypothesis, carry separate fields: source-supported problem occurrence; population and date; current substitute; exact residual and counterevidence; relevant official rule; required endpoints and identity; tenant/data assumptions; experiment status; measurable correctness criteria; demonstration feasibility; uncertainty and disqualifying condition. Preserve audit IDs and source URLs. A hypothesis may be marked exploratory even if one dimension is weak; do not silently turn it into a verified fact or assign spurious numerical weights.

Before a final decision, require (1) baseline rules and separate installation path confirmed, (2) necessary technical capability and representative data proven, (3) targeted comparator search and credible remaining problem evidence, and (4) an explicit account of uncertainty in competition strategy. The historical comparison can improve strategy but cannot promise causal predictors; its absence should be recorded, not hidden.

### Audit limitations and independent choices
The input mismatch was handled by retaining actual file contents as the basis and reconstructing illustrative official historical records, rather than pretending the missing report exists. Priority was given to claims with high disqualification, architecture, differentiation and impact consequences. This is a risk-prioritized audit, not exhaustive verification of all report IDs or all available products. Live primary pages can be revised, and some references were available only through excerpts or partial rendering; such entries are flagged. EBA PDF visual verification was unavailable despite retrieving text; AFM p. 3 was visually checked. No paid app trials, tenant access, organizer correspondence, interview recruitment, or benchmark execution were possible here. Market adequacy and real deployment remain unknown. The audit's confidence and priorities are qualitative professional judgments, not calibrated statistics. No project or track selection has been made.

**Companion:** `Codegeist_2026_corrected_evidence_register.csv` contains the evidence rows with original claims, IDs and URLs. It can be loaded into later research agents or a spreadsheet without losing status and scope fields.
