import type { Metadata } from "next";
import Link from "next/link";
import { AppIcon, STATUS_LABEL } from "@/components/app-icon";
import { appUrls, getPlayApps, playLink } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Our apps",
  description: "TVC's own Android apps on Google Play.",
};

export default function AppsPage() {
  const apps = getPlayApps();
  const btn =
    "relative z-10 inline-flex min-h-11 items-center rounded-full border border-line px-4 text-small text-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";
  return (
    <>
      <h1 className="font-display text-display leading-[0.92] font-light tracking-[-0.05em]">Our apps</h1>
      <p className="mt-8 max-w-[44ch] text-lead leading-[1.45] text-muted">Our own Android apps on Google Play.</p>
      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {apps.map((app) => {
          const link = playLink(app);
          return (
            <li
              key={app.slug}
              className="relative flex items-start gap-5 rounded-[20px] border border-line bg-surface p-6 transition-colors focus-within:bg-surface-2 hover:bg-surface-2 sm:p-8 md:last:odd:col-span-2"
            >
              <AppIcon app={app} size={56} />
              <div className="min-w-0 flex-1">
                <h2 className="text-title leading-[1.1] font-semibold tracking-[-0.03em]">
                  <Link
                    href={appUrls(app).page}
                    className="after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent-text"
                  >
                    {app.name}
                  </Link>
                </h2>
                <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-small text-muted">
                  <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                  {STATUS_LABEL[app.status]}
                </p>
                {app.tagline && <p className="mt-3 line-clamp-1 text-muted">{app.tagline}</p>}
                {link && (
                  <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <span aria-hidden className="text-small text-accent-text">
                      View app →
                    </span>
                    {link.external ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer" className={btn}>
                        Get it on Google Play
                      </a>
                    ) : (
                      <Link href={link.href} className={btn}>
                        Join the test
                      </Link>
                    )}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
