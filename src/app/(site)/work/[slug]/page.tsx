import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectIcon, Stage, StatusBadge } from "@/components/project-card";
import { button } from "@/components/site-chrome";
import { GROUPS, getFileProject, getFileProjects } from "@/lib/projects";

export function generateStaticParams() {
  return getFileProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = getFileProject((await params).slug);
  return p ? { title: p.name, description: p.tagline } : {};
}

export default async function WorkDetailPage({ params }: PageProps<"/work/[slug]">) {
  const p = getFileProject((await params).slug);
  if (!p) notFound();
  const group = GROUPS.find((g) => g.id === p.group);

  return (
    <article>
      <Link href={`/work?type=${p.group}`} className="inline-flex min-h-11 items-center text-muted underline-offset-[6px] hover:text-ink hover:underline">
        All {group?.label.toLowerCase()}
      </Link>

      <header className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
        <div>
          <div className="flex items-center gap-4">
            <ProjectIcon project={p} size={56} />
            <StatusBadge status={p.status} />
          </div>
          <h1 className="mt-6 text-head leading-[1] font-semibold tracking-[-0.04em]">{p.name}</h1>
          <p className="mt-4 max-w-[40ch] text-lead leading-[1.4] text-muted">{p.tagline}</p>
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer" className={`${button} btn-glow mt-8 rounded-full font-medium`}>
              {p.cta ?? "Visit the site"}
            </a>
          )}
          {p.note && <p className="mt-4 text-small text-faint">{p.note}</p>}
        </div>
        <Stage project={p} eager />
      </header>

      {p.description.length > 0 && (
        <div className="mt-16 max-w-[62ch] space-y-4 text-body leading-[1.6]">
          {p.description.map((d) => (
            <p key={d}>{d}</p>
          ))}
        </div>
      )}

      {p.gallery.length > 0 && (
        <section aria-labelledby="inside" className="mt-16">
          <h2 id="inside" className="text-title font-semibold tracking-[-0.03em]">Inside {p.name}</h2>
          <ul className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2">
            {p.gallery.map((s, i) => (
              <li key={s.src} className={i === 0 ? "md:col-span-2" : undefined}>
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.alt} width={1200} height={750} loading="lazy" className="h-auto w-full rounded-[var(--radius-card)] border border-[var(--glass-line)] bg-surface-2" />
                  <figcaption className="mt-4">
                    <span className="block text-lead font-semibold">{s.title}</span>
                    <span className="mt-1 block max-w-[56ch] text-muted">{s.text}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
