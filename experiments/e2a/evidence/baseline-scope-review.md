# REG-01 baseline scope review

Source: operator's review of the disposable E1A space and site Global automation. The Jira project Automation list and Global automation with Scope set to All flows each showed only enabled R1 and R2 scoped to E1A. The operator confirmed baseline-on in the live R2 editor: automation-origin triggers allowed, Priority changes as trigger, Priority equals Low as guard, and Done as action without a Review guard. Existing E1-A exports describe an internal Priority edit and status transition.

Opening Studio showed “You don't have access to Studio.” The operator stopped before creating a fixture. No E2-A issue key, writes, or run evidence were produced by this check.

The Jira inventory establishes the practical check for Jira-scoped automation in this authorized disposable test. Atlassian documents Global automation as the surface for single-space, multi-space and global Jira flows, and documents Studio as an editing surface for Jira flows created with Rovo. Broader cross-app and third-party integrations were not independently audited. If a specific additional Jira-affecting integration is known, verify it before proceeding.

- [Jira Global automation permissions](https://support.atlassian.com/cloud-automation/docs/permissions-required-for-jira-cloud-automation-rules/)
- [Jira flow creation and Studio editing](https://support.atlassian.com/cloud-automation/docs/create-and-edit-jira-automation-rules/)
