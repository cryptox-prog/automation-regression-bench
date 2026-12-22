# REG-01 guarded-on · E1A-14

Source: operator's expanded Jira Automation audit and Forge panel excerpt. Both flows were verified enabled. R2 allowed automation-origin triggers and had a Review equals Accepted condition between Priority equals Low and transition to Done. The operator left that configuration enabled. Times are IST on 8 December 2026.

| Flow | Audit run ID | Expanded steps |
|---|---|---|
| R1 | 6a872521-b1b5-48b3-be6d-7758fa1ec2c2 | Success. Field trigger and Task edit succeeded at 16:58:09. |
| R2 | 06993ec5-0e78-4cf9-9260-e6a0623d1314 | Overall Success. Trigger and Priority guard passed at 16:58:11. Review guard failed at 16:58:12. Transition did not run. |

The runner observed To Do / Pending / Low / 2026-12-22 after 61.003 seconds. The supplied [panel excerpt](forge-guarded-e1a-14.json) omits the duplicate copy of the changelog in the final snapshot. No active human timing was reported.
