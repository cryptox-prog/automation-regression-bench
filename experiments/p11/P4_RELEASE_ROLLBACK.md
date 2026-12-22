# Final release and rollback

## Preserved source

- Verified production P1.2 3.0.0: [archive](evidence/p2/rollback/p11-production-3.0.0.tar.gz) and [checksum](evidence/p2/rollback/SHA256SUMS).
- Native-tested staging 3.1.0: [reconstructed source](evidence/p4/p11-staging-3.1.0-source.tar.gz). The reconstruction reverses the later presentation-only changes and rebuilt every UI asset to the original recorded checksums. [Rebuild](evidence/p4/p3-3.1.0-rebuild.log).
- Final staging 3.2.0: [candidate source](evidence/p4/p11-final-candidate-source.tar.gz), [checksum](evidence/p4/SHA256SUMS), [UI hashes](evidence/p4/candidate-ui.sha256). This is the source used for the clean build and staging deployment.

## Reproduce the accepted candidate

Verify the archive checksum. Extract into a clean directory named p11 in an isolated experiments-layout workspace. Copy the test fixtures from the existing neighbouring p10 and e1a directories and p11/evidence/e1a-discovery.json and forge-hosted-revision-comparison.json. Use Node 24.23.0 and npm 11.21.3. Run:

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
npm run build:ui
sha256sum -c /path/to/evidence/p4/candidate-ui.sha256
forge lint --environment production --non-interactive
```

Use Forge credentials for the existing app without copying credentials into the artifact. For deployment include only manifest, source, package files, TypeScript config, investigator resource, and built static resources, with locked dependencies available. Keep test fixtures, evidence and exports outside the release tree.

After explicit production approval, deploy with `forge deploy --environment production --non-interactive`. If Forge requires a major-version approval, confirm the scope change and approval before adding `--approve MAJOR_VERSION_RULE`. Record the returned version, distribution status and independent installation results. Keep the Jira-only sharing link and app ID. A new major requires site admin consent. Minor revisions automatically reach the installed major. [Forge versions](https://developer.atlassian.com/platform/forge/versions/)

## Recovery

If a staged minor introduces a regression, rebuild the prior 3.1.0 snapshot and confirm its UI hashes before authorizing a new deployment to staging. Preserve the installed app and KVS. To recover earlier production, verify the P1.2 archive and rebuild in isolation using its established instructions. An authorized production recovery deployment creates a new version. Check its major classification first. If the manifest's scope removal would create another major, the affected administrator must approve that upgrade. Keep existing storage and avoid uninstall/reinstall as a routine rollback. Inspect the actual installed version and test the project connection, saved data and independent link after recovery.

Production deployment and any actual rollback require explicit authorization. The retained snapshots and prior tested rebuild establish source recovery; no new production deployment has been performed in P4.
