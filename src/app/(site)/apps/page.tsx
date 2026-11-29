import type { Metadata } from "next";
import Link from "next/link";
import { STATUS_LABEL } from "@/components/app-icon";
import { appUrls, getPlayApps, hasIcon, playLink } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Our apps",
  description: "TVC's own Android apps on Google Play.",
};

export default function AppsPage() {
  const apps = getPlayApps();
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
  const cta = "text-accent-text underline underline-offset-[6px] hover:text-ink";
  return (
    <>
      <h1 className="font-display text-display leading-[0.92] font-light tracking-[-0.05em]">Our apps</h1>
      <p className="mt-8 max-w-[44ch] text-lead leading-[1.45] text-muted">Our own Android apps on Google Play.</p>
      <ul className="mt-12 grid gap-3 md:grid-cols-2">
        {apps.map((app) => {
          const link = playLink(app);
          return (
            <li key={app.slug} className="flex items-start gap-5 bg-surface p-6">
              {hasIcon(app.slug) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/app-icons/${app.slug}.png`} alt={`${app.name} app icon`} width={64} height={64} className="size-16 rounded-[14px]" />
              ) : (
                <span aria-hidden className="flex size-16 items-center justify-center rounded-[14px] bg-surface-2">
                  {app.name.slice(0, 2)}
                </span>
              )}
              <div className="min-w-0">
                <h2 className="text-lead leading-[1.15] font-semibold">{app.name}</h2>
                <p className="mt-1 text-small text-muted">{STATUS_LABEL[app.status]}</p>
                {app.tagline && <p className="mt-2 text-muted">{app.tagline}</p>}
                <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                  {link &&
                    (link.external ? (
                      <a href={link.href} {...ext} className={cta}>
                        Get it on Google Play
                      </a>
                    ) : (
                      <Link href={link.href} className={cta}>
                        Join the test
                      </Link>
                    ))}
                  <Link href={appUrls(app).page} className="text-muted hover:text-ink">
                    About the app
                  </Link>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
