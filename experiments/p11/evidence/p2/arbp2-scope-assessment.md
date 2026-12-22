# **ARBP2 — read-only safety assessment**

**Verdict: conditional suitability, with automation-isolation risks.** A new ordinary Jira software project named **Bench P2 (**`ARBP2`**)** appears feasible, provided its fixtures are isolated Tasks using a deliberately selected workflow. I could not certify that its events would never trigger global automation.

## **1. Inventory coverage**

I inspected all ten pages of the global **All flows** inventory on `one-atlas-yeam.atlassian.net`.

Inventory entries

# **196**

Enabled global rules inspected

# **10**

Enabled multi-project rules inspected

# **11**

All 21 enabled global and multi-project rule definitions were inspected in view-only mode.

## **2. Potential effects on Bench fixtures**

| Event                                    | Finding                                                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Project creation                         | No inspected global or multi-project rule uses a project creation trigger.                                 |
| Task creation                            | An enabled global creation rule can evaluate the event.                                                    |
| Priority, Review, Due date or Team edits | No inspected rule uses an ordinary work-item update or field-change trigger.                               |
| Transition to Done                       | Global and multi-project transition rules could evaluate the event.                                        |
| Transition to Resolved                   | A global rule can transition the issue's subtasks.                                                         |
| Adding comments                          | Two rules process comments and can affect linked work items.                                               |
| Assets updates                           | Two global rules react to Assets object updates, with potential procurement, Facilities and Slack effects. |

## **3. Enabled global rules**

| Rule                                             | Trigger and condition                                                         | Actions and potential effects                                                                  |
| ------------------------------------------------ | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| HR Employee Offboarding -3                       | Transition to Final Review or Done. Request type equals Employee offboarding. | Deactivates an Assets record.                                                                  |
| HR Employee Onboarding -2                        | Open → Implementing. Employee onboarding request.                             | Assets lookup, edits Due date and employee/equipment fields, transitions to In Progress.       |
| HR Employee Onboarding -3                        | Implementing → In Progress. Employee onboarding request.                      | Creates and links requests in IT Support, Facilities and Security Operations.                  |
| HR Employee Onboarding -4                        | Transition to Final Review. Employee onboarding request.                      | Activates an Assets record and updates employee assets.                                        |
| HR Employee Transfer -1                          | **Work item created.** Request type equals Employee Transfer.                 | Creates subtasks and IT Support requests, adds comments, edits fields and sends a web request. |
| INV Reorder Laptops                              | Laptop Assets object updated and restock conditions met.                      | Creates an Inventory Management request.                                                       |
| ITE Pickup New Laptop                            | Laptop Assets object updated to Ready for Pickup.                             | Creates Facilities request and sends Slack webhook message.                                    |
| ITS ALL — Clean up Tasks when Parent is Resolved | Transition to Resolved. Subtasks whose status differs from Done.              | Transitions subtasks to Done.                                                                  |
| JWM Order update to linked JSM issues            | All comments. Issue type equals Order and linked-request conditions.          | Propagates comments to linked work items.                                                      |
| User Story Readiness Checker                     | Manual trigger.                                                               | Runs an AI readiness assessment and adds a comment.                                            |

The **Employee Transfer** rule is the principal issue-creation concern. An ordinary Task without a JSM request type should fail its condition, but the global trigger can still evaluate the creation event.

The **ITS subtask cleanup** rule contains no visible project or issue-type restriction in its definition. Avoiding `Resolved` and subtasks eliminates the identified action path for the intended fixture.

## **4. Enabled multi-project rules**

| Rules                                    | Trigger and conditions                                                    | Potential effects                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| ENGS On Pending; Request Enhancement -3  | Transition to Pending, with project, request-type or Assets conditions    | Creates a story in a dynamically selected development project and links it.   |
| ENGS Report Bug/Request Enhancement -4   | Transition to Done, linked work items of specified request types          | Transitions and comments on linked support tickets.                           |
| ENGS Request for Infrastructure          | Creation of an infrastructure request                                     | Approval, field changes, comments, transitions or cloning into IT Operations. |
| HR Onboarding -3b                        | Implementing → In Progress, Employee onboarding and employment conditions | Creates a Task in Legal Team and links it.                                    |
| INV Decommission -3                      | Transition to Completed, Decommission laptop request                      | Updates Assets, transitions subtasks and linked items.                        |
| ITO-MOBL-PLAT Update from JSW projects   | All comments on Story, Task, Sub-task or Bug                              | Logs and propagates comments to linked IT Operations tickets.                 |
| ITS New Employee Setup -5; New Laptop -6 | Transition to Purchased, Order issue type and purchase conditions         | Updates Assets and purchase fields, transitions linked items.                 |
| ITS New Employee Setup -6; New Laptop -7 | Pending → Waiting for customer, specific support request types            | Creates linked Facilities requests and adds comments.                         |

The exact member projects of these rules were not exposed by the inventory's **Multiple spaces** labels. Their definitions were visible, but scope exclusion for a future project remains unverified.

## **5. Workflows and integrations**

| Surface                                             | Observation                                                                                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Workflow schemes                                    | Accessible. Existing projects have different mappings between work types and workflows. ARBP2's future scheme cannot yet be verified. |
| Application links                                   | A System Confluence direct link is present.                                                                                           |
| DVCS accounts                                       | The Bitbucket connection setup screen was displayed. No connected workspace was visible.                                              |
| Automation integrations                             | Assets updates and lookups, Slack webhooks, an HTTP web request and AI actions are configured in inspected rules.                     |
| Workflow post-functions and validators              | The exact configuration applicable to ARBP2 is unknown because the project and its selected workflow do not yet exist.                |
| Site-wide webhooks and connected-app event handlers | Comprehensive coverage remains unverified.                                                                                            |

## **6. Proposed fixture constraints**

The following would minimize the identified action paths:

- Ordinary Jira software **Task** fixtures.
- Dedicated workflow containing **To Do**, **In Progress** and **Done**.
- No JSM request types, subtasks, linked issues or Assets associations.
- No manual invocation of existing flows.
- Bench-specific R1 and R2 scoped exclusively to ARBP2.

**Current decision:** Keep ARBP2 creation pending approval. The assessment supports a controlled fixture experiment, but it does not establish zero automation execution.

No project, records or fixtures were created. No rules, settings, permissions, integrations or grants were changed.