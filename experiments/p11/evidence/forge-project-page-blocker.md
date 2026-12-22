# Hosted P1.1 browser validation blocker

The operator opened E1A → Automation Regression Bench on the existing Jira development installation running version 6.0.0. The app remained blank after a reload and reopening from project navigation. The browser console reported:

```text
Failed to open iframe bridge TimeoutError: Handshake timeout: no response within 20000ms
```

Scenario controls did not render. No scenarios were saved, no suite was created, no execution was started and no fixture was created by this browser attempt. Mid-run reload, resume and Forge KVS claims remain unverified. The operator left the two E1A rules guarded-on. This is a frontend launch blocker. The underlying browser or host cause is unresolved.

E2-A previously encountered the same handshake symptom before a later browser run succeeded. P1.1's live standalone receipts used the filesystem journal and cannot establish Forge storage behavior.

The read-only Forge CLI development log query returned no log entries for the preceding 24 hours. That does not diagnose an iframe bootstrap or transport error. The browser result is the direct evidence for this attempt.

## Clean-profile retry

The operator reported continued blank rendering in a clean profile. The supplied failures were HTTP 404 responses for Jira preferences and user properties. The CSP message affected an image and was report-only. No failed Forge asset or iframe request was identified in the supplied excerpt. The account identifier and request URLs were omitted from this record.

P1.1 added a separate read-only Custom UI connection check. Its HTML identifies whether the static Forge frame renders before JavaScript. A click loads the official Forge Bridge and invokes a resolver that checks project browse permissions in the signed-in user's context. This probe creates no fixtures, accesses no suite records and changes no rules.

Forge lint accepted the diagnostic build and development version 6.1.0 deployed without a scope change. The connection check lives in Jira’s main Apps navigation so it can coexist with the single native project page allowed by Forge. Its hosted rendering has not been verified.

## Separate Custom UI result · 9 December 2026

Jira rendered the **Bench connection check** host heading. Neither the static HTML marker nor the button became visible. The console repeated the same 20-second iframe bridge handshake error. The operator did not invoke the diagnostic resolver. No Jira fixture or rule changed. This reproduces the launch failure on both the native UI Kit project page and the separate Custom UI global page. It does not establish whether the frame content was absent or present but hidden. The exact browser, network or hosting cause remains unknown. Atlassian’s public status page listed Forge CDN and function invocation as operational when checked. [Developer status](https://developer.status.atlassian.com/)

## Private support report draft

**Subject:** Forge development UI never becomes visible on Jira project and global pages after 20-second iframe bridge timeout

**Environment:** Jira Cloud development installation of Forge app `ari:cloud:ecosystem::app/34b87eaa-5a4a-4bab-ad83-e3a96b7b284c` on `codegeist-dev26-prana.atlassian.net`. Build 6.0.0 introduced the native project page. Build 6.1.0 added a separate static Custom UI check with the same permissions. Forge deployment and installation completed successfully.

**Reproduce:** Sign in to the site. Open E1A → **Automation Regression Bench**, then open Jira **Apps → Bench connection check**. The project page stays blank after reload and a clean-profile retry. On the global page, Jira's heading appears, but the static HTML text “Static Forge frame loaded” and the button do not become visible. The console shows `Failed to open iframe bridge TimeoutError: Handshake timeout: no response within 20000ms`. No click or resolver invocation occurred on the diagnostic page. The available developer logs for the earlier attempt were empty.

**Expected:** The diagnostic page displays its static HTML and button before any app-initiated bridge invocation.

**Question:** Can you check whether the Forge iframe document is delivered and becomes visible for the existing development installation, and where the handshake stalls? If needed, we can provide exact UTC reproduction time, browser version and request or trace IDs from a fresh attempt.

This is a draft for the private [Atlassian support form](https://support.atlassian.com/contact). No report has been submitted.

## Next diagnostic capture

In the signed-in browser, open DevTools → Network. Enable Preserve log, reload **Apps → Bench connection check** once, and inspect the **Doc** requests first. Identify the embedded Forge frame document, then inspect JS only if the document loaded. Atlassian identifies `*.cdn.prod.atlassian-dev.net` as a domain some networks must permit for Forge apps. [Atlassian app access documentation](https://support.atlassian.com/organization-administration/docs/installing-and-managing-app-access/)

Record the UTC reproduction time, failed request type, host, HTTP status or browser error and any Atlassian trace ID. Omit query strings, cookie headers, signed URLs and response payloads. If no frame document request appears, record that explicitly. A specific denial can direct the fix to the documented domain or installation access. A 404 on the frame document or app asset calls for validating the deployed resource path and installed version. If the frame and scripts return 200 with an unchanged handshake timeout, send the two reproductions and trace ID to Atlassian in a private support request.

## Custom UI reload follow-up

After a reload, the operator could see **Static Forge frame loaded** and **Browser script started**. This confirms the diagnostic HTML and entry script rendered on that attempt. The observed frame host was `1brhgyx-elehasi9h-2p7hj7zl5x--emm1ey-z6uddaydf-2gq9y33eq4.cdn.prod.atlassian-dev.net`. The HTTP status and Atlassian trace ID remain unverified. The browser console contained a 20-second handshake timeout, but the operator could not attribute it to the final reload. No signed URLs or cookies were retained.

The button action has not been reported. The next discriminating check is to click **Check Forge connection** on the working frame and capture its final message. The frame and entry script render before the click imports the Forge Bridge. If the resolver answers, the supported signed-in bridge path works on this diagnostic surface and the native Bench page remains the separate investigation. If the click stalls, the status message distinguishes bridge loading from resolver invocation. This is a read-only check.

### Signed-in diagnostic result

The operator clicked **Check Forge connection** and reported “Resolver responded. The signed-in user can browse this Jira project.” This verifies the deployed Custom UI document, entry script, Forge Bridge and its read-only resolver on the existing installation. It does not explain the earlier native startup timeout.

The Bench project page was migrated to the same supported Custom UI surface. It reuses the existing editors and forms via HTML controls and calls the existing resolver through Forge Bridge. Project context, authorization, KVS keys, Jira mutation checks and suite execution were unchanged. Local TypeScript, engine tests and static React control rendering passed. Browser verification of the migrated project page is separate from the diagnostic pass.
