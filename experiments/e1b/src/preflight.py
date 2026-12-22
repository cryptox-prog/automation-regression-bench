"""Read-only Jira/JSM fixture metadata, with credentials and user IDs withheld."""
import base64
import json
import shlex
import uuid
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


SITE = "https://codegeist-dev26-prana.atlassian.net"
ROOT = Path(__file__).resolve().parents[2]
opener = build_opener(NoRedirect())


def get(origin, path, auth=None):
    headers = {"Accept": "application/json"}
    if auth:
        headers["Authorization"] = auth
    try:
        with opener.open(Request(origin + path, headers=headers), timeout=10) as response:
            return {"status": response.status}, json.load(response)
    except HTTPError as error:
        return {"status": error.code}, {}
    except (URLError, TimeoutError, ValueError) as error:
        return {"error": type(error).__name__}, {}


def main():
    keys = {"JIRA_EMAIL", "JIRA_API_TOKEN"}
    env = {}
    for line in (ROOT / ".env").read_text().splitlines():
        key, sep, value = line.partition("=")
        if sep and key.strip() in keys:
            env[key.strip()] = shlex.split(value, comments=True)[0]
    auth = "Basic " + base64.b64encode(
        f"{env['JIRA_EMAIL']}:{env['JIRA_API_TOKEN']}".encode()
    ).decode()
    tenant, payload = get(SITE, "/_edge/tenant_info")
    result = {"transport": "direct REST with existing Jira credential", "tenant_lookup": tenant}
    if "cloudId" not in payload:
        print(json.dumps(result, indent=2))
        return
    origin = f"https://api.atlassian.com/ex/jira/{uuid.UUID(payload['cloudId'])}"
    result["fields"], fields = get(origin, "/rest/api/3/field", auth)
    names = {"Approvers", "Approver groups", "Request Type", "Customer Request Type", "Approvals"}
    ids = {f["id"]: f["name"] for f in fields if f["name"] in names} if isinstance(fields, list) else {}
    route = "/rest/api/3/issue/E0TEST-5"
    result["fixture"], issue = get(origin, f"{route}?fields=status,issuetype,project,{','.join(ids)}", auth)
    if issue:
        values = issue["fields"]
        result["fixture"].update(
            issue_id=issue["id"], status_name=values["status"]["name"],
            issue_type=values["issuetype"]["name"],
            fields=[
                {"id": field, "name": name, "present": field in values,
                 "populated": bool(values.get(field)),
                 "count": len(values[field]) if isinstance(values.get(field), list) else None}
                for field, name in ids.items()
            ],
        )
    if issue:
        project_id = str(int(values["project"]["id"]))
        result["workflow_scheme"], mapping = get(
            origin, f"/rest/api/3/workflowscheme/project?projectId={project_id}", auth
        )
        for association in mapping.get("values", []):
            scheme = association["workflowScheme"]
            workflow = scheme.get("issueTypeMappings", {}).get(values["issuetype"]["id"]) or scheme.get("defaultWorkflow")
            result["workflow_scheme"]["fixture_workflow"] = workflow
    result["transitions"], transitions = get(origin, route + "/transitions", auth)
    if transitions:
        result["transitions"]["names"] = [row["name"] for row in transitions["transitions"]]
    for name, suffix in (("request", ""), ("approval_list", "/approval?start=0&limit=10")):
        result[name], body = get(origin, "/rest/servicedeskapi/request/E0TEST-5" + suffix, auth)
        if name == "approval_list" and result[name].get("status") == 200:
            result[name]["pagination"] = {key: body.get(key) for key in ("start", "size", "limit", "isLastPage")}
    output = json.dumps(result, indent=2)
    print(output)
    if "status" in result["fixture"]:
        (ROOT / "e1b/evidence/direct-fixture-preflight.json").write_text(output + "\n")


if __name__ == "__main__":
    main()
