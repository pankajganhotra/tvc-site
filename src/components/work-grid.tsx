"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { useState } from "react";
import { ProjectCard } from "@/components/project-card";
import type { Group, Project } from "@/lib/projects";

type Tab = Group | "all";
const EASE = [0.2, 0.7, 0.2, 1] as const;

/** Category tabs over one grid. Switching tabs keeps the URL in step (?type=) so a filtered view can be shared. */
export function WorkGrid({ projects, tabs, initial }: { projects: Project[]; tabs: { id: Group; label: string }[]; initial: Tab }) {
  const [tab, setTab] = useState<Tab>(initial);
  const all: { id: Tab; label: string }[] = [{ id: "all", label: "All" }, ...tabs.filter((t) => projects.some((p) => p.group === t.id))];
  const count = (id: Tab) => (id === "all" ? projects.length : projects.filter((p) => p.group === id).length);
  const shown = tab === "all" ? projects : projects.filter((p) => p.group === tab);

  function choose(id: Tab) {
    setTab(id);
    const url = new URL(window.location.href);
    if (id === "all") url.searchParams.delete("type");
    else url.searchParams.set("type", id);
    window.history.replaceState(null, "", url);
  }

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.28, ease: EASE }}>
      <LayoutGroup>
        <div role="group" aria-label="Show projects by type" className="mt-10 -mx-[var(--margin)] flex gap-1 overflow-x-auto border-b border-[var(--glass-line)] px-[var(--margin)]">
          {all.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => choose(t.id)}
                className={`relative inline-flex min-h-12 shrink-0 items-center gap-2 px-3 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-text ${active ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {t.label}
                <span className="text-small tabular-nums text-faint">{count(t.id)}</span>
                {active && <motion.span layoutId="work-tab" aria-hidden className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent-text" />}
              </button>
            );
          })}
        </div>

        <motion.ul layout className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="min-w-0"
              >
                <ProjectCard project={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </LayoutGroup>
    </MotionConfig>
  );
}
