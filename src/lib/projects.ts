import { execFileSync } from "node:child_process";
import path from "node:path";
import { z } from "zod";
import projectsJson from "@/content/projects.json";
import { showcase } from "@/content/showcase";
import { groupRank, type Status } from "./project-status";
import { getPublicApps, hasIcon, iconPath } from "./registry";
import { STATUSES } from "./schema";

const path0 = z.string().startsWith("/");

/** The tabs on /work, in display order. Registry apps are always "app". */
export const GROUPS = [
  { id: "product", label: "Products" },
  { id: "app", label: "Apps" },
  { id: "template", label: "Templates" },
  { id: "client", label: "Client work" },
] as const;
export type Group = (typeof GROUPS)[number]["id"];
const GROUP_IDS = GROUPS.map((g) => g.id) as [Group, ...Group[]];

/** Everything on /work that is not a registry app: `src/content/projects.json`. Each gets a page at /work/<slug>. */
export const projectFileSchema = z
  .array(
    z.object({
      slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
      name: z.string().min(1),
      tagline: z.string().max(80),
      status: z.enum(STATUSES),
      group: z.enum(GROUP_IDS),
      category: z.string().optional(),
      featured: z.boolean().default(false),
      /** 16:10 desktop screenshot shown in the card and at the top of the detail page. */
      cover: path0.optional(),
      screenshots: z.array(path0).max(3).default([]),
      icon: path0.optional(),
      /** The project's own site; the detail page's main button. */
      url: z.url().optional(),
      cta: z.string().optional(),
      description: z.array(z.string()).default([]),
      gallery: z.array(z.object({ src: path0, title: z.string(), text: z.string(), alt: z.string() })).default([]),
      note: z.string().optional(),
      updatedAt: z.iso.date(),
      order: z.number().default(100),
    }),
  )
  .refine((p) => new Set(p.map((x) => x.slug)).size === p.length, "duplicate slug");

export type FileProject = z.infer<typeof projectFileSchema>[number];

/** The one shape every card renders. */
export type Project = {
  slug: string;
  name: string;
  tagline: string;
  status: Status;
  group: Group;
  category?: string;
  featured: boolean;
  cover?: string;
  screenshots: string[];
  icon?: string;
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

/** Tab order first, then live before testing before in development, then the hand-set order, then newest. */
export function sortProjects(list: Project[]): Project[] {
  const tab = (g: Group) => GROUP_IDS.indexOf(g);
  return [...list].sort(
    (a, b) =>
      tab(a.group) - tab(b.group) ||
      groupRank(a.status) - groupRank(b.status) ||
      a.order - b.order ||
      (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "") ||
      a.name.localeCompare(b.name),
  );
}

export function getFileProjects(): FileProject[] {
  return projectFileSchema.parse(projectsJson);
}

export function getFileProject(slug: string): FileProject | undefined {
  return getFileProjects().find((p) => p.slug === slug);
}

export function getProjects(): Project[] {
  const files = getFileProjects().map(({ slug, name, tagline, status, group, category, featured, cover, screenshots, icon, updatedAt, order }): Project => ({
    slug, name, tagline, status, group, category, featured, cover, screenshots, icon, updatedAt, order, detailHref: `/work/${slug}`,
  }));
  const apps = getPublicApps().map((app): Project => {
    const show = showcase[app.slug] ?? {};
    return {
      slug: app.slug,
      name: app.name,
      tagline: app.tagline,
      status: app.status,
      group: "app",
      category: app.category || "Android",
      featured: show.featured ?? false,
      screenshots: show.screenshots ?? [],
      icon: hasIcon(app.slug) ? `/app-icons/${app.slug}.png` : undefined,
      updatedAt: gitDate(path.join(path.dirname(iconPath(app.slug)), "app.json")),
      order: 50,
      detailHref: `/apps/${app.slug}`,
    };
  });
  return sortProjects([...apps, ...files]);
}

