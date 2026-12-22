# Vertical-slice risk register

| Risk | Treatment in this slice | Release disposition |
|---|---|---|
| Out-of-project or external effects | Operator inspects E1A and Global automation and known integrations. Current attestation covers visible Jira rules. Runtime checks constrain the designated Jira issue. | Tenant-wide side effects remain a blocker wherever scope cannot be verified. |
| Revision changes while running | User confirms the live revision before each batch. Receipt preserves the prior export hash and attestation. | Separate a recorded reference from a live version. Add explicit batch and inspection controls for larger use. |
| Setup-triggered effects | Short settle, fresh unique marker, full tracked history and last pre-edit check. Invalid seed yields a non-pass. | Cross-product effects and changes without Jira history remain unverified. |
| Duplicate or ambiguous write | Conditional durable operation claims. Never resend a claimed mutation. Reconcile exact initiating field history and identity. Ambiguous create retains a lookup label. | Test KVS conditional writes and interruption behavior on the live development installation. |
| Delayed or incomplete run | Explicit windows and checkpoints. Closing the browser pauses observations. Resume may yield inconclusive after deadline. | Reliable resumable collection and evidence across notifications, permission loss and throttling require additional validation. |
| Clean install and consent | Same existing development app, new storage scope. Deployment configuration isolates E1A identities. | Clean second-site install and new-user consent remain untested. |
| Forge frontend handshake | E2-A recorded two zero-height/handshake failures and eventually rendered in a different browser path. The Bench is a project page and needs independent live verification. | Judge-visible UI reliability remains a gate. |
| Third-party dependencies | The installed lockfile audit returned eight high and two moderate findings. High severity originates in a transitive `prosemirror-view` paste XSS advisory. Other direct advisory entries include `glob` and `minimatch`. No automatic breaking downgrade was applied. | Verify the installed affected dependency paths, fixed compatible SDK versions and the rendered Forge bundle before any release. |
| Data retention | Run receipts omit raw account IDs in the UI. Fixtures are retained for audit and no delete endpoint is used. | Define expiry, size limits, storage migration and appropriate admin access for retention. |
| Comparator bias | REST uses the same engine and automatic fixtures. Historical manual evidence remains historical. | Measure paired active effort and fresh setup before claiming savings. |

Dependency audit references: [ProseMirror advisory](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w), [glob resource limit](https://github.com/advisories/GHSA-qxr8-q827-836c), [minimatch amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249).
