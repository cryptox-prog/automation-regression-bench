# P4 release readiness

**18 December 2026 — staging 3.2.0 is ready for the owner's hands-on review.** The final candidate adds the previously implemented revision-labelled run selectors and exact-hash matching shortcut. The integrated release has yet to pass independent installation and production approval gates.

## Acceptance checklist

| Gate | Status | Evidence / decision |
| --- | --- | --- |
| Reproducible final build | PASS | Fresh locked install, typecheck, 17 tests, synthetic engine smoke and UI build. |
| Existing core functionality | PASS | Native P3 staging 3.1.0; historical production 3.0.0 independently tested on Jira Free. |
| Change-aware analysis | PASS (local) | Genuine export analyzer tests and Chromium UI smoke. Exact hosted ARBP2 pair import remains blocked by missing guarded file. |
| Native behavioral comparison | PASS | Fresh P3 pinned suite and four matching manual outcomes. Pending regression, Accepted unchanged pass, zero unresolved. |
| Rovo investigation | PASS (historical staging) | Native P2 retrieval of real comparison. |
| App-owned MCP retrieval | PASS (historical staging) | P2 external native discovery and retrieval; fabricated pair unavailable. |
| Authorization and privacy | PASS (local); BLOCKED (native denial) | Owner, project, identity, visibility, size and erasure tests pass. Approved second account unavailable. |
| P4 run-selector change | PASS (local browser); NOT RUN (hosted review) | Mocked Chromium verified labels and the matching-pair shortcut. Staging 3.2.0 deployed; hosted confirmation pending. |
| Integrated Jira Free | BLOCKED | Earlier available sites Standard or Enterprise Demo. Separate Free site and approval pending. |
| Production deployment | NOT RUN | Explicit approval and owner review pending. |
| Independent installation link | PASS (P1.2); NOT RUN (final candidate) | Existing production link previously accepted; final link smoke pending release. |
| Judge documentation | PASS (draft) | Setup and scope documented; fill verified final release and link. |
| Demo preparation | PASS (script); NOT RUN (recording) | Timed 3:40 script; separate original-export example and saved native comparison. |
| Submission materials | PASS (draft); NOT RUN (media/form) | Project story and bonus text drafted; actual signed-in custom fields and media pending. |
| Competition eligibility | PASS (documented technology/category); BLOCKED (final submission) | Official requirements verified. Final install, video, owner eligibility and required fields need confirmation. |

## Release scope and evidence

Forge staging 3.2.0 deployed and passed lint and manifest validation. All installed major-3 staging sites receive that minor version. Current production remains P1.2. Production preflight lint reports a major-version approval due to scope modification. The lockfile is unchanged from P2’s historical zero-advisory audit; a new remote audit was blocked by the prior approval review. The existing app identity and storage are preserved. P3 native staging comparison is saved, R2 was restored, and all eight fixtures remain linked. The manual-versus-Bench effort measurements were contaminated by browser interruptions. Claim functional agreement only.

The candidate ARBP2 export hash was independently verified. The original guarded file was deleted. Demonstrate Revisions using a genuine independent pair and explicitly identify the separate ARBP2 runtime evidence. The local analyzer covers a bounded supported subset. The prior Rovo and app-owned MCP retrieval handlers remain intact.

The Codegeist deadline is **23 December 2026, 01:30 IST** (22 December noon Pacific). The official rules require working installation access, configuration instructions, publicly accessible YouTube video under five minutes, project description, category and relevant bonus write-up. The rules do not specify an ordinary Jira Free plan. Rovo requires a supported plan. Software Teams fits the product and both documented integration modules qualify for their respective bonus consideration if shipped. One entry may win at most one Grand Prize and one Bonus. The public Devpost guidance lists standard fields; inspect signed-in custom fields before submission. [Official rules](https://codegeist2026.devpost.com/rules) · [Devpost fields](https://help.devpost.com/article/126-know-your-submission-steps)

## Remaining release decisions

1. Owner reviews the staged app using ARBP2 saved runs. Confirm revision labels, report rendering and scenario authoring. Fix release-blocking defects only.
2. Authorize same-app registry rename and the separate Jira Free staging install and upgrade test. If a proper Free site cannot be established, explicitly record the constraint and choose the supported judge release before deployment.
3. Use an approved non-owner in the demo site for a native evidence denial test. If unavailable, disclose the native gap. Current local authorization tests pass and no known authorization defect was identified.
4. After review and explicit approval, release the accepted locked artifact to production and exercise the independent shared link with Jason. Confirm core and matched advertised integrations, scope consent and distribution.
5. Record and approve the video, fill actual links and signed-in submission fields, attach screenshots, and submit before the deadline with user approval.

## Evidence and rollback

[Final build](evidence/p4/locked-build.log) · [Local browser selector check](evidence/p4/selector-smoke.md) · [Production preflight lint](evidence/p4/production-preflight-lint.log) · [Installation inventory](evidence/p4/staging-inventory.txt) · [Staging lint](evidence/p4/forge-lint.log) · [Staging 3.2.0 deployment](evidence/p4/staging-deploy.log) · [Candidate artifact](evidence/p4/p11-final-candidate-source.tar.gz) · [Checksums](evidence/p4/SHA256SUMS) · [P3 3.1.0 rebuild](evidence/p4/p3-3.1.0-rebuild.log) · [Rollback instructions](P4_RELEASE_ROLLBACK.md) · [P3 native acceptance](evidence/p3/arbp2-native-acceptance-2026-12-18.md) · [Impact](P3_IMPACT_RESULTS.md) · [P2 Rovo](evidence/p2/arbp2-native-comparison.md) · [P2 MCP](evidence/p2/arbp2-external-mcp.md).

[Submission draft](SUBMISSION_DRAFT.md) · [Video script](VIDEO_SCRIPT.md) · [Judge setup](P4_JUDGE_SETUP.md).
