import Link from "next/link";
import { ProjectIcon, StatusBadge } from "@/components/project-card";
import { getProjects } from "@/lib/projects";

/** Short strip of pinned projects on the home page; the full list and filters live at /work. */
export function OurWorkStrip() {
  const tiles = getProjects().filter((p) => p.featured).slice(0, 4);
  if (tiles.length === 0) return null;
  return (
    <section id="our-work" className="mx-auto w-full max-w-[var(--frame-max)] scroll-mt-6 px-[var(--margin)] pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-head leading-[1] font-semibold tracking-[-0.035em]">Products we have built and shipped.</h2>
          <p className="mt-4 text-muted">Our own apps and channels, with live status.</p>
        </div>
        <Link href="/work" className="text-accent-text underline underline-offset-[6px] hover:text-ink">See all projects</Link>
      </div>
      <ul className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((p) => (
          <li key={p.slug} className="min-w-0">
            <Link href={p.slug === "reelfarm-channels" ? "/work" : p.detailHref} className="glass flex h-full flex-col gap-3 rounded-[var(--radius-card)] p-4 transition-colors hover:border-accent-text/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text">
              {p.screenshots[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.screenshots[0]} alt={`${p.name} screenshot`} width={180} height={320} loading="lazy" className="aspect-[9/16] w-full rounded-xl bg-surface-2 object-cover" />
              ) : (
                <div className="flex aspect-[9/16] w-full items-center justify-center rounded-xl bg-surface-2"><ProjectIcon project={p} size={56} /></div>
              )}
              <h3 className="text-lead leading-[1.1] font-semibold">{p.name}</h3>
              <StatusBadge status={p.status} />
              <p className="line-clamp-1 text-small text-muted">{p.tagline}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
