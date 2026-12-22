# Judge setup and demonstration

## Verified production setup

Use the privately supplied Jira install link and [verified Jira Free setup](P12_JUDGE_SETUP.md) for production 3.0.0. The current production walkthrough covers native scenario and suite execution, saved comparisons and accessible Jira history.

## Saved P3 staging demonstration

On staging 3.1.0, open ARBP2 Compare and select the saved P3 Guarded R2 run `f0ae6a45-8d7d-49c0-b02a-377ca97b58db` first and P3 Candidate R2 run `cdf85fb2-f59c-4898-bc97-b78a81c09521` second. Show the observed Pending regression (ARBP2-8 → ARBP2-10), unchanged Accepted pass (ARBP2-9 → ARBP2-11), and Jira History. The restored guard is verified. The original guarded export was deleted, so demonstrate Revisions with a genuine separate export pair and explain that its coverage advice is independent of these saved ARBP2 run references. [Native acceptance receipt](evidence/p3/arbp2-native-acceptance-2026-12-18.md)

## Reproducing the P3 staging workflow after approval

1. Confirm the site, Jira plan, app environment and version. Open **Automation Regression Bench** in an approved disposable Jira project. Follow **Environment** to designate the project and validate the Task type, Review options, statuses, priorities and automation actor. Check project, multi-project and global automation, workflows and known integrations before creating any issues.
2. Open **Revisions**. Import the genuine guarded export as **Baseline** and the candidate without the guard as **Candidate**. Confirm that the analyzer shows **Review equals Accepted → Absent** and recommends Pending and Accepted coverage for the matching project. Use a separate unsupported smart-value export to show an unknown result. Keep the matching pair open when inspecting run evidence.
3. Review potentially relevant saved scenarios. For missing coverage, open a draft and explicitly enter what the business expects to happen. For this demonstration, a direct Priority edit with Pending Review should leave the issue open. The same edit with Accepted Review should reach Done. A Review-only edit supplies an unrelated control. Save the scenarios and add the desired versions to a pinned suite.
4. Use **Prepare revision reference** on each export. Save the prefilled fingerprint and give each reference a distinct name such as Guarded-on or Guard removed. In **Runs**, choose the saved suite, exact version and corresponding revision reference. Attest the live revision, rule scope and side effects. Run the suite and follow progress. Cancellation stops queued admissions after it takes effect. Admitted work can finish.
5. With explicit authorization, publish the matching candidate rule configuration after the guarded run has completed. Verify the configuration and scope. Use the exact same pinned suite on fresh fixtures and restore the guarded rule after testing.
6. Open **Compare**, select the guarded run first and the candidate second, and show expected versus observed status. Open the Jira histories to show the actor and sequence. When the ordered hashes match and the run mappings are compatible, the report shows the associated structural changes. The export identifies the supplied configuration and the operator attests the live revision. Jira state and history provide behavioral evidence.
7. Where Rovo is available, open **Bench Regression Investigator** and ask it to find your recorded comparisons for the project. Open the exact comparison and check its claims against Jira history. For the optional external MCP demonstration, follow the [verified P2 retrieval instructions](P2_DEMO_INSTRUCTIONS.md) with approved tenant exposure and OAuth.

For a short demo, lead with the guard removal and coverage suggestions, reveal the actual regression beside the unchanged control, then open the corresponding Jira evidence and Rovo investigator. Use a saved comparison where the hashes and pinned scenarios match. The ARBP2 P2 runs show E and C and are historical behavioral evidence. The file matching their saved Baseline-on fingerprint contains the Review guard, so use fresh exports and matching runs to demonstrate guard removal. E1A’s historical fingerprints correspond to sanitized files, so a local test can use the pseudonymous environment to reproduce the association. A fresh live ARBP2 run can include the Accepted positive control.

## Judge compatibility gate

An owner-approved staging install on an ordinary disposable Jira Free site is the next test. Record the installed version, scope consent, project access and native run/compare results without Rovo. Test an upgrade separately from a clean install. Staging validates plan compatibility when Forge permits the owner to install there. Judge distribution uses production sharing, so validate the released link independently after separate approval. Preserve Jason’s current install during this staging check.
