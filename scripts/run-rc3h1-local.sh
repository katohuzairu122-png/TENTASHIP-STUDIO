#!/usr/bin/env bash
# Read-only accepted host verification. All narration generation stays in a temporary local directory.
set -euo pipefail
PKG="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PKG"
node --experimental-strip-types --test tests/*.test.mjs
node scripts/rc3h1-local-check.mjs 'D:/TIDCS-HOST-RC3' "${1:-windows-sapi}"
