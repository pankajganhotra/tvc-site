#!/usr/bin/env bash
# Build-time registry fetch: shallow-clones the TVC core repo (registry: apps/, shared/) into .registry.
# Needs TVC_CORE_TOKEN (read-only fine-grained PAT). Optional TVC_CORE_REPO (default tvc-core), TVC_CORE_REF (default main).
# Local dev: set REGISTRY_DIR=../tvc-core (or ../apps-infra) and skip this script.
set -euo pipefail
if [ -n "${REGISTRY_DIR:-}" ]; then echo "REGISTRY_DIR=$REGISTRY_DIR, skipping fetch"; exit 0; fi
: "${TVC_CORE_TOKEN:?set TVC_CORE_TOKEN (or REGISTRY_DIR for a local checkout)}"
rm -rf .registry
git clone --depth 1 --branch "${TVC_CORE_REF:-main}" \
  "https://x-access-token:${TVC_CORE_TOKEN}@github.com/pankajganhotra/${TVC_CORE_REPO:-tvc-core}.git" .registry
rm -rf .registry/.git
