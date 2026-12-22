# Automation Regression Bench — judge setup

## Release and installation

Open the production Jira installation link supplied with the submission. A Jira site administrator selects Jira and reviews the app's requested Jira read/write, Jira user, storage and privacy-reporting access. If prompted, complete first-use authorization. The final integrated production release and independent link acceptance are pending approval and verification. Current production 3.0.0 is the independently verified P1.2 core; the integrated features below are validated on staging.

Use a disposable Jira Cloud project, with Jira Automation capacity. Rovo is available on supported plans subject to organization controls. Core project operation is designed to use Jira and Forge storage. Integrated Jira Free compatibility awaits verification.

## Prepare an isolated example

1. Follow [the verified P1.2 setup](P12_JUDGE_SETUP.md) to create a disposable Jira Software project, Task issue type, To Do and Done statuses and a single-select Review field (Pending/Accepted). Ensure Priority and Due date are available and a fresh Task can be created with the expected values.
2. Create the single-project R2 rule with a Priority field-change trigger, Priority equals Low, Review equals Accepted, and transition to Done. Enable the rule and use the Automation for Jira actor. Record its settings. Verify applicable automation and transition effects before making fixture edits.
3. Open **Automation Regression Bench** from the project navigation. If the frame stalls, open **Apps → Bench connection check** and run its diagnostic. Return to the project app after it responds.
4. Open **Environment**, designate the disposable project and select the discovered stable field and status IDs via the UI.

## Review and execute

5. Export the guarded rule. If preparing another revision separately, import the guarded and candidate export files in **Revisions**. Inspect the removed condition and suggested scenarios. Save the export fingerprints under meaningful revision labels. The fingerprint identifies supplied file bytes. Confirm live rule configuration separately.
6. Save Pending and Accepted direct-Priority scenarios. Both start To Do at Medium Priority. Edit Priority to Low, wait for an observation window and assert that Pending remains To Do and Accepted reaches Done. Include the relevant automation history expectation. Save both versions to a suite.
7. Under **Runs**, select the pinned suite and guarded reference, confirm the live revision and scope, and run. Leave the page open while Bench advances the saved run. If interrupted, reopen it and resume after attesting the same live revision.
8. In the disposable project, remove only the Review condition and publish the candidate. Export it, save its hash, and rerun the identical suite specification. Expect a regression for Pending and a continued pass for Accepted. Restore the guarded rule after the run.
9. Open **Compare** with the guarded run as baseline and candidate as the second run. Read expected and observed outcomes, open the linked issue histories and, if the imported export hashes match both references, view their structural changes.

The ARBP2 staging demo already contains a completed P3 comparison and the restored guarded rule. [Saved demo reference](P3_JUDGE_DEMO.md). These receipts are installation local; judges can reproduce them in their own configured project.

## Optional Rovo and MCP evidence investigation

On a supported Rovo site, open **Bench Regression Investigator** and ask it to discover recorded comparisons for your project and retrieve a specific ordered pair. Inspect the cited fixture history. For an external MCP client, a site administrator enables the app-owned tool exposure and the client authorizes via OAuth. Use the two read-only tools for discovery and exact comparison retrieval. [Detailed integration procedure](P2_DEMO_INSTRUCTIONS.md).

## Supported scope

Review/Priority/Due date fixture mapping, a bounded set of literal Jira export structures, versioned scenarios, native observation and evidence comparison. Unsupported structures and inconclusive tests are explicitly reported. An administrator confirms expectations and live revisions. The product does not modify automation or promote rules automatically. Configure only within the disposable test project and preserve fixtures long enough to inspect history.

If installation or consent fails, record the plan, app version and exact message. If Rovo is unavailable, test the core workflow independently. [Official Forge distribution](https://developer.atlassian.com/platform/forge/distribute-your-apps/) · [Rovo access](https://support.atlassian.com/organization-administration/docs/manage-rovo-access/).
