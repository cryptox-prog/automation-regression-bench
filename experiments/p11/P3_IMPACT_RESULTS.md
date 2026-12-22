# P3 impact results

**18 December 2026.** The completed ARBP2 exercise demonstrates functional agreement between manual Jira and Bench. Quantitative operator productivity and setup payback remain unmeasured. [Native acceptance receipt](evidence/p3/arbp2-native-acceptance-2026-12-18.md)

## Method and results

The operator used the same two direct Priority-edit cases in the guarded and unguarded R2 revisions, with a fresh Task per case and method. Each began To Do and Medium Priority, with Review Pending or Accepted. The expected result was established before testing. Pending should remain To Do while Accepted should reach Done. Bench used the same pinned suite version in both revisions. Independent Jira histories supplied behavioral evidence.

| Method | Guarded | Candidate |
| --- | --- | --- |
| Manual Jira | 2/2 assertions passed | Pending regression detected, Accepted passed |
| Bench | 2/2 assertions passed | Pending regression detected, Accepted passed |

Manual and Bench agreed on all four corresponding outcomes. The saved Bench comparison showed an observed regression and unchanged positive control, with zero unresolved outcomes. The Review-only control was omitted for practicality.

## Actual timings

| Measure | Guarded | Candidate |
| --- | --- | --- |
| Bench suite elapsed | 196.29 s | 137.93 s |
| Pending Bench edit to capture | 64.71 s | 6.78 s |
| Accepted Bench edit to capture | 65.10 s | 64.82 s |
| Manual edit to final history check | 219.5 s Pending, 183.5 s Accepted | Not reliably isolated |

Bench's candidate Pending run terminated early when it observed the forbidden transition. The observation window was 60 seconds and timeout 90 seconds. Jira History timestamps show candidate automation latency of 1.670 s and 1.539 s for manual Pending and Accepted, and 1.802 s and 1.422 s for Bench. Automation latency measures native execution.

Browser integration failures and manual handoffs disrupted the timing exercise. Manual checks involved longer observation intervals. One-time setup, active operator time, manual total elapsed time, action counts, comparison effort and shared rule-switching/export overhead were not reliably measured. The figures therefore do not establish a speedup or setup payback. The supported impact claim is reusable pinned test scenarios and automatic recording and comparison of the observed outcomes, corroborated by manual Jira evidence.
