# RC3C.4/5 — Private asset library and operational acceptance

## Scope and inherited acceptance

Owner-reported RC3C.2/3: host API source and test typecheck passed; migration 0175 generated and all 176 applied in `tidcs_rc3c_rehearsal`; 11 Hono/JWT/SQL integration tests passed with a synthetic R2 port; five separate local Miniflare R2 checks passed. Prior RC3B browser acceptance is preserved. This does not constitute production authorization.

## Implemented

- Dedicated `assets-api/[[...parts]]` same-origin gateway, exact five operations, local API origin, current signed account namespace, strict origin/Sec-Fetch-Site check, existing server-only authenticated API client, fresh authoritative backend authorization. Binary body bounded at 3 MiB. No arbitrary paths, URLs, delivery, publish or delete.
- Separate `TIDCS_ASSETS_WEB_ENABLED` flag, in addition to existing project/studio/handoff flags. Existing studio CSP unchanged (same origin only when project flag enabled). The private asset panel is hidden by default. Existing project library remains intact.
- Explicit project selection, refresh custody list, issue opaque server upload intent, raster file selection, private quarantine, metadata receipt and reconciliation of an existing intent. No automatic intent retries, no raw asset in localStorage, no server byte preview, no image attachment to a composition, no public URL, no approved/publication state. On ambiguity refresh and reuse the same intent, not a replacement. No deletion/expiry or commercial quota policy in this batch.
- Project API may additionally access the exact disposable RC3C database **only when the assets API flag is enabled**. Original RC3 database gate remains unchanged by default. Both routes can therefore operate on the same database for a real browser rehearsal. No schema changes.
- Hash-checked six-file overlay with four original files backed up, migration and prior receipt verification, all 176 existing migrations unchanged. No cloud resource changes. No new dependencies.
- Browser acceptance harness derived from accepted RC3B suite: 10 existing project checks plus 9 asset custody checks against actual Next gateway, actual Hono project/asset routers, real PostgreSQL and a disposable local Miniflare R2 bucket; three local supporting account read adapters only. Synthetic users and SQL rows retained; emulator objects disappear when the harness exits. This is not a durable storage retention test or full Worker runtime test. The asset IDs are retained as evidence, not operational assets.

## Execution on owner host

1. Extract cumulative ZIP into a new package folder (not into host). `node scripts/prepare-rc3c45.mjs "D:/TIDCS-HOST-RC3"`.
2. From that package run `bash scripts/run-rc3c45-local.sh`. Script isolates environment files, validates API and web, lint, migration drift, performs local Next build, verifies loopback Docker port and runs browser test against existing RC3C rehearsal DB, then restores env files. Stop on failure; no repeat migration or DB creation. If restoration conflict occurs original env file remains in separate hold directory. Do not delete that directory.
3. Expect `TIDCS-RC3C45-BROWSER-*.json` with 19 PASS and `unexpectedWrite:false`. Runtime checks remain pending until executed. If overlay was interrupted, preserve backups and inspect before retry. Existing RC3B database is not used.

## Validation and limitations

211 standalone tests and 56 preview HTTP resource checks passed; new gateway policy passes standalone strict TS validation and host route syntax transpilation; full host typecheck and integrated browser/R2 test are pending. Browser harness uses real local R2 through Miniflare with one injected ambiguous write, not a production R2 binding. No actual publication, provider moderation, asset byte delivery or image reference persistence is implemented. Next development: RC3D/E authoritative product/policy synchronization and campaigns/scheduling. No production readiness claim; PSC-01 remains enforced.
