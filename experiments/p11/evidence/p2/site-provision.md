# Forge demo site identification

On 12 December 2026, Forge CLI 16.1.0 ran `forge site provision` with the existing Forge developer credentials. It exited 0 and reported “You already have a demo site.” The returned site was **one-atlas-yeam**, `https://one-atlas-yeam.atlassian.net`, status **active**, expiry **2027-03-09**. No second site was created.

Earlier signed-in browser evidence verified Jira and the Confluence welcome screen on this site on 10 December. B2A historical evidence verified Rovo Chat, Studio and external MCP on this site. Fresh authenticated Jira and Confluence REST requests with both supplied credential pairs returned HTTP 401. These failures establish neither product access nor product absence. A subsequent signed-in browser check is recorded below. [Prior Jira and Confluence receipt](../../../b2b/evidence/browser-preflight-2026-12-10.md) · [Prior Rovo and Studio receipt](../../../b2a/B2A_native_integration_report.md)

Historical P1.1 Bench development records reside on `codegeist-dev26-prana.atlassian.net`. P1.2 production acceptance records reside on the independent Jira Free installation. Forge storage is installation-local. No approved fixture project on the confirmed demo site has been identified.

The documented scoped-token gateway also returned HTTP 401 for Jira and Confluence with both credential pairs. A separate Forge-authenticated read succeeded. Bench installation inventory listed staging on `arb-judge-p12.atlassian.net`, production major 3 on the independent Jira Free site, and development major 6 on `codegeist-dev26-prana.atlassian.net`. The pre-deployment inventory listed no Bench installation on the demo site. After authorization, Forge installed Bench staging 3.0.0 on Jira there. [Install receipt](staging-install.log)

## Signed-in browser verification

Pranav's browser agent reported the following from the confirmed demo site.

| Surface | Evidence |
|---|---|
| Jira | Homepage loaded. |
| Confluence | `/wiki/welcome` loaded. |
| Rovo Chat | Native chat opened with the agent selector and message composer. |
| Rovo Studio | Homepage loaded with `one-atlas-yeam` selected. |
| Atlassian Administration | Matching organization and billing inventory loaded. |

Billing and subscriptions listed Jira, Confluence and Service Collection as **Enterprise Demo**, Rovo as **Free**, Rovo site instance as **Free Site Instance**, Rovo credits as **Included Usage**, and Rovo Dev as **Standard Demo**. The inventory did not explicitly identify a Rovo Enterprise entitlement. Working Rovo Chat and Studio access is verified.

The operator created no records, installed no apps, changed no settings and granted no consent. The independent Jira Free site was untouched.
