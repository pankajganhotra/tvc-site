"use client";

import { useEffect, useState } from "react";

const TYPES = ["Mobile app", "Web product", "Audit / rescue", "Other"];
const BUDGETS = ["Under $5k", "$5–15k", "$15k+", "Not sure"];
const TIMELINES = ["As soon as possible", "Within 3 months", "Later this year", "Just exploring"];

const PACKAGES: Record<string, string> = {
  launch: "Launch package ($900)",
  build: "Build package ($3,200)",
  ship: "Ship package ($4,800)",
  "ai-chat": "AI chat add-on ($200)",
};

const field = "mt-2 min-h-12 w-full rounded-xl border border-[var(--glass-line)] bg-surface px-4 text-body text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

/** Lead form for v1: builds a mailto: from the fields (no paid form service). Engagement buttons dispatch `tvc:engagement`. */
export function LeadForm({ email }: { email: string }) {
  const [type, setType] = useState(TYPES[0]);
  const [engagement, setEngagement] = useState("");

  useEffect(() => {
    const on = (e: Event) => setEngagement((e as CustomEvent<string>).detail);
    window.addEventListener("tvc:engagement", on);
    const pkg = PACKAGES[new URLSearchParams(window.location.search).get("package") ?? ""];
    if (pkg) {
      queueMicrotask(() => {
        setEngagement(pkg);
        setType(pkg.startsWith("Ship") ? TYPES[0] : TYPES[1]);
      });
    }
    return () => window.removeEventListener("tvc:engagement", on);
  }, []);

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = [
      `Name: ${d.get("name")}`,
      `Email: ${d.get("email")}`,
      `Project type: ${type}`,
      ...(engagement ? [`Engagement: ${engagement}`] : []),
      `Budget: ${d.get("budget")}`,
      `Timeline: ${d.get("timeline")}`,
      "",
      `${d.get("message")}`,
    ].join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Project brief: ${type}`)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form onSubmit={send} className="grid gap-5 md:grid-cols-2">
      <label className="block text-small">Name
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="block text-small">Email
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <fieldset className="md:col-span-2">
        <legend className="text-small">Project type</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}
              className={`min-h-12 rounded-full border px-5 text-small transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text ${type === t ? "border-transparent bg-accent text-accent-ink" : "border-[var(--glass-line)] text-muted hover:text-ink"}`}>
              {t}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block text-small">Budget
        <select name="budget" defaultValue="Not sure" className={field}>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select>
      </label>
      <label className="block text-small">Timeline
        <select name="timeline" defaultValue={TIMELINES[0]} className={field}>{TIMELINES.map((b) => <option key={b}>{b}</option>)}</select>
      </label>
      {engagement && <p className="text-small text-accent-text md:col-span-2">Engagement: {engagement}</p>}
      <label className="block text-small md:col-span-2">Message
        <textarea name="message" required rows={5} className={`${field} py-3`} />
      </label>
      <div className="md:col-span-2">
        <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center rounded-full btn-glow px-8 font-medium md:w-auto">Send project brief</button>
        <p className="mt-4 text-small text-muted">We reply within 2 working days. Or write to <a href={`mailto:${email}`} className="text-accent-text underline underline-offset-4">{email}</a>.</p>
      </div>
    </form>
  );
}

/** Pricing CTA: scrolls to the form and preselects the engagement. */
export function EngagementButton({ name, className }: { name: string; className: string }) {
  return (
    <a href="#contact" className={className} onClick={() => window.dispatchEvent(new CustomEvent("tvc:engagement", { detail: name }))}>
      Start a project
    </a>
  );
}
