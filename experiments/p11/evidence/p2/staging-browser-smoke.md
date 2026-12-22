# Bench staging 3.0.0 browser smoke

Pranav’s signed-in browser agent verified these checks on `one-atlas-yeam.atlassian.net`.

| Check | Result | Observed evidence |
|---|---|---|
| Bench connection | PASS | “Resolver responded. The signed-in user can access Jira.” |
| Native Rovo agent discovery | PASS | `Bench Regression Investigator (Jira)` appeared in search and was selectable. |
| Clarification | PASS | “Please provide the Jira project key to begin.” |
| Studio tool discovery | PASS | Studio → Tools listed `Discover Bench runs (staging)` and `Retrieve Bench comparison (staging)`. |

The initial Studio attempt was blocked by automatic approval review at the redirect to `id.atlassian.com`. The retry completed authentication and verified both tool listings. No consent prompt appeared. The operator created no Studio draft, invoked neither tool, and changed no Jira records, automation, settings, MCP exposure or OAuth grants.

Retrieval using actual Bench receipts, Studio tool execution and external MCP execution remain pending.
