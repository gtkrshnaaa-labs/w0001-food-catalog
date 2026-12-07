#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

HOST_PORT="${HOST_PORT:-4310}"
export HOST_PORT

if [ ! -d node_modules ]; then
  echo "[*] Installing pinned test dependencies..."
  npm ci --ignore-scripts --no-audit --no-fund
fi

if ! curl -fsS "http://127.0.0.1:${HOST_PORT}/healthz" >/dev/null 2>&1; then
  echo "[*] Catalog is not running. Deploying the container first..."
  bash scripts/sh/deploy.sh
fi

echo "[*] Running Playwright browser checks against http://127.0.0.1:${HOST_PORT}"
npx playwright test --config tests/playwright.config.js "$@"
