#!/usr/bin/env bash
# Supplemental verification only; never attach live runtime credentials.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
provider="${1:-}"
case "$provider" in
  circleci) expected="${CIRCLE_SHA1:-}" ;;
  azure) expected="${BUILD_SOURCEVERSION:-}" ;;
  *) echo "Usage: $0 circleci|azure" >&2; exit 64 ;;
esac
actual="$(git rev-parse HEAD)"
[[ -n "$expected" && "$actual" == "$expected" ]] || { echo "Checkout SHA mismatch or missing provider SHA" >&2; exit 1; }
printf 'Supplemental CI provider=%s commit=%s\n' "$provider" "$actual"
for key in DATABASE_URL ADTECH_TEST_DATABASE_URL CLOUDFLARE_API_TOKEN CLOUDFLARE_API_KEY NEON_API_KEY STRIPE_SECRET_KEY JWT_ACCESS_SECRET TCDC_MFA_CUSTODY_KEY TCDC_STAGING_ACCESS_TOKEN; do
  if [[ -n "${!key:-}" ]]; then printf 'Unexpected runtime variable %s\n' "$key" >&2; exit 1; fi
done
export CI=true
[[ "$(node --version)" == 'v24.16.0' ]] || { echo 'Unexpected Node version' >&2; exit 1; }
npm ci --ignore-scripts --no-audit --no-fund
case "$provider" in
  circleci)
    npm run build
    node --experimental-strip-types --test --test-reporter=spec tests/*.test.mjs
    ;;
  azure)
    npm run build
    node scripts/mig07/verify.mjs --build
    node --test scripts/mig07/verify.test.mjs
    ;;
esac
printf 'Supplemental verification PASS (%s, %s)\n' "$provider" "$actual"
