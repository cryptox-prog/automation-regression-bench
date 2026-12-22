# Automation change review

**ARBTEST2 · Pair 1**

Native 01 dynamic deadlines v1 · 60 second observation target

## Hold

3 of 3 cases compared · 1 regression · 2 unchanged · 0 intentional · 0 inconclusive · 0 unsupported · 1 blocking

Investigate the failed expectation in Jira history and the rule audit. Verify the correction on the frozen suite before approval.

This verdict covers tested expectations only. It is not deployment approval.

## Revision evidence

- Revision 1 · Original · 2026-12-22T13:11:57.728Z · artifact SHA-256 3c80a919a6248980c409428442dfc06333f0e1fb5b67554c7a370db873d09c27 · source SHA-256 3c80a919a6248980c409428442dfc06333f0e1fb5b67554c7a370db873d09c27 · semantic SHA-256 c2cb18c892ba3835dac8aa3c728de62cb9b80d53de0292e67a1cec1a912e3949
- Revision 2 · Candidate · 2026-12-22T13:11:59.035Z · artifact SHA-256 a72eea2ac043a30952f382070f429d0c5f3745b6e0c209809e561daee764d16d · source SHA-256 a72eea2ac043a30952f382070f429d0c5f3745b6e0c209809e561daee764d16d · semantic SHA-256 652d873e503888439b4e18f854606a40db8abcab4295ea5cfb4f8eedf08f4773

## Configuration changes and possible dependencies

- ARB-NATIVE-01 — Dynamic deadline routing · branch or expression changed
- ARB-NATIVE-01 — Dynamic deadline routing · Original outputs · Due date
- ARB-NATIVE-01 — Dynamic deadline routing · Modified outputs · Due date
- ARB-NATIVE-01 — Dynamic deadline routing · Jira evaluates dynamic values. Check the audit log for skipped or failed actions.

## Frozen cases

### High priority · Start date change — Regression

Required at final observation · Due date = 2031-05-18
Candidate did not finish with Due date = 2031-05-18.

- Given Due date = 2031-05-11
- Given Priority = High
- Start date unset
- Set Start date = 2031-05-11

**Original** · [ARBTEST2-31](https://one-atlas-yeam.atlassian.net/browse/ARBTEST2-31)

Status = To Do · Start date = 2031-05-11 · Priority = High · Due date = 2031-05-18

- 2026-12-22T08:12:27.100-0500 · Actor 1 · Start date = 2031-05-11
- 2026-12-22T08:12:30.710-0500 · Actor 2 · Due date = 2031-05-18
- Captured 2026-12-22T13:13:39.787Z

**Candidate** · [ARBTEST2-34](https://one-atlas-yeam.atlassian.net/browse/ARBTEST2-34)

Status = To Do · Start date = 2031-05-11 · Priority = High · Due date = 2031-05-25

- 2026-12-22T09:10:54.301-0500 · Actor 1 · Start date = 2031-05-11
- 2026-12-22T09:10:58.040-0500 · Actor 2 · Due date = 2031-05-25
- Captured 2026-12-22T14:11:59.731Z

### Medium priority · Start date change — Unchanged

Required at final observation · Due date = 2031-05-14

- Given Due date = 2031-05-11
- Given Priority = Medium
- Start date unset
- Set Start date = 2031-05-11

**Original** · [ARBTEST2-32](https://one-atlas-yeam.atlassian.net/browse/ARBTEST2-32)

Status = To Do · Start date = 2031-05-11 · Priority = Medium · Due date = 2031-05-14

- 2026-12-22T08:14:05.373-0500 · Actor 1 · Start date = 2031-05-11
- 2026-12-22T08:14:08.254-0500 · Actor 2 · Due date = 2031-05-14
- Captured 2026-12-22T13:15:12.435Z

**Candidate** · [ARBTEST2-35](https://one-atlas-yeam.atlassian.net/browse/ARBTEST2-35)

Status = To Do · Start date = 2031-05-11 · Priority = Medium · Due date = 2031-05-14

- 2026-12-22T09:12:25.874-0500 · Actor 1 · Start date = 2031-05-11
- 2026-12-22T09:12:28.971-0500 · Actor 2 · Due date = 2031-05-14
- Captured 2026-12-22T14:13:31.988Z

### Low priority · Start date change — Unchanged

Required at final observation · Due date = 2031-05-14

- Given Due date = 2031-05-11
- Given Priority = Low
- Start date unset
- Set Start date = 2031-05-11

**Original** · [ARBTEST2-33](https://one-atlas-yeam.atlassian.net/browse/ARBTEST2-33)

Status = To Do · Start date = 2031-05-11 · Priority = Low · Due date = 2031-05-14

- 2026-12-22T08:15:40.613-0500 · Actor 1 · Start date = 2031-05-11
- 2026-12-22T08:15:43.694-0500 · Actor 2 · Due date = 2031-05-14
- Captured 2026-12-22T13:16:48.458Z

**Candidate** · [ARBTEST2-36](https://one-atlas-yeam.atlassian.net/browse/ARBTEST2-36)

Status = To Do · Start date = 2031-05-11 · Priority = Low · Due date = 2031-05-14

- 2026-12-22T09:13:58.299-0500 · Actor 1 · Start date = 2031-05-11
- 2026-12-22T09:14:01.263-0500 · Actor 2 · Due date = 2031-05-14
- Captured 2026-12-22T14:15:07.590Z

## Scope and limitations

- Scenario versions are frozen within suite v1. Environment fingerprint d1b55404f5d88dd7821afb34e5a616f3d0bbd1363b3deadfd0a0b20b544fad5a.
- Input coverage · focused · 1 of 2 representative pairs. Input pairs do not prove which paths ran.
- Jira evaluates expressions and branches. Observed changes do not establish that a specific action ran. Check the rule audit for skipped actions and time-dependent values.
- Only selected cases are covered. Unsupported integrations, unexported rules and late effects are outside this review.
- Capture may be up to 60 seconds late. Deployment is operator-confirmed. History alone cannot identify a causal rule.
- Free-text observations are withheld. Inspect Jira for omitted details.

## Human review

Decision ____________________

Reviewer ____________________

Date ____________________

Conditions and follow-up ____________________
