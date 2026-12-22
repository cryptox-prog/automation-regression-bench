# Codegeist 2022–2025: historical competitive intelligence for 2026

**Research cutoff:** 2 December 2026. **Decision context:** solo entrant, roughly three weeks, objective any cash prize. **Scope:** historical outcomes, not idea generation or track selection. Companion: `codegeist_historical_submissions.csv` (UTF-8 with BOM, one project per row per edition).

## 1. Executive findings

**No reliable predictive winning profile can be estimated from the available evidence.** The public archive establishes outcomes and reveals what is possible, but does not provide blinded comparable scoring, the full eligible entrant population, judging scores, or a representative sample of nonwinners. The most defensible use of this study is to eliminate unsupported necessities and identify the demands of the 2026 rubric. A high-complexity coding proxy is more frequent among recent podium entries in this selected sample, but it is not a validated predictor; observed winners also include tightly scoped deterministic tools, and impressive controls possess the same supposedly winning features.

* **A specific workflow is common on both sides.** A narrowly bounded problem is not a demonstrated differentiator. Single-product entries can win, so multi-product integration is not a prerequisite. AI is neither necessary in optional-AI editions nor sufficient. The 2023 mandatory-AI edition cannot establish an AI advantage.
* **Sophistication can help demonstrate real implementation, but not at the expense of a complete workflow.** Both technically substantial winners and technically substantial nonwinners exist; the archive does not measure actual complexity or usefulness with adequate reliability to resolve their relative importance.
* **Bonus eligibility is a real additional route to cash, not an estimated higher probability.** Many project-level awards went to non-podium submissions. The current rules permit one grand plus one bonus prize per project. Entrant counts and bonus-specific eligible denominators are not known; slot counts alone do not establish odds.
* **Design and presentation are important for 2026 because the rules explicitly score them, not because this archive demonstrates past predictive value.** Two of five equal criteria are now devoted to these dimensions. They were not separately weighted in earlier rules.
* **Solo success is possible, not quantifiably more or less likely.** Credited individuals include FlowDingo and Tably; larger teams also win, and single-credit controls lose. There is no reliable team-size denominator or effort-hours record.

The strongest recommended submission profile is therefore **rubric-conforming, testable, narrowly manageable for one developer, materially integrated, demonstrably useful, coherent, differentiated against actual existing alternatives, and eligible for a genuine bonus if that can be accomplished without degrading the core.** This is a rules-and-resource recommendation, not an empirically calibrated probability model.

## 2. Dataset and method

### 2.1 Population and coverage

Unit: one named project in one edition. Outcomes are reconciled against official Atlassian announcements; multiple awards on one project occupy one row. `podium` = first through third, `fourth place` = 2022 fourth places, `honorable mention` = announced HM, `bonus only` = named prize-linked project without a category award, `no public cash award found` = sampled gallery entry not matched to the main-event prize list. The last label is deliberately weaker than confirmed eligible losing finalist. Feedback tickets are not apps. Later audience-voted campaigns are separate. The award-linked denominator includes storytelling-only projects and does not mean 98 distinct product-judging winners.

| Edition | Visible gallery count | Podium | Fourth | HM | Bonus-only | All award-linked | Controls | Controls/podium | Controls/all award-linked |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2022 | 138 | 9 | 3 | 15 | 11 | 38 | 10 | 1.11 | 0.26 |
| 2023 | 138 | 9 | 0 | 0 | 14 | 23 | 12 | 1.33 | 0.52 |
| 2024 | 143 | 12 | 0 | 0 | 4 | 16 | 24 | 2.00 | 1.50 |
| 2025 | 312 | 9 | 0 | 0 | 12 | 21 | 24 | 2.67 | 1.14 |
| Total | 731 | 39 | 3 | 15 | 41 | 98 | 70 | 1.79 | 0.71 |

Gallery counts are visible public listing counts, not verified eligible submissions, registrations, unique entrants or denominators for specific categories. Do not divide award counts by these counts to estimate personal winning odds. 2025 is the edition whose winners were announced February 11, 2026, not the current 2026 edition.

### 2.2 Control selection and evidence depth

Controls were drawn from accessible gallery pages beyond the winner-focused results, using a purposive spread of workflows, complexity levels and product surfaces. Pages used: 2025 pages 2/5/8; 2024 pages 2/4; 2023 pages 3/5; 2022 page 4 (other requested pages were not reliably retrievable). Included substantial projects as well as routine ones; no deliberate selection of obviously poor entries. A random seed, complete sampling frame, blinded selection, category-stratified probability sample and missingness audit were not available. This is a **comparison sample, not a representative probability sample**. Category of most controls is an analyst use-case proxy; bonus-only category often unknown. Hence within-year comparison is possible, but valid exact within-category matching is not. Recent editions reach two controls per podium project in aggregate, not per all named prize winners or exact category. Older editions do not. No replacement weighting or inference corrects this.

Most rows are coded from gallery text and announcement summaries; only a small subset has detailed project-story review. Some project URLs were not retrievable at depth, and a few storytelling-only entries lack direct project pages. The repository file tree/README for Secure Notes was inspected, but the current revision contains later changes; a deadline commit audit was not done. Devpost demo links/descriptions are evidence of a submitted demonstration, not evidence of video quality. Videos were not played end-to-end; no Forge installation, live testing, security testing or code execution was performed. No independent scoring by judges was found. Thus presentation and visual design ratings are intentionally missing rather than invented. The dataset is a preliminary historical evidence repair, not a full technical audit of 168 apps.

### 2.3 Standardized codebook

| Field family | Coding / interpretation |
|---|---|
| Year, category, outcome, award | Edition, exact official category for category awards, inferred category when indicated, unknown otherwise. Award text retains overlapping awards. |
| Project / outcome URLs, gallery page, evidence tier | Public evidence trail; project URL is an identifier/link, not proof of full inspection. The result source also supports controls by exclusion only. |
| Problem/approach, target users | Condensed descriptions of stated workflow; target users may be inferred. Not performance verification. |
| Complexity proxy | Low: simple bounded display/utility. Medium: workflow with meaningful state, integration or processing. High: multiple dependent subsystems, nontrivial data/ML/algorithmic logic, security or orchestration. Unknown when descriptions insufficient. Not measured implementation effort or code quality. |
| Integration depth | Where detailed evidence permits: low = context/display only; medium = native data or meaningful interaction; high = several native surfaces or substantial workflow/data/event integration. Mostly not rated; product count does not measure depth. |
| Product count | Lower bound from named/inferred implemented product surfaces; blank if unclear. Jira and JSM may be separate when specifically named; Forge, Rovo and general platform mechanisms should not be interpreted as extra products. Future integrations excluded where identified. |
| AI role | Essential = stated core depends on AI/ML; assistive = core can work without AI; present unclear = stated AI but unclear centrality; deterministic core = stated core operates without AI (not proof of no AI anywhere); not stated = unknown, not absence. |
| Scope | Narrow = specific role/task/workflow; broad = cross-functional general organizational problem; unknown = unclear. Broad potential market does not make a workflow broad. |
| New platform capability | Named capability, not a verified launch-date census; not established is missing evidence, not absence. Distinguish runtime from development tools and proposed features. |
| Novelty, historical competitors | Novelty requires as-of-date alternatives and feature comparison. Mostly not rated; no global first-of-kind claims. Same-edition competitors are evidence of overlap, not necessarily commercial availability at submission. |
| Demo/design quality | Not rated absent comparable direct playback/UI inspection. Descriptions of surfaces do not establish usability, aesthetic quality or presentation. |
| Practical usefulness | Concrete workflow described or claimed research/customer demand; not proven adoption, measured savings or benefit. Missing where insufficient. |
| Team size | Credited authors where identified; blank otherwise. One credit is not proof of no outside help. |
| Availability | Not independently tested; public repo/Marketplace link or reported preview is additional evidence, not proof of judging-date deployability. |
| Commercial potential | Selected grounded qualitative buyer/demand notes; not revenue forecasts, pricing, or TAM. Most unknown. |
| Theme fit | Official participation requirements vs actual stated theme relationship; no comparative independent theme score. |

All assessment columns (scope, complexity, product count, inferred audience, usefulness, etc.) are analyst interpretations of public text, not objective judge scores. Outcome and award are organizer-reported facts. Reported functionality is an entrant claim. Coding was performed with outcomes visible and may favor richer descriptions of winners; no inter-rater agreement was established. The CSV is deliberately missing-not-at-random rather than imputing false scores. For automated analyses, treat empty, `unknown`, `not stated`, `not established`, `not rated` and `not independently tested` as distinct unavailable/uncertain states; do not coerce to zero. Award strings beginning with 1/2/3/4 are ordinal positions, not cash amounts.

## 3. Official results register

Direct edition evidence: each linked gallery has public submissions, the rules identify formal awards, and the Atlassian announcement establishes outcomes. Names below are grouped by project outcome and link to the corresponding project page where located. Overlapping bonus awards remain in the labels.

### 2025

[Official results](https://www.atlassian.com/blog/development/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition) · [Rules](https://codegeistxawr.devpost.com/rules) · [Gallery](https://codegeistxawr.devpost.com/project-gallery)

**Podium (9)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Software Teams | [Secure Notes for Jira](https://devpost.com/software/secure-notes-for-jira-coegvb) | 1 |
| Business Teams | [Frank.](https://devpost.com/software/mystery-nt6xau) | 1;Rovo |
| Specialized Industries | [FleetOps](https://devpost.com/software/fleetops-smart-incident-reporting-for-fleet-operations) | 1;Rovo |
| Software Teams | [Sherlock Sync](https://devpost.com/software/copycat-la20vz) | 2 |
| Business Teams | [Sidekick4All](https://devpost.com/software/sidekick4all-time-tracking-and-capacity-management) | 2;Rovo |
| Specialized Industries | [YardMaster](https://devpost.com/software/test-6y0chd) | 2;Rovo |
| Software Teams | [AI Backlog for Jira](https://devpost.com/software/ai-backlog-for-jira) | 3;Rovo |
| Business Teams | [File Field Cloud](https://devpost.com/software/file-field-cloud) | 3;Runs |
| Specialized Industries | [Compliant Workflows for Jira](https://devpost.com/software/compliant-workflows-for-jira) | 3 |

**Bonus Only (12)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Unknown | [Graph Goose](https://devpost.com/software/graph-goose-your-teamwork-graph-mapped-to-the-real-world) | Runs |
| Unknown | [Asset QR Manager](https://devpost.com/software/asset-qr-manager) | Runs |
| Unknown | [Immutable Ledger for Jira](https://devpost.com/software/immutable-ledger) | Runs |
| Unknown | [Manufacturing 3d visualizer](https://devpost.com/software/manfucaturing-3d-visualizer) | Runs |
| Unknown | [PitStop Comment Manager](https://devpost.com/software/pitstop-comment-manager-for-your-team-that-runs-on-atlassian) | Runs |
| Unknown | [Smart Data Generator for Jira](https://devpost.com/software/smart-data-generator-for-jira) | Rovo |
| Unknown | [Sync for Confluence](https://devpost.com/software/sync-for-confluence) | Rovo Dev |
| Unknown | [Risk Manager](https://devpost.com/software/risk-manager-lgm9o5) | Rovo Dev |
| Unknown | [EpicStory](https://devpost.com/software/epicstory) | Rovo Dev |
| Unknown | [PitstopX](https://devpost.com/software/pitstopx) | Rovo Dev |
| Unknown | [Rovo Autonomous Team Orchestrator](https://devpost.com/software/rovo-autonomous-team-orchestrator) | Rovo Dev |
| Unknown | [DevOps Commander](https://devpost.com/software/devops-commander) | Rovo Dev |

### 2024

[Official results](https://www.atlassian.com/blog/developers/codegeist-2024-winners) · [Rules](https://codegeist.devpost.com/rules) · [Gallery](https://codegeist.devpost.com/project-gallery)

**Podium (12)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Teamwork Foundations | [Capable Images for Confluence](https://devpost.com/software/capable-images-for-confluence-asset-library-image-manager) | 1 |
| Teamwork Foundations | [File Approvals for Jira](https://devpost.com/software/file-approvals-for-jira) | 2;Runs |
| Teamwork Foundations | [JiraDoc AI](https://devpost.com/software/jiradoc-ai) | 3 |
| World-Class Software Development | [Compass Whiteboard](https://devpost.com/software/compass-whiteboard) | 1;Runs |
| World-Class Software Development | [Integrate with AWS for Jira](https://devpost.com/software/integrate-with-aws-for-jira) | 2 |
| World-Class Software Development | [FlowSense](https://devpost.com/software/flowsense-intelligent-fowboards) | 3 |
| High-Velocity Service Management | [Runbook Rabbit](https://devpost.com/software/runbook-rabbit-let-rovo-be-your-jira-agent-s-new-assistant) | 1;Rovo |
| High-Velocity Service Management | [Apwide Booking](https://devpost.com/software/apwide-booking) | 2 |
| High-Velocity Service Management | [SLA Insights and Bottleneck Analytics for JSM](https://devpost.com/software/sla-insights-and-bottleneck-analytics-for-jsm) | 3 |
| Executive Strategy and Planning | [Campaign Analyser](https://devpost.com/software/marketing-campaign-tracker) | 1;Rovo |
| Executive Strategy and Planning | [Budgety](https://devpost.com/software/budgety-financial-management-assistant) | 2;Rovo |
| Executive Strategy and Planning | [Team Stress Analytics and Insights](https://devpost.com/software/stress-vx1inl) | 3;Runs |

**Bonus Only (4)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Unknown | [Projects Insight Edge](https://devpost.com/software/projects-insight-edge) | Runs |
| Unknown | [Metaview](https://devpost.com/software/metaview-epwa0s) | Migration |
| Unknown | [Issue Merger for Jira with Rovo agent](https://devpost.com/software/issue-merger-for-jira-b6uxk7) | Migration |
| Unknown | [See All Unresolved Comments](https://devpost.com/software/see-all-unresolved-comments) | Migration |

### 2023

[Official results](https://www.atlassian.com/blog/developers/codegeist-unleashed-2023-winners) · [Rules](https://codegeistunleashed.devpost.com/rules) · [Gallery](https://codegeistunleashed.devpost.com/project-gallery)

**Podium (9)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Developer Experience | [Ada AI](https://devpost.com/software/cyborg-coder) | 1;stage finalist |
| Developer Experience | [Junebug](https://devpost.com/software/junebug-ai-driven-security-for-bitbucket) | 2 |
| Developer Experience | [TLDR This Issue](https://devpost.com/software/tldr-this-issue) | 3 |
| Collaboration | [Tably](https://devpost.com/software/tably-turn-confluence-pages-into-databases) | 1;stage finalist |
| Collaboration | [videoloGGy](https://devpost.com/software/gg_ai) | 2 |
| Collaboration | [Nutshell for Confluence](https://devpost.com/software/nutshell-for-confluence) | 3 |
| Data-Driven Insights | [Gomood](https://devpost.com/software/secretia-project) | 1;stage winner |
| Data-Driven Insights | [Connie AI](https://devpost.com/software/connie-ai) | 2 |
| Data-Driven Insights | [AI Feedback Analyzer](https://devpost.com/software/ai-feedback-analyzer) | 3 |

**Bonus Only (14)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Unknown | [AI Release Notes](https://devpost.com/software/ai-release-notes) | Responsible AI |
| Unknown | [Meeting Miner](https://devpost.com/software/jiratalkgpt) | Responsible AI |
| Unknown | [Rock Your Sprint Review](https://devpost.com/software/sprint-review-assistant-for-jira) | Responsible AI |
| Unknown | [Scrum Masterika](https://devpost.com/software/team-insights-ai) | Responsible AI |
| Unknown | [Voice It Up](https://devpost.com/software/voice-it-up) | Responsible AI |
| Unknown | [GPT Insights for Jira](https://devpost.com/software/gpt-insights) | Storytelling |
| Unknown | [Intelligent Helper](https://devpost.com/software/intelligent-helper-ai-suggest-for-jsm-support-agents) | Storytelling |
| Unknown | [Magic Links AI](https://devpost.com/software/magic-links-ai) | Storytelling |
| Unknown | [Magic Stories](https://devpost.com/software/magic-stories) | Storytelling |
| Unknown | [VectorIA](https://devpost.com/software/vectoria-ai-ideation-assistant) | Storytelling |
| Unknown | [Agile AI Assistant](https://devpost.com/software/ai-agile-coach) | Regional |
| Unknown | [AI Comment Assistant](https://devpost.com/software/ai-comment-assistant) | Regional |
| Unknown | [deep-a](https://devpost.com/software/gotcha-a1v3bl) | Regional |
| Unknown | [Spothelp](https://devpost.com/software/spothelp) | Regional |

### 2022

[Official results](https://www.atlassian.com/blog/developers/codegeist-2022-hackathon-winners) · [Rules](https://codegeist2022.devpost.com/rules) · [Gallery](https://codegeist2022.devpost.com/project-gallery)

**Podium (9)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Business | [FlowDingo](https://devpost.com/software/flowdingo-issue-workflow-visualisation-for-jira-cloud) | 1;Regional Europe |
| Business | [Publish to Cloud for Confluence](https://devpost.com/software/publish-to-cloud-for-confluence) | 2;Regional APAC |
| Business | [Talently](https://devpost.com/software/matchr-6obdie) | 3 |
| IT | [Reflexx](https://devpost.com/software/reflexx) | 1;Regional Americas;Storytelling |
| IT | [Release notes for Compass](https://devpost.com/software/release-notes-for-compass) | 2 |
| IT | [PopFeedback](https://devpost.com/software/popfeedback) | 3 |
| DevOps | [AI Doctor for Jira](https://devpost.com/software/ai-doctor-for-jira) | 1 |
| DevOps | [SyncUp](https://devpost.com/software/syncup-dmi15k) | 2 |
| DevOps | [SprintEd](https://devpost.com/software/sprinted) | 3 |

**Fourth Place (3)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Business | [Confluence Task Dashboard for Jira](https://devpost.com/software/confluence-task-dashboard-for-jira) | 4 |
| IT | [Virtual Agent for Jira Service Management](https://devpost.com/software/virtual-agent-for-jira-service-management) | 4 |
| DevOps | [ContextQA](https://devpost.com/software/contextqa) | 4 |

**Honorable Mention (15)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Business | [Status Saver](https://devpost.com/software/status-saver) | HM |
| Business | [Issue Templates Agent for Jira](https://devpost.com/software/issue-templates-agent-for-jira-by-appsvio) | HM;Storytelling |
| Business | [Listenly](https://devpost.com/software/listenly-text-to-speech-for-confluence) | HM |
| Business | [Verdant](https://devpost.com/software/verdant-esc1ng) | HM;Storytelling |
| Business | [GDPR Filter Panel for Jira](https://devpost.com/software/jsm-debloater) | HM |
| IT | [Code To Issues for Jira](https://devpost.com/software/code-to-issues) | HM |
| IT | [Elements Overview](https://devpost.com/software/elements-overview-xspblt) | HM |
| IT | [TimeZone assistant](https://devpost.com/software/timezone-assistant) | HM |
| IT | [Waiting List](https://devpost.com/software/waiting-list-by-deiser-labs) | HM;Storytelling |
| IT | [Support Time Contract Management for JSM](https://devpost.com/software/support-time-contract-management-for-jsm) | HM |
| DevOps | [Countdown Gadgets](https://devpost.com/software/countdown-gadgets) | HM |
| DevOps | [AtlasCLI Forge Terminal](https://devpost.com/software/atlascli-forge-terminal) | HM |
| DevOps | [Enterprise Architecture Manager for Compass](https://devpost.com/software/enterprise-architecture-manager-for-compass) | HM |
| DevOps | [JiPT](https://devpost.com/software/jipt) | HM |
| DevOps | [Pomodora](https://devpost.com/software/pomodora) | HM |

**Bonus Only (11)**

| Category (if established) | Project | Award(s) |
|---|---|---|
| Unknown | [Actions for Jira Service Management](https://devpost.com/software/actions-for-jira-service-management) | Marketplace |
| Unknown | [Space Permissions Overview](https://devpost.com/software/space-permissions-overview) | Marketplace |
| Unknown | [Issue Actions for Jira](https://devpost.com/software/issue-actions-for-jira) | Marketplace |
| Unknown | [Project Milestones for Jira](https://devpost.com/software/ij-s-codegeist-2022) | Marketplace;Storytelling |
| Unknown | [Recommendations for Confluence](https://devpost.com/software/recommendations-uvscne) | Marketplace |
| Unknown | [My Bookmark Manager for Confluence](https://devpost.com/software/my-bookmark-manager-for-confluence) | Regional MEA |
| Unknown | The Assistant | Storytelling |
| Unknown | Confluence Docs Dependency | Storytelling |
| Unknown | [CodeFuse](https://devpost.com/software/codefuse) | Storytelling |
| Unknown | Custom Divider | Storytelling |
| Unknown | Code2Flowchart | Storytelling |

### Finalists, separate prizes and omissions

* 2022: all three fourth places and 15 honorable mentions are in the dataset; the latter were cash awards, not ordinary losses. The ten storytelling awards overlap five other named awarded apps; five are story-only. This is not a uniform product-quality prize. The feedback awards were for Jira feedback reports rather than submissions: Tobias Theobald (FRGE-925), Natalie Paramonova (FRGE-924), Ibrahim Farhan (FRGE-865), Ryan Sydnor (FRGE-954), Bunney Apps (FRGE-917), Jonas Scholz (FRGE-903), Paul Pasler (FRGE-888), Oliver Siebenmarck (FRGE-918), Judd Garratt (FRGE-935), Devdevils (FRGE-901). [Official feedback and storytelling register](https://www.atlassian.com/blog/developers/codegeist-2022-hackathon-winners). A later [Customer Choice vote](https://community.atlassian.com/forums/discussion/2298567/codegeist-2022-customer-choice-awards-winners) recognized Issue Templates Agent, Waiting List and Site Statistics for Jira Cloud; it is a different selection mechanism and is not included as another main-event cash prize. The latter project is not sampled as a control.
* 2023: the three category first-place winners advanced to the live competition; Gomood received the live audience award. This is not a second independent observation for that project. No separate comprehensive list of losing finalists was found. 
* 2024 and 2025: no separately published complete finalist/honorable mention roster located beyond the named result awards. Do not interpret a missing roster as proof no shortlist existed.
* A few 2022 story-only projects are supported by the organizer's linked storytelling articles rather than resolved Devpost project pages. Their substantive characteristics should not enter product comparisons.

## 4. Year-specific judging and transfer context

| Edition | Theme / constraint | Distinctive structure | Implication |
|---|---|---|---|
| [2022 rules](https://codegeist2022.devpost.com/rules) | Forge, teamwork apps; business/IT/DevOps | Four category places, HMs, regional, Marketplace, feedback and storytelling awards | More ways to be recognized; feedback and storytelling cannot proxy product quality. |
| [2023 rules](https://codegeistunleashed.devpost.com/rules) | AI apps on Forge; AI required | Three categories, AI/responsibility-related bonus awards, live competition | AI prevalence is mechanically driven by eligibility. No AI-vs-no-AI effect identifiable. |
| [2024 rules](https://codegeist.devpost.com/rules) | System of Work; four categories | Rovo, migration/Atlassian-native and other specific awards | New-tech and architecture bonuses select on explicit requirements. |
| [2025 rules](https://codegeistxawr.devpost.com/rules) | Accelerate innovation, Williams Racing edition; three categories | Rovo, Runs on Atlassian, Rovo Dev and other named awards | Closest category structure; racing metaphor not mandatory; runtime AI vs developer tooling distinct. |
| [2026 rules](https://codegeist2026.devpost.com/rules) | Build with context, ship with confidence; Forge + at least one eligible product/capability | Three categories; 9 grand and 24 bonus slots, 5 equally weighted criteria | Closest 2025 comparator but substantially changed scorecard and bonus definition. |

The 2022–25 official rules used three equally weighted project criteria (idea, technical implementation and potential impact; idea first for tie breaking). The 2026 rules introduce explicit design and presentation criteria, with implementation listed first for ties. Exact language and eligibility vary; no pooled comparison should assume stable judging, identical competitors or a common prize mechanism. Year refers to the event, not the announcement date. 

## 5. Comparative findings

### 5.1 Descriptive counts: podium versus no-public-award controls

The primary comparison uses podium projects rather than heterogeneous bonus-only, fourth and HM outcomes. Counts below are conditional on this selected sample, **not population estimates**. All columns list counts (not scores); unknowns kept visible. Order in each cell is defined in headers. AI categories: essential / assistive / present unclear / deterministic core / not stated. Complexity: high / medium / low / unknown. Scope: narrow / broad / unknown. Products: one / multiple / unknown. 

| Year | Group | n | AI E/A/P/D/U | Complexity H/M/L/U | Scope N/B/U | Products 1/2+/U |
|---|---|---:|---|---|---|---|
| 2022 | Podium | 9 | 1/0/0/4/4 | 2/5/1/1 | 9/0/0 | 6/1/2 |
| 2022 | Control | 10 | 2/0/0/3/5 | 1/8/1/0 | 10/0/0 | 9/0/1 |
| 2023 | Podium | 9 | 9/0/0/0/0 | 3/5/0/1 | 9/0/0 | 5/2/2 |
| 2023 | Control | 12 | 9/0/3/0/0 | 2/8/1/1 | 12/0/0 | 8/0/4 |
| 2024 | Podium | 12 | 3/2/0/3/4 | 5/7/0/0 | 12/0/0 | 10/0/2 |
| 2024 | Control | 24 | 7/1/1/10/5 | 1/22/1/0 | 22/2/0 | 17/1/6 |
| 2025 | Podium | 9 | 2/2/3/1/1 | 5/4/0/0 | 8/1/0 | 4/2/3 |
| 2025 | Control | 24 | 3/3/0/6/12 | 6/14/1/3 | 23/1/0 | 12/6/6 |

### 5.2 Within-year interpretation

**2022:** There were deterministic workflow winners and AI-based controls. FlowDingo's single-product visual workflow tooling won; Farseer's claimed ML forecasting did not. Controls are limited to one accessible page (10), so even an apparently large difference would be fragile. No current AI-related bonus existed in its 2026 form.

**2023:** All nine podium apps have essential AI as coded; nine controls explicitly did as well, and the other three are unclear in the summaries despite the eligibility mandate. This is evidence of selection by rules, not a competitive AI advantage. The podium includes sophisticated LLM integration and bounded productivity tools; AI Estimator reports its own model but no award. The comparison cannot distinguish foundation-model novelty, responsible AI, model accuracy or UI quality from eligibility and theme.

**2024:** Five of twelve podium entries were coded high complexity versus one of 24 controls. Seven controls were coded essential AI versus three of twelve winners. Ten of twelve podium entries were single-product versus 17 of 24 controls, with missing product data. The apparent complexity contrast is notable, but archive richness, sampling and nonblind coding may fully or partly account for it. Single-product depth and early-access platform use occur on both sides. Four categories also change the competition set.

**2025:** Five of nine podium projects versus six of 24 controls were coded high complexity. AI-essential counts were two of nine and three of 24; AI was not mentioned for half the controls, making the observed contrast especially sensitive to missingness. Two podium apps versus six controls were coded multi-product, with three and six unknown respectively. Narrow workflows dominate both. Strong controls include technically ambitious cross-product design synchronization and a native racing-themed solo submission. The closest historical edition provides counterexamples, not a validated scoring model.

### 5.3 Cross-year and sensitivity checks

* For 2024–25 combined, the high complexity proxy is 10/21 podium vs 7/48 controls. This is the largest consistent recent contrast among coded dimensions; direction is similar in both years. It is a descriptive difference only, vulnerable to winner publicity, summary length, analyst hindsight and sample selection. It is not evidence that adding complexity raises odds, and no significance test is appropriate.
* Narrow scope is 20/21 vs 45/48 in 2024–25. A specific workflow may be a useful design discipline but is not discriminative here. The distinction is crude and may compress genuinely broad organizational effects into narrow product workflows.
* Recent multi-product counts are 2/21 podium vs 7/48 controls, with 5/21 and 12/48 unknown. Among known cases 2/16 vs 7/36. These are not controlled estimates; they do not support a multiple-product advantage. Treating Jira/JSM as one ecosystem would alter some counts.
* Essential AI is 5/21 recent podium vs 10/48 controls. Assistive/present/unknown are separate. Unknown AI descriptions are 5/21 vs 17/48; a conclusion based on treating unknown as no AI would be invalid. Both recent editions include deterministic winners. Excluding mandatory-AI 2023 is necessary for any AI discussion.
* Treating bonus-only winners as equivalent to podium winners would mix outcomes selected by different constraints. An appropriate bonus analysis would compare eligible applicants to each same bonus; those denominators are not public. Counts of bonus-only recipients demonstrate a route, not ease. The CSV permits alternative groupings but none solves selection bias.
* No year has sufficient verified paired data for independent visual quality, design quality, working-app status, commercial demand, theme fit, historical novelty, or team effort. No pooled score, regression, p-value, inferred probability, odds ratio or track ranking is presented.

### 5.4 Evidence for and against proposed characteristics

| Proposed characteristic | Supporting evidence | Contradicting evidence / confound | Assessment |
|---|---|---|---|
| Sophisticated technology beats practical usefulness | Recent high-complexity proxy contrast; Secure Notes, Ada, File Field show substantive implementation | Farseer, Pipeline Forms, Vexel also technically substantial; relatively bounded FlowDingo wins; no measured utility or effort | Weak comparative pattern for reported complexity only. Cannot rank sophistication against usefulness. |
| Narrow beats broad | Nearly all podium projects have specific workflows | Nearly all controls too; scope rubric coarse | Not discriminative. Strong manageability argument for solo entrant, not historical predictor. |
| Novel algorithms beat polished engineering | Ada/Tably use nontrivial AI; Farseer attempts forecasting | Farseer/AI Estimator no prize; engineering-centric FlowDingo/File Field win; no novelty baseline or UI scores | Algorithm novelty not necessary; no head-to-head ranking. |
| AI wins | 2023 winners all AI; AI assists several recent winners | Mandatory 2023; optional-AI deterministic winners and AI controls | Necessary only when specified by rules/bonus, not general winning necessity. |
| Multi-product wins | Ada and Frank demonstrate useful cross-product context | Single-product winners common; Vexel/Breakreport controls use multiple | Not established; depth and workflow fit more defensible than count. |
| New platform tech wins | Realtime/Object Store used by recent winners; specific technology bonuses exist | Pipeline Forms, Vexel use new tech without a prize; Graph Goose preview/bonus does not prove API integration | Explicit bonus qualification matters; no general new-tech premium established. |
| Solo developers win less often | Larger credited teams among winners (Secure Notes 3; File Field 5) | FlowDingo/Tably one credited; Pit Wall Strategist one credited no award; many unknown team sizes | Feasibility proven; relative rate unidentifiable. |
| Better demo wins | Judges have always received demos; explicit 2026 score | No standardized playback or independent scores; official winner showcases post-select outcomes | Historical effect not measured. Direct 2026 relevance strong. |
| Better product design wins | Native UX and multiple coherent surfaces described for winners | Controls also claim native UX; no comparative design audit | Historical effect not measured. Direct 2026 relevance strong. |
| Commercial viability wins | File Field predecessor and reported demand; some winners later listed | Pipeline Forms already in development; no historical revenue/customer cohort; Marketplace bonus distinct | Stronger plausibility for some projects, no general premium. Marketplace-specific qualification clear. |
| Close theme alignment wins | 2023 AI required; racing language in 2025 entries | Pit Wall Strategist no award despite racing framing; general workflow winners | Fit is eligibility/relevance, not evidence branding wins. |

## 6. Matched-case counterexamples and strong unsuccessful submissions

These are illustrative mechanism comparisons, not matched statistical pairs: selection was retrospective and known outcomes differ. Public descriptions can establish plausible strength, not actual judge-assessed quality. None of the following has a public main-event prize match in the official result register. Alternative hypotheses are deliberately noncausal: implementation reliability, differentiation, UX, eligibility, comparative impact or a stronger competitor could matter; private scores and judge decisions are unavailable. No claim of disqualification or failure is made.

| Project, edition | Documented or claimed substance | What it challenges / limits |
|---|---|---|
| [Farseer](https://devpost.com/software/farseer), 2022 | ML completion prediction from Jira history, real-time model, storage constraints disclosed; one credited creator. | Novel ML plus native data is not sufficient; no accuracy or generalization benchmark. Compare [FlowDingo](https://devpost.com/software/flowdingo-issue-workflow-visualisation-for-jira-cloud), a winning deterministic workflow visualization tool. |
| [AI Estimator](https://devpost.com/software/estimation-based-in-ai), 2023 | Brain.js model using historical Jira issues to estimate effort. | AI mandate and own model do not guarantee a prize. Compare [Tably](https://devpost.com/software/tably-turn-confluence-pages-into-databases): structured extraction, external infrastructure, model and human-review workflow; neither model independently benchmarked. |
| [Pipeline Forms](https://devpost.com/software/pipeline-form-for-bitbucket-cloud), 2024 | Repository-defined input forms, scheduling, audit, early-access Bitbucket Forge. Entrant states development began earlier. | Early platform access and obvious developer utility do not guarantee prize. Preexisting development is not evidence of rejection; judged increment is unknown. |
| [Vexel](https://devpost.com/software/vexel-where-design-meets-code), 2025 | Figma/Bitbucket/Confluence design-to-code linkage, semantic matching, Realtime, external AI service. | Multiple products, AI, new APIs and organizational relevance can coexist in a nonwinner. Matching accuracy, completeness and actual testability unverified. |
| [Pit Wall Strategist](https://devpost.com/software/pit-wall-strategist), 2025 | Racing-inspired planning, native Jira data, recommendations/workflow actions, claimed tests and no external egress; one credited creator. | Thematic branding, solo work, native architecture and declared tests are not sufficient. No test audit or independent ROA eligibility check. |
| [Sprint Spotlight](https://devpost.com/software/sprint-spotlight), 2025 | Deterministic risk rules with Rovo assistance, user-approved action, two credited creators. | Bounded AI and human-in-loop approach not sufficient. Does not establish the quality of its risk scoring or demonstration. |
| [Breakreport](https://devpost.com/software/codesync-lpw89i), 2025 | Pipeline failure logs converted into Confluence reports; Bitbucket-to-Confluence workflow. Jira creation proposed for future. | Cross-product technical utility not sufficient; completeness of actual path unknown. |
| [ComplianceGuard](https://devpost.com/software/complianceguard-ai-compliance-assistant), 2025 | Rovo creates Jira compliance tasks and reports progress from preset bundles. | Compliance use case + AI not sufficient. Small predefined bundles may limit coverage, but judges' reasons unknown. |

### Winners with more substantial source evidence

* [Secure Notes for Jira](https://devpost.com/software/secure-notes-for-jira-coegvb), 2025 first place: clearly bounded secure sharing use case, encryption and lifecycle/audit workflow described; Rovo summary assistive, Realtime used. Three credited creators. [Repository](https://github.com/vzakharchenko/Forge-Secure-Notes-for-Jira) contains a manifest and implementation/test-related files, README documents storage and real-time synchronization. Current repository includes later JSM support and must not be read as submission-time evidence. [Company announcement](https://www.tempo.io/news/tempo-team-wins-at-codegeist-2025) corroborates team size, not security quality. [Later Marketplace listing](https://marketplace.atlassian.com/apps/1267328525/secure-notes-for-jira) supports eventual commercialization only. No independent audit of cryptography.
* [File Field Cloud](https://devpost.com/software/file-field-cloud), 2025: five credited creators; Forge Object Store early access, custom field/validator and JSM workflow described; prior Server product and repeat customer requests claimed. Rovo Dev assisted development; runtime AI is not essential. Existing demand is stronger evidence than a theoretical market but still self-reported. Early access constraints were described.
* [Capable Images](https://devpost.com/software/capable-images-for-confluence-asset-library-image-manager), 2025: asset organization in Confluence with editor integration and custom content; external image source. Team's own pain described. A well-defined content workflow can win without making algorithmic novelty the centerpiece.
* [Frank](https://devpost.com/software/mystery-nt6xau), 2025: HR/onboarding workflow; permission-aware responses and multiple product context, HR interviews claimed. No independently verified deployment or measured demand.
* [Ada AI](https://devpost.com/software/cyborg-coder), 2023: asynchronous PR events, Jira context, LLM feedback. Native overlap existed with [Atlassian Intelligence Bitbucket beta, October 2023](https://www.atlassian.com/blog/bitbucket/atlassian-intelligence-features-for-bitbucket-cloud-are-now-in-beta), including PR descriptions/comments; differentiation is not the same as no competitors. [Later Marketplace listing](https://marketplace.atlassian.com/apps/1233514/ada-ai-code-reviewer?tab=overview) is not contemporaneous commercial validation.
* [Graph Goose](https://devpost.com/software/graph-goose-your-teamwork-graph-mapped-to-the-real-world), 2025 bonus-only: reported preview and Rovo filtering; one credited author. Graph concept and actual Atlassian Teamwork Graph API are different—API usage described as future work. Do not treat this as precedent proving 2026 Teamwork Graph bonus eligibility.

## 7. Historical competitor and commercialization evidence

A systematic as-of-submission Marketplace landscape was not established. Current listings are mutable and may be post-event; there is no reliable historical absence-of-competitors variable. File Field reports an existing Server version (2017); Connie AI reports earlier product launch (June 2023); Pipeline Forms reports work started before the event. These demonstrate why entrants are not exchangeable greenfield teams. Ada faced partially overlapping official Bitbucket AI capabilities in October 2023. Within-edition conceptual overlap (e.g., estimation tools, Rovo assistants, native collaboration utilities) suggests that AI or integration alone is not differentiation. It does not prove existing paid substitutes at the deadline. No project-level market size, revenue, active installs, churn or conversion estimate is supported. An actual entrant should independently validate the nearest current alternatives and Atlassian's native roadmap before making novelty claims; this is not a historical inference about judges.

## 8. 2026 transfer: current rules override historical heuristics

Primary evidence: [2026 competition](https://codegeist2026.devpost.com/) and [official rules](https://codegeist2026.devpost.com/rules). Deadline December 22, 2026, noon Pacific time. Build on Forge and integrate with at least one qualifying Atlassian product or capability. AI is optional for the general competition. Stage one checks baseline viability, theme fit and relevant APIs/SDKs. Stage two evaluates five equally weighted criteria: implementation, design, impact, innovation and presentation (20% each). Implementation first in tie breaking. Testability, a genuine nontrivial working path, clear installation instructions, and a public YouTube video under five minutes are consequential. Confirm the latest rules and requirements before submitting.

| Prize | Slots | Cash per slot | Total |
|---|---:|---:|---:|
| First per category | 3 | $15,000 | $45,000 |
| Second per category | 3 | $8,000 | $24,000 |
| Third per category | 3 | $5,000 | $15,000 |
| Best Rovo agents | 6 | $1,500 | $9,000 |
| Best Atlassian MCP app | 6 | $1,500 | $9,000 |
| Best Teamwork Graph integration | 6 | $1,500 | $9,000 |
| Best Marketplace-published app | 6 | $1,500 | $9,000 |
| Total | 33 | — | $120,000 |

33 award slots do not necessarily mean 33 unique winning projects. Rules cap each submission at one grand and one bonus. Bonus-only recipients in past editions are genuine evidence of an additional outcome route. 2026 bonus mechanisms are different: qualifying Rovo agent/action/connector capability, Forge MCP server module (`rovo:mcp`), actual Teamwork Graph integration/data, or Marketplace published/submitted with appropriate evidence. Eligibility details and module requirements are defined by current rules, not marketing language. Do not count building with Rovo Dev as qualifying runtime agent usage or a graph-shaped UI as Teamwork Graph integration. Marketplace review timing is an external dependency; check listing or submission proof requirements. No bonus-specific eligible applicant denominator or submission quality distribution exists here. Multiple materially different submissions are permitted, but the dataset cannot compare one polished entry with several smaller ones under equal time budgets.

### Evidence strength and transferability

| Level | Finding | Transfer conclusion |
|---|---|---|
| Strongly supported descriptive observation | Deterministic and single-product projects have won in optional-AI editions; sophisticated AI/multi-product/new-tech entries also lose. | Do not impose those features as necessities. One deeply integrated workflow is viable. |
| Strong current-rule evidence | Five equal criteria, viability gate, bonus requirements, award cap. | Directly optimize for these requirements. Not inferred from old winners. |
| Strong descriptive observation | Bonus-only prizes recur; single credited authors have won. | Any-cash and solo goals are feasible. Neither estimates odds. |
| Weak historical pattern | Higher reported complexity proxy among recent podium entries. | Aim for genuine nontrivial engineering, not arbitrary breadth; unknown predictive value. |
| Weak qualitative pattern | Several winners report specific pain, customer demand, existing workflows or native surfaces. | Document real problem and use context; controls share these traits. |
| Speculation | Better onboarding, coherent interaction, less friction and clearly explained novelty might outperform a technically flashier but incomplete app. | Reasonable under current scorecard; no historical causal evidence. |
| Nontransferable | Mandatory 2023 AI, 2022 storytelling/feedback/HMs, 2024 migration bonus, 2025 Rovo Dev and Runs on Atlassian bonus, live audience voting. | Do not extrapolate old bonus rankings, AI prevalence, or total cash rates into 2026. |

### Competitive submission profile for a solo entrant (not a project or track recommendation)

The following is a practical allocation heuristic, not calibrated optimal strategy. Prioritize a real task with a clearly identified user, credible before/after evidence and a single end-to-end path that can be installed, exercised with ordinary data, and tested without the entrant present. Make the core integration meaningful: read the actual Atlassian context, perform nontrivial work, persist state or execute a useful workflow where justified. Avoid demo-only hardcoding. Document failures/permissions, sensible empty states, setup requirements and limits. Show what alternatives already do and what is genuinely different. Include AI only when it improves the task or legitimately satisfies a bonus; a deterministic core with optional AI is acceptable in the general rules. Add one bonus integration only when it is intrinsic to the workflow and provable without sacrificing implementation/design/presentation. This is especially pertinent because at most one bonus is paid per submission. 

For about three weeks, an illustrative effort budget (not empirically optimal) is 2–3 days problem/competitor and feasibility validation; 8–10 days working core and integration; 4–5 days design, edge cases and test/install reliability; 2–3 days demo, submission evidence, bonus proof and buffer. Activities overlap and must fit actual time remaining. The marginal value of another feature is unknown; prioritize reliable completion and clear evidence across all five criteria. Design and presentation together account for 40% of explicit stage-two weighting, not necessarily 40% of development hours. Do not select a category based on this dataset: comparative eligible populations are unknown.

## 9. What the historical evidence cannot tell us

No reliable conditional probability of winning, causal feature effect, best track, best bonus, team-size advantage, optimal number of integrations, threshold of code complexity, or expected financial return can be derived. No judging scores, rejection rationale, finalist denominator, qualified bonus pool, stable eligibility frame, blinded scoring, video ratings or independently verified competitor baseline. Public text may be edited after the deadline; publicity and survival are correlated with outcomes; some projects are preexisting, and time budgets/skill vary. Outcome matching by name/URL can miss aliases or hidden/removed entries. Judges may have tested private installations unavailable now. 2026 competition entrants and criteria differ, and individual judges can change. Strong controls undermine simplistic sufficient-condition claims but do not reveal why the judges selected others.

**Recommended next research, not performed:** freeze complete gallery pages and official winner records by edition; use a seeded within-category sample, oversample bonus-eligible applicants separately; retain all sources and historical snapshots; have at least two outcome-blinded raters watch each demo and audit comparable app paths with an anchored rubric; verify Marketplace alternatives from dated listings/release notes; capture credited creators and preexisting product status. Even then, observational associations would not establish causal effects. Ask organizers for anonymized criterion scores if available. No subsequent agent should treat the present complexity contrast as a model training label without this validation.

## 10. Concise evidence register for subsequent agents

See also `codegeist_evidence_register.csv`. The grade is strength of the *stated claim*, not the quality of a project. A = official rule or result/directly documented descriptive observation; B = entrant claim or small selected descriptive comparison; C = hypothesis/unknown. Do not promote B to A because several winners share a feature.

| ID | Grade | Claim | Caveat |
|---|---|---|---|
| E01 | A | Named main-event results and awards 2022–25 | No scores or eligible denominators; prize overlap deduplicated. |
| E02 | A | 2023 required AI; historical criteria differ from 2026 | Do not pool mandatory AI with optional-AI years. |
| E03 | A | 2026 five equal criteria; viability gate; implementation first for ties | Direct current rubric; not historical predictive effect. |
| E04 | A | 2026 grand + bonus permitted; 9 grand and 24 bonus slots | Slots are not unique winners or probabilities. |
| E05 | A/B | Single-product and deterministic winners exist; AI and multi-product controls exist | Evidence against necessity/sufficiency, not causal effect. |
| E06 | B | Recent high complexity proxy 10/21 vs 7/48; narrow scope 20/21 vs 45/48 | Nonblind subjective proxy, purposive sampling, source richness confounded. |
| E07 | B | Early-access platform technology appears in winners and controls | No independently verified eligibility or implementation. |
| E08 | B | One credited author has won; one credited author also has no prize | No verified team-size denominator or effort. |
| E09 | B | Strong controls include Vexel, Farseer, AI Estimator, Pipeline Forms | Technical claims not audited; judge reasoning unknown. |
| E10 | B | Secure Notes repository exists and current docs show substantial native surfaces | Current version includes post-submission changes; no security audit. |
| E11 | A/B | Ada had overlapping native AI capabilities in 2023 | Overlap not full substitute; no systematic historical competitor census. |
| E12 | A | 2022 feedback and later customer vote are separate mechanisms | Do not pool with product judging. |
| E13 | C | Presentation/design/commercial viability independent historical effects unknown | 2026 design and presentation explicitly scored, historical effect not identified. |
| E14 | C | No reliable winning probability or track/bonus ranking | Unknown eligible denominators, confounding and nonrandom controls. |

**Bottom line:** the historical archive can rule out several popular simplistic strategies and show cash-prize routes, but it cannot identify reliable winning predictors. Use the current rules and your actual resource constraint to decide submission quality and scope. Do not mistake this selected set of descriptive cases for a probability model.
