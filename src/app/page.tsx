import Link from "next/link";
import { OwnApps } from "@/components/own-apps";
import { Reveal } from "@/components/home/reveal";
import { SiteHeader, button, frame } from "@/components/site-chrome";
import { engagements, founder, processStages, proof, serviceFields, work } from "@/content/studio";
import { getShared } from "@/lib/registry";

const BRIGHTWATER = [
  { key: "leo", name: "Leo Hart" },
  { key: "chloe", name: "Chloe Sterling" },
  { key: "richard", name: "Richard Vance" },
  { key: "maya", name: "Maya Brooks" },
  { key: "tyler", name: "Tyler Blake" },
  { key: "rose", name: "Grandma Rose" },
];

export default function Home() {
  const { developer, social } = getShared();
  const mail = (subject: string) => `mailto:${developer.supportEmail}?subject=${encodeURIComponent(subject)}`;
  const groups = [
    { name: "One-off, in US dollars", items: engagements.filter((e) => e.id === "sprint") },
    { name: "Monthly, in US dollars", items: engagements.filter((e) => e.id !== "sprint") },
  ];
  const price = (starts: string) => starts.replace(/^from \$/, "from ").replace(/k\b/, ",000").replace("4.5,000", "4,500");

  return (
    <div className="live aurora aurora-top min-h-full">
      <Reveal />
      <SiteHeader
        links={[
          { label: "Services", href: "#services" },
          { label: "Reelfarm", href: "#reelfarm", wide: true },
          { label: "Work", href: "#work", wide: true },
          { label: "Pricing", href: "#pricing", wide: true },
          { label: "Contact", href: "#contact" },
        ]}
      />

      <main>
        {/* Hero: who TVC is for and what it does */}
        <section><div className={`${frame} pt-16 pb-24 md:pt-28 md:pb-36`}>
          <h1 className="max-w-[15ch] text-[clamp(3rem,7.5vw,7.25rem)] leading-[0.95] font-semibold tracking-[-0.04em]">
            We design and build software for founders, and ship every week.
          </h1>
          <p className="mt-8 max-w-[52ch] text-lead leading-[1.45] text-muted">
            TVC is an independent software studio in India, led by {founder.name}. We design, build and ship products for founders, from the first
            Figma frame to production.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={mail("New project")} className={`${button} rounded-full btn-glow font-medium`}>
              Start a project
            </a>
            <a href="#work" className={`${button} rounded-full glass font-medium hover:bg-surface`}>
              See work
            </a>
          </div>
        </div></section>

        {/* Services: four short statements in a grid instead of four full screens */}
        <section id="services" className={`${frame} scroll-mt-6 pt-28`}>
          <h2 className="text-head leading-[1] font-semibold tracking-[-0.035em]">For founders</h2>
          <ul className="mt-12 grid gap-3 md:grid-cols-2">
            {serviceFields.map((f, i) => (
              <li key={f.id} className={`rounded-[var(--radius-card)] p-8 md:p-10 ${i === 0 ? "tile-accent" : "glass"}`}>
                <h3 className="text-[clamp(1.75rem,1.2rem+1.8vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.03em]">{f.phrase}</h3>
                <p className={`mt-5 max-w-[48ch] ${i === 0 ? "text-ink/80" : "text-muted"}`}>{f.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* In-house product: Reelfarm, with Brightwater as what it makes */}
        <section id="reelfarm" className={`${frame} scroll-mt-6 pt-28`}>
          <div className="tile-accent grid gap-10 rounded-[var(--radius-card)] p-8 md:grid-cols-12 md:p-14 [&>*]:min-w-0">
            <div className="md:col-span-5">
              <p className="text-small text-accent-text">Our own product</p>
              <h2 className="mt-3 text-head leading-[1] font-semibold tracking-[-0.035em]">Reelfarm, our AI video studio</h2>
              <p className="mt-6 max-w-[44ch] text-ink/80">
                It writes a series, keeps the same cast across episodes, voices every line, renders short videos and schedules them to YouTube and
                Instagram. Brightwater, a Pixar-style series of short reversal stories, is what it makes. We build the same kind of AI pipeline for
                clients.
              </p>
              <ol aria-label="How Reelfarm works" className="mt-8 flex flex-wrap items-center gap-2 text-small">
                {["Script", "Storyboard", "Voice", "Render", "Publish"].map((step, i) => (
                  <li key={step} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden className="text-faint">→</span>}
                    <span className="glass rounded-full px-3 py-1">{step}</span>
                  </li>
                ))}
              </ol>
              <a href={mail("An AI pipeline like Reelfarm")} className={`${button} btn-glow mt-10 rounded-full font-medium`}>
                Build one with us
              </a>
            </div>
            <ul aria-label="The Brightwater cast" className="grid grid-cols-3 gap-3 md:col-span-7">
              {BRIGHTWATER.map((c) => (
                <li key={c.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/studio/bw-${c.key}.jpg`} alt={`${c.name}, a Brightwater character made with Reelfarm`} width={256} height={256} loading="lazy" className="aspect-square w-full rounded-2xl bg-surface object-cover" />
                  <p className="mt-2 text-small font-medium">{c.name}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Client work */}
        <section id="work" className={`${frame} scroll-mt-6 pt-28`}>
          <h2 className="text-head leading-[1] font-semibold tracking-[-0.035em]">Client work</h2>
          <dl className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
            {proof.map((p) => (
              <div key={p.label} className="flex flex-col-reverse rounded-[var(--radius-card)] glass p-6">
                <dt className="mt-3 text-small text-muted">{p.label}</dt>
                <dd className="text-[clamp(2.25rem,1.5rem+2.5vw,3.5rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums">{p.value}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {work.map((w) => (
              <li key={w.id} className="glass flex flex-col rounded-[var(--radius-card)] p-8">
                <p className="text-small text-accent-text">
                  {w.sector}, {w.years}
                </p>
                <h3 className="mt-2 text-lead leading-[1.25] font-semibold">{w.title}</h3>
                <p className="mt-4 max-w-[52ch] text-muted">{w.outcome}</p>
                <ul aria-label="Stack" className="mt-auto flex flex-wrap gap-2 pt-6">
                  {w.stack.map((t) => (
                    <li key={t} className="rounded-full border border-[var(--glass-line)] px-3 py-1 text-small text-ink/80">
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="mt-12 text-muted">Names withheld under NDA; references on request.</p>
          <OwnApps />
        </section>

        {/* Process: the weekly loop as one bar, each stage as long as it really takes */}
        <section id="process" className={`${frame} pt-28`}>
          <h2 className="text-head leading-[1] font-semibold tracking-[-0.035em]">Shipped in weekly loops</h2>
          <ol className="mt-12 flex flex-col gap-3 md:flex-row">
            {processStages.map((s, i) => {
                            return (
                <li key={s.title} className="flex min-w-0 flex-col md:min-w-[12rem]" style={{ flexGrow: s.weight, flexBasis: 0 }}>
                  <div className={`rounded-[var(--radius-card)] p-6 md:min-h-[11rem] ${i === 0 ? "tile-accent" : "glass"}`}>
                    <p className="text-lead leading-[1.15] font-semibold">{s.duration}</p>
                    <p className={`mt-2 ${i === 0 ? "text-ink/80" : "text-muted"}`}>{s.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Pricing */}
        <section id="pricing" className={`${frame} scroll-mt-6 pt-28`}>
          <div className="grid gap-12 md:grid-cols-12 [&>*]:min-w-0">
            <div className="md:col-span-4">
              <h2 className="text-head leading-[1] font-semibold tracking-[-0.035em]">Ways to work</h2>
              <p className="mt-6 max-w-[30ch] text-muted">
                Starting prices, so you can tell quickly whether we fit. One senior engineer leads every engagement.
              </p>
              <a href={mail("Which engagement fits?")} className="mt-6 inline-block font-semibold text-accent-text underline decoration-2 underline-offset-[6px] hover:text-ink">
                Ask which one fits
              </a>
            </div>
            <div className="grid gap-3 md:col-span-8 lg:grid-cols-2 [&>*]:min-w-0">
              {groups.map((g) => (
                <div key={g.name} className="rounded-[var(--radius-card)] glass p-8">
                  <h3 className="text-lead font-semibold">{g.name}</h3>
                  <ul className="mt-6 space-y-6">
                    {g.items.map((e) => (
                      <li key={e.id}>
                        <div className="flex items-baseline justify-between gap-6 text-lead">
                          <span className="font-semibold">{e.name}</span>
                          <span className="tabular-nums whitespace-nowrap">{price(e.starts)}</span>
                        </div>
                        <p className="mt-1 max-w-[40ch] text-muted">
                          {e.cadence}. {e.bestFor} {e.includes.join(", ")}.
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The close */}
        <section id="contact" className={`${frame} pt-28`}>
          <div className="rounded-[var(--radius-card)] glass px-6 py-16 md:px-14 md:py-24">
            <h2 className="text-[clamp(2.75rem,7vw,6rem)] leading-[0.95] font-semibold tracking-[-0.04em]">Ship yours with us.</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-12 md:items-end">
              <p className="text-lead leading-[1.45] text-ink/80 md:col-span-6">
                Tell us what you&rsquo;re building and when it needs to be live. We reply within a working day.
              </p>
              <a href={mail("New project")} className={`${button} min-h-14 rounded-full btn-glow font-medium md:col-span-3 md:col-start-10`}>
                Start a project
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className={`${frame} mt-16 flex flex-wrap items-center justify-between gap-6 py-10 text-small text-muted`}>
        <span>
          © {new Date().getFullYear()} {developer.displayName}, {founder.location}
        </span>
        <ul className="flex flex-wrap gap-6">
          <li>
            <a href={`mailto:${developer.supportEmail}`} className="hover:text-ink">
              {developer.supportEmail}
            </a>
          </li>
          {social.instagram && (
            <li>
              <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                Instagram
              </a>
            </li>
          )}
          <li>
            <Link href="/privacy" className="hover:text-ink">
              Privacy
            </Link>
          </li>
        </ul>
      </footer>
    </div>
  );
}
