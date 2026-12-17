import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { button } from "@/components/site-chrome";
import { GROUPS, STATUS_UI, type StatusGroup } from "@/lib/project-status";
import { countByGroup, getProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Our work",
  description: "Everything TVC is building, with live status.",
};

const PACKAGES = [
  {
    id: "launch",
    name: "Launch",
    for: "A credible site for a founder or local business",
    price: "$900",
    timeline: "5 working days",
    bullets: ["Up to 5 pages, responsive, contact form", "Basic SEO and analytics", "Deployed on your domain", "2 rounds of revisions, 14 days of free fixes"],
    pay: "50% upfront, 50% on delivery",
  },
  {
    id: "build",
    name: "Build",
    for: "A small product that needs a web app or MVP",
    price: "$3,200",
    timeline: "3 to 4 weeks",
    bullets: ["Marketing site, login, 1 core feature, admin view", "Supabase or Firebase backend, deployed", "3 rounds of revisions per milestone", "30 days of free fixes"],
    pay: "40% / 30% / 30% by milestone",
  },
  {
    id: "ship",
    name: "Ship",
    for: "A founder who needs an Android app in Google Play",
    price: "$4,800",
    timeline: "4 to 6 weeks",
    bullets: ["Flutter Android app, up to 5 screens, auth, 1 backend integration", "Play listing assets, internal and closed test release", "3 rounds of revisions", "30 days of free fixes"],
    pay: "40% / 30% / 30% by milestone",
  },
];

const REELFARM_SHOTS = [
  { src: "/reelfarm/dashboard.webp", title: "Dashboard", text: "What posts next, what is queued and what needs your approval, on one screen.", alt: "Reelfarm dashboard showing next post, queue size and episodes waiting for approval" },
  { src: "/reelfarm/generate.webp", title: "Generate", text: "Describe a scene, pick your characters as references and get an image or a full reel.", alt: "Reelfarm Studio with a prompt box, character references and aspect ratio choices" },
  { src: "/reelfarm/library.webp", title: "Library", text: "Every video you have made, searchable, in folders, ready to post or reuse.", alt: "Reelfarm library grid of captioned vertical videos with search and folders" },
  { src: "/reelfarm/calendar.webp", title: "Scheduler", text: "A month view of what goes out when, across every connected channel.", alt: "Reelfarm calendar with scheduled posts on each day of the month" },
  { src: "/reelfarm/clips.webp", title: "Clips", text: "Finds the best moments in long videos and cuts them into captioned 9:16 clips.", alt: "Reelfarm clips page listing source videos with detected moments" },
];

type Filter = StatusGroup | "all";

export default async function WorkPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter: Filter = GROUPS.some((g) => g.id === status) ? (status as StatusGroup) : "all";
  const projects = getProjects();
  const counts = countByGroup(projects);
  const shown = projects.filter((p) => (filter === "all" ? STATUS_UI[p.status].group !== "archived" : STATUS_UI[p.status].group === filter));
  const summary = [`${counts.all} projects`, ...GROUPS.filter((g) => g.id !== "archived" && counts[g.id] > 0).map((g) => `${counts[g.id]} ${g.label.toLowerCase()}`)];
  const tabs: { id: Filter; label: string }[] = [{ id: "all", label: "All" }, ...GROUPS];
  const tab = "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-small transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

  return (
    <>
      <h1 className="text-[clamp(3rem,3rem+5vw,6rem)] leading-[0.95] font-semibold tracking-[-0.04em]">Our work</h1>
      <p className="mt-6 max-w-[48ch] text-lead leading-[1.45] text-muted">Everything TVC is building, with live status.</p>
      <p className="mt-3 text-small text-faint">{summary.join(" · ")}</p>

      <nav aria-label="Filter by status" className="mt-8 -mx-[var(--margin)] flex gap-2 overflow-x-auto px-[var(--margin)] pb-2">
        {tabs.map((t) => {
          const active = t.id === filter;
          return (
            <Link
              key={t.id}
              href={t.id === "all" ? "/work" : `/work?status=${t.id}`}
              aria-current={active ? "page" : undefined}
              className={`${tab} ${active ? "border-transparent bg-accent text-accent-ink" : "border-[var(--glass-line)] text-muted hover:text-ink"}`}
            >
              {t.label}
              <span className="tabular-nums opacity-80">{counts[t.id]}</span>
            </Link>
          );
        })}
      </nav>

      {shown.length === 0 ? (
        <p className="mt-12 text-muted">Nothing here yet.</p>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p.slug} className="min-w-0">
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      )}

      <section id="reelfarm" className="mt-16 scroll-mt-6">
        <h2 className="text-title font-semibold tracking-[-0.03em]">Reelfarm, inside the app</h2>
        <p className="mt-3 max-w-[60ch] text-lead leading-[1.45] text-muted">Reelfarm is a web app for creators and small brands who want a steady stream of short videos without filming. Pick a niche or a story, and it writes the script, makes the video, adds captions and schedules it to Instagram Reels and YouTube Shorts. Screenshots below are from the live app.</p>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {REELFARM_SHOTS.map((s, i) => (
            <li key={s.src} className={`glass flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] ${i === 0 ? "md:col-span-2" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} width={1200} height={s.src.includes("library") ? 500 : 750} alt={s.alt} loading="lazy" className="h-auto w-full" />
              <div className="p-6">
                <h3 className="text-lead font-semibold">{s.title}</h3>
                <p className="mt-1 text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <a href="https://reelfarm.thevibecoder.co.in" target="_blank" rel="noopener noreferrer" className={`${button} btn-glow mt-8 rounded-full font-medium`}>Open Reelfarm</a>
      </section>

      <section id="templates" className="mt-16 scroll-mt-6">
        <h2 className="text-title font-semibold tracking-[-0.03em]">Templates you can launch with</h2>
        <p className="mt-3 max-w-[48ch] text-lead leading-[1.45] text-muted">A working store, booking flow or dashboard you rebrand and ship, instead of starting from a blank page. All demos use fictional brands and sample data.</p>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          <li className="glass flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/templates/ecommerce-desktop.webp" width={1200} height={750} alt="Catalogue page of the e-commerce template: product grid with search, filters and sort" loading="lazy" className="h-auto w-full" />
            <div className="flex flex-1 flex-col p-8">
              <h3 className="text-lead font-semibold">E-commerce store</h3>
              <p className="mt-2 text-small text-muted">A 3D exploded-view hero where the product assembles from points of light, plus catalogue, configurator, checkout, order tracking and an admin with orders, stock and sales. Works end to end in the demo, and rebrands from one config file.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="https://store-template.thevibecoder.co.in" target="_blank" rel="noopener noreferrer" className={`${button} btn-glow rounded-full font-medium`}>Open the live demo</a>
              </div>
              <p className="mt-4 text-small text-faint">Template demo, not a real shop. No payments are taken.</p>
            </div>
          </li>
          <li className="glass flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/templates/food-ordering-desktop.webp" width={1200} height={750} alt="Home of the food ordering template: a physics burger counter with ingredients to throw and stack on a plate" loading="lazy" className="h-auto w-full" />
            <div className="flex flex-1 flex-col p-8">
              <h3 className="text-lead font-semibold">Food ordering</h3>
              <p className="mt-2 text-small text-muted">Ingredients are soft, weighty objects: throw them, stack them, and the tower that stands is the order, with the price following. Menu with filters, checkout, a live order tracker, a kitchen board and a menu editor. Works end to end in the demo, and rebrands from one config file.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="https://tvc-tpl-food.vercel.app" target="_blank" rel="noopener noreferrer" className={`${button} btn-glow rounded-full font-medium`}>Open the live demo</a>
              </div>
              <p className="mt-4 text-small text-faint">Template demo, not a real restaurant. No payments are taken.</p>
            </div>
          </li>
          <li className="glass flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/templates/real-estate-desktop.webp" width={1200} height={750} alt="Home of the real estate template: a tower you fly into, with a floor picker and available homes" loading="lazy" className="h-auto w-full" />
            <div className="flex flex-1 flex-col p-8">
              <h3 className="text-lead font-semibold">Real estate</h3>
              <p className="mt-2 text-small text-muted">Fly from the skyline into the building and pick a floor. Drag the sun to see the light at any hour. Listings with filters, saved homes, visit booking and an agent view. Rebrands from one config file.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="https://tvc-tpl-realestate.vercel.app" target="_blank" rel="noopener noreferrer" className={`${button} btn-glow rounded-full font-medium`}>Open the live demo</a>
              </div>
              <p className="mt-4 text-small text-faint">Template demo, not a real developer. No payments are taken.</p>
            </div>
          </li>
        </ul>
      </section>

      <section id="packages" className="mt-16 scroll-mt-6">
        <h2 className="text-title font-semibold tracking-[-0.03em]">Want something like this built?</h2>
        <p className="mt-3 max-w-[48ch] text-lead leading-[1.45] text-muted">Fixed price. Fixed timeline. You see working software every week.</p>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {PACKAGES.map((p) => (
            <li key={p.id} className="glass flex min-w-0 flex-col rounded-[var(--radius-card)] p-8">
              <h3 className="text-lead font-semibold">{p.name}</h3>
              <p className="mt-1 text-small text-muted md:min-h-[2lh]">{p.for}</p>
              <p className="mt-6 text-[clamp(2.5rem,2.5rem+1vw,3.25rem)] leading-none font-semibold tracking-[-0.04em]">{p.price}</p>
              <p className="mt-2 text-small text-accent-text">{p.timeline}</p>
              <ul className="mt-6 flex-1 space-y-2 text-small text-muted">
                {p.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <p className="mt-6 text-small text-faint">{p.pay}</p>
              <Link href={`/?package=${p.id}#contact`} className={`${button} btn-glow mt-6 rounded-full font-medium`}>
                Start a project
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-small text-faint">Prices in USD. Final quote after a 20-minute call. 50% to start.</p>
      </section>
    </>
  );
}
