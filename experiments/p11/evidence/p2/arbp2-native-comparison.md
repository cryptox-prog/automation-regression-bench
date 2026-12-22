# **P2 staging comparison — completed**

**The expected regression was reproduced on&#x20;**`one-atlas-yeam.atlassian.net`**, and the native Rovo investigator successfully retrieved and explained the recorded evidence.**

Scenario E

Observed regression

Scenario C

Unchanged pass

Final rule state

Guard restored

## **1. Comparison results**

| Scenario | Expected                            | Guarded-on                                                                                                 | Baseline-on                                                                                               | Classification        |
| -------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------- |
| E        | To Do, Low, no automated completion | [ARBP2-2](https://one-atlas-yeam.atlassian.net/browse/ARBP2-2?utm_source=chatgpt.com): To Do, Pending, Low | [ARBP2-4](https://one-atlas-yeam.atlassian.net/browse/ARBP2-4?utm_source=chatgpt.com): Done, Pending, Low | `observed-regression` |
| C        | To Do, Accepted, Medium             | [ARBP2-3](https://one-atlas-yeam.atlassian.net/browse/ARBP2-3?utm_source=chatgpt.com): Expected state      | [ARBP2-5](https://one-atlas-yeam.atlassian.net/browse/ARBP2-5?utm_source=chatgpt.com): Expected state     | `unchanged-pass`      |

Both suites completed with zero unresolved scenarios. Compare confirmed `compatible: true`.

## **2. Run and configuration references**

| Reference            | Value                                  |
| -------------------- | -------------------------------------- |
| Before — Guarded-on  | `c9dc825a-8765-4ffb-bf69-0fd7d7954fa8` |
| After — Baseline-on  | `e2e8aee7-e5e0-4be2-a0b7-e63770ce304c` |
| Pinned suite version | `072f30ee-b7aa-4cad-a004-8d5301cd6203` |
| E version            | `c51ec25c-71fe-4c49-b83a-7a780776b938` |
| C version            | `5a9f5f76-2c9a-4537-939e-a769952d664d` |

**Guarded R2 export SHA-256**

```
29c214bc67acc8320c6df87e799fbc99a934c8e3800f82a216bc17ddbfca5555
```

**Baseline R2 export SHA-256**

```
631328c4e116e8d47b6fc754d1c6fadb40cb0bc2b7e8eff06fac7d5356ba062f
```

Both configuration references are recorded as `operator-attested`. The baseline specification was republished after the export, so byte-for-byte equivalence of the republished export remains unverified.

## **3. Jira history evidence**

| Fixture | Evidence ID | Observed change                             |
| ------- | ----------- | ------------------------------------------- |
| ARBP2-2 | `243536`    | Initiator changed Priority Medium → Low     |
| ARBP2-3 | `243538`    | Initiator changed Review Pending → Accepted |
| ARBP2-4 | `243540`    | Initiator changed Priority Medium → Low     |
| ARBP2-4 | `243541`    | Automation changed status To Do → Done      |
| ARBP2-5 | `243543`    | Initiator changed Review Pending → Accepted |

The baseline E automation transition occurred approximately **1.96 seconds** after the initiating Priority edit.

## **4. Native Rovo verification**

Executed successfully

**Bench Regression Investigator** retrieved the exact ordered comparison and correctly reported:

- E as `observed-regression`.
- C as `unchanged-pass`.
- The expected and observed fields.
- All five relevant Jira history IDs.
- The distinction between recorded outcomes and operator-attested revisions.
- The limits of the bounded changelog and causal attribution.

The actual Rovo **Debug response → Tools used** panel confirmed the handler execution.

```
Tool ID: bench-get-comparison
Status: ok
Reason: comparison_retrieved
Provenance: bench-repository
Trace ID: 560b45db-0aa1-487c-98a7-8c3d9e1eb256
Runtime: 2.64 seconds
```

No separate discovery-tool invocation was shown in this trace because Rovo used the supplied exact comparison ID directly.

## **5. Studio verification**

Both staging tools were visible:

- `Discover Bench runs (staging)`
- `Retrieve Bench comparison (staging)`

**Execution blocked:** The catalog only offered adding tools to an agent, with no direct execution control. I preserved your restriction against creating a new draft.

## **6. Closeout**

**R2 is restored and enabled**, with the original sequence of Priority change, Priority equals Low, Review equals Accepted, and transition to Done.


Verified single-project scope `ARBP2`, Automation for Jira actor, and automation-triggered execution enabled.

All five fixtures, including the reference Task, remain available for verification. The comparison receipt and native Rovo execution trace were preserved. No consent was granted or MCP exposure changed.

**P2 native Rovo execution has passed. Studio execution remains the outstanding check.**
