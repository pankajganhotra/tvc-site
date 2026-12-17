import { routes, type VercelConfig } from "@vercel/config/v1";

// Production: www.thevibecoder.co.in (apex redirects here), plus *.thevibecoder.co.in for app
// subdomains (rewritten in src/proxy.ts). Deploys come from the Vercel Git integration:
// only pushes to main deploy (no per-PR previews: owner rule 2026-12-17, Vercel daily cap).
export const config: VercelConfig = {
  framework: "nextjs",
  git: { deploymentEnabled: { "**": false, main: true } },
  buildCommand: "bash scripts/fetch-registry.sh && pnpm check && pnpm build",
  installCommand: "pnpm install --frozen-lockfile",
  redirects: [
    {
      source: "/(.*)",
      destination: "https://www.thevibecoder.co.in/$1",
      permanent: true,
      has: [{ type: "host", value: "thevibecoder.co.in" }],
    },
  ],
  headers: [
    routes.header("/(.*)", [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
    ]),
    routes.header("/admin/(.*)", [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
    routes.header("/.well-known/assetlinks.json", [{ key: "Content-Type", value: "application/json" }]),
  ],
};
