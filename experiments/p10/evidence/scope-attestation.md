# Development scope attestation

Before P1.0 mutations, the operator verified E1A Automation and Jira Global automation with All flows selected. Only two enabled E1A-scoped rules appeared. R1 watches Due date and sets Priority to Low on the triggering issue. R2 watches Priority, accepts automation-origin triggers, requires Low and Review Accepted, then transitions the triggering issue to Done. The operator saw no global or multi-space rule and no external configured action. Studio was inaccessible. This check applies to the visible Jira Automation inventory. It does not independently certify cross-product integrations or an immutable live revision.

The guarded preset is linked to the E1-A export hash. The operator attestation supplies live revision attribution for this batch.

For the baseline-on batch, the operator removed only Review equals Accepted from R2 and verified that Allow flow trigger remained on. Jira's E1A and Global All flows inventories again showed both enabled rules scoped to E1A. The operator left baseline-on active for the standalone comparison. The edit was performed through native Jira UI. The runner did not modify rule configuration.
