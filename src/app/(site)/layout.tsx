import { Reveal } from "@/components/home/reveal";
import { SiteFooter, SiteHeader, frame } from "@/components/site-chrome";

// Chrome for inner pages: app pages, policies, admin. Same header and frame as the homepage.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  // .live: the same light theme as the homepage (tokens in globals.css).
  return (
    <div className="live flex min-h-full flex-col">
      <Reveal />
      <SiteHeader
        links={[
          { label: "Services", href: "/#services" },
          { label: "Our work", href: "/work" },
          { label: "Contact", href: "/#contact", wide: true },
        ]}
      />
      <main className={`${frame} flex-1 pt-12 md:pt-20`}>{children}</main>
      <SiteFooter />
    </div>
  );
}
