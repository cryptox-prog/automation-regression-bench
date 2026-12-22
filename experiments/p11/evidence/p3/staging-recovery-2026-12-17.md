# ARBP2 staging recovery on 17 December 2026

The signed-in browser operator verified installed staging 3.1.0 under the registered app name e01-platform-probe. The local Forge CLI authenticated using the workspace credentials and independently listed one-atlas-yeam staging on major 3 as up to date. The staging log query for the preceding 24 hours returned no application log lines. The CLI query covers staging across sites. The browser operator also reported no matching logs in a site-filtered console query.

The project page creates the Forge iframe, then the browser reports a 20-second bridge handshake timeout, an IndexedDB timeout and fetch or WRM errors. The receipt gives no HTTP status for the iframe document or assets. The older development receipt records a similar intermittent failure across the project page and global connection check. This establishes a reproduction opportunity with the existing global diagnostic page before attempting an installation change. [Prior diagnostic](../forge-project-page-blocker.md)

The local build checksum check matched both deployed vendor chunks, HTML and CSS, and all recorded connection-check resources. The local Bench main.js differs from the staging 3.1.0 receipt because the workspace has subsequent UI changes. This compares local artifacts to recorded deployment checksums. It does not verify the HTTP response served to the browser.

The exact historical P2 ordered comparison references are available in [the native comparison receipt](../p2/arbp2-native-comparison.md). No uninstall, deployment, fixture creation or rule changes occurred during this recovery pass. R2's guard remains present per the signed-in browser receipt.

## Browser follow-up on 18 December 2026

Bench recovered on the existing installation. The Forge connection check reported that the signed-in user could access Jira, Revisions loaded, and the original P2 comparison and Jira evidence remained accessible. The published R2 guard was intact. Fresh testing stopped because the global offboarding flow could not be loaded for current inspection. The P2 scope assessment previously recorded an Employee offboarding request-type condition and an Assets deactivation action. Verify the current condition or temporarily disable the specific flow on the disposable site and verify the changed state before testing. The browser follow-up generated no new P3 runs or timings.
