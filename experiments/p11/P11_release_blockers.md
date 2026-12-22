# P1.1 release blockers

| Area | Evidence | Release gate |
|---|---|---|
| Hosted suite and durable Forge storage | Deterministic engine and claims passed local tests. Standalone native execution exercises Jira with a file journal. | Capture hosted KVS reopen and queued cancellation. |
| Clean separate-site install | Only the existing development install is authorized. Onboarding was tested against live E1A metadata. | Verify a clean second install, current app permissions and a fresh hosted suite when separately authorized. |
| Rule safety | The operator verified the guarded E1A project and Global inventories. Individual Jira permissions do not contain all native rule effects. | Confirm applicable rules and side effects for every real run. |
| Adoption | P1.0 established no-code authoring and REST parity. P1.1 adds suite versioning and review. | Measure comparative active operator time and setup before claiming advantage. |
| Dependencies | The inherited audit listed eight high and two moderate package findings. | Verify a patched dependency set for Forge bundling and the hosted frontend. |
| Frontend reliability | The P1.0 project page worked after E2-A's issue-panel handshake failures. The P1.1 project page stayed blank after reload and logged a 20-second iframe handshake timeout. | The Custom UI diagnostic recovered on reload and its signed-in resolver passed. Bench 6.2.0 uses Custom UI. Hosted project-page loading and suite recovery still need verification. |
| Retention | Archived versions and receipts remain available. Library browsing is bounded. | Add continuation and storage retention controls before wider adoption. |

## Dependency paths and fixes

- `prosemirror-view` 1.41.5/1.41.7 is pulled by Forge Bridge → Atlaskit ADF schema/editor modules and Forge React → ADF utils/Forge React types → editor ProseMirror. The high-severity advisory requires pasting attacker-supplied HTML into an affected editor. Bench uses literal fields and read-only JSON output. No affected paste path or exploit was verified. The patched release is 1.42.3. Prefer a compatible package update or verify an override against the Forge bundle and UI. [ProseMirror advisory](https://github.com/advisories/GHSA-c8x8-7fp4-3x9w)
- `glob` 13.0.7 and `minimatch` 10.2.6 enter via Forge API/Bridge → `@forge/manifest`. Reported conditions involve filesystem pattern or ignore processing. The Bench does not accept glob paths. No exploit was verified. Patched glob is 14.0.6, and the later minimatch advisory requires above 11.0.7. These are major changes for the manifest dependency subtree and need compatibility checks. [Glob resource advisory](https://github.com/advisories/GHSA-qxr8-q827-836c) · [Glob ignore advisory](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) · [Minimatch advisory](https://github.com/advisories/GHSA-c859-jr93-m5j4)

An isolated dependency install using prosemirror-view 1.42.3, glob 14.0.6 and minimatch 11.0.10 reported zero production dependency advisories and passed TypeScript checks. This gives a concrete upgrade candidate. The installed 6.0.0 build still uses the inherited lockfile. Forge bundling and native editor rendering have not been verified with the overrides, and npm advisory output does not prove the absence of vulnerabilities. [Override validation](evidence/dependency-candidate.json)
