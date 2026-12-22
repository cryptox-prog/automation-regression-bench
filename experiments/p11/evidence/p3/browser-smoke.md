# P3 local Chromium smoke

On 13 December 2026, headless Chromium rendered the built Bench UI using a mocked Forge list resolver. The mock used the E1A project and scenario mapping, including the scrubbed mapping cloud field used by the real list response. The project scope supplied the trusted fixture cloud ID.

The harness selected two genuine Jira exports through the file inputs. The browser computed both fingerprints and displayed the removed Review equals Accepted condition. The Pending case matched the saved direct Priority scenario. The Accepted case opened a new editable draft. The draft had no generated field assertions. The mock supplied no Jira writes, Rovo access or native page context.

A second Chromium run used the sanitized export pair and a mock comparison based on the historical E1A receipt. The compare report showed the candidate’s observed Done/Pending values and the Jira fixture link. The report marked the suggested scenario when the ordered hashes and scenario version matched. Substituting a mismatched run hash suppressed the association and showed the fingerprint mismatch.
