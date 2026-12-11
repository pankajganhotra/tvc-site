import type { Metadata } from "next";
import { VisitBeacon, WaitlistForm } from "./client";

export const metadata: Metadata = {
  title: "Renewals: see every subscription renewal before it charges you",
  description: "Concept: a local-first Android app that lists your subscription renewals. No account, no bank link, ₹199 / $2.99 once.",
  alternates: { canonical: "/apps/renewals" },
};

const ROWS = [
  ["Netflix", "Tomorrow", "₹649", true],
  ["iCloud 200 GB", "in 4 days", "₹219", true],
  ["Spotify", "in 9 days", "₹119", false],
  ["Adobe CC", "in 21 days", "₹1,675", false],
] as const;

function Phone({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="w-full max-w-[300px]">
      <div className="rounded-[2rem] border border-[var(--glass-line)] bg-surface p-4">{children}</div>
      <figcaption className="mono mt-3 text-small text-muted">{label} · Concept, not the final app</figcaption>
    </figure>
  );
}

export default function RenewalsPage() {
  return (
    <div className="pb-24">
      <VisitBeacon />
      <p className="mono text-small text-accent-text">Concept · waitlist</p>
      <h1 className="mt-4 max-w-4xl text-[length:var(--step-head)] leading-[1.02]">See every renewal before it charges you.</h1>
      <p className="mt-6 max-w-2xl text-lead text-muted">
        No account, no bank link. Your list stays on your phone. ₹199 / $2.99 once, no subscription.
      </p>
      <a href="#waitlist" className="btn-glow mt-8 inline-flex min-h-12 items-center bg-accent px-6 text-body text-accent-ink">Join the waitlist</a>

      <div className="mt-16 flex flex-wrap gap-10">
        <Phone label="Upcoming">
          <p className="mono text-small text-muted">This month</p>
          <p className="mt-1 text-[length:var(--step-lead)]">₹2,662 renewing</p>
          <ul className="mt-4 divide-y divide-[var(--glass-line)]">
            {ROWS.map(([n, when, amt, soon]) => (
              <li key={n} className="flex items-center justify-between py-3 text-small">
                <span>{n}<br /><span className={soon ? "text-accent-text" : "text-muted"}>{when}</span></span>
                <span className="mono">{amt}</span>
              </li>
            ))}
          </ul>
        </Phone>
        <Phone label="Reminder">
          <p className="mono text-small text-muted">Notification, 2 days before</p>
          <div className="mt-4 rounded-xl bg-surface-2 p-4 text-small">
            <p className="font-medium">Netflix renews tomorrow</p>
            <p className="mt-1 text-muted">₹649 on 12 Dec. Cancel or keep?</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-small">
            <span className="border border-[var(--glass-line)] py-3 text-center">Keep</span>
            <span className="bg-accent py-3 text-center text-accent-ink">Open cancel page</span>
          </div>
        </Phone>
      </div>

      <section id="waitlist" className="mt-24 max-w-3xl scroll-mt-24">
        <h2 className="text-[length:var(--step-lead)]">Tell us if you&rsquo;d use it</h2>
        <p className="mt-3 text-muted">
          We&rsquo;re checking demand before we build. If enough people want it, we&rsquo;ll start an Android test and
          invite those who said yes to testing.
        </p>
        <div className="mt-8"><WaitlistForm /></div>
      </section>
    </div>
  );
}
