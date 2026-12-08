import type { Metadata } from "next";
import Link from "next/link";
import { AppIcon, STATUS_LABEL } from "@/components/app-icon";
import { SectionHead, button, chip, textLink } from "@/components/site-chrome";
import { appMedia, appScreens } from "@/content/media";
import { appUrls, getApp, getReleases, isTesting, playStoreUrl, supportEmail, testPagePath } from "@/lib/registry";
import { appStaticParams, loadApp } from "./shared";

export const dynamicParams = false;
export const generateStaticParams = appStaticParams;

export async function generateMetadata({ params }: PageProps<"/apps/[slug]">): Promise<Metadata> {
  const app = getApp((await params).slug);
  // The same page answers on <slug>.thevibecoder.co.in; search engines get the one address.
  return { title: app?.name, description: app?.tagline, alternates: app && { canonical: appUrls(app).page } };
}

const TRACK: Record<string, string> = { internal: "Internal testing", alpha: "Closed testing", beta: "Open testing", production: "Production" };
/** Store-listing text: an intro paragraph, then CAPS-headed bullet sections. Only the sections become feature blocks. */
function parseDescription(text: string) {
  const blocks = text.trim().split(/\n{2,}/);
  const sections = blocks
    .map((b) => b.split("\n").map((l) => l.trim()).filter(Boolean))
    .filter((l) => l.length > 1 && l[0] === l[0].toUpperCase() && /[A-Z]/.test(l[0]) && l.slice(1).every((x) => x.startsWith("•")))
    .map((l) => ({ title: l[0].charAt(0) + l[0].slice(1).toLowerCase(), items: l.slice(1, 4).map((x) => x.replace(/^•\s*/, "")) }));
  const intro = blocks.filter((b) => !b.startsWith("•") && b.split("\n").length === 1 && b !== b.toUpperCase()).slice(0, 1);
  return { sections: sections.slice(0, 3), intro: intro[0] ?? "", plain: sections.length === 0 };
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function AppPage({ params }: PageProps<"/apps/[slug]">) {
  const app = await loadApp(params);
  const urls = appUrls(app);
  const testing = isTesting(app);
  const last = getReleases(app.slug).at(-1);
  const media = appMedia[app.slug];
  const screens = appScreens[app.slug] ?? [];
  const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

  const primary =
    app.status === "production"
      ? { label: "Get it on Google Play", href: playStoreUrl(app), external: true }
      : testing
        ? { label: "Join the test", href: testPagePath(app), external: false }
        : null;

  const { sections, intro, plain } = app.description ? parseDescription(app.description) : { sections: [], intro: "", plain: false };
  // The phone frame shows the first real screenshot (or the app's clip); without one the icon sits beside the text.
  const heroShot = screens[0] ?? (media?.kind === "image" ? media : null);
  const hasPhone = Boolean(heroShot || media?.kind === "video");
  const pill = `${chip} inline-flex items-center gap-2 text-muted`;

  return (
    <>
      <section className={hasPhone ? "grid grid-cols-[minmax(0,1fr)] gap-12 md:grid-cols-12 md:items-center" : ""}>
        <div className={`flex flex-col gap-8 ${hasPhone ? "md:col-span-7" : "md:flex-row md:items-center md:gap-12"}`}>
          {!hasPhone && <AppIcon app={app} size={160} />}
          <div>
            <p className={pill}>
              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              {STATUS_LABEL[app.status]}
            </p>
            <h1 className="rise mt-6 break-words [overflow-wrap:anywhere] font-display text-display leading-[0.98] font-semibold tracking-[-0.04em]">{app.name}</h1>
            {app.tagline && <p className="rise mt-8 max-w-[34ch] text-lead leading-[1.45]">{app.tagline}</p>}
            {last && (
              <p className="mt-4 text-small text-muted">
                Build {last.versionCode} · {dateFmt.format(new Date(last.at))}
              </p>
            )}
            <div className="rise mt-10 flex flex-wrap items-center gap-x-8 gap-y-4" data-step={2}>
              {primary &&
                (primary.external ? (
                  <a href={primary.href} {...ext} className={`${button} btn-glow rounded-full`}>
                    {primary.label}
                  </a>
                ) : (
                  <Link href={primary.href} className={`${button} btn-glow rounded-full`}>
                    {primary.label}
                  </Link>
                ))}
              {app.quickInstallUrl && (
                <a href={app.quickInstallUrl} {...ext} className={textLink}>
                  Quick install
                </a>
              )}
              {app.homepageUrl && (
                <a href={app.homepageUrl} {...ext} className={textLink}>
                  Product site
                </a>
              )}
              {urls.subdomain && (
                <a href={urls.subdomain} {...ext} className={textLink}>
                  Open web app
                </a>
              )}
            </div>
            {app.quickInstallUrl && (
              <p className="mt-4 max-w-[52ch] text-small text-muted">
                Quick install needs Internal app sharing turned on in the Play Store once.{" "}
                <Link href={`${testPagePath(app)}#quick-install`} className={textLink}>
                  How to turn it on
                </Link>
              </p>
            )}
          </div>
        </div>
        {hasPhone && (
          <div className="rise mx-auto w-full max-w-[17.5rem] md:col-span-4 md:col-start-9" data-step={1}>
            <div className="rounded-[2.5rem] border-[6px] border-surface-2 bg-surface-2 p-0">
              {media?.kind === "video" && !screens[0] ? (
                <video src={media.src} poster={media.poster} autoPlay muted loop playsInline aria-label={media.alt} className="aspect-[9/19.5] w-full rounded-[2rem] bg-surface object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={heroShot!.src} alt={heroShot!.alt} width={720} height={1560} className="aspect-[9/19.5] w-full rounded-[2rem] bg-surface object-cover object-top" />
              )}
            </div>
          </div>
        )}
      </section>

      {screens.length > 0 && (
        <section className="mt-[var(--section-gap)]" aria-labelledby="screens">
          <SectionHead id="screens" n="01" label="Screens" title="On the phone" />
          <ul className="-mx-[var(--margin)] mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--margin)] pb-4">
            {screens.map((sc) => (
              <li key={sc.src} className="w-[12.5rem] shrink-0 snap-start md:w-[15rem]">
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sc.src} alt={sc.alt} width={720} height={1560} loading="lazy" className="aspect-[9/19.5] w-full rounded-2xl border border-line bg-surface object-cover object-top" />
                  <figcaption className="mt-3 text-small text-muted">{sc.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {app.description && (
        <section className="mt-[var(--section-gap)]" aria-labelledby="about">
          <SectionHead id="about" n="02" label="About" title={`What ${app.name} does`} />
          {plain ? (
            <p className="rise mt-10 max-w-[62ch] whitespace-pre-line text-body">{app.description}</p>
          ) : (
            <>
              {intro && <p className="rise mt-10 max-w-[62ch] text-body">{intro}</p>}
              <ul className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-3">
                {sections.map((sec) => (
                  <li key={sec.title} className="rise border-t border-line pt-6" data-step={1}>
                    <span aria-hidden className="mono mb-4 block text-faint">0{sections.indexOf(sec) + 1}</span>
                    <h3 className="text-lead font-medium">{sec.title}</h3>
                    <ul className="mt-3 flex flex-col gap-2 text-muted">
                      {sec.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {last && (
        <section className="mt-[var(--section-gap)]" aria-labelledby="release">
          <h2 id="release" className="sr-only">Release facts</h2>
          <dl className="rise grid grid-cols-2 gap-x-8 gap-y-6 border-y border-line py-8 md:grid-cols-3">
            <div>
              <dt className="mono text-muted">Track</dt>
              <dd className="mt-1 text-lead">{TRACK[last.track] ?? last.track}</dd>
            </div>
            <div>
              <dt className="mono text-muted">Build</dt>
              <dd className="mt-1 text-lead tabular-nums">{last.versionCode}</dd>
            </div>
            <div>
              <dt className="mono text-muted">Shipped</dt>
              <dd className="mt-1 text-lead">{dateFmt.format(new Date(last.at))}</dd>
            </div>
          </dl>
          {last.notes && <p className="mt-6 max-w-[62ch] text-muted">{last.notes}</p>}
        </section>
      )}

      {testing && (
        <section className="mt-16" aria-labelledby="join">
          <h2 id="join" className="text-lead font-medium">How to join the test</h2>
          <ol className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-3">
            {[
              "Join the testers group with the Google account you use on Play.",
              "Open the test link and tap Become a tester.",
              "Install the app from Google Play and tell us what breaks.",
            ].map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="text-lead tabular-nums text-accent-text">{i + 1}</span>
                <span className="text-muted">{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6">
            <Link href={testPagePath(app)} className={textLink}>Full instructions</Link>
          </p>
        </section>
      )}

      <section className="mt-16" aria-label="Help and legal">
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-1 border-t border-line pt-6">
          <li><Link className={`${textLink} inline-block py-2`} href={urls.privacy}>Privacy</Link></li>
          <li><Link className={`${textLink} inline-block py-2`} href={urls.terms}>Terms</Link></li>
          {app.privacy.accounts && (
            <li><Link className={`${textLink} inline-block py-2`} href={urls.deleteAccount}>Delete account</Link></li>
          )}
          <li><Link className={`${textLink} inline-block py-2`} href={urls.support}>Support</Link></li>
          <li><a className={`${textLink} inline-block break-all py-2`} href={`mailto:${supportEmail()}`}>{supportEmail()}</a></li>
        </ul>
      </section>
    </>
  );
}
