#!/usr/bin/env python3
"""Snapshot Paperclip issues into Supabase for /admin/projects (TVC-58). Runs on the VM every 15 min.
Reads the Paperclip API on 127.0.0.1 only; writes with the Supabase service role. No secrets are printed."""
import json, re, sys, urllib.request, urllib.parse, datetime
T = "/home/user/.tvc/"
rd = lambda n: open(T + n).read().strip()
KEY, CID = rd("board-key"), rd("company-id")
SB = json.load(open(T + "supabase-reelfarm-keys.json"))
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

def upsert(table, body, conflict):
    r = urllib.request.Request(f"{SB['url']}/rest/v1/{table}?on_conflict={conflict}", data=json.dumps(body).encode(), method="POST",
        headers={"apikey": SB["service_role"], "Authorization": "Bearer " + SB["service_role"], "Content-Type": "application/json",
                 "Prefer": "resolution=merge-duplicates,return=minimal"})
    urllib.request.urlopen(r, timeout=30).read()

upsert("tvc_tracker_issue", rows, "identifier")
ids = ",".join('"%s"' % r["identifier"] for r in rows)
d = urllib.request.Request(f"{SB['url']}/rest/v1/tvc_tracker_issue?identifier=not.in.({urllib.parse.quote(ids)})", method="DELETE",
    headers={"apikey": SB["service_role"], "Authorization": "Bearer " + SB["service_role"]})
urllib.request.urlopen(d, timeout=30).read()
upsert("tvc_tracker_meta", [{"id": 1, "synced_at": rows[0]["synced_at"], "issue_count": len(rows)}], "id")
print(f"snapshot ok: {len(rows)} issues")
