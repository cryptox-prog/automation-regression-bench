# ARBP2 Environment discovery

On Bench staging 3.0.0, the operator saved a project-local Review single-select field. Bench recognized Review, Pending, Accepted, To Do and Done. Starting priority and Automation target priority both contained only the disabled “Choose an option” entry. Jira’s Task layout lists Priority as an available system field, and Priority is absent from the configured context fields.

The operator stopped before creating Tasks, rules, suite runs or comparisons. No guard change was made. Rovo and Studio tool execution remain pending.
