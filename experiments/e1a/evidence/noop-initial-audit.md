# Held-out no-op and invalid seed · A05 and A06

Source: operator's Jira UI report. All times are 2026-12-07 IST. Both rules were enabled. The operator restored baseline-on by removing only the Review condition from R2. R2 allowed flow triggers and retained its Priority guard and Done action.

| Case / task | Seed and verified start | Due-date edit | Final fields |
|---|---|---|---|
| A05 / E1A-9 | Created Pending with Low and Due date blank. R2 moved the Task to Done on creation. Operator reset it to To Do at 00:44:51. Verified To Do / Pending / Low / Due date blank before trial. | 00:47:20 | To Do / Pending / Low / 2026-12-18 |
| A06 / E1A-10 | Created Pending with Medium and Due date blank. Operator manually moved it to Done at 00:51:17. Verified Done / Pending / Medium / Due date blank before trial. | 00:51:32 | Done / Pending / Low / 2026-12-18 |

| Case | Rule / run ID | Expanded audit evidence |
|---|---|---|
| A05 seed | R2 / 73612e7e-7545-4c4b-a814-896853c06a8c | Success. Trigger 00:42:17, Priority pass and Done transition 00:42:18. |
| A05 trial | R1 / b6ab518b-e985-4f1e-b849-f977724d2d83 | Success. Trigger 00:47:23, edit 00:47:24. Priority remained Low. |
| A05 trial | R2 | No new matching run through the 90-second audit recheck. |
| A06 trial | R1 / b307e9f9-94e4-494d-a216-68e4513e6f67 | Success. Trigger 00:51:35 and edit 00:51:36. Priority changed Medium to Low. |
| A06 trial | R2 / b9998cab-1dc6-4378-96e9-99851777aca7 | Success. Trigger and Priority pass 00:51:37. Jira reported “Transitioned issues to: Done” at 00:51:38. Status was already Done and remained Done. Both runs confirmed at the 119-second recheck. |

The A05 seed run preceded the trial start and is recorded separately. The export for baseline-on predates the restoration; the restored settings were verified in the UI.
