import type { Metadata } from "next";
import { needsOwner, plain, summarize, type Issue } from "@/lib/tracker";
import { Card, Pill, stamp } from "../ui";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic"; // reads the live snapshot; /admin is behind basic auth in src/proxy.ts

async function load(): Promise<{ issues: Issue[]; syncedAt: string | null; stale?: boolean; error?: string }> {
  const url = process.env.TRACKER_SUPABASE_URL;
  const key = process.env.TRACKER_SUPABASE_KEY;
  if (!url || !key) return { issues: [], syncedAt: null, error: "The tracker database is not connected on this site yet." };
  const h = { apikey: key, Authorization: `Bearer ${key}` };
  try {
    const [rows, meta] = await Promise.all([
      fetch(`${url}/rest/v1/tvc_tracker_issue?select=*&order=issue_updated_at.desc&limit=1000`, { headers: h, cache: "no-store" }),
      fetch(`${url}/rest/v1/tvc_tracker_meta?select=synced_at&id=eq.1`, { headers: h, cache: "no-store" }),
    ]);
    if (!rows.ok) throw new Error(String(rows.status));
    const m = meta.ok ? ((await meta.json()) as { synced_at: string }[]) : [];
    const syncedAt = m[0]?.synced_at ?? null;
    return { issues: (await rows.json()) as Issue[], syncedAt, stale: !syncedAt || Date.now() - new Date(syncedAt).getTime() > 45 * 6e4 };
  } catch {
    return { issues: [], syncedAt: null, error: "Couldn't read the tracker right now." };
  }
}

function Line({ i, extra }: { i: Issue; extra?: string }) {
  return (
    <li className="py-1.5">
      <span className="font-medium">{plain(i.title)}</span>
      {i.assignee && <span className="text-muted"> · {i.assignee}</span>}
      {extra && <span className="block text-muted">{extra}</span>}
    </li>
  );
}

export default async function ProjectsPage() {
  const { issues, syncedAt, stale, error } = await load();
  const groups = summarize(issues);
  const owner = needsOwner(issues);
  return (
    <>
      <p className="text-faint">TVC · Owner only</p>
      <h1 className="mt-1 text-[32px] leading-10 font-semibold tracking-[-0.02em]">Projects</h1>
      <p className="mt-1 text-muted">
        {issues.length} tasks across {groups.length} projects, {issues.filter((i) => i.status === "done").length} done.{" "}
        {syncedAt ? `Updated ${stamp(syncedAt)}${stale ? " (the updater looks stuck)" : ""}.` : "Not updated yet."}
      </p>
      {error && <p role="alert" className="mt-4 text-bad">{error}</p>}

      <Card title="Needs you" aside={owner.length ? `${owner.length} waiting on you` : "Nothing waiting"} className="mt-6">
        {owner.length === 0 ? (
          <p className="text-muted">Nothing is waiting on you right now.</p>
        ) : (
          <ol className="divide-y divide-surface-2">
            {owner.map((i) => (
              <li key={i.identifier} className="py-3">
                <p className="font-medium">{plain(i.title)}</p>
                <p className="mt-0.5">{i.blocked_action ? plain(i.blocked_action) : "Open the task for details."}</p>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {groups.map((g) => (
          <Card key={g.key} title={g.name} aside={`${g.done} of ${g.total} done`}>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${g.done} of ${g.total} done`}>
              <div className="h-full bg-data" style={{ width: `${g.total ? (g.done / g.total) * 100 : 0}%` }} />
            </div>
            {g.moving.length + g.inReview.length > 0 && (
              <>
                <h3 className="mt-4 font-semibold">Moving</h3>
                <ul>
                  {g.moving.map((i) => <Line key={i.identifier} i={i} extra={i.last_comment ?? undefined} />)}
                  {g.inReview.map((i) => <Line key={i.identifier} i={i} extra={i.last_comment ?? "Waiting for review"} />)}
                </ul>
              </>
            )}
            {g.blocked.length > 0 && (
              <>
                <h3 className="mt-4 font-semibold">Stuck</h3>
                <ul>
                  {g.blocked.map((i) => (
                    <li key={i.identifier} className="py-1.5">
                      <span className="font-medium">{plain(i.title)}</span>{" "}
                      <Pill tone={i.blocked_on === "OWNER" ? "neg" : undefined}>{i.blocked_on === "OWNER" ? "You" : (i.blocked_on ?? "Someone")}</Pill>
                      {i.blocked_action && <span className="block text-muted">{plain(i.blocked_action)}</span>}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="mt-4 text-faint">
              {g.updatedAt ? `Last change ${stamp(g.updatedAt)}` : ""}
              {g.links.map((l) => (
                <a key={l.href} href={l.href} className="ml-3 underline underline-offset-2" {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l.label}</a>
              ))}
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}
