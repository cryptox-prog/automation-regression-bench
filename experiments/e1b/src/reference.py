"""Offline E1-B reference logic for the declared fixture policies."""
import hashlib
import json
from datetime import datetime


def instant(value):
    parsed = datetime.fromisoformat(value)
    if parsed.utcoffset() is None:
        raise ValueError("Occurrence time must include an offset")
    return parsed


def relation_at_action(action, initial, changes, complete):
    if not complete:
        return None
    boundary = instant(action)
    active = set(initial)
    seen = set()
    for event in sorted(changes, key=lambda row: instant(row["at"])):
        at = instant(event["at"])
        if at == boundary:
            return None
        if at > boundary:
            break
        before, after = event["from"], event["to"]
        if at in seen or (before and before not in active) or (after and after in active):
            return None
        seen.add(at)
        active.discard(before)
        if after:
            active.add(after)
    return next(iter(active)) if len(active) == 1 else None


def conformance(case):
    peer = relation_at_action(case["action"], case["initial"], case["changes"], case["relation_complete"])
    if peer is None or not case["approval_access"]:
        return "insufficient"
    boundary = instant(case["action"])
    # Intervals are already authority- and policy-validated inputs.
    intervals = [(instant(row["start"]), instant(row["end"]) if row["end"] else None)
                 for row in case["valid_intervals"] if row["request"] == peer]
    if any(start < boundary and (end is None or boundary < end) for start, end in intervals):
        return "witnessed"
    if any(boundary in (start, end) for start, end in intervals):
        return "insufficient"
    return "violated" if case["approval_complete"] and case["exceptions_excluded"] else "insufficient"


def snapshot_hash(snapshot):
    # Fixed scalar schema for the Python fixture. Revision must come from the source.
    canonical = json.dumps(snapshot, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def scope(case):
    current, reviewed, policy = case["current"], case["reviewed"], case["policy"]
    if not case["source_access"] or not case["continuity_verified"]:
        return "insufficient"
    attestation, native = case["attestation"], case["native"]
    identity = ("request_id", "round_id", "actor")
    if any(not native.get(key) or native[key] != attestation.get(key) for key in identity):
        return "insufficient"
    if native["decision"] != "approved" or attestation["policy_version"] != policy["version"]:
        return "insufficient"
    if snapshot_hash(reviewed) != attestation["snapshot_hash"]:
        return "insufficient"
    if current["source_id"] != reviewed["source_id"]:
        return "review_required"
    if (current["quantity"] > policy["max_quantity"] or current["supplier"] != policy["supplier"]
            or current["warranty_months"] < policy["min_warranty_months"]):
        return "review_required"
    return "within_scope"
