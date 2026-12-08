import { execFileSync } from "node:child_process";
import path from "node:path";
import { z } from "zod";
import projectsJson from "@/content/projects.json";
import { showcase } from "@/content/showcase";
import { groupRank, STATUS_UI, type Status, type StatusGroup } from "./project-status";
import { getPublicApps, hasIcon, iconPath, playLink } from "./registry";
import { STATUSES } from "./schema";

const path0 = z.string().startsWith("/");

/** Non-app projects (Reelfarm channels, Brightwater): the one file `src/content/projects.json`. */
export const projectFileSchema = z
  .array(
    z.object({
      slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
      name: z.string().min(1),
      tagline: z.string().max(80),
      status: z.enum(STATUSES),
      kind: z.enum(["channel", "series", "tool"]),
      category: z.string().optional(),
      featured: z.boolean().default(false),
      screenshots: z.array(path0).max(3),
      icon: path0.optional(),
      /** The product's own homepage; shown as a "Website" link only when set. */
      url: z.url().optional(),
      links: z.array(z.object({ label: z.string(), href: z.string(), external: z.boolean() })).default([]),
      updatedAt: z.iso.date(),
      order: z.number().default(100),
    }),
  )
  .refine((p) => new Set(p.map((x) => x.slug)).size === p.length, "duplicate slug");

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  status: Status;
  kind: string;
  category?: string;
  featured: boolean;
  screenshots: string[];
  icon?: string;
  links: { label: string; href: string; external: boolean }[];
  updatedAt?: string;
  order: number;
  detailHref: string;
};

/** Commit date of a file when the registry is a git checkout (local runs); undefined in the Vercel build, which strips .git. */
function gitDate(file: string): string | undefined {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", path.basename(file)], { cwd: path.dirname(file), stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}

export function sortProjects(list: Project[]): Project[] {
  return [...list].sort(
    (a, b) =>
      groupRank(a.status) - groupRank(b.status) ||
      a.order - b.order ||
      (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "") ||
      a.name.localeCompare(b.name),
  );
}

export function getProjects(): Project[] {
  const files = projectFileSchema.parse(projectsJson).map(({ url, ...p }): Project => {
    const links = url ? [...p.links, { label: "Website", href: url, external: true }] : p.links;
    return { ...p, links, detailHref: links[0]?.href ?? "/work" };
  });
  const apps = getPublicApps().map((app): Project => {
    const play = playLink(app);
    const links = [
      ...(play ? [{ label: play.external ? "Google Play" : "Join the test", href: play.href, external: play.external }] : []),
      ...(app.web.url ? [{ label: "Web", href: app.web.url.startsWith("http") ? app.web.url : `https://${app.web.url}`, external: true }] : []),
    ];
    const show = showcase[app.slug] ?? {};
    return {
      slug: app.slug,
      name: app.name,
      tagline: app.tagline,
      status: app.status,
      kind: "app",
      category: app.category || undefined,
      featured: show.featured ?? false,
      screenshots: show.screenshots ?? [],
      icon: hasIcon(app.slug) ? `/app-icons/${app.slug}.png` : undefined,
      links,
      updatedAt: gitDate(path.join(path.dirname(iconPath(app.slug)), "app.json")),
      order: 50,
      detailHref: `/apps/${app.slug}`,
    };
  });
  return sortProjects([...apps, ...files]);
}

export function countByGroup(list: Project[]): Record<StatusGroup | "all", number> {
  const counts = { all: list.length, live: 0, testing: 0, development: 0, archived: 0 };
  for (const p of list) counts[STATUS_UI[p.status].group]++;
  return counts;
}
