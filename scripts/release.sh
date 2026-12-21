#!/usr/bin/env bash
# Ship a JS/asset update to phones without App Review (EAS Update).
# Usage: scripts/release.sh [production|preview] "what changed"
# Needs: `eas login`, EAS_PROJECT_ID set (see docs/RELEASES.md). Native changes still need a store build.
set -euo pipefail
BRANCH="${1:-production}"
MSG="${2:-update}"
cd "$(dirname "$0")/.."
echo "1/3 Type check, lint, tests…"
npx tsc --noEmit
CI=1 npx expo lint
npx jest --silent
echo "2/3 Publishing update to '$BRANCH'…"
npx eas-cli@latest update --branch "$BRANCH" --message "$MSG" --non-interactive
echo "3/3 Done. Phones download it on next open and use it on the open after that."
