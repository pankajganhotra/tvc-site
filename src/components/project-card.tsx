import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { STATUS_UI } from "@/lib/project-status";
import type { Project } from "@/lib/projects";

const small = "inline-flex min-h-11 items-center rounded-full border border-[var(--glass-line)] px-4 text-small transition-colors hover:border-accent-text/40 hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function StatusBadge({ status }: { status: Project["status"] }) {
  const ui = STATUS_UI[status];
  return (
    <Badge className={ui.badge} aria-label={`Status: ${ui.label}`} title={ui.hint}>
      <span aria-hidden className={`size-2 rounded-full ${ui.dot}`} />
      {ui.label}
    </Badge>
  );
}

function Initials({ name, size }: { name: string; size: number }) {
  const w = name.split(/\s+/).filter(Boolean);
  return (
    <span aria-hidden style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center rounded-[10px] bg-surface-2 text-small font-semibold text-accent-text">
      {(w.length > 1 ? w[0][0] + w[1][0] : name.slice(0, 2)).toUpperCase()}
    </span>
  );
}

export function ProjectIcon({ project, size = 40 }: { project: Project; size?: number }) {
  if (!project.icon) return <Initials name={project.name} size={size} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={project.icon} alt="" width={size} height={size} className="shrink-0 rounded-[10px]" />;
}

export function ProjectCard({ project }: { project: Project }) {
  const meta = [project.category, project.kind === "app" ? "Android" : project.kind].filter(Boolean).slice(0, 3);
  const external = project.detailHref.startsWith("http");
  return (
    <Card className="h-full transition-colors duration-150 hover:border-accent-text/40">
      {project.screenshots.length > 0 && (
        <ul aria-label={`${project.name} screenshots`} className="flex snap-x snap-mandatory gap-2 overflow-x-auto p-5 pb-0">
          {project.screenshots.map((src, i) => (
            <li key={src} className="w-[30%] min-w-[96px] shrink-0 snap-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${project.name} screenshot ${i + 1}`} width={180} height={320} loading="lazy" className="aspect-[9/16] w-full rounded-xl border border-[var(--glass-line)] bg-surface-2 object-cover" />
            </li>
          ))}
        </ul>
      )}
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 items-center gap-3">
            <ProjectIcon project={project} />
            <h3 className="text-title leading-[1.1] font-semibold tracking-[-0.03em]">
              {external ? (
                <a href={project.detailHref} className="hover:text-accent-text">{project.name}</a>
              ) : (
                <Link href={project.detailHref} className="hover:text-accent-text">{project.name}</Link>
              )}
            </h3>
          </div>
          <StatusBadge status={project.status} />
        </div>
      </CardHeader>
      <CardContent>
        <p className="line-clamp-2 text-muted">{project.tagline}</p>
        {meta.length > 0 && (
          <ul aria-label="Tags" className="mt-auto flex flex-wrap gap-2 pt-1 text-small text-ink/80">
            {meta.map((m) => (
              <li key={m} className="rounded-full border border-[var(--glass-line)] px-3 py-0.5 capitalize">{m}</li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter>
        <div className="flex flex-wrap gap-2">
          {project.links.map((l) =>
            l.external ? (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={small}>{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} className={small}>{l.label}</Link>
            ),
          )}
          {project.kind === "app" && <Link href={project.detailHref} className={small}>Details</Link>}
        </div>
        {project.updatedAt && (
          <time dateTime={project.updatedAt} className="text-small text-faint">Updated {longDate(project.updatedAt)}</time>
        )}
      </CardFooter>
    </Card>
  );
}
