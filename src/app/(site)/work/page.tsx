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

      <section className="glass mt-16 flex flex-wrap items-center justify-between gap-6 rounded-[var(--radius-card)] p-8 md:p-10">
        <h2 className="text-title font-semibold tracking-[-0.03em]">Want something like this built?</h2>
        <a href="https://www.thevibecoder.co.in/#contact" className={`${button} btn-glow rounded-full font-medium`}>
          Start a project
        </a>
      </section>
    </>
  );
}
