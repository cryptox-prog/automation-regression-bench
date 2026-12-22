# ARBP2 external MCP execution

On December 13, 2026, MCP Inspector authenticated to the Bench staging installation on `one-atlas-yeam.atlassian.net`. MCP initialization and `tools/list` passed. The OAuth screen displayed Read, Write and Search. Both Bench tools performed reads.

| Tool call | App status | Reason | Trace |
|---|---|---|---|
| `bench-discover-evidence_staging` | ok | `select_ordered_run_pair` | `b46a4a04-e153-4244-ac18-cfb3bac5a444` |
| `bench-get-comparison_staging` | ok | `comparison_retrieved` | `7a7ccf15-ac18-4336-b3da-53616efe0ff8` |
| Comparison with fabricated ordered pair | unavailable | `comparison_unavailable` | `9638c94d-f781-4e3e-9b15-ac072e14b773` |

Discovery returned the two ARBP2 runs from the same pinned suite version, with `bench-repository` provenance and `limited: false`. Comparison matched the Rovo result. E regressed from To Do in ARBP2-2 to Done in ARBP2-4. C remained an unchanged pass in ARBP2-3 and ARBP2-5. The MCP response contained history IDs 243536, 243538, 243540, 243541 and 243543. The fabricated pair returned no evidence.

Inspector displayed initialization at 07:21:46, tool listing at 07:21:47, discovery at 07:23:07, comparison at 07:23:53 and fabricated-pair testing at 07:24:28. The timestamps’ timezone is unverified.

The operator verified staging exposure Disabled, disconnected Inspector and removed the test OAuth grant. Immediate revocation of an established session was outside this test. Jira issues, automation and production were untouched. Studio execution remains pending. [Matching native Rovo receipt](arbp2-native-comparison.md)
