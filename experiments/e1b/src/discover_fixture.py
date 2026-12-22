"""Look for an E0TEST request type and a distinct customer without recording PII."""
import base64
import json
import shlex
import uuid
from urllib.parse import urlencode

from preflight import ROOT, SITE, get


def main():
    keys = {"JIRA_EMAIL", "JIRA_API_TOKEN"}
    credentials = {}
    for line in (ROOT / ".env").read_text().splitlines():
        key, sep, value = line.partition("=")
        if sep and key.strip() in keys:
            credentials[key.strip()] = shlex.split(value, comments=True)[0]
    auth = "Basic " + base64.b64encode(
        f"{credentials['JIRA_EMAIL']}:{credentials['JIRA_API_TOKEN']}".encode()
    ).decode()
    tenant, payload = get(SITE, "/_edge/tenant_info")
    result = {"credential": "scoped Jira credential", "tenant_lookup": tenant}
    if "cloudId" not in payload:
        print(json.dumps(result, indent=2))
        return
    origin = f"https://api.atlassian.com/ex/jira/{uuid.UUID(payload['cloudId'])}"
    result["fixture"], fixture = get(origin, "/rest/api/3/issue/E0TEST-5?fields=issuetype,reporter,assignee", auth)
    fields = fixture.get("fields", {})
    issue_type = fields.get("issuetype", {}).get("id")
    excluded = {(fields.get(key) or {}).get("accountId") for key in ("reporter", "assignee")}
    result["fixture"].update(issue_type=issue_type, reporter_visible=bool((fields.get("reporter") or {}).get("accountId")))
    service = "/rest/servicedeskapi/servicedesk/projectKey:E0TEST"
    result["service_desk"], desk = get(origin, service, auth)
    result["request_types"], types = get(origin, service + "/requesttype?start=0&limit=50", auth)
    if types:
        result["request_types"].update(is_last_page=types.get("isLastPage"), matching=[
            {key: row[key] for key in ("id", "name", "issueTypeId")}
            for row in types.get("values", []) if str(row.get("issueTypeId")) == issue_type
        ])
    result["customers"], customers = get(origin, service + "/customer?start=0&limit=50", auth)
    if customers:
        result["customers"].update(is_last_page=customers.get("isLastPage"), active_distinct_on_page=sum(
            row.get("active") is True and row.get("accountId") not in excluded
            for row in customers.get("values", [])
        ))
    query = urlencode({"jql": "project = E0TEST ORDER BY key ASC",
                       "fields": "issuetype,customfield_10010", "maxResults": 50})
    result["existing_issues"], issues = get(origin, "/rest/api/3/search/jql?" + query, auth)
    if issues:
        result["existing_issues"].update(is_last_page=issues.get("isLast"), count=len(issues.get("issues", [])))
        result["existing_issues"]["visible_request_types"] = []
        for issue in issues.get("issues", []):
            fields = issue["fields"]
            request = fields.get("customfield_10010")
            if isinstance(request, dict):
                request_type = request.get("requestType") or {}
                result["existing_issues"]["visible_request_types"].append({
                    "issue": issue["key"], "issue_type": fields["issuetype"]["id"],
                    "request_type": {key: request_type.get(key) for key in ("id", "name")},
                })
    output = json.dumps(result, indent=2)
    print(output)
    (ROOT / "e1b/evidence/fixture-discovery.json").write_text(output + "\n")


if __name__ == "__main__":
    main()
