# Automation Regression Bench

**Test Jira automations before they break your workflows.**

Automation Regression Bench is a Forge application that helps Jira administrators identify unintended behavioral changes in automation rules before deploying them to their working environments.

Compare automation versions, generate regression tests, execute them against native Jira automation, and investigate behavioral differences directly inside Jira.

---

## The problem

Jira Automation makes it easy to build complex workflows without writing code. However, modifying these workflows introduces a familiar software engineering problem — regression.

A small configuration change can have unexpected consequences.

- Removing a condition allows unapproved work items to reach Done.
- Changing a field value triggers an unintended downstream automation.
- Modifying a smart value produces an incorrect deadline.
- Updating conditional logic breaks an existing business process.

Administrators often rely on manual testing, audit logs and their knowledge of existing workflows to detect these problems.

Automation Regression Bench brings structured regression testing to Jira Automation.

## How it works

```mermaid
flowchart LR
    A[Original automation] --> C[Configuration analysis]
    B[Modified automation] --> C
    C --> D[Suggested test cases]
    D --> E[Test plan]
    E --> F[Original execution]
    F --> G[Modified execution]
    G --> H[Behavioral comparison]
    H --> I[Change review]
    I --> J[Recovery verification]
```

1. Import the original and modified Jira automation exports.
2. Analyze configuration changes and potential dependencies.
3. Generate relevant test cases and review business expectations.
4. Prepare an isolated Jira test environment.
5. Execute the original automation against controlled work items.
6. Activate the modified automation and repeat the tests.
7. Compare observed outcomes and investigate regressions.
8. Restore or correct the automation and verify recovery.

The application observes actual Jira behavior during native execution. Configuration analysis helps determine what to test.

---

## Key features

### Automation version comparison

Import native Jira automation JSON exports and identify meaningful configuration changes.

- Added and removed conditions
- Modified field assignments
- Trigger changes
- Conditional execution paths
- Potential cross-rule dependencies
- Unsupported configuration elements

### Intelligent test generation

Generate test cases based on automation configuration, changed conditions and relevant input combinations.

Supported strategies include:

- Positive and negative execution paths
- Condition boundary cases
- Trigger-specific scenarios
- Cross-rule interaction scenarios
- Focused regression coverage
- Configurable test budgets

Users can review, edit, remove and reorder generated tests before execution.

### Business expectations

A configuration change does not necessarily indicate a regression.

Automation Regression Bench allows users to review suggested business expectations and specify which outcomes are required.

This helps distinguish intentional behavior changes from unintended regressions.

### Native Jira execution

Execute regression tests using real Jira work items in an isolated test environment.

The application can observe:

- Field changes
- Workflow transitions
- Conditional automation behavior
- Downstream rule interactions
- Dynamic smart-value outcomes
- Execution history and resulting work item state

Original and modified executions use separate work items to reduce interference between runs.

### Regression investigation

Compare execution results and investigate how behavior changed.

- Side-by-side outcome comparisons
- Individual test outcomes
- Execution timelines
- Configuration differences
- Expected and observed behavior
- Regression and recovery evidence
- Downloadable Markdown change reviews

### Test environment management

Prepare and inspect a Jira project before executing tests.

- Project compatibility checks
- Work type discovery
- Available field inspection
- Workflow status discovery
- Dedicated test project creation
- Environment reset and cleanup controls

Manual checks remain necessary for automation isolation, notifications, permissions and external integrations.

### Rovo and MCP integration

Automation Regression Bench includes an investigation agent and read-only tools for accessing recorded regression evidence.

Authorized users can investigate completed comparisons through compatible AI assistants.

Available capabilities include:

- Discovering recorded regression comparisons
- Retrieving completed comparison evidence
- Investigating changed outcomes
- Reviewing regression and recovery results

The core application works independently of Rovo.

---

## Try the application

### Installation

[**Install Automation Regression Bench**](YOUR_FORGE_INSTALLATION_LINK)

A Jira site administrator is required to install the application.

1. Open the installation link.
2. Select **Get app**.
3. Choose your Jira site.
4. Review the requested permissions.
5. Select **Install**.
6. Open a Jira software project.
7. Navigate to **Automation Regression Bench** in the project navigation.

### Quick start — Sample investigation

Explore the application without configuring automation rules or creating test work items.

1. Open **Overview**.
2. Select **Try sample investigation**.
3. Review the **Original** behavior.
4. Continue to **Regression**.
5. Inspect the changed outcome.
6. Continue to **Recovery**.
7. Export the change review.

The sample investigation uses recorded execution evidence and does not modify your Jira project.

### Running your own regression test

For native execution, use a dedicated, disposable Jira test project.

1. Export your original automation configuration from Jira.
2. Apply the proposed modification and export the modified configuration.
3. Restore the original configuration.
4. Import both exports into **Automation Versions**.
5. Review the generated **Test Cases**.
6. Create a **Test Plan**.
7. Verify compatibility under **Test Environment**.
8. Execute the original tests.
9. Activate the modified automation when prompted.
10. Execute the modified tests.
11. Review the comparison under **Results**.

Automation activation and restoration remain under administrator control.

---

## Example regression

Consider two interacting Jira automation rules.

### Original configuration

**Rule 1**

When the Due date changes, set Priority to Low.

**Rule 2**

When Priority changes to Low, transition the work item to Done only if Review is Accepted.

### Modified configuration

The Review condition is accidentally removed from Rule 2.

### Observed behavior

| Scenario | Original | Modified | Restored |
|---|---|---|---|
| Review pending | To Do | Done | To Do |
| Review accepted | Done | Done | Done |

### Result

| Metric | Regression | Recovery |
|---|---:|---:|
| Test cases compared | 2 | 2 |
| Regressions | 1 | 0 |
| Unchanged outcomes | 1 | 2 |

The modified automation allows a work item to bypass its required review.

Automation Regression Bench identifies the changed behavior and verifies that restoring the original condition resolves the regression.

---

## Application sections

| Section | Purpose |
|---|---|
| **Overview** | Workspace summary, environment status and sample investigation |
| **Automation Versions** | Import, manage and compare automation configurations |
| **Test Cases** | Generate and customize regression scenarios |
| **Test Plans** | Organize tests and define business expectations |
| **Test Execution** | Execute original and modified automation tests |
| **Results** | Investigate behavioral differences and export evidence |
| **Test Environment** | Configure and inspect the isolated Jira environment |

---

## Architecture

```mermaid
flowchart TB
    User[Jira administrator]

    subgraph Forge[Atlassian Forge]
        UI[Custom UI - React]
        Resolver[Forge resolvers]
        Analyzer[Configuration analyzer]
        Generator[Test generator]
        Worker[Asynchronous execution worker]
        Comparator[Behavioral comparison engine]
        Storage[(Forge KVS)]
        Agent[Rovo investigation agent]
        MCP[Read-only MCP tools]
    end

    subgraph Jira[Jira Cloud]
        API[Jira REST APIs]
        Project[Isolated test project]
        Automation[Native Jira Automation]
        History[Work item history]
    end

    User --> UI
    UI --> Resolver
    Resolver --> Analyzer
    Analyzer --> Generator
    Resolver --> Worker
    Worker --> API
    API --> Project
    Project --> Automation
    Automation --> History
    History --> API
    API --> Comparator
    Comparator --> Storage
    Resolver <--> Storage
    Agent --> MCP
    MCP --> Storage
    Comparator --> UI
```

### Technology stack

| Component | Technology |
|---|---|
| Application platform | Atlassian Forge |
| Frontend | React, TypeScript, Forge Custom UI |
| Backend | TypeScript, Node.js 24 |
| Application storage | Forge Key-Value Store |
| Background execution | Forge Async Events |
| Jira integration | Jira Cloud REST APIs |
| Automation execution | Native Jira Automation |
| AI integration | Atlassian Rovo |
| External agent integration | Model Context Protocol (MCP) |
| Testing | Node.js Test Runner |
| Bundling | Webpack |

---

## Native validation

The application has been exercised against multiple Jira automation configurations.

| Automation scenario | Capability exercised |
|---|---|
| Review-dependent workflow transition | Condition removal and regression detection |
| Interacting automation rules | Cross-rule execution and downstream effects |
| Start date change with priority condition | Conditional field assignment |
| Modified deadline assignment | Literal field-value regression |
| Dynamic deadline routing | IF/ELSE branching and smart-value outcomes |
| Restored automation configuration | Independent recovery verification |

Additional validation includes:

- Automated unit and integration tests
- Offline configuration mutation testing
- Hosted Jira application walkthroughs
- Independent Jira Free installation
- External coding-agent MCP investigation
- Recorded regression and recovery evidence

The included automated test suite contains 55 passing tests at the time of submission.

---

## Development setup

### Prerequisites

- Node.js 24
- npm
- Atlassian developer account
- Forge CLI
- Jira Cloud development site
- Jira administrator access for environment management

### Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd YOUR_REPOSITORY_NAME
```

### Install dependencies

```bash
npm ci
```

### Install the Forge CLI

```bash
npm install -g @forge/cli
```

### Authenticate with Forge

```bash
forge login
```

### Register an independent application

If deploying your own copy, register a new Forge application.

```bash
forge register
```

The repository manifest references the original application ID. Independent deployments should use their own registered application.

### Run validation

```bash
npm run typecheck
npm test
npm run benchmark
```

### Build the frontend

```bash
npm run build:ui
```

### Validate the Forge manifest

```bash
forge lint
```

### Deploy to development

```bash
forge deploy --environment development
```

### Install on a Jira development site

```bash
forge install \
  --environment development \
  --product jira \
  --site YOUR_SITE.atlassian.net
```

---

## Available scripts

| Command | Description |
|---|---|
| `npm run typecheck` | Validate TypeScript types |
| `npm test` | Run automated tests and smoke checks |
| `npm run benchmark` | Run offline configuration mutation tests |
| `npm run build:ui` | Build the Forge Custom UI resources |
| `npm run build:rest` | Compile the standalone testing utilities |
| `forge lint` | Validate the Forge application |
| `forge deploy` | Deploy the application |
| `forge install` | Install the application on an Atlassian site |

---

## Repository structure

```text
.
├── config/                 Test environment configurations
├── evidence/               Sanitized fixtures and validation evidence
├── resources/              Rovo agent resources
├── scripts/                Build and testing utilities
├── src/                    Application source code
│   ├── guided.tsx          Main application interface
│   ├── bench.ts            Forge backend
│   ├── engine.ts           Execution engine
│   ├── workflow.ts         Automation analysis and test generation
│   ├── comparison.ts       Behavioral comparison
│   ├── authorization.ts    Permission enforcement
│   ├── evidence-read.ts    Investigation evidence access
│   ├── sample.ts           Sample investigation
│   └── ...
├── static/                 Forge Custom UI resources
├── tests/                  Automated tests
├── manifest.yml            Forge application manifest
├── package.json            Dependencies and scripts
├── package-lock.json       Locked dependency versions
└── README.md               Project documentation
```

---

## Permissions

Automation Regression Bench requests the following Forge scopes.

| Scope | Purpose |
|---|---|
| `read:jira-work` | Read project metadata, work items and execution history |
| `write:jira-work` | Create and update controlled test work items |
| `read:jira-user` | Resolve relevant Jira user information |
| `manage:jira-configuration` | Support dedicated test project management |
| `storage:app` | Store application configuration and regression evidence |
| `report:personal-data` | Support Atlassian personal data reporting requirements |

---

## Security and privacy

- Application data is stored using Forge-hosted storage.
- Backend authorization controls protect application operations.
- Investigation tools expose read-only regression evidence.
- Test execution requires an explicitly selected environment.
- Native Jira automation activation remains administrator-controlled.
- Credentials and private development exports are excluded from the repository.
- Recorded sample investigations do not create Jira work items.

### Safe testing practices

Before executing native tests:

- Use a dedicated test project.
- Inspect applicable global and multi-project automation rules.
- Verify automation actor permissions.
- Check outgoing webhooks and third-party integrations.
- Isolate notifications and external side effects.
- Review imported automation exports for sensitive information.

Native execution creates and modifies real Jira work items. Administrators should verify that the selected environment is safe for testing.

---

## Current limitations

Automation Regression Bench focuses on supported Jira automation configurations and observable execution outcomes.

- Generated tests provide targeted coverage rather than exhaustive input combinations.
- Arbitrary smart values and complex automation structures may require additional user-defined scenarios.
- Some automation components cannot be fully analyzed statically.
- Native execution depends on Jira Automation availability, permissions and processing latency.
- External side effects cannot always be independently verified through Jira work item history.
- Business requirements require human review and approval.
- Automation configuration activation and restoration are performed by the administrator.

A successful comparison establishes that the tested expectations were satisfied. Untested execution paths may still contain regressions.

---

## Future improvements

- Broader automation component coverage
- Additional smart-value and branching scenarios
- Expanded dependency discovery
- Historical regression trend analysis
- Reusable regression test libraries
- Additional CI/CD and external agent integrations

---

## Submission resources

| Resource | Link |
|---|---|
| Forge installation | [Install application](YOUR_FORGE_INSTALLATION_LINK) |
| Demo video | [Watch demonstration](YOUR_DEMO_VIDEO_LINK) |
| Source code | [GitHub repository](YOUR_REPOSITORY_URL) |
| Demo walkthrough | [DEMO.md](DEMO.md) |
| Application walkthrough | [WALKTHROUGH.md](WALKTHROUGH.md) |

---

## Author

**Pranav Mudgil**

Built with Atlassian Forge for Codegeist 2026.

---

**Change your automation with confidence. Test the behavior before the change reaches your users.**
