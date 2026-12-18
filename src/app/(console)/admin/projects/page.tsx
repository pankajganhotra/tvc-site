import type { Metadata } from "next";
import { needsOwner, plain, summarize, type Issue } from "@/lib/tracker";
import { accountLabel, budgetPct, budgetTone, tokens, usd, type TokenSummary } from "@/lib/tokens";
import { Card, Pill, day, stamp } from "../ui";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic"; // reads the live snapshot; /admin is behind basic auth in src/proxy.ts

async function load(): Promise<{ issues: Issue[]; tokens?: TokenSummary | null; syncedAt: string | null; stale?: boolean; error?: string }> {
  // Owner 2026-12-17: no database. The VM writes a snapshot every 15 min and serves it read-only behind a bearer token.
  const url = process.env.TRACKER_URL;
  const token = process.env.TRACKER_TOKEN;
  if (!url || !token) return { issues: [], syncedAt: null, error: "The tracker feed is not connected on this site yet." };
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const { issues, syncedAt, tokens } = (await res.json()) as { issues: Issue[]; syncedAt: string | null; tokens?: TokenSummary | null };
    return { issues, tokens, syncedAt, stale: !syncedAt || Date.now() - new Date(syncedAt).getTime() > 45 * 6e4 };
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
  const { issues, tokens: usage, syncedAt, stale, error } = await load();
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

      <TokenUsage usage={usage} />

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

const barColor = { ok: "bg-data", warn: "bg-accent", bad: "bg-bad" } as const;

function Meter({ total, budget }: { total: number; budget: number }) {
  const pct = budgetPct({ total, budget });
  return (
    <div className="mt-1 flex items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${pct}% of the weekly budget used`}>
        <div className={`h-full ${barColor[budgetTone(pct)]}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className={`w-14 text-right font-medium ${pct >= 100 ? "text-bad" : ""}`}>{pct}%</span>
    </div>
  );
}

function Usage({ title, sub, total, usd: cost, budget }: { title: string; sub?: string; total: number; usd: number; budget: number }) {
  return (
    <li className="py-3">
      <div className="flex items-baseline justify-between gap-4">
        <p className="min-w-0 font-medium">{title}</p>
        <p className="flex-none text-muted">{tokens(total)} tokens · {usd(cost)}</p>
      </div>
      {sub && <p className="text-muted">{sub}</p>}
      <Meter total={total} budget={budget} />
    </li>
  );
}

function TokenUsage({ usage }: { usage?: TokenSummary | null }) {
  if (!usage) {
    return (
      <Card title="Token usage this week" className="mt-6">
        <p className="text-muted">Token usage is not available yet. It appears here after the next update.</p>
      </Card>
    );
  }
  const accounts = Object.entries(usage.accounts).sort((a, b) => b[1].total - a[1].total);
  return (
    <Card title="Token usage this week" aside={`Since ${day(usage.weekStart)}${usage.at ? `, as of ${stamp(usage.at)}` : ""}`} className="mt-6">
      <p className="text-muted">
        Dollars are what the same tokens would cost at Claude list prices (we pay a flat subscription). The bar shows the share of each weekly budget used; at 80% a warning goes on the task, at 100% non-urgent work pauses.
      </p>
      <h3 className="mt-4 font-semibold">By subscription</h3>
      <ul className="divide-y divide-surface-2">
        {accounts.map(([k, v]) => (
          <li key={k} className="flex items-baseline justify-between gap-4 py-2">
            <span>{accountLabel(k)}</span>
            <span className="text-muted">{tokens(v.total)} tokens · {usd(v.usd)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 grid gap-x-8 md:grid-cols-2">
        <div>
          <h3 className="mt-4 font-semibold">Top agents</h3>
          <ol className="divide-y divide-surface-2">
            {usage.agents.map((a) => <Usage key={a.name} title={a.name} total={a.total} usd={a.usd} budget={a.budget} />)}
          </ol>
        </div>
        <div>
          <h3 className="mt-4 font-semibold">Top tasks</h3>
          <ol className="divide-y divide-surface-2">
            {usage.tickets.map((t) => (
              <Usage key={t.identifier} title={plain(t.title) || t.identifier} sub={t.open === false ? "Finished" : undefined} total={t.total} usd={t.usd} budget={t.budget} />
            ))}
          </ol>
        </div>
      </div>
    </Card>
  );
}
