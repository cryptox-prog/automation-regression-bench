# P1.2 release readiness

The Automation Regression Bench candidate passed local release checks and deployed to Forge production under the existing app ID. Version **3.0.0** includes the verified privacy follow-up. The judge-equivalent walkthrough passed. The core is ready for the previously approved P2 integration phase. Codegeist requires an installation link and setup instructions for judges. The deadline is December 23, 2026 at 01:30 IST. [Codegeist submission requirements](https://codegeist2026.devpost.com/)

## Implementation

- The release source is `p11`. The previous hosted evidence used Forge development version 6.2.0. This candidate retains the manifest app ID, Node 24 runtime, existing scopes and both Jira pages.
- Pinned the installed Forge and React direct runtime dependencies, removed unused Forge UI Kit, and made Webpack and React types explicit development dependencies. The frontend build now runs from the lockfile without a global Forge CLI. Applied the previous candidate’s overrides for `prosemirror-view` 1.42.3, `glob` 14.0.6 and `minimatch` 11.0.10. Added `css-what` 8.1.0 after the current audit found moderate advisories via the Forge manifest parser. A Cheerio selector smoke check, manifest validation, handler compilation and both UI bundles passed with the resulting tree. The final full npm audit reported zero advisories.
- The connection check now exercises a read-only Jira request using the signed-in session on any installation. Core project permission checks, KVS keys, legacy record access, pinned versions, fixture ownership checks and execution lifecycle retain their existing contracts. `P10_ENVIRONMENT` remains an optional development compatibility path tied to the legacy cloud and project. Leave it unset in production.

## Acceptance gates

| Gate | Result | Evidence |
|---|---|---|
| G1 · Reproducible build and tests | PASS | Clean locked install, seven core tests, ten synthetic smoke outcomes, TypeScript check, two Forge handler bundles and byte-identical Custom UI resources across two builds. |
| G2 · Dependencies and manifest | PASS | Final npm audit, Forge 16.0.0 production lint, full manifest validation, handler paths and resource files. |
| G3 · Judge installation-link distribution | PASS | The independent admin opened the Jira-only link and verified the app ID and vendor. |
| G4 · Clean installation | PASS | Independent Jira Free site accepted production 3.0.0. Connected apps confirmed installation and the project iframe rendered. |
| G5 · Fresh consent and authorization | PASS | Install scopes were approved. No second prompt was observed. The independent account completed onboarding and authenticated Jira operations. |
| G6 · Fresh onboarding | PASS | The judge provisioned ARBJ and configured Bench on Jira Free. |
| G7 · No-code authoring | PASS | The judge saved fresh E and C versions and pinned both in a suite. |
| G8 · Native pinned comparison | PASS | E regressed, C remained passing, and both runs used identical pins with zero unresolved cases. |
| G9 · Independent corroboration | PASS | All four Jira histories matched the receipts. Only baseline E transitioned to Done while Pending. |
| G10 · Reproducible instructions | PASS | The independent judge completed the documented link, setup and walkthrough. |

## Distribution and onboarding

The manifest is Jira-only and unlicensed. Forge allows installation-link sharing for an unlicensed app that has never been submitted to Marketplace. The current identity can be retained if its console record is eligible and the release operator has deployment and distribution permission. Deploy to **production** and select **Sharing** with Jira only for judges outside the owner’s organization. Verify the actual console status before changing it. [Forge distribution requirements](https://developer.atlassian.com/platform/forge/distribute-your-apps/)

The site admin approves `read:jira-work` for discovery and evidence, `write:jira-work` for fixture creation and edits, and `storage:app` for configuration and receipts. The operator signs in with Jira access and grants user consent if prompted. The project permission checks still apply to user-context operations. The core needs Jira Cloud and Automation capacity. A Jira Free site is a candidate, subject to site policies and a successful walkthrough. The Jira global admin must designate the project and review all applicable Jira automation. The main setup work is creating the field, screens, workflow and two rules, verifying the native actor, and capturing the two revision hashes. [Forge Jira API authorization](https://developer.atlassian.com/platform/forge/apis-reference/product-rest-api-reference/) · [Automation permissions](https://support.atlassian.com/cloud-automation/docs/permissions-required-for-jira-cloud-automation-rules/) · [Automation allowances](https://support.atlassian.com/cloud-automation/docs/how-is-my-usage-calculated)

The app records an operator-attested revision hash. It cannot independently attest that live rules match the export or constrain transitive automation effects. Confirm project, multi-project and global scope plus workflow and integrations before creating fixtures or switching revisions. The judge-account project iframe rendered. The judge account completed authenticated onboarding and both runs. Rovo currently requires a supported paid edition and organization access. Future external Forge MCP exposure is a per-installation admin opt-in and requires separate client OAuth consent. The Atlassian-hosted MCP server has separate authentication and organization controls. [Rovo eligibility](https://support.atlassian.com/organization-administration/docs/manage-rovo-access/) · [Forge MCP exposure](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) · [Atlassian MCP authentication](https://developer.atlassian.com/cloud/rovo-mcp/guides/authentication-and-authorization/)

## Native evidence

Historical P1.1 development records show E passing with the Review guard and failing after its removal, while C passed in both revisions. Independent Jira history corroborates the fixture changes. P1.2 verified a clean rebuild and deployed to Forge production. The independent target is `jasonevans0071.atlassian.net` on Jira Free. The independent admin installed 3.0.0 and rendered the project page on December 11 at 21:47 IST. On December 12 the independent operator completed the ARBJ walkthrough. Bench detected one regression and one unchanged control, with zero unresolved cases. Independent Jira histories corroborated all four fixtures. The Review guard was restored. The installer and Connected apps display the legacy registry name `e01-platform-probe`, a non-blocking submission issue. [Independent install receipt](evidence/p12/judge-install-2026-12-11.md) · [Native acceptance receipt](evidence/p12/judge-native-acceptance-2026-12-12.md) [Historical comparison](evidence/forge-hosted-revision-comparison.json) · [Jira cross-check](evidence/forge-comparison-jira-crosscheck.json)

## Reproduce and roll back

From a full experiments checkout, enter `p11` with Node 24.23.0, npm 11.21.3 and Forge CLI 16.0.0. Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm test`, `npm run build:ui` and `forge lint --non-interactive --environment production` with Forge credentials. The existing tests read the neighboring P1.0 ledger. Compare the build output to [resource checksums](evidence/p12/rebuild.log). Evidence includes [tests](evidence/p12/tests.log), [npm audit](evidence/p12/npm-audit.json), [Forge lint](evidence/p12/forge-lint.log), [manifest validation](evidence/p12/manifest.log) and [handler bundling](evidence/p12/forge-bundle.log).

The workspace lacks usable Git metadata. The [rollback archive](evidence/p12/rollback/p11-before-p12.tar) preserves the five changed pre-P1.2 files. To reproduce the old build without overwriting the candidate, copy `p11` into a separate directory, extract the archive over that copy with `tar -xf PATH_TO_ARCHIVE -C PATH_TO_COPY`, run `npm ci --ignore-scripts --legacy-peer-deps`, and use Forge CLI 16.0.0 with its install root in `P11_FORGE_CLI_ROOT` for `npm run build:ui`. The isolated rollback copy passed typecheck, tests and frontend build. [Rollback build](evidence/p12/rollback/rebuild.log)

If production rollback is later authorized, prefer a known-good prior production artifact when available. Redeploying these pre-P1.2 files would ship the old dependencies as a new production release and requires separate approval. Preserve installation state and KVS.

## Production deployment and handoff

Forge production deployment completed with built-in lint and manifest verification. A preceding standalone lint request timed out. The successful deployment reran lint and reported no issues. Forge displays the registration name **e01-platform-probe**. The project page title is **Automation Regression Bench**. The Deploy command reported a scope or egress notice, and the validated manifest lists the three existing scopes and no external egress. Confirm the installation screen during acceptance. [Clean production rebuild](evidence/p12/production-rebuild.log) · [Production deployment](evidence/p12/production-deploy.log)

The owner enabled Jira-only Sharing and gave the link privately to the independent administrator. The [judge browser prompt](evidence/p12/JUDGE_BROWSER_PROMPT.md) and [setup guide](P12_JUDGE_SETUP.md) cover the clean installation and the bounded test in a new disposable project. Existing Jira fixtures and automation were untouched during deployment.

## Privacy follow-up

The install screen displayed the reporting permission. Declare personal-data storage **Yes** because run ownership and automation attribution use Atlassian account IDs. The local follow-up adds an hourly Forge trigger, the `report:personal-data` scope, reporting cadence and backoff, and retryable erasure for closed or updated accounts. It enumerates the current installation's stored records and removes affected private libraries, run evidence, and mappings that refer to the returned ID. Jira fixtures and automation are outside this erasure path. Existing hashed-only library data without a matching known raw ID cannot be reverse-mapped.

The local implementation is scoped to the small P1.2 installation. Full storage scans, a single pending deletion journal, and account cycles tracked per installation have not been validated for larger or multiple installations. Forge staging on the approved disposable site granted the reporting scope. A temporary scheduled probe using Atlassian’s documented test accounts received HTTP 200, erased the closed-account test record, preserved the active control, and removed its synthetic fixtures. No Jira work items or rules were changed. Staging was restored to the regular hourly handler as version 2.2.0. Production version 3.0.0 deployed with the new scope after confirming zero existing production installations. [Staging restore](evidence/p12/privacy-staging-restore.log) · [Privacy production deployment](evidence/p12/privacy-production.log)

The public policy and its support email were verified without signing in. [Hosted probe](evidence/p12/privacy-probe-result.log) · [Published notice](https://cryptox-prog.github.io/is-lab-proj/) [Local verification](evidence/p12/privacy-validation.log) · [Forge privacy requirements](https://developer.atlassian.com/platform/forge/user-privacy-guidelines/)
