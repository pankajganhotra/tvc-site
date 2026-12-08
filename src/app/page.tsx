import Link from "next/link";
import { LeadForm, EngagementButton } from "@/components/home/lead-form";
import { OurWorkStrip } from "@/components/our-work-strip";
import { Reveal } from "@/components/home/reveal";
import { SectionHead, SiteHeader, button, chip, frame } from "@/components/site-chrome";
import { engagements, processStages, proof, serviceFields, work } from "@/content/studio";
import { getShared } from "@/lib/registry";

const BRIGHTWATER = [
  { key: "leo", name: "Leo Hart" },
  { key: "chloe", name: "Chloe Sterling" },
  { key: "richard", name: "Richard Vance" },
  { key: "maya", name: "Maya Brooks" },
  { key: "tyler", name: "Tyler Blake" },
  { key: "rose", name: "Grandma Rose" },
];

const HERO_SCENES = [
  { key: "lobby", alt: "The Brightwater lobby, a scene made with Reelfarm" },
  { key: "rooftop", alt: "The Brightwater rooftop, a scene made with Reelfarm" },
  { key: "ballroom", alt: "The Brightwater ballroom, a scene made with Reelfarm" },
  { key: "showroom", alt: "The Brightwater showroom, a scene made with Reelfarm" },
];

export default function Home() {
  const { developer, social } = getShared();
  const mail = (subject: string) => `mailto:${developer.supportEmail}?subject=${encodeURIComponent(subject)}`;
  const price = (starts: string) => starts.replace(/^from \$/, "from ").replace(/k\b/, ",000").replace("4.5,000", "4,500");

  return (
    <div className="live aurora aurora-top min-h-full">
      <Reveal />
      <SiteHeader
        links={[
          { label: "Services", href: "#services" },
          { label: "Case studies", href: "#case-studies", wide: true },
          { label: "Our work", href: "#our-work", wide: true },
          { label: "Pricing", href: "#pricing", wide: true },
          { label: "Contact", href: "#contact" },
        ]}
      />

      <main>
        {/* Hero: pitch, See work, and the proof strip (as the reference folio does) */}
        <section><div className={`${frame} pt-14 md:pt-24`}>
          <div className="grid items-center gap-12 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="mono rise inline-flex items-center gap-3 rounded-full border border-[var(--glass-line)] bg-[var(--glass)] px-4 py-2 text-muted">
                <span aria-hidden className="live-dot size-1.5 rounded-full bg-accent" />
                Taking new projects
              </p>
              <h1 className="fade-text rise mt-8 max-w-[15ch] text-display leading-[0.98] font-semibold tracking-[-0.04em]" data-step={1}>
                We design and build your product, and ship every week.
              </h1>
              <p className="rise mt-8 max-w-[52ch] text-lead leading-[1.45] text-muted" data-step={2}>
                TVC is an independent software studio. We take founders from first sketch to a live product in the stores and on the web.
              </p>
              <div className="rise mt-10 flex flex-wrap gap-3" data-step={3}>
                <a href="#case-studies" className={`${button} rounded-full btn-glow font-medium`}>
                  See work <span aria-hidden className="ml-2">↓</span>
                </a>
                <a href="#contact" className={`${button} rounded-full glass font-medium hover:bg-surface`}>
                  Start a project <span aria-hidden className="ml-2">→</span>
                </a>
              </div>
              <p className="mt-6 text-small text-faint">Names withheld under NDA; references on request.</p>
            </div>
            <ul aria-label="Scenes from Brightwater, made with Reelfarm" className="rise grid grid-cols-2 gap-3 md:col-span-5" data-step={2}>
              {HERO_SCENES.map((s) => (
                <li key={s.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/studio/bw-${s.key}.jpg`} alt={s.alt} width={512} height={512} className="aspect-square w-full rounded-[var(--radius-card)] border border-[var(--glass-line)] bg-surface object-cover" />
                </li>
              ))}
            </ul>
          </div>
          <dl className="cells rise mt-16 grid-cols-2 md:mt-24 md:grid-cols-4">
            {proof.map((p, i) => (
              <div key={p.label} className="flex flex-col-reverse justify-end p-5 md:p-7">
                <dt className="mt-3 text-small text-muted">{p.label}</dt>
                <dd>
                  <span className="mono block pb-3 text-faint">{String(i + 1).padStart(2, "0")} / {String(proof.length).padStart(2, "0")}</span>
                  <span className="font-display text-[clamp(2rem,1.4rem+2.2vw,3.25rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums">{p.value}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div></section>

        {/* Services: four statements as joined cells */}
        <section id="services" className={`${frame} scroll-mt-6 pt-[var(--section-gap)]`}>
          <SectionHead n="01" label="Services" title="What we build for you" />
          <ul className="cells rise mt-12 md:grid-cols-2">
            {serviceFields.map((f, i) => (
              <li key={f.id} className="p-6 md:p-10">
                <p className="mono text-faint">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)] leading-[1.08] font-semibold tracking-[-0.03em]">{f.phrase}</h3>
                <p className="mt-4 max-w-[48ch] text-muted">{f.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Client work */}
        <section id="case-studies" className={`${frame} scroll-mt-6 pt-[var(--section-gap)]`}>
          <SectionHead n="02" label="Case studies" title="Results for founders" />
          <ul className="mt-12 grid gap-4 md:grid-cols-2 md:[&>li:last-child:nth-child(odd)]:col-span-2">
            {work.map((w) => (
              <li key={w.id} className="glass flex flex-col rounded-[var(--radius-card)] p-6 md:p-8">
                <p className="flex flex-wrap gap-2">
                  <span className={`${chip} text-accent-text`}>{w.sector}</span>
                  <span className={chip}>{w.years}</span>
                </p>
                <h3 className="mt-5 text-title leading-[1.1] font-semibold tracking-[-0.03em]">{w.title}</h3>
                <p className="mt-4 max-w-[52ch] text-muted">{w.outcome}</p>
                <ul aria-label="Stack" className="mt-auto flex flex-wrap gap-2 pt-6">
                  {w.stack.slice(0, 4).map((t) => (
                    <li key={t} className={chip}>
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        {/* In-house product: Reelfarm, with Brightwater as what it makes */}
        <section id="reelfarm" className={`${frame} scroll-mt-6 pt-[var(--section-gap)]`}>
          <div className="glass grid gap-10 rounded-[var(--radius-card)] p-8 md:grid-cols-12 md:p-14 [&>*]:min-w-0">
            <div className="md:col-span-5">
              <p className="eyebrow mono"><b>03</b> — AI video, in-house</p>
              <h2 className="mt-5 text-head leading-[1] font-semibold tracking-[-0.04em]">Video that makes itself</h2>
              <p className="mt-6 max-w-[44ch] text-ink/80">
                Our in-house AI studio, Reelfarm, produces scenes and channels on a schedule: it writes the series, keeps the cast consistent, voices every
                line, renders the videos and publishes them. Brightwater is what it makes. We can build one for you.
              </p>
              <ol aria-label="How Reelfarm works" className="mt-8 flex flex-wrap items-center gap-2">
                {["Script", "Storyboard", "Voice", "Render", "Publish"].map((step, i) => (
                  <li key={step} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden className="text-muted">→</span>}
                    <span className={chip}>{step}</span>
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

        {/* Our work strip: pinned projects, full list at /work */}
        <OurWorkStrip />

        {/* Process: the weekly loop */}
        <section id="process" className={`${frame} pt-[var(--section-gap)]`}>
          <SectionHead n="05" label="Process" title="Shipped in weekly loops" />
          <ol className="mt-12 grid gap-10 md:grid-cols-4 md:gap-8">
            {processStages.map((s, i) => (
              <li key={s.title} className="rise relative border-l border-[var(--glass-line)] pb-0 pl-8 md:border-t md:border-l-0 md:pt-8 md:pl-0" data-step={i}>
                <span aria-hidden className="absolute top-1 -left-[5px] size-[9px] rounded-full bg-accent md:-top-[5px] md:left-0" />
                <p className="mono text-accent-text">{s.duration}</p>
                <h3 className="mt-3 text-lead leading-[1.15] font-semibold">{s.title}</h3>
                <p className="mt-3 max-w-[36ch] text-muted">{s.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Pricing */}
        <section id="pricing" className={`${frame} scroll-mt-6 pt-[var(--section-gap)]`}>
          <SectionHead n="06" label="Pricing" title="Ways to work" lede="Fixed scope or monthly. Pick one and tell us about your project." />
          <ul className="mt-12 grid gap-4 md:grid-cols-3">
            {engagements.map((e) => (
              <li key={e.id} className="glass flex flex-col rounded-[var(--radius-card)] p-6 md:p-8">
                <p className="mono text-muted">{e.id === "sprint" ? "One-off, in US dollars" : "Monthly, in US dollars"}</p>
                <p className="mt-3 text-title leading-[1.05] font-semibold tracking-[-0.03em] tabular-nums">{price(e.starts)}</p>
                <h3 className="mt-6 text-lead font-semibold">{e.name}</h3>
                <p className="mt-2 text-muted">
                  {e.cadence}. {e.bestFor} {e.includes.join(", ")}.
                </p>
                <EngagementButton name={e.name} className={`${button} mt-6 rounded-full glass font-medium hover:bg-surface`} />
              </li>
            ))}
          </ul>
        </section>

        {/* Contact: lead form */}
        <section id="contact" className={`${frame} scroll-mt-6 pt-[var(--section-gap)]`}>
          <div className="grid gap-10 rounded-[var(--radius-card)] glass px-6 py-12 md:grid-cols-12 md:px-14 md:py-20 [&>*]:min-w-0">
            <div className="md:col-span-5">
              <p className="eyebrow mono"><b>07</b> — Contact</p>
              <h2 className="mt-5 text-head leading-[1] font-semibold tracking-[-0.04em]">Tell us what you want to build.</h2>
              <p className="mt-6 max-w-[36ch] text-lead leading-[1.45] text-ink/80">A few lines is enough. We reply within 2 working days.</p>
            </div>
            <div className="md:col-span-7">
              <LeadForm email={developer.supportEmail} />
            </div>
          </div>
        </section>
      </main>

      <footer className={`${frame} mt-16 flex flex-wrap items-center justify-between gap-6 py-10 text-small text-muted`}>
        <span>
          © {new Date().getFullYear()} {developer.displayName}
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
