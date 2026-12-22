# Held-out edit order · A07 and A08

Source: operator's Jira UI report. Dates and times are 2026-12-07 IST. Both flows were enabled with R2's Priority and Review guards and Allow flow trigger on.

| Case / task | Checkpoint | Edit time | Status | Review | Priority | Due date |
|---|---|---|---|---|---|---|
| A07 / E1A-7 | Start | | To Do | Pending | Medium | Unset |
| A07 / E1A-7 | After Review edit | 00:22:40 | To Do | Accepted | Medium | Unset |
| A07 / E1A-7 | After Due date edit | 00:24:48 | Done | Accepted | Low | 2026-12-18 |
| A08 / E1A-8 | Start | | To Do | Pending | Medium | Unset |
| A08 / E1A-8 | After Due date edit | 00:31:14 | To Do | Pending | Low | 2026-12-18 |
| A08 / E1A-8 | After Review edit | 00:33:44 | To Do | Accepted | Low | 2026-12-18 |

| Case and edit | Rule / run ID | Audit evidence |
|---|---|---|
| A07 Review | R1 and R2 | No matching run at the 103-second check. |
| A07 Due date | R1 / 1ce81228-c448-4cc7-afef-65ad1393211b | Success. Run at 00:24:50, trigger and edit at 00:24:51. |
| A07 Due date | R2 / f9872033-a99c-4211-8616-282fa3f34a7e | Success. Trigger and Priority passed 00:24:53, Review passed and transition succeeded 00:24:54. |
| A08 Due date | R1 / 4fc6330e-bad9-4277-a531-a9d397d2231a | Success. Trigger 00:31:17, edit 00:31:18. |
| A08 Due date | R2 / 2b6cfdb8-fd07-487f-a57f-d19725419c56 | Overall Success. Trigger 00:31:19, Priority passed and Review failed 00:31:20. Transition skipped. |
| A08 Review | R1 and R2 | No new matching run at the 130-second check. |

The operator checked each Due date checkpoint after at least 60 seconds. Exact wait for those checkpoints and active effort were unrecorded.
