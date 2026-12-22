# B2B browser preflight

10 December 2026, 19:05 IST. Site `one-atlas-yeam.atlassian.net`. Observations reported by the signed-in browser operator.

- Jira Spaces and the Confluence welcome screen opened on the same site.
- An existing team profile showed **Team links → Add Confluence space**.
- The signed-in account's directory entry showed **Organization admin**, and Connected apps → Installed apps was accessible.
- TWG Labs Query Builder opened with the intended site selected. No query was submitted or executed.
- B2B Native Graph Probe was absent from the installed-app inventory.
- Jira Team field verification remains pending until a disposable project is named and opened.

No records, grants or settings changed. These observations cover browser surfaces and the operator's role. B2B installation, query registration and native Forge Graph execution remain pending.

## MOBL follow-up

The signed-in browser operator opened the shared layout covering Task and saw the native **Team** field, distinct from **Team (Jira Align)**. The project's automation inventory showed enabled Mobile Dev and multi-space flows. The global inventory had additional pages. The operator could not verify the relevant triggers or project coverage across those flows. Hold Jira fixture creation and Team assignment until a safe project is established. No records or settings changed and no rules were triggered.

## MOBL automation safety follow-up

The browser inspected five pages filtered to work-item creation and found an enabled global rule whose conditions were unavailable in the view-only screen. Its applicability to MOBL Tasks remains unknown. The global work-item-updated filter returned no flows, but the project inventory contained an enabled multi-space rule whose trigger and field behavior were unverified. Neither of the two field-value-change inventory pages showed a rule with MOBL, multi-space, or global scope. These observations did not establish safety for creating Tasks or changing Team. MOBL remains on hold.

The browser located the three registered definitions and left their query-key panels open for private retrieval. No keys were transferred. No query was re-registered and no rules, settings, or records changed.

## Final fixture safety verdict

The browser operator inspected all 25 existing Jira projects on the demo site and identified none as an approved disposable fixture project. In view-only mode, the operator confirmed an enabled global rule with a work-item-created trigger, a request type condition of Employee Transfer, and a subsequent subtask creation action. The condition appears to exclude ordinary Tasks from the action. It does not prevent the creation event from reaching the enabled trigger. MOBL remains on hold. No fixtures, automation runs, rules, or settings were changed.
