# E1-A native replay

Use the disposable Jira Cloud site from E0 and a project isolated from unrelated automation. Record project type, plan, initial and target status names, actor, and any other active rules affecting this project. Keep the workflow and fields exclusive to the experiment if they need changes.

## Batch 1 · Export R1

1. In the disposable project, open **Project/Space settings → Automation → Create flow**.
2. Add **Field value changed → Due date → Any changes**. If operations are offered, select **Edit**. Add **Edit work item → Priority → Low**. Publish as **E1A-R1 Set Low on marker change** with scope limited to the disposable project.
3. As a global Jira administrator, open **Jira settings → System → Automation flows → More actions (…) → Export flows**. Keep the download locally and provide the sanitized E1A rule and native wrapper. Record whether an existing Review field has a value equivalent to Accepted and the exact names of the starting and Done statuses. [Atlassian export steps](https://support.atlassian.com/cloud-automation/docs/import-and-export-jira-automation-rules/)

## Batch 2 · Capture the retrigger pair

1. Confirm that the disposable work item type can move from the starting status to Done and that the R2 actor can perform the transition. Use an existing disposable single-select Review field with Accepted and Pending options, or configure one scoped to the test project and work item type.
2. From project Automation, create **E1A-R2 Transition on Low** with **Field value changed → Priority → Any changes**, **Work item fields condition → Priority equals Low**, and **Transition work item → Done** using the confirmed target name. Keep the scope narrow and record the actor. In **Flow details**, turn **Allow flow trigger** on, save, and export as `baseline-on.json`.
3. Turn **Allow flow trigger** off in R2, save, and repeat the export as `baseline-off.json`. Capture enablement, scope and actor from the UI for both revisions if needed. [Flow settings](https://support.atlassian.com/cloud-automation/docs/what-are-rule-details-in-atlassian-automation)

## Batch 3 · Pilot replay

1. Use a fresh isolated issue for each trial. Seed initial values with the experimental flows disabled if setup edits could trigger them. Re-enable and verify the matching exported configuration before the initiating edit.
2. Run A01 with the on configuration. Record starting status, Review, Priority and Due date. Change Due date once in the issue UI. In project **Automation → Audit log**, expand correlated R1/R2 runs and their steps. Capture issue history, final values and timestamps. Repeat A01 twice on fresh issues. [Audit steps](https://support.atlassian.com/cloud-automation/docs/view-execution-data-for-a-rule/)
3. Run A03 with the off configuration. For A02 and A04, add **Work item fields condition → Review equals Accepted** before the R2 transition, turn **Allow flow trigger** on, and save/export the guarded configuration before replay.
4. Record each trial in the CSV. Preserve wait time, setup writes, triggering writes and delayed or incomplete observations. Restore the proper configuration for each trial. Use the same configuration and starting facts for all methods. Run the held-out phase after pilot semantics and evaluation limits are fixed.

Generate the B2 operator checklist with the available Node 26 runtime.

```sh
node e1a/src/native-scenarios.ts pilot
node e1a/src/native-scenarios.ts holdout
```
