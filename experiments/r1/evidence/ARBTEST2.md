# ARBTEST2 · 21 December 2026

The two original files ending in 1003.json and 1005.json passed single-rule selection without rewriting. Both are enabled snapshots of one rule scoped to project 10203. They do not establish current activation or isolation. Live Task metadata confirmed writable Start date, Priority (High is option 2), and Due date.

The local analyzer detected an action change. A local in-memory plan with a 60-second observation target accepted both generated cases. Chrome with a test bridge selected Start date correctly and preserved the plain date string when editing each version. No Jira work items or rules were written.

| Priority | Initial Due date | Edit Start date from unset | Expected original Due date | Expected modified Due date |
| --- | --- | --- | --- | --- |
| Critical | 2031-05-11 | 2031-05-11 | 2031-05-11 | 2031-05-11 |
| High | 2031-05-11 | 2031-05-11 | 2031-05-20 | 2031-05-27 |

These are expectations only. A difference alone requires review. To test a regression explicitly, add a required expectation forbidding Due date 2031-05-27 for High if that date violates the business requirement. Keep only the intended version active at each stage and check all global rules and notification effects before allowing writes.

## Native baseline · 21 December 2026

The administrator confirmed the original May 20 rule was published and checked applicable Jira automation. External webhooks and connected apps were not independently audited. The Bench runner used Jira issue REST with a private local journal. This run does not appear in hosted Forge Results.

- ARBTEST2-1 · Critical · Due date stayed May 11 after 66.156 seconds. Only Start date changed among tracked fields.
- ARBTEST2-2 · High · Due date moved to May 20 after the operator set Start date. The history author matched the exported automation actor. Capture completed after 67.046 seconds.

Both tasks remained To Do. [Baseline receipt](arbtest2-baseline.json). The May 27 version has not been run.

## Expanded coverage and read-only checks

The two unmodified exports produced two focused cases and fourteen pairwise cases in local analysis. Pairwise combines seven available priorities with Start date May 11 or May 12, 2031. The High cases offer May 20 as an optional final Due date. The operator decides whether the change to May 27 violates a requirement.

A read-only Jira metadata check on 21 December found Start date, Due date and Priority on Task 10213. Subtask 10212 exposes none of those three on its create screen. Against that metadata, locally constructed branch examples passed preflight for a linked Task Due date and a subtask Description derived from the triggering Task. A subtask Due date write and a Start date trigger on the subtask were blocked. No branch example was installed or run. The real May 20 and May 27 exports contain no such branch.
