# ARBP2 native acceptance, 18 December 2026

Source is the consolidated signed-in browser operator receipt. It supersedes the earlier partial walkthrough. Staging 3.1.0 recovered on the existing installation, with the original P2 comparison preserved. The offboarding rule requires the Employee offboarding request type and remained enabled. The test Tasks had no JSM request type identified. Both relevant transition properties had previously been verified as localization titles.

## Observed results

Every case started To Do with Medium Priority. Direct Priority edit set Low, and Review remained at its initial value. All eight fresh fixtures were preserved.

| Revision | Method | Review | Issue | Expected status | Observed status | Result |
| --- | --- | --- | --- | --- | --- | --- |
| Guarded | Manual | Pending | ARBP2-6 | To Do | To Do | Pass |
| Guarded | Manual | Accepted | ARBP2-7 | Done | Done | Pass |
| Guarded | Bench | Pending | ARBP2-8 | To Do | To Do | Pass |
| Guarded | Bench | Accepted | ARBP2-9 | Done | Done | Pass |
| Candidate | Bench | Pending | ARBP2-10 | To Do | Done | Assertion failure |
| Candidate | Bench | Accepted | ARBP2-11 | Done | Done | Pass |
| Candidate | Manual | Pending | ARBP2-12 | To Do | Done | Assertion failure |
| Candidate | Manual | Accepted | ARBP2-13 | Done | Done | Pass |

Bench reported a forbidden changelog change in the Pending candidate. Comparison classified it as observed regression and Accepted as unchanged pass, with zero unresolved outcomes. Manual testing matched all four corresponding outcomes. Candidate Jira histories attribute the status transition to Automation for Jira after the initiating Priority edit. The individual Jira issue and History requests returned HTTP 200 for all four Bench scenarios.

## Saved reference IDs

| Reference | Value |
| --- | --- |
| Suite title | P3 Direct Priority Regression |
| Suite ID | 3bce4db7-bef6-4e84-b601-8bb6ca1c895d |
| Pinned suite version | 94faf713-d70a-4717-a7d2-72cafd045903 |
| Pending scenario pin | c51ec25c-71fe-4c49-b83a-7a780776b938 |
| Accepted scenario pin | 07ef2926-53f3-4c5b-80b6-40b43b883d16 |
| Guarded suite run | f0ae6a45-8d7d-49c0-b02a-377ca97b58db |
| Candidate suite run | cdf85fb2-f59c-4898-bc97-b78a81c09521 |
| ARBP2-8 child | 8da01cf6-8f1f-4208-9728-c38b2bb15890 |
| ARBP2-9 child | f84c7268-17e7-45cd-b03d-214ef2db3115 |
| ARBP2-10 child | e219e136-36f9-4725-a08d-dd959e1e2615 |
| ARBP2-11 child | c4276cec-0403-49d7-9b06-a5cd7f1ff328 |

## Export references and restoration

Guarded SHA-256: `0b52273979d0b40357b11bd7d9b04576421e93c511630b76cbbb5a34b1e245d6`

Candidate SHA-256: `b9b78161d449557faa11fba8e5d11bd1b7cda49ebc5cda3f4d9ddd515c25f892`

Operator verified both hashes against the corresponding saved runs. Local verification independently matched the candidate file in Downloads and found an enabled rule with a Priority condition and Done transition, with the Review condition absent. The original guarded file was deleted and is unavailable. The full published canvas was verified before removal and after restoration. The consolidated receipt's candidate diagram text includes the Review condition, but its narrative, surviving candidate export and native observations establish the stated omission. Exact paired import and configuration-to-runtime association in Revisions remain unverified.

The operator restored and verified the published Review equals Accepted guard at 14:25:24 UTC (19:55:24 IST). R2 was enabled with the original trigger, Priority condition and Done action intact. Actor, scope and allow-other-automation settings were reported unchanged and had been verified in preflight. No temporary permission or global offboarding change was made.

## Timing

Bench suite elapsed times were 196.29 s guarded and 137.93 s candidate. Edit-to-capture intervals were 64.71 s Pending and 65.10 s Accepted guarded, and 6.78 s Pending and 64.82 s Accepted candidate. Configured observation window was 60 s and timeout 90 s. Candidate native transition latencies from Jira History were 1.670 s manual Pending, 1.539 s manual Accepted, 1.802 s Bench Pending and 1.422 s Bench Accepted. Manual guarded edit-to-final-history checks took 219.5 s and 183.5 s, including browser interruption and inspection delays. Operator active time, consistent manual elapsed time, setup effort, action counts and evidence collection time were not reliably measured. The paired exercise establishes functional agreement and leaves quantitative productivity impact unmeasured.
