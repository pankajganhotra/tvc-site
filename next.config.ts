import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Registry JSON is read with fs; ship it with server functions for any on-demand render.
  outputFileTracingIncludes: { "/**": ["./.registry/apps/**/*", "./.registry/shared/**/*"] },
  async redirects() {
    // The app list moved to the portfolio. /apps/<slug>/* (policy pages Play links to) is untouched.
    return [{ source: "/apps", destination: "/work", permanent: true }];
  },
  async rewrites() {
    return [
      { source: "/.well-known/assetlinks.json", destination: "/assetlinks" },
      // Shagun Lifafa guest pages live in their own Vercel project (basePath /lifafa).
      { source: "/lifafa", destination: "https://lifafa-one.vercel.app/lifafa" },
      { source: "/lifafa/:path*", destination: "https://lifafa-one.vercel.app/lifafa/:path*" },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
