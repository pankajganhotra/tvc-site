#!/usr/bin/env python3
"""Snapshot Paperclip issues for /admin/projects (TVC-58). Runs on the VM every 15 min.
Reads the Paperclip API on 127.0.0.1 only and writes /var/lib/tvc-tracker/tracker.json (served by Caddy behind a bearer token).
Also folds in this week's token usage from ~/.tvc/token-usage.json (TVC-60 endpoint output) for /admin (TVC-68). No secrets are printed."""
import json, os, re, sys, urllib.request, datetime
T = "/home/user/.tvc/"
rd = lambda n: open(T + n).read().strip()
KEY, CID = rd("board-key"), rd("company-id")
API = "http://127.0.0.1:3100/api"

def get(path):
    r = urllib.request.Request(API + path, headers={"Authorization": "Bearer " + KEY})
    return json.load(urllib.request.urlopen(r, timeout=30))

def scrub(text, n=180):
    t = re.sub(r"[*_`>#]+", "", text or "")
    t = re.sub(r"\S+@\S+", "[email]", t)
    t = re.sub(r"\s+", " ", t).strip()
    m = re.match(r"(.{40,%d}?[.!?])(\s|$)" % n, t)
    return (m.group(1) if m else t[:n]).strip()

agents = {a["id"]: a["name"] for a in get(f"/companies/{CID}/agents")}
issues = get(f"/companies/{CID}/issues?limit=1000")
byid = {i["id"]: i["identifier"] for i in issues}
rows = []
for i in issues:
    u = i.get("unblockDescriptor") or {}
    owner = u.get("owner")
    blocked_on = None
    if i["status"] == "blocked":
        if owner == "board" or (isinstance(owner, dict) and owner.get("userId")):
            blocked_on = "OWNER"
        elif isinstance(owner, dict) and owner.get("agentId"):
            blocked_on = agents.get(owner["agentId"], "A teammate")
        else:
            blocked_on = "Other tasks"
    try:
        cs = get(f"/issues/{i['identifier']}/comments?limit=1&order=desc")
        last = scrub(cs[0]["body"]) if cs else None
    except Exception:
        last = None
    rows.append({
        "identifier": i["identifier"], "title": i["title"], "status": i["status"], "priority": i.get("priority"),
        "assignee": agents.get(i.get("assigneeAgentId")), "blocked_on": blocked_on,
        "blocked_action": (scrub(u.get("action"), 240) or "Waiting for other tasks to finish.") if i["status"] == "blocked" else None,
        "last_comment": last, "parent_identifier": byid.get(i.get("parentId")),
        "issue_updated_at": i["updatedAt"],
        "synced_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    })

if not rows:
    sys.exit("snapshot aborted: Paperclip returned no issues")

def token_summary(rows, top=10):
    """Top agents and tickets this week with tokens, API-equivalent $ and budget, plus per-subscription totals (TVC-68)."""
    try:
        d = json.load(open(T + "token-usage.json"))
        rep = d["companies"][CID]["report"]
        bud = d["budgets"]
    except Exception:
        return None
    titles = {r["identifier"]: r["title"] for r in rows}
    row = lambda k, v, kind: {"total": v["total"], "usd": round(v["usd"], 2),
                              "budget": bud.get(kind + "s", {}).get(k, bud["defaults"][kind])}
    agents = sorted(({"name": v["name"], **row(k, v, "agent")} for k, v in rep["agents"].items()), key=lambda x: -x["total"])[:top]
    tickets = sorted(({"identifier": v["identifier"], "title": titles.get(v["identifier"], ""), "open": v.get("open"), **row(k, v, "issue")}
                      for k, v in rep["issues"].items()), key=lambda x: -x["total"])[:top]
    return {"at": d.get("at"), "weekStart": rep["weekStart"], "agents": agents, "tickets": tickets,
            "accounts": {k: {"total": v["total"], "usd": round(v["usd"], 2)} for k, v in rep["accounts"].items()}}

# TVC-58 owner 2026-12-17: no database. Write the snapshot to a file Caddy serves at /tracker.json (bearer token).
out = "/var/lib/tvc-tracker/tracker.json"
with open(out + ".tmp", "w") as f:
    json.dump({"syncedAt": rows[0]["synced_at"], "issues": rows, "tokens": token_summary(rows)}, f)
os.replace(out + ".tmp", out)
print(f"snapshot ok: {len(rows)} issues")
