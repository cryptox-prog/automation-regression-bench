> Historical walkthrough. For Pair 3 use [P3.5](P35.md). Leave the broken copies disabled.

# Guided demonstration and native acceptance
For the current workflow use [the updated walkthrough](WALKTHROUGH.md).

Use a disposable project on the approved staging site. The screenshots below show the local Chromium run with a test transport and sanitized input. They do not attest to native execution.

1. Open Automation Regression Bench on the project page. In [Environment](evidence/browser/1120-environment.png), select a work type or create a sandbox and open Bench there. Verify fields, contexts, workflow, isolation, permissions and allowed actors. Stop if a global rule, notification or integration could affect real users.
2. In [Revisions](evidence/browser/1120-editor.png) import a non-sensitive, single-project Jira JSON file. Include all relevant upstream and downstream rules. Save the baseline and reload to verify reuse. Edit the baseline as a candidate, remove an equality guard, name the change and save. Alternatively import a second export. Check that renaming preserves the fingerprints.
3. Choose the two revisions and generate the suite. In [Scenarios](evidence/browser/380-scenarios.png), inspect positive and alternate inputs. For the guarded case, choose the direct Priority edit with Pending and forbid Done. Keep the Accepted case as a control. Make sure the triggering value differs from the seed. In [Suites](evidence/browser/1120-suites.png), select the two cases, choose 60 seconds and freeze.
4. In [Runs](evidence/browser/1120-runs.png), verify the baseline in Jira. If necessary download its artifact and use Jira administration's global automation importer. Confirm the actual URL, labels, selected target project, disabled state, actor, field references, chaining and notifications. Re-export and inspect any remapping. Enable only the intended baseline rules. Record the verification and run baseline with Bench open.
5. After the baseline completes, disable it. Import and inspect the candidate by the same procedure. Enable only the candidate. Confirm the second lane and execute. Inspect [Results](evidence/browser/1120-results.png) and Jira issue history. The expected demonstration is a forbidden change for Pending and an unchanged Accepted control. Record the real outcome even when it differs.
6. Disable the temporary rules, restore the previous safe configuration and verify it in Jira. Retain fixtures until evidence review is complete. Never delete an existing project.
7. Repeat with a distinct date-change rule that sets a text field, preferably on a non-Task work type. Check a chained receiver and two ordered edits separately. Unsupported export shapes must stop with a reason. Record observed trigger values, fixture keys, authors, elapsed windows and any late effects. Confirm that a second authorized administrator cannot retrieve the first owner's pair.
8. For independent acceptance, use a separate approved ordinary Jira Free tenant with no Rovo dependency. Record installer identity category, plan, consent, version, first launch and fresh comparison. A staging upgrade is not a clean installation or judge-link test.

Do not present the earlier ARBP2 evidence as a guided result. The exact earlier guarded export is unavailable. Show the previous workspace separately if demonstrating the historical comparison or authorized evidence tools.
