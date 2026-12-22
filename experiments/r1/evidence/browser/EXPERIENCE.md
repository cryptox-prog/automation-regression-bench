# Automation Regression Bench · Local browser verification

These are Chromium screenshots from the compiled interface with a local test bridge. Jira authentication and hosted clipboard permissions were unavailable. Test execution uses synthetic work items. The sample uses the six recorded Jira histories. An intentionally long version name exercises wrapping.

| View | Narrow | Project width | Desktop |
| --- | --- | --- | --- |
| Overview | [380 px](380-overview.png) | [920 px](920-overview.png) | [1120 px](1120-overview.png) |
| Automation Versions | [380 px](380-versions.png) | [920 px](920-versions.png) | [1120 px](1120-versions.png) |
| Version editor | [380 px](380-editor.png) | [920 px](920-editor.png) | [1120 px](1120-editor.png) |
| Branch editor | [380 px](380-branch.png) | [920 px](920-branch.png) | [1120 px](1120-branch.png) |
| Pairwise inputs | [380 px](380-pairwise.png) | [920 px](920-pairwise.png) | [1120 px](1120-pairwise.png) |
| Test Cases | [380 px](380-scenarios.png) | [920 px](920-scenarios.png) | [1120 px](1120-scenarios.png) |
| Test Plans | [380 px](380-suites.png) | [920 px](920-suites.png) | [1120 px](1120-suites.png) |
| Test Execution | [380 px](380-runs.png) | [920 px](920-runs.png) | [1120 px](1120-runs.png) |
| Results | [380 px](380-results.png) | [920 px](920-results.png) | [1120 px](1120-results.png) |
| Recovery results | [380 px](380-recovery.png) | [920 px](920-recovery.png) | [1120 px](1120-recovery.png) |
| Sample original | [380 px](380-sample-original.png) | [920 px](920-sample-original.png) | [1120 px](1120-sample-original.png) |
| Sample regression | [380 px](380-sample.png) | [920 px](920-sample.png) | [1120 px](1120-sample.png) |
| Sample evidence | [380 px](380-history.png) | [920 px](920-history.png) | [1120 px](1120-history.png) |
| Sample recovery | [380 px](380-sample-recovery.png) | [920 px](920-sample-recovery.png) | [1120 px](1120-sample-recovery.png) |

The project tests use a 650 px high viewport and capture full pages. An additional local 920 × 600 iframe covers loading, [denied access](frame-access.png) and [an invalid export](frame-unsupported.png). The [standalone entry](1120-global.png) was tested without a live bridge.

The browser test checked the complete timeline copy for both work items while groups were collapsed, the investigation copy for the review section, the report download for an issue link and the recovery comparison. The clipboard stub records text locally. Verify Jira’s embedded clipboard support and the manual fallback during the hosted walkthrough.
