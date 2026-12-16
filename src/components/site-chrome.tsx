import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { getShared } from "@/lib/registry";

/** One frame for the whole site: equal outer margins, content up to 1280px. */
export const frame = "mx-auto w-full max-w-[var(--frame-max)] px-[var(--margin)]";

/** The one button shape: square, flat, 48px tall. */
export const button =
  "inline-flex min-h-12 items-center justify-center px-6 text-body transition-[background-color,color,transform] duration-150 active:scale-[0.97]";

export const textLink =
  "text-accent-text underline decoration-1 underline-offset-[6px] transition-colors duration-150 hover:text-ink";

/** Section opener: mono eyebrow ("01 — Services"), the h2, optional lede. Rises in once. */
export function SectionHead({ n, label, title, lede, id }: { n: string; label: string; title: string; lede?: string; id?: string }) {
  return (
    <div>
      <p className="eyebrow mono rise">
        <b>{n}</b> — {label}
      </p>
      <h2 id={id} className="rise mt-5 max-w-[22ch] text-head leading-[1] font-semibold tracking-[-0.04em]" data-step={1}>{title}</h2>
      {lede && <p className="rise mt-5 max-w-[52ch] text-muted" data-step={2}>{lede}</p>}
    </div>
  );
}

/** Small mono chip: sector, years, stack. */
export const chip = "mono rounded-full border border-[var(--glass-line)] px-3 py-1 text-ink/80";

export function mailto(subject: string) {
  return `mailto:${getShared().developer.supportEmail}?subject=${encodeURIComponent(subject)}`;
}

/** Plain bar: wordmark, a few links, one action. */
export function SiteHeader({ links }: { links: { label: string; href: string; wide?: boolean }[] }) {
  return (
    <header className={`${frame} relative flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-6`}>
      <Wordmark />
      <nav aria-label="Main" className="flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-3 text-small sm:gap-x-3">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={`${l.wide ? "hidden md:inline-flex" : "hidden sm:inline-flex"} min-h-10 items-center rounded-full px-4 transition-colors hover:bg-surface hover:text-ink`}>
            {l.label}
          </Link>
        ))}
        <Link href="/#contact" className={`${button} btn-glow rounded-full px-5 text-small`}>
          Start a project <span aria-hidden className="ml-2">→</span>
        </Link>
        <details className="sm:hidden">
          <summary className="flex min-h-12 min-w-12 px-4 cursor-pointer list-none items-center justify-center rounded-full glass text-small [&::-webkit-details-marker]:hidden" aria-label="Menu">
            Menu
          </summary>
          <ul className="absolute inset-x-[var(--margin)] z-10 mt-2 sm:inset-x-auto rounded-[var(--radius-card)] bg-surface p-2 shadow-lg">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-12 items-center px-4 hover:text-accent-text">{l.label}</Link>
              </li>
            ))}
          </ul>
        </details>
      </nav>
    </header>
  );
}

/** Quiet close for inner pages: the studio, the address, the legal links. */
export function SiteFooter() {
  const { developer } = getShared();
  return (
    <footer className="mt-[var(--section-gap)] border-t border-[var(--glass-line)] bg-[var(--glass)]">
      <div className={`${frame} grid gap-8 py-16 grid-cols-[minmax(0,1fr)] md:grid-cols-12`}>
        <div className="md:col-span-6">
          <Wordmark />
          <p className="mt-4 max-w-[40ch] text-muted">
            An independent software studio in India. We design, build and ship web platforms, realtime systems and mobile apps for founders.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-3 md:col-span-4 md:col-start-9 md:flex-col">
          <li><Link href="/#case-studies" className={textLink}>Case studies</Link></li>
          <li><Link href="/work" className={textLink}>Our work</Link></li>
          <li><Link href="/privacy" className={textLink}>Privacy</Link></li>
          <li><a href={`mailto:${developer.supportEmail}`} className={`${textLink} break-all`}>{developer.supportEmail}</a></li>
        </ul>
        <p className="text-small text-muted md:col-span-12">© {new Date().getFullYear()} {developer.displayName}</p>
      </div>
    </footer>
  );
}
