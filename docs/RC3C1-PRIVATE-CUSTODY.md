# RC3C.1 — Private institutional asset input custody (local candidate)

RC3B is locally accepted from the owner's ten real-browser checks. The browser receipt and 17 hashes are preserved in `evidence/rc3b-owner-reported.json`; `scripts/verify-rc3b.mjs` can recheck the actual local host without opening a database connection. The original host overlay, studio assets, and all 175 migrations remain unchanged.

## Implementation

- `src/08-persistence/private-media-custody.ts`: scope authorization, raster-only preflight port, bounded prepared bytes, SHA-256, durable reservation contract, conditional create, verified object readback, idempotent confirmation and reconciliation of uncertain writes. Confirmation is not scanning, moderation, approval or publication.
- `integration/host-private-media/r2-adapter.ts`: narrow Workers R2 candidate using conditional create and private cache metadata. No public URL or deletion operation. The future host must supply a dedicated private binding, never use the existing business or evidence buckets.
- `integration/host-private-media/preflight-adapter.ts`: reuses host `prepareOfficialMedia`, rejecting non-raster formats before preflight; host sanitizer is not reimplemented.
- `tests/rc3c-private-custody.test.mjs`: tests with synthetic storage, registry and preflight ports; includes the actual adapter's conditional-create arguments using a fake bucket.

## Boundary and outstanding gates

This is a functional domain increment, not mounted Hono/Next/Drizzle integration. Registry methods are still ports; quota/retention, durable owner-bound metadata and atomic audit implementation are required. The server must issue upload intent IDs, resolve the signed current actor, authorize the owned project, recheck authority in reservation/confirmation transactions, and translate errors without exposing provider details. The local fake tests do not establish the real R2 runtime behavior, image sanitation, database concurrency or security of any live binding. Do not activate either adapter directly. No new cloud resources, real asset uploads, public buckets, remote branch, migration, or deployment. Next increment: actual Drizzle registry with an additive local migration and actual Hono local-only upload endpoint; then authenticated gateway and UI asset references, private preview only after trusted processing. Video, QR destination persistence, retention and moderation remain separate gates. The 8 MiB cap is an internal absolute ceiling inherited from the studio; the host MEDIA preflight has its own stricter per-type cap. No commercial quota or expenditure is approved by this implementation.
