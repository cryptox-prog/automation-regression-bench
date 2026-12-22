# Codegeist 2026 submission draft

## Project overview

**Project name** — Automation Regression Bench

**Tagline** — Test Jira automation changes against real work items and catch behavioral regressions before promotion.

**Category** — Apps for Software Teams

**Built with** — Atlassian Forge, Jira Cloud, Jira Automation, Rovo, Atlassian MCP, TypeScript, React, Forge KVS, Webpack.

## Project story

### Inspiration

Jira automation is business logic. Software teams use rules to move work between statuses, enforce review policies and coordinate downstream actions. When an administrator makes a small change to a rule, an automation audit log may still record successful execution even though the business outcome is wrong.

We wanted to give Jira administrators the equivalent of a regression test for changes to the automation that governs their team's work.

### What it does

Automation Regression Bench helps administrators review supported Jira automation changes, identify potentially relevant tests, execute those tests on real Jira Tasks, and compare observed behavior across two revisions.

Import two automation JSON exports to see structural changes in supported rules. The app suggests relevant saved scenarios and highlights possible missing coverage. Administrators review and author the actual business expectations, then save a versioned scenario suite.

Bench uses the Jira API to create disposable fixtures, perform the defined initiating edits, and record issue state and change history. The same pinned suite can be run against two operator-attested live revisions. The comparison highlights behavioral regressions, improvements, unchanged outcomes and inconclusive cases, with links to the actual Jira evidence.

Where Rovo is available, Bench Regression Investigator can retrieve and explain recorded comparison evidence. The same read-only evidence tools are exposed through Atlassian MCP.

### How it works

1. Designate a disposable Jira project and map its Task fields, issue statuses and automation actor.
2. Review supported changes using the guarded and candidate exports. Bench computes SHA-256 fingerprints in the browser and suggests potentially relevant scenarios.
3. Confirm the intended behavior and save the exact scenario versions in a suite.
4. Execute the pinned suite against both live revisions after confirming the rule scope and revision.
5. Compare outcomes, inspect Jira History, and investigate the saved evidence with Rovo.

For example, our test rule transitions a Task to Done when Priority becomes Low and Review is Accepted. Removing the Review condition can turn a Pending task into a completed task. In our staging validation, the guarded Pending scenario stayed To Do, the candidate transitioned to Done, and the Accepted scenario continued to pass. An independent manual Jira run agreed on all four corresponding outcomes. Jira History identified the automation actor that performed the unexpected transition.

### How we built it

We built a Forge application with a project page, React Custom UI and Forge resolvers. Versioned scenarios, suite pins and evidence receipts live in Forge storage. Short resolver invocations advance a recoverable execution lifecycle while Jira's actual automation applies the effects. A browser-side analyzer compares supported exported rule structures without exporting the raw configuration to an AI service.

The Forge Rovo agent and app-owned MCP tools use the same bounded evidence retrieval implementation. They resolve a requested saved comparison and return recorded expectations, observed outcomes, and issue-history references under the requesting user's Jira permissions and the app's ownership controls.

### Challenges

Jira automation is asynchronous, and exporting the latest rule does not independently establish its published live revision. We designed around observed state and change history, version pins, explicit operator attestation, bounded observation windows and explicit uncertainty. We also accounted for fixture creation, interrupted runs, duplicate requests, preview integration constraints and Forge iframe reliability.

### Accomplishments

- Real native testing detected the introduced review-guard regression while the positive control stayed correct.
- The same pinned suite was reused across both rule revisions, with zero unresolved scenarios in the final comparison.
- Manual Jira tests independently agreed with Bench on the corresponding results.
- Native Rovo and app-owned MCP retrieved a saved comparison from the staging app.
- The analyzer recognizes supported field conditions, triggers and actions and suggests coverage, with unsupported constructs surfaced as unknown.

### What we learned

A static rule diff can identify a change worth testing. Actual Jira issue state and history establish the observed behavior within the test window. Combining both gives administrators a clearer basis for a human promotion decision.

### What's next

Broader supported Jira rule structures, more scenario coverage templates, controlled measurements of administration effort, and improved onboarding for additional project and workflow configurations.

## Installation and supported scope

Use the verified production installation link and final judge setup instructions below. Select Jira Cloud with Automation available. Rovo features depend on a supported plan and access. External MCP requires site administrator exposure and client consent.

The supported structural analysis is bounded to the documented rule types. Live revision identity is operator-attested and the outcome applies to the tested fixture, scenario and observation window. Raw export files stay in the browser. Bench does not provide a comprehensive automation simulator or automatic promotion approval.

## Bonus write-ups

**Best Agents:** Bench Regression Investigator uses `rovo:agent` and the two read-only actions for discovering saved runs and retrieving an exact saved comparison. Staging verification retrieved the real P2 ARBP2 comparison and cited Jira history using its native Rovo tool.

**Best app with Atlassian MCP:** The `rovo:mcp` module exposes the same two app-owned evidence actions through Atlassian MCP. The external MCP client discovered the tools and retrieved the real P2 comparison with matching regression evidence. The tools returned unavailable for a fabricated run pair. The site admin must enable exposure and the client must consent. Both bonus write-ups are conditional on those modules being present in the final judge release.

## Fields and media to complete before submitting

| Field | Value or action |
| --- | --- |
| Team members | Confirm actual entrants in Devpost |
| Try it out / installation URL | Paste the independently tested production share link |
| Judge setup | Attach or link the final judge setup instructions |
| Video | Paste the public YouTube URL after recording and approval |
| Gallery thumbnail | Actual comparison screenshot cropped to 3:2 |
| Gallery screenshots | Revisions guard removal, suggested coverage, pinned scenario, observed comparison, Jira History, Rovo response |
| Category / bonuses | Software Teams; select Agent and MCP where offered and supported by final release |
| Custom required fields | Check signed-in Codegeist form; complete truthfully |

Verify all screenshots depict actual application screens and omit private account information. The signed-in event-specific form has not been inspected. Public [Devpost field guidance](https://help.devpost.com/article/126-know-your-submission-steps) and the [Codegeist rules](https://codegeist2026.devpost.com/rules) establish this draft's structure. The competition allows up to one Grand Prize and one Bonus award per entry.

**Release condition:** This draft describes the integrated staging candidate. Publish it only once the final production installation offers the advertised features. Update the scope and bonus text if the production release differs.
