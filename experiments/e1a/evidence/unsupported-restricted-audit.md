# A09 and A10 · native operator report

## A09 · blocked before replay

The Jira workflow editor displayed “Unable to load rule” while configuring a user restriction on Any status → Done. The operator could not verify that the restriction excluded Automation for Jira. No workflow change was published and no test Task was created. The tenant produced no native transition result for this case.

## A10 · smart-value comparator

Task E1A-11. The operator observed R1 set Priority to Low, then R2 pass both the literal Priority guard and the smart-value comparison before transitioning to Done. The smart-value comparison was `{{issue.priority.name}} equals Low`. R2 audit run `15e20b9d-ffec-4ad5-baa0-9b09fe18e3be` recorded Success. The operator's report did not give the R1 run ID, timestamps or exact wait. Configuration is preserved in [unsupported-on.json](unsupported-on.json).
