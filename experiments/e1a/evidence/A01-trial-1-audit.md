# A01 trial 1 · Native UI observations

Source: operator/browser agent report of Jira issue history and expanded automation audit. Date: 2026-12-06 IST. Fixture: E1A-1. Both flows were verified enabled with R2 Allow flow trigger on.

| Field | Before edit | After refresh |
|---|---|---|
| Status | To Do | Done |
| Review | Pending | Pending |
| Priority | Medium | Low |
| Due date | Unset | 2026-12-18 |

The operator made one manual edit after issue creation, setting Due date at 23:02 IST. Jira attributed the subsequent Priority and Status changes to Automation for Jira.

| Flow | Native audit run ID | Trigger time (IST) | Expanded steps |
|---|---|---|---|
| R1 | a87a8174-836c-4c9a-aea5-d2fa8573e69c | 23:02:54 | Success. Work item edit succeeded at 23:02:55. |
| R2 | 054a9428-77f6-4a1a-a468-981920add59a | 23:02:56 | Success. E1A-1 passed the Priority condition and transitioned to Done at 23:02:57. |

Both entries were visible at the first audit check. Exact check time and operator effort were not supplied.
