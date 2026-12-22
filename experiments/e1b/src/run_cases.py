"""Replay the two archived E0 relationships and the explicitly synthetic controls."""
import csv
import json
from pathlib import Path
from sqlite3 import connect

from reference import conformance, instant, relation_at_action, scope, snapshot_hash


ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT.parent / "e01/E0_sanitized_responses"


def replay(name, history_key, initial, field, expected, final):
    rows = json.loads((ARCHIVE / name).read_text())
    history = [row["body"] for row in rows if row["path"] == f"/issue/{history_key}/changelog"
               or row["path"].startswith(f"/issue/{history_key}/changelog?")][-1]
    complete = history["startAt"] == 0 and history["isLast"] and history["total"] == len(history["values"])
    changes, actions = [], []
    for entry in history["values"]:
        for item in entry["items"]:
            if item["field"] == field:
                changes.append({"id": entry["id"], "at": entry["created"], "from": item["from"], "to": item["to"]})
            if item["field"] == "status":
                actions.append(entry)
    action, = actions
    case = dict(id=f"e0-{field}", evidence="observed Jira REST relation only",
                source=name, action_id=action["id"], action=action["created"],
                initial=initial, changes=changes, relation_complete=complete,
                current_relation=final, approval_access=False, valid_intervals=[],
                approval_complete=False, exceptions_excluded=False)
    case["relation_at_action"] = relation_at_action(case["action"], initial, changes, complete)
    assert case["relation_at_action"] == expected
    case["expected"] = "insufficient"
    return case


def historical():
    cases = [replay("jira-rest-relationship-run.json", "E0TEST-1", [], "Link", "E0TEST-2", "E0TEST-3"),
             replay("jira-rest-parent-run.json", "E0TEST-4", ["10001"], "IssueParentAssociation", "10001", "10002")]
    early = {"request": "R1", "start": "2026-12-07T09:00:00Z", "end": None}
    late = dict(early, start="2026-12-07T11:00:00Z")
    base = dict(evidence="synthetic", action="2026-12-07T10:00:00Z",
                initial=["R1"], changes=[{"at": "2026-12-07T12:00:00Z", "from": "R1", "to": "R2"}],
                relation_complete=True, current_relation="R2", current_approval_status="approved",
                approval_access=True, valid_intervals=[early], approval_complete=True, exceptions_excluded=True)

    def add(case_id, expected, **overrides):
        cases.append(dict(base, id=case_id, expected=expected) | overrides)

    add("early", "witnessed")
    add("late", "violated", valid_intervals=[late])
    add("late-with-earlier-valid-round", "witnessed", valid_intervals=[early, late])
    add("late-with-earlier-expired-round", "violated",
        valid_intervals=[dict(early, end="2026-12-07T09:30:00Z"), late])
    add("multiple-links", "insufficient", initial=["R1", "R3"])
    add("missing-history", "insufficient", relation_complete=False)
    add("tied-relation", "insufficient", changes=[dict(base["changes"][0], at=base["action"])])
    add("tied-approval", "insufficient", valid_intervals=[dict(early, start=base["action"])])
    add("missing-approval", "insufficient", approval_complete=False, valid_intervals=[])
    add("denied-approval", "insufficient", approval_access=False)
    add("exception-coverage-open", "insufficient", valid_intervals=[late], exceptions_excluded=False)
    for case in cases:
        case["actual"] = conformance(case)
        assert case["actual"] == case["expected"], case["id"]
    return cases


def sql_pair(cases):
    """Conventional interval join for the complete, untied early/late pair."""
    with connect(":memory:") as db:
        for case in (row for row in cases if row["id"] in {"early", "late"}):
            normalized = lambda value: instant(value).timestamp() if value else None
            move, = case["changes"]
            relationships = [(move["from"], None, normalized(move["at"])),
                             (move["to"], normalized(move["at"]), None)]
            db.executescript("""DROP TABLE IF EXISTS relation;
              DROP TABLE IF EXISTS approval;
              CREATE TABLE relation (request TEXT, start REAL, end REAL);
              CREATE TABLE approval (request TEXT, start REAL, end REAL);""")
            db.executemany("INSERT INTO relation VALUES (?, ?, ?)", relationships)
            db.executemany("INSERT INTO approval VALUES (?, ?, ?)",
                           [(r["request"], normalized(r["start"]), normalized(r["end"]))
                            for r in case["valid_intervals"]])
            match, = db.execute("""SELECT EXISTS (
                SELECT 1 FROM relation r JOIN approval a USING (request)
                WHERE (r.start IS NULL OR r.start < :action) AND (r.end IS NULL OR :action < r.end)
                AND a.start < :action AND (a.end IS NULL OR :action < a.end)
            )""", {"action": normalized(case["action"])}).fetchone()
            case["sql"] = "witnessed" if match else "violated"
            assert case["sql"] == case["actual"]


def scope_cases():
    spec = dict(source_id="SPEC-1", revision="v1", quantity=40, supplier="A", warranty_months=36, note="")
    identity = dict(request_id="synthetic-request", round_id="synthetic-round-1",
                    actor="synthetic-approver")
    base = dict(reviewed=spec, current=spec, policy=dict(version="v1", max_quantity=40, supplier="A", min_warranty_months=36),
                source_access=True, continuity_verified=True,
                attestation=dict(identity, policy_version="v1", snapshot_hash=snapshot_hash(spec)),
                native=dict(identity, decision="approved"))
    variants = [
        ("unchanged", "within_scope", {}, {}),
        ("harmless-note", "within_scope", {"note": "packing note"}, {}),
        ("quantity-within", "within_scope", {"quantity": 35}, {}),
        ("quantity-material", "review_required", {"quantity": 55}, {}),
        ("supplier-change", "review_required", {"supplier": "B"}, {}),
        ("warranty-change", "review_required", {"warranty_months": 24}, {}),
        ("during-approval", "insufficient", {"quantity": 55}, {"continuity_verified": False}),
        ("replaced-source", "review_required", {"source_id": "SPEC-2"}, {}),
        ("renewal-with-old-receipt", "insufficient", {}, {"native": dict(base["native"], round_id="synthetic-round-2")}),
        ("wrong-actor", "insufficient", {}, {"native": dict(base["native"], actor="other")}),
        ("unavailable-source", "insufficient", {}, {"source_access": False}),
        ("denied-source", "insufficient", {}, {"source_access": False}),
    ]
    cases = []
    with connect(":memory:") as db:
        for case_id, expected, edits, overrides in variants:
            current = dict(spec, revision="v2") | edits if edits else spec
            case = dict(base, id=case_id, expected=expected, current=current) | overrides
            case["actual"] = scope(case)
            receipt, decision = case["attestation"], case["native"]
            policy = case["policy"]
            case["structured_table"], = db.execute("""SELECT CASE
                WHEN NOT :source_access OR NOT :continuity OR NOT :receipt_matches
                     OR :decision <> 'approved' THEN 'insufficient'
                WHEN :source_id <> :reviewed_id OR :quantity > :maximum
                     OR :supplier <> :required_supplier OR :warranty_months < :minimum
                     THEN 'review_required'
                ELSE 'within_scope'
                END""", current | {
                    "source_access": case["source_access"], "continuity": case["continuity_verified"],
                    "receipt_matches": (
                        (receipt["request_id"], receipt["round_id"], receipt["actor"])
                        == (decision["request_id"], decision["round_id"], decision["actor"])
                        and receipt["policy_version"] == policy["version"]
                        and receipt["snapshot_hash"] == snapshot_hash(case["reviewed"])
                    ),
                    "decision": decision["decision"], "reviewed_id": case["reviewed"]["source_id"],
                    "maximum": policy["max_quantity"], "required_supplier": policy["supplier"],
                    "minimum": policy["min_warranty_months"],
                }).fetchone()
            assert case["actual"] == case["structured_table"] == expected, case_id
            cases.append(case)
    return cases


def main():
    cases = historical()
    sql_pair(cases)
    c01 = scope_cases()
    (ROOT / "E1B_historical_conformance_cases.json").write_text(json.dumps(cases, indent=2) + "\n")
    (ROOT / "evidence/synthetic-scope-controls.json").write_text(json.dumps(c01, indent=2) + "\n")
    with (ROOT / "E1B_raw_results.csv").open("w", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(["case", "family", "evidence", "expected", "actual", "outcome"])
        writer.writerows((row["id"], "C04", row["evidence"], row["expected"], row["actual"], "pass")
                         for row in cases)
        writer.writerows((row["id"], "C01", "synthetic", row["expected"], row["actual"], "pass")
                         for row in c01)
        live = json.loads((ROOT / "evidence/direct-fixture-preflight.json").read_text())
        for key in ("fixture", "workflow_scheme", "request", "approval_list"):
            expected = 200
            actual = live[key]["status"]
            writer.writerow([key, "shared", "live direct REST", expected, actual,
                             "pass" if expected == actual else "fail"])
        forge = json.loads((ROOT / "evidence/forge-issue-positive-control.json").read_text())
        actual = forge["capture"]["response"]["status"]
        writer.writerow(["forge-issue-positive-control", "shared", "operator-captured live Forge asUser",
                         200, actual, "pass" if actual == 200 else "fail"])
        baseline = json.loads((ROOT / "evidence/forge-approval-list-baseline.json").read_text())
        actual = baseline["capture"]["response"]["status"]
        writer.writerow(["forge-approval-list-e0test-5", "shared", "operator-captured live Forge asUser",
                         200, actual, "pass" if actual == 200 else "fail"])
        control = json.loads((ROOT / "evidence/forge-approval-list-positive-control.json").read_text())
        actual = control["capture"]["response"]["status"]
        writer.writerow(["forge-approval-list-e0test-1", "shared", "operator-captured live Forge asUser",
                         200, actual, "pass" if actual == 200 else "fail"])
        pending = json.loads((ROOT / "evidence/forge-approval-list-pending.json").read_text())
        result = pending["capture"]["response"]
        observed = [row["id"] for row in result["body"]["values"] if row["finalDecision"] == "pending"]
        writer.writerow(["forge-pending-round-e0test-5", "shared", "operator-captured live Forge asUser",
                         "200 with pending round", f"{result['status']}: {observed}",
                         "pass" if result["status"] == 200 and observed else "fail"])
        detail = json.loads((ROOT / "evidence/forge-approval-detail-pending.json").read_text())
        detail_result = detail["capture"]["response"]
        matched = detail_result["status"] == 200 and detail_result["body"] in result["body"]["values"]
        writer.writerow(["forge-pending-detail-e0test-5", "shared", "operator-captured live Forge asUser",
                         "200 with matching round", f"{detail_result['status']}: {detail_result['body']['id']}",
                         "pass" if matched else "fail"])
        workflow = json.loads((ROOT / "E1B_approval_round_evidence.json").read_text())["workflow_final_check"]
        writer.writerow(["eligible-approver-e0test-5", "shared", "operator-verified workflow",
                         True, workflow["eligible_approver_available"], "fail"])
        writer.writerow(["return-to-approval-e0test-5", "shared", "operator-verified workflow",
                         True, workflow["same_request_renewal_supported"], "fail"])
    print(f"Checked {len(cases)} historical and {len(c01)} scope controls")


if __name__ == "__main__":
    main()
