# Follow-up pilot evidence

Source: browser operator's Jira UI report. All times are 2026-12-06 IST. Each fresh Task started To Do with Priority Medium and Due date unset. The sole post-creation manual edit set Due date to 2026-12-18. R1 changed Priority to Low on each Task. Review stayed at its initial value.

| Trial | Task | Edit | Review | Final status | Audit recheck |
|---|---|---|---|---|---|
| A01 repeat 2 | E1A-2 | 23:16:35 | Pending | Done | 68 s |
| A01 repeat 3 | E1A-3 | 23:18:33 | Pending | Done | 67 s |
| A03 | E1A-4 | 23:21:45 | Pending | To Do | 83 s |
| A02 | E1A-5 | 23:27:20 | Pending | To Do | 80 s |
| A04 | E1A-6 | 23:31:15 | Accepted | Done | 71 s |

| Task | Rule | Run ID | Expanded evidence |
|---|---|---|---|
| E1A-2 | R1 | 1a1e3b70-7e84-456f-a71e-14555b1f4750 | Success. Trigger and edit at 23:16:38. |
| E1A-2 | R2 | bf9f752a-35ef-458f-bff4-debd87126cd2 | Success. Trigger, Priority pass and Done transition at 23:16:40. |
| E1A-3 | R1 | 8180a7cf-7fb6-43d9-a4f6-4279614cee9c | Success. Trigger 23:18:35, edit 23:18:36. |
| E1A-3 | R2 | 4887b81f-7dfc-494d-baed-fbd45f99368e | Success. Trigger and Priority pass 23:18:37, Done transition 23:18:38. |
| E1A-4 | R1 | 4f71d45f-1f9b-4560-8c08-ee47ddb61f79 | Success. Trigger 23:21:47, edit 23:21:48. |
| E1A-4 | R2 | — | No matching run through 83 seconds. R2 was enabled with retriggering off. |
| E1A-5 | R1 | a29e18d5-ddfd-4545-8ca5-27d1c05db137 | Success. Trigger 23:27:23, edit 23:27:24. |
| E1A-5 | R2 | 4fdfb8f2-80f8-4733-b112-13a4126ab658 | Overall Success. Trigger and Priority pass 23:27:25, Review guard failed 23:27:26, transition skipped. |
| E1A-6 | R1 | 129e73e6-3ae9-4eb5-a7a2-fa2e46eabe2c | Success. Trigger 23:31:17, edit 23:31:18. |
| E1A-6 | R2 | 4ab84c6b-e8f2-4c88-9c60-77ba46beb9c4 | Success. Trigger 23:31:19, both guards passed and Done transition at 23:31:20. |

The A02 edit and A04 creation persisted despite UI errors. The operator checked both before proceeding. Chrome blocked the guarded export download with `ERR_BLOCKED_BY_CLIENT`. The current R2 remains enabled with Allow flow trigger on and both conditions present.
