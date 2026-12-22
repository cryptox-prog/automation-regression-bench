# Demo recording script

Target length 3 minutes 40 seconds. Use the actual staging UI with matching submitted-release capabilities. Record the saved runtime comparison and the separate structural example honestly. Check the release and Rovo/MCP access before recording optional segments.

| Time | Capture | Narration |
| --- | --- | --- |
| 0:00–0:22 | Jira ARBP2 rule canvas, briefly highlight Review equals Accepted and Done transition. | Jira automation governs real work. A rule can run successfully and still produce the wrong outcome. Imagine removing the review condition from a completion rule and accidentally closing a task that is still awaiting review. Automation Regression Bench helps administrators inspect a change, test the intended behavior, and review Jira evidence before promoting it. |
| 0:22–0:58 | Open Revisions and select genuine guarded and candidate exports. Show guard removal and Pending/Accepted suggestions. If using E1A, open its corresponding project and visible mapping. | Bench starts with a structural comparison of two Jira automation exports. Here we see the Review equals Accepted condition disappear. Bench identifies relevant Pending and Accepted checks. The fingerprints identify the files supplied by the operator. Unsupported configurations remain unknown. |
| 0:58–1:25 | Show editable scenario expectations, then the scenario library and suite pins. | The administrator confirms the business rule: setting Priority to Low must leave a Pending task open, while an Accepted task should reach Done. Bench saves those assertions as versioned scenarios and pins a suite so subsequent runs exercise the same test specification. |
| 1:25–1:55 | ARBP2 Runs. Open saved guarded and candidate runs, show completed results and fixture links. | For execution we use the existing ARBP2 native run evidence captured earlier. Bench creates fresh Jira Tasks, applies the initiating Priority edit and observes actual issue state and change history through Jira. The operator attests each live revision. The two completed runs used the same pinned scenario versions. |
| 1:55–2:28 | ARBP2 Compare. Show Pending regression and Accepted unchanged pass. | The comparison makes the change in business behavior visible. Under the guarded rule the Pending task stayed To Do. Under the candidate it moved to Done, violating the assertion. The Accepted task continued to pass. Manual Jira testing agreed with the four corresponding observations. |
| 2:28–2:48 | Open ARBP2-10 history, show priority edit and Automation for Jira transition. | We can open the actual Jira history to see the initiating edit and the subsequent automated status transition. The outcome is grounded in the observed fixture evidence. |
| 2:48–3:15 | Native Rovo agent opens a saved comparison, show cited issue references. | Where Rovo is enabled, Bench Regression Investigator retrieves the stored comparison and explains the observed regression using the evidence. It only reads the results under the requesting user's access. |
| 3:15–3:29 | External MCP tool discovery/retrieval showing matching evidence. If using saved P2 recording, label it. | We also expose those evidence tools through Atlassian MCP, so an authorized external client can retrieve the same recorded comparison. |
| 3:29–3:40 | Return to readable comparison and app heading. | Automation Regression Bench connects configuration review and observed native test results, helping Jira administrators decide whether a change is ready to promote. |

## Before recording

- Confirm the final staging candidate version and read-only access to the saved ARBP2 comparison. Guarded run f0ae6a45-8d7d-49c0-b02a-377ca97b58db and candidate cdf85fb2-f59c-4898-bc97-b78a81c09521.
- Original guarded ARBP2 file is unavailable. Present the E1A export comparison as a separate example, with explicit on-screen text **Structural example · E1A** and **Saved native validation · ARBP2**. Do not imply the E1A files fingerprint the ARBP2 runs. If a new restored export is used, first inspect its contents and identify its independent provenance. A fresh export may have a different hash.
- Test that Rovo can retrieve a real comparison. P2 native Rovo evidence is documented in `evidence/p2/arbp2-native-comparison.md`. If live access is unavailable, use actual prior recorded footage labelled with its date and environment or omit the segment.
- For external MCP, use existing recorded P2 evidence or separately authorized temporary exposure on the demo site and explicit OAuth consent. Use the P2 instructions. Disable the test exposure and remove the grant afterward.
- Capture gallery screenshots during these shots in high resolution. No mockup visuals, credentials, signed install URLs, account identifiers or unnecessary fixture UUIDs in the recording.
- If a browser failure disrupts capture, cut between stable screens. State that completed runs are saved results. Do not simulate a passing UI.
- Record clear narration and remove unnecessary waits. Check captions, actual links and footage. Export under five minutes and prepare the YouTube upload for user approval. The Codegeist video must be publicly accessible on YouTube.

Sources: [Official competition rules](https://codegeist2026.devpost.com/rules) · [P3 native evidence](evidence/p3/arbp2-native-acceptance-2026-12-18.md).
