import Link from "next/link";
import { getPlayApps, hasIcon, playLink } from "@/lib/registry";

/** Quiet strip of TVC's own apps on Google Play, driven by the registry. */
export function OwnApps() {
  const apps = getPlayApps();
  if (apps.length === 0) return null;
  return (
    <div className="mt-20 border-t border-[var(--glass-line)] pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 className="text-small font-semibold text-muted">Our own apps on Google Play</h3>
        <Link href="/apps" className="text-small text-muted hover:text-ink">
          All apps
        </Link>
      </div>
      <ul className="mt-5 flex flex-wrap gap-3">
        {apps.map((app) => {
          const link = playLink(app);
          if (!link) return null;
          const inner = (
            <>
              {hasIcon(app.slug) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/app-icons/${app.slug}.png`} alt="" width={32} height={32} className="size-8 rounded-[7px]" />
              ) : (
                <span aria-hidden className="flex size-8 items-center justify-center rounded-[7px] bg-surface-2 text-small">
                  {app.name.slice(0, 2)}
                </span>
              )}
              {app.name}
            </>
          );
          const cls = "flex min-h-12 items-center gap-3 py-2 pr-5 pl-2 text-small text-muted transition-colors hover:text-ink";
          return (
            <li key={app.slug}>
              {link.external ? (
                <a href={link.href} target="_blank" rel="noopener noreferrer" className={cls}>
                  {inner}
                </a>
              ) : (
                <Link href={link.href} className={cls}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
