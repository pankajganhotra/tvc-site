# tvc-site

thevibecoder.co.in: homepage, per-app policy pages, admin console (Next.js 16, Vercel).
Part of the TVC split (TVCA-10). The app registry (`apps/`, `shared/`) lives in `tvc-core`
(currently still `apps-infra`) and is fetched at build time by `scripts/fetch-registry.sh`.

Stable URLs Play Console points at: `/apps/<slug>/privacy`, `/delete-account`, `/terms`, `/support`,
`/app-ads.txt`, `/.well-known/assetlinks.json`. Never change them.

## Local
    REGISTRY_DIR=../apps-infra pnpm dev
    REGISTRY_DIR=../apps-infra pnpm check && pnpm lint && pnpm typecheck && pnpm build

## Vercel env
`TVC_CORE_TOKEN` (read-only PAT on the core repo), `TVC_CORE_REPO` (`apps-infra` until the rename, then `tvc-core`), optional `TVC_CORE_REF`.
The core repo triggers a Deploy Hook when the registry changes.
