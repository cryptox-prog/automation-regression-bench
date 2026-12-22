# P1.1 interface contracts

## Execution boundary

`src/domain.ts` contains the existing v1 stable-ID literals and checkpoints with an additional Priority edit adapter. `src/adapters.ts` determines native field identity, JSON payload, observed field value and history decoding. Extending the field set requires adapter, metadata, history and editor changes together. An edit adapter must prove Jira's current `editmeta` permits the operation on the fresh fixture before a PUT.

`src/engine.ts` owns one fixture lifecycle independently of Forge, REST or suite scheduling. Its `Store` exposes point reads, overwrite of mutable heads, conditional writes and browsing. Run journals and write claims are immutable. Forge and REST share that implementation. The suite engine uses one pinned child ID per scenario and one immutable admission record per slot.

## Request and response surface

All routes use Forge `invoke('bench', payload)`. Domain failures return `{error,httpStatus?}`. Project, cloud and account identity come from resolver context. A UI cannot substitute them.

| Action | Input | Successful response |
|---|---|---|
| list | none | trusted scope, mapping, private library and run summaries when configured |
| discover-types / discover-fields | optional discovered issue type ID as applicable | issue types / required, creatable metadata and workflow statuses |
| discover-actors | previously observed issue key in active project | Automation for Jira actors from accessible history |
| designate | typed mapping form and exact disposable-project confirmation | current versioned mapping |
| save-scenario / scenario-versions / duplicate | draft plus optional scenario ID / ID / version ID | scenario or immutable history |
| save-suite / suite-versions | name, workflow description, ordered exact scenario version IDs / suite ID | suite or immutable history |
| archive | kind, exact ID and `Archive ID` confirmation | archive receipt, retaining history |
| save-configuration | label and SHA-256 | separate export reference, without changing any native rule |
| start-suite | suite version or prior suite run ID, reference ID, request UUID and attestation | saved suite view |
| advance-suite / view-suite | saved run ID and fresh operator attestation for advance | progress and per-scenario state |
| cancel-suite | saved run ID and `Cancel queued work` | cancellation receipt and updated view |
| child-evidence | parent ID plus contained child ID | sanitized native fixture receipt |
| compare | two terminal owned suite run IDs | summary, per-scenario comparison, assertions, observed values and fixture links |
| legacy-view / legacy-copy | owned P1.0 run ID | eligible evidence / a new private version of that run's pinned scenario |

Before returning fixture evidence, the server verifies current project permission and reads each referenced Jira fixture in user context. A comparison reports incompatible mapping IDs or changed scenario versions explicitly. The mapping fingerprint reflects tenant, project, issue type, actual field/options/status/actor IDs and adapter contract version. Renaming labels alone does not change compatibility.

## Configuration intelligence contract

`src/configuration-intelligence.ts` is the interface for an offline module. E1-A's parser established that actual exports provide component types and schema versions and that smart-value components can be unrecognized. Its permit-list and hardcoded pilot mappings are fixture-specific. Reuse its source diagnostics and real sanitized exports; keep its guard evaluator outside native execution.

Sanitization precedes persistence and normalization. Rule and component paths retain diagnostic provenance. An absent or unrecognized schema, guard, side effect or dependency is emitted as unknown. The diff separates structural change from recognized semantic impact. Relevance returns advisory recommendations and reasons. It may recommend retaining all tests when coverage or dependencies are ambiguous. Never certify the unselected complement as unaffected. The export hash identifies the supplied bytes. Live rule identity remains operator-attested.

## Parallel ownership for later work

- **Configuration intelligence** owns a new offline folder and normalized/sanitized export fixtures. It can implement ingestion, diff and advisory mapping against the shared interface with no writes to Forge scheduling or native Jira.
- **Frontend and operator workflow** owns `*-panel.tsx` and `ui.tsx`, using this contract and sanitized receipts. Resolver extensions require coordination.
- **Storage and reliability** owns `suite.ts`, storage adapters and interruption, cancellation and concurrency validation. It coordinates any migration or response contract change.
- **Installation and validation** owns fresh-site onboarding documentation, dependency/release tests and real evidence collection after authorization. Only one owner coordinates changes to the development app and live Jira configuration.
