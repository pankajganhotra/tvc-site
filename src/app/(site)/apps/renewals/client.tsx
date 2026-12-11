"use client";

import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/next";

const field = "mt-2 min-h-12 w-full rounded-xl border border-[var(--glass-line)] bg-surface px-4 text-body text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

function utm() {
  const q = new URLSearchParams(window.location.search);
  return { utm_source: q.get("utm_source") ?? "", utm_medium: q.get("utm_medium") ?? "", utm_campaign: q.get("utm_campaign") ?? "" };
}

/** Records one anonymous visit (UTM only, no cookies) and mounts Vercel Web Analytics. */
export function VisitBeacon() {
  useEffect(() => {
    void fetch("/api/renewals/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(utm()), keepalive: true });
  }, []);
  return <Analytics />;
}

export function WaitlistForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/renewals/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: d.get("email"), country: d.get("country"), subs: d.get("subs"), pay: d.get("pay"), join: d.get("join"), ...utm() }),
    }).catch(() => null);
    if (res?.ok) return setState("done");
    setMsg(((await res?.json().catch(() => null)) as { error?: string } | null)?.error ?? "Could not save right now. Please try again.");
    setState("error");
  }

  if (state === "done")
    return (
      <p className="text-lead" role="status">
        You&rsquo;re on the list. We only email once, when there&rsquo;s a Play Store link or a test invite.
      </p>
    );

  const radio = (name: string, opts: [string, string][], def?: string) => (
    <div className="mt-2 flex flex-wrap gap-3">
      {opts.map(([v, l]) => (
        <label key={v} className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-[var(--glass-line)] bg-surface px-4 has-[:checked]:border-accent-text">
          <input type="radio" name={name} value={v} required defaultChecked={v === def} /> {l}
        </label>
      ))}
    </div>
  );

  return (
    <form onSubmit={submit} className="grid gap-5 md:grid-cols-2">
      <label className="block text-small">Email
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="block text-small">Country
        <input name="country" required autoComplete="country-name" className={field} />
      </label>
      <label className="block text-small md:col-span-2">How many subscriptions do you track today?
        <select name="subs" required defaultValue="" className={field}>
          <option value="" disabled>Choose</option>
          {["0-5", "6-10", "11-20", "20+"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <fieldset>
        <legend className="text-small">Would you pay ₹199 / $2.99 once for it?</legend>
        {radio("pay", [["yes", "Yes"], ["maybe", "Maybe"], ["no", "No"]])}
      </fieldset>
      <fieldset>
        <legend className="text-small">Join the Android test with your Gmail?</legend>
        {radio("join", [["yes", "Yes"], ["no", "No"]])}
      </fieldset>
      <div className="md:col-span-2">
        <button type="submit" disabled={state === "sending"} className="btn-glow inline-flex min-h-12 items-center justify-center bg-accent px-6 text-body text-accent-ink disabled:opacity-60">
          {state === "sending" ? "Saving…" : "Join the waitlist"}
        </button>
        {state === "error" && <p role="alert" className="mt-3 text-small text-[var(--bad)]">{msg}</p>}
        <p className="mt-3 text-small text-muted">No spam. We store your answers only to decide whether to build this.</p>
      </div>
    </form>
  );
}
