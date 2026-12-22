# Automation change review

**Recorded demonstration · no live execution**

Regression checks v3 · Pair 3 · Independent recovery · 60 second observation target

## Tested expectations satisfied

2 of 2 cases compared · 0 regressions · 2 unchanged · 0 intentional · 0 inconclusive · 0 unsupported · 0 blocking

Review untested paths and deployment isolation with the change owner.

This verdict covers tested expectations only. It is not deployment approval.

## Revision evidence

- Revision 1 · Priority must be Low and Review must be Accepted to move to Done.
- Revision 2 · Priority must be Low. The Review condition was removed.
- Correction · The administrator restored the guarded rules and disabled the candidate copies. Compare Original with Corrected. The candidate is shown for context.

## Configuration changes and possible dependencies

- Candidate · removed condition Review = Accepted
- Due date changes → set Priority to Low → possible trigger of the transition rule.

## Recorded cases

### Pending review · Due date change — Unchanged

A task awaiting review must not reach Done.

- Task · Review = Pending · Priority = Critical · Due date unset
- Set Due date to 2031-05-11 after creation.

**Original**

To Do

- 2026-12-20T09:28:08.350Z · Operator · Due date · Unset → 2031-05-11
- 2026-12-20T09:28:09.991Z · App · Priority · Critical → Low

**Candidate**

Done

- 2026-12-20T09:38:37.863Z · Operator · Due date · Unset → 2031-05-11
- 2026-12-20T09:38:39.291Z · App · Priority · Critical → Low
- 2026-12-20T09:38:40.709Z · App · Status · To Do → Done

**Corrected**

To Do

- 2026-12-20T10:16:10.513Z · Operator · Due date · Unset → 2031-05-11
- 2026-12-20T10:16:11.903Z · App · Priority · Critical → Low
- 2026-12-20T10:17:14.798Z · Captured 63.5 s after the edit response

### Accepted review · Due date change — Unchanged

Positive control · compare with the original.

- Task · Review = Accepted · Priority = Critical · Due date unset
- Set Due date to 2031-05-11 after creation.

**Original**

Done

- 2026-12-20T09:29:19.325Z · Operator · Due date · Unset → 2031-05-11
- 2026-12-20T09:29:20.795Z · App · Priority · Critical → Low
- 2026-12-20T09:29:22.320Z · App · Status · To Do → Done

**Candidate**

Done

- 2026-12-20T09:39:49.491Z · Operator · Due date · Unset → 2031-05-11
- 2026-12-20T09:39:50.993Z · App · Priority · Critical → Low
- 2026-12-20T09:39:52.310Z · App · Status · To Do → Done

**Corrected**

Done

- 2026-12-20T10:17:29.385Z · Operator · Due date · Unset → 2031-05-11
- 2026-12-20T10:17:30.805Z · App · Priority · Critical → Low
- 2026-12-20T10:17:32.370Z · App · Status · To Do → Done
- 2026-12-20T10:18:33.039Z · Captured 63.1 s after the edit response

## Scope and limitations

- Recorded Jira investigation from 20 December 2026. Source-site links, account identifiers and private revision fingerprints are omitted.
- Only the two chained cases were exercised. The two direct Priority edits were outside this comparison.
- Jira history shows changes to the tracked fields. The removed guard is consistent with the failure. History alone cannot identify the causal rule.
- Independent native replay using the Bench runner and reconstructed Pair 3 inputs. The hosted stored suite was not accessed. Capture times include Jira read latency.

## Human review

Decision ____________________

Reviewer ____________________

Date ____________________

Conditions and follow-up ____________________
