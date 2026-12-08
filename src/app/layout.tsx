import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { getShared } from "@/lib/registry";
import "./globals.css";

// Display face: a geometric grotesque, tight when big. Body: Inter. Mono: small labels and indexes only.
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jbmono", subsets: ["latin"] });

const { developer } = getShared();
// The site's own name: the studio's short name and its address. developer.displayName stays the legal/Play developer name.
const siteName = `${developer.shortName} — ${developer.domain}`;

export const metadata: Metadata = {
  metadataBase: new URL(developer.website),
  title: { default: siteName, template: `%s · ${developer.shortName}` },
  description:
    "TVC is an independent studio that builds and ships mobile apps, and engineers products for founders end to end.",
  authors: [{ name: developer.displayName, url: developer.website }],
  openGraph: { siteName, url: developer.website, type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${grotesk.variable} ${inter.variable} ${mono.variable} h-full`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
