# Automation Regression Bench architecture

The development app reuses the existing Forge installation and adds a native Jira project page. Its resolver accepts requests only from the configured cloud and project context, requires the signed-in Jira account and project permissions, and calls supported Jira issue APIs with `api.asUser()`. The environment is loaded server-side from the deployment variable `P10_ENVIRONMENT`. E1A identifiers live in the development configuration. The prior probe code is isolated in `src/legacy/` for compatibility with the existing issue panel.

| Component | Role and provenance |
|---|---|
| `src/domain.ts` | Version 1 environment, scenario, expected effects, evidence and result contracts. New reusable layer. |
| `src/jira.ts` | Adapts E0 and E2-A's verified Jira read/edit/changelog path. Adds issue creation, stable identifiers, identity checks, bounded complete history and attributable effects. |
| `src/engine.ts` | E2-A's checkpoint and affirmative-evidence conditions extended to an immutable mutation journal, setup verification, ordered edits, effects and assertions. |
| `src/forge-store.ts` | Forge KVS for immutable versions, runs and journal entries. Every create and edit must win a conditional write before sending a Jira mutation. |
| `src/bench-panel.tsx` | No-code scenario authoring and revision selection. Starts an authorized run, polls through discrete invocations and presents saved evidence. |
| `scripts/rest.ts` | Strong comparator with the same transport adapter, engine, scenario format, automatic fixtures and local durable journal. |
| E1-A and E2-A evidence | Earlier native audit, real exports and REST/Forge receipts are linked for provenance. The E1-A static parser is useful historical evidence. No model interpreter is part of native execution. |

The backend pins a saved scenario version and operator-attested export reference at run creation. Every Jira issue write is preceded by a durable claim. Each resolver call performs one operation or bounded observation and returns. The browser waits between calls. After interruption the same owner can reopen and resume the run. Finishing the deadline without a complete observation produces inconclusive. KVS keys and Jira writes are separate transactions. An ambiguous response triggers read-only reconciliation or a clearly labeled unresolved fixture. The app never resends a claimed write.

Configuration checks remain an operator responsibility. The app pins project and fixture identity, but applicable flows can have effects outside the issue. Every live run relies on reviewing project and Global automation, configured actions and any known connected systems. A reference hash identifies a saved export. An operator attests the live revision separately.

The panel retains evidence in the installation and restricts run reads to the original user under current project permissions. The compare view displays issue/status evidence and the locked configuration reference for an individual run. Pairing revisions remains a manual review step in this slice. Cleanup is manual and scoped to specifically approved app-created fixtures.
