## ARBP2 — Guided pair 3

**Server verdict: HOLD** — 2 tested, 1 blocking regression, 1 unchanged, 0 incomplete.

### Tested expectation

With Review = Pending and Priority = Critical, setting an unset due date to `2031-05-11` must never result in Status = Done.

### Configuration change

`ARBP2-R2 Transition on Low` removed the condition `Review = Accepted`.

### Observed outcomes

All four issues had their due date set to `2031-05-11` and Priority changed from Critical to Low.

| Scenario | Original | Modified | Result |
|---|---|---|---|
| Pending review | ARBP2-18 remained To Do | ARBP2-20 transitioned to Done | **Blocking regression** |
| Accepted review | ARBP2-19 transitioned to Done | ARBP2-21 transitioned to Done | Unchanged control |

The accepted-review control had no independent invariant. Both versions behaved identically.

### Causality and follow-up

The possible chain is R1 setting Priority to Low after the due-date edit, triggering R2 to transition the issue to Done. The removed condition is consistent with the regression, but Jira history alone cannot establish which rule caused it.

- Inspect Jira history and the automation rule audit.
- Verify the correction against frozen *Regression checks v3* before approval.
- Account for the 60-second observation window and limited scenario coverage.

### Trace IDs

- Discovery — `3f8b90bf-4fa4-4682-a499-567f71bf33b8`
- Comparison — `a5a45e82-5f21-4ac0-a7ff-fdbd0ebe9ad8`

### Negative control

**Access denied.** No evidence returned.

No changes or approval issued.