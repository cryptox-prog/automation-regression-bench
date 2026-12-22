# E0.1 reproduction

## Register and install

Use the terminal where Node 24 and Forge authentication are active. Use only an authorized disposable site with Jira and site administration privileges. The proposed target is `codegeist-dev26-prana.atlassian.net`. Confirm the target in the browser and stop if setup requests payment.

Open the Atlassian Developer Console and use the space switcher to create a Developer Space for E0.1 or join an authorized existing space. Stop if the console asks for a payment method or paid commitment. Back in the authenticated terminal, use `forge developer-spaces list` to confirm membership and get the space ID. [Create a Developer Space](https://developer.atlassian.com/platform/forge/developer-space/create-developer-space/)

From the experiments root, run each step after the preceding one succeeds.

```sh
cd e01/forge-probe
node --version
forge --version
npm ci
npm ls --depth=0
forge register e01-platform-probe --developer-space-id YOUR_SPACE_ID
forge lint
forge deploy --environment development
forge install --environment development --site codegeist-dev26-prana.atlassian.net --product Jira
```

Register only once. It writes the app ID to the manifest. Preserve the generated lockfile and record resolved SDK versions. For future installs use `npm ci` with that lockfile. If using a shell environment file, source it in the terminal before entering the probe folder. Keep credentials local. [Register](https://developer.atlassian.com/platform/forge/cli-reference/register/) · [Install](https://developer.atlassian.com/platform/forge/cli-reference/install/)

## Jira smoke and history

1. Create synthetic issues in a disposable project. Choose one issue as the source, link it to a target via **Link work item**, and make a controlled summary, priority and status change. If testing a custom field, enter its `customfield_N` ID in the panel.
2. Open **E0.1 Platform Probe** on the source and grant user consent if prompted. Run **Read this issue**, then enter the linked issue key and run **Read linked issue**. Capture the status and JSON of both reads. Record IDs, link type and direction, timestamps, and each field's presence, nullability and value.
3. Run **Read changelog page** from offset 0. Advance by the returned page length until the endpoint says the last page was reached. Preserve page boundaries, history IDs, author aliases, timestamps and item old/new values. Record the JSON keys observed for revision or version identity. An updated timestamp alone does not identify a revision.
4. With a second user who can open the source but lacks browse access to the target, repeat both issue reads. Capture whether the issue response still exposes a link and whether the known target returns 403, 404 or another status. Use an invented nonexistent key as a separate error control. Check Jira UI access for both users to verify the setup. If a second account is unavailable, leave denial untested.

## JSM approval and scope

1. Verify JSM entitlement and use a disposable company-managed service project. Add `Approvers` to a request type mapped to the workflow. In **Space settings → Workflows**, edit the workflow in diagram view. Add a waiting status with approve and decline transitions and a route back for renewal. Select the waiting status, enable **Include approval step**, set one approver from the `Approvers` field, map the disposition transitions, and publish the draft. [Atlassian workflow instructions](https://support.atlassian.com/jira-service-management-cloud/docs/add-an-approval-to-a-workflow/)
2. The current manifest and installed v3.0.0 already include `read:servicedesk-request`. For an existing Jira-only v2 installation, deploying the new scope requires `forge deploy --environment development --approve MAJOR_VERSION_RULE` and repeating install with `--upgrade`. Open the synthetic request as an authorized Jira user. An approving portal user may need different access to open the Jira issue panel, so explicitly verify the role used for each read.
3. As the specification owner create a separate linked issue with a numeric quantity. Capture the issue ID, scope fields and a local canonical hash. With the request waiting for approval, list approvals at offset 0 and page until complete. Read detail using each returned ID. Capture before approval, after the eligible approver acts using the native UI, and after returning the same request to the waiting status and acting again. Compare IDs, actor and decisions, date granularity, round retention and whether per-actor decision timestamps appear.
4. Before the first decision, have the eligible approver explicitly review and attest the exact snapshot in a controlled manual ledger. Record requester issue ID, approval ID if available, actor alias correlated through a known isolated action, specification ID, field names and values, hash, policy version and UTC time. Change the quantity before native approval and see whether the snapshot differs at reconciliation. After the decision make a harmless edit and then a material quantity edit. In the renewed round, attest the new snapshot and test the same matching checks. Treat missing fields, unresolved actor, unstable round or unreadable source as inconclusive. The manual ledger stands in for recording an explicit app-owned statement. It establishes the reviewed snapshot when recorded and authenticated. The native decision and a close timestamp do not establish its scope or eliminate the race between attestation and approval. [JSM request API](https://developer.atlassian.com/cloud/jira/service-desk/rest/api-group-request/)

## Historical relationship

Create requests R1 and R2 plus action A. Associate A with R1 via an ordinary issue link. Save pre-action snapshots of all three, transition A, then remove the old link and add the R2 link. Capture complete changelogs for A, R1 and R2 and the final current state. Keep a manual sequence as ground truth and attempt to reconstruct the relation independently from the persisted histories. Repeat on a separate fixture using the native **Parent** field where hierarchy permits two equivalent parent records. Compare whether stable IDs and old/new values appear before and after the action. If changes share a timestamp or coverage is incomplete, mark order unknown unless the system provides an ordering guarantee. No event subscription is configured in the probe. If testing event delivery later, record event identity, source timestamp and reception separately.

## Native automation export

1. On the disposable site, open **Space settings → Automation** and create an isolated rule. Add **Field value changed** for **Due date**, a work item fields condition on a synthetic status, and **Edit work item** to change priority. Publish only if required to export and use synthetic data. For an optional retrigger test create a second rule on Priority change that updates Labels, and avoid creating a cycle.
2. As global Jira admin open **Jira settings → System → Automation flows → More actions (…) → Export flows**. It exports site-wide flows. Save the original download unmodified locally as `E0-automation-baseline.json`. In the second rule toggle **Allow rule trigger** in the rule details, save, and repeat as `E0-automation-retrigger.json`. Compare these real artifacts to identify paths, values and component identifiers for trigger, condition, action, enabled and retrigger settings. Record IDs linking audited runs to actual rules if replayed. [Export flows](https://support.atlassian.com/cloud-automation/docs/import-and-export-jira-automation-rules/) · [Allow rule trigger](https://support.atlassian.com/automation/kb/rules-dont-get-triggered-if-the-trigger-came-from-another-rule/)
3. Keep originals outside the repository. Share sanitized copies under `E0_sanitized_responses/` after reviewing the site-wide content for identifiers, credentials, webhook URLs and private settings. Preserve syntax, redaction locations and comparable rule IDs.
