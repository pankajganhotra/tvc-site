import Link from "next/link";
import { notFound } from "next/navigation";
import { AppIcon } from "@/components/app-icon";
import { PolicyToc } from "@/components/policy-toc";
import { textLink } from "@/components/site-chrome";
import { appUrls, getApp, getApps, getShared, isTesting, testPagePath } from "@/lib/registry";
import type { App } from "@/lib/schema";

export const appStaticParams = () => getApps().map((a) => ({ slug: a.slug }));

export async function loadApp(params: Promise<{ slug: string }>): Promise<App> {
  const app = getApp((await params).slug);
  if (!app) notFound();
  return app;
}

/**
 * Long-form pages for one app (privacy, terms, support, deletion, testing): a single 68ch reading column with a
 * sticky table of contents (details on mobile), the app's icon in the header and its other pages below.
 */
export function PolicyShell({
  app,
  title,
  children,
}: {
  app: App;
  title: string;
  children: React.ReactNode;
}) {
  const { developer, policy } = getShared();
  const urls = appUrls(app);
  const pages = [
    { label: `About ${app.name}`, href: urls.page },
    ...(isTesting(app) ? [{ label: "Join the test", href: testPagePath(app) }] : []),
    { label: "Privacy policy", href: urls.privacy },
    { label: "Terms of use", href: urls.terms },
    ...(app.privacy.accounts ? [{ label: "Delete your account", href: urls.deleteAccount }] : []),
    { label: "Support", href: urls.support },
  ];

  return (
    <article className="policy-layout lg:grid lg:grid-cols-[14rem_minmax(0,68ch)] lg:gap-16">
      <div className="lg:sticky lg:top-8 lg:self-start lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto">
        <PolicyToc />
      </div>
      <div className="min-w-0">
        <header className="rise flex items-start gap-4" data-step={0}>
          <AppIcon app={app} size={40} />
          <div>
            <h1 className="font-display text-head leading-[1.0] font-semibold tracking-[-0.035em]">{title}</h1>
            <p className="mt-3 text-small text-muted">
              {app.name} by {developer.displayName}. Last updated{" "}
              <time dateTime={policy.effectiveDate}>{policy.effectiveDate}</time>.
            </p>
          </div>
        </header>
        <div className="policy rise mt-10" data-policy-body data-step={1}>
          {children}
        </div>
        <nav aria-label={`${app.name} pages`} className="mt-16 border-t border-[var(--glass-line)] pt-8">
          <p className="mb-3 text-small text-faint">More from {app.name}</p>
          <ul className="flex flex-col gap-1">
            {pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className={`${textLink} inline-block py-2`}>
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </article>
  );
}
