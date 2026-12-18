# TIDCS v1.0.0-RC2 — full-studio local integration increment

## Status and scope
RC1 remains the accepted, independently preserved rollback baseline. RC2 extends it without starting a second creative system. The complete existing studio is served as a full-screen workspace opened from the native Institutional Media page inside the host's Publishing department. This is **not an iframe** and does not change the host's global frame policy. The new page has a Return to Publisher control; it attempts to flush the local save before leaving. All fifteen existing workspaces are bundled. Existing MEDIA draft imports remain text-only, deliberate, and unsaved until the host's authorized save action. All release flags are disabled by default. This is local integration preparation, not a completed production feature.

## New implementation
- `scripts/rehearse-rc2.mjs` archives the pinned clean host into a new separate directory, applies the verified RC1 overlay, extends the existing institutional entry and adds exactly three files. Seven host files in total are recorded in `TIDCS-RC2-OVERLAY.json`. No writes to original source, remote Git operations, dependency installation or migration by this script.
- `scripts/prepare-host-studio.mjs` packages the exact transitive static module graph (37 assets) from `preview` and browser-safe compiled modules. It rewrites absolute paths to `/platform/network-moderation/publishing/tidcs/studio`, excludes server and persistence modules, carries the QR vendor license and exposes no workspace data. Generated TS holds the inert HTML/assets without dependence on runtime filesystem access. The host overlay includes a read-only route, a generated bundle, and the shared response boundary.
- `src/09-integration/studio-response.ts` returns HTML only when an authoritative actor resolver succeeds. Both flags must be explicitly true and a loopback Host header is required. The host route uses `getCurrentUser`, `canUsePlatform` (non-impersonated staff) and a fresh `/platform/network-moderation/access/me` check for `network:author`. It never derives authority from the browser. Unknown assets, disabled flags, invalid actors and non-loopback hosts fail closed. Static code assets do not perform repeated authority queries; they carry no private data and grant no access. Host middleware remains unchanged. All HTML is private/no-store with a strict no-connect/no-frame CSP; the actual host header must still be verified by the browser runner. The Host header guard is not a replacement for controlled network binding; run only on loopback.
- Account namespace is SHA-256 of the verified user ID and a fixed prefix. Standalone DB name remains unchanged; hosted concept storage gets its own IndexedDB namespace. This prevents ordinary accidental mixing of local projects across accounts, not deliberate access through a shared browser profile. Never put confidential material or actual customer data in this rehearsal. Backups remain local and can be moved by explicit import; no automatic transfer from RC1 or actual platform database persistence. Multi-tab conflict resolution, logout/session revocation during an already-open offline editing session, and durable server authorization remain open. No session credentials appear in the bundle.
- `scripts/tidcs-rc2-browser.mjs` extends the previous 12 synthetic acceptance checks with direct document denial, all fifteen workspace navigation checks, account namespace/recovery, SVG/PNG export, actual concept export and return navigation. It uses the actual compiled Next host and fake local API, blocks external browser requests, refuses common host environment files and never calls a live service. One explicit synthetic draft write is expected. Actual execution remains pending.
- Preview port collision now exits with an explanatory message instead of an uncaught error. Same origin at port 4173 preserves existing standalone projects.

## Existing host database migration rehearsal (optional local gate, not yet run)
Prerequisites: Docker Linux engine, the previously created `tidcs-rc1-postgres` disposable container, its loopback-only published port 55432, and completed RC2 dependency installation. Do not execute this against any shared environment. Verify `docker port tidcs-rc1-postgres 5432/tcp` shows `127.0.0.1:55432`. Create a NEW database once. Do not drop an existing database or rerun a partially migrated database.

```bash
docker exec tidcs-rc1-postgres createdb -U tidcs tidcs_host_rehearsal
export TIDCS_DB_PASSWORD="$(docker exec tidcs-rc1-postgres printenv POSTGRES_PASSWORD | tr -d '\r')"
export TIDCS_ALLOW_HOST_DB_REHEARSAL=yes
export TIDCS_HOST_REHEARSAL_URL="postgresql://tidcs:${TIDCS_DB_PASSWORD}@127.0.0.1:55432/tidcs_host_rehearsal"
cd /d/TIDCS-RC2/TENTASHIP-TIDCS && node scripts/host-db-rehearsal.mjs "D:/TIDCS-HOST-RC2" "D:/TIDCS-HOST-BASELINE"
unset TIDCS_DB_PASSWORD TIDCS_HOST_REHEARSAL_URL TIDCS_ALLOW_HOST_DB_REHEARSAL
```
The script requires explicit opt-in and that exact localhost URL/database/user/port, verifies empty DB and current DB identity, and reads all pinned journal entries and 174 corresponding SQL files. It compares the existing host SQL and config to the clean source commit before invoking the existing Drizzle CLI in the isolated copy with a minimal process environment. It checks the resulting ledger timestamps and hashes and records a receipt. This is a fresh-host migration test only, not an upgrade of existing production data, not an application of TIDCS candidate DDL into the host, and not a rollback rehearsal. PostgreSQL version parity and any extension prerequisites are unverified. If any migration fails, preserve the failure evidence and leave the database isolated; do not skip SQL or edit the host journal to force a pass. Do not print or share the generated password or connection URL.

## Evidence
RC1 historical owner-reported evidence is preserved, including 149 local tests, 197 targeted host tests, 12 synthetic browser checks, candidate PostgreSQL rehearsal and prior host compilation. RC2 new local package checks: 156/156 tests (149 previous plus 7 new), 53 HTTP resources, 37 exact hosted asset responses in new tests, generated route compile against minimal host-interface stubs, port conflict handling. See `evidence/rc2-package-audit.txt`, `rc2-route-contract.txt`, `rc2-port-conflict.txt`, `rc2-browser-attempt.txt`. Managed Chromium blocked navigation; no bypass. Actual host Next.js build, lint, browser acceptance and real local 174-migration sequence have NOT executed for RC2. No database engine or full checkout was available here. Use RC2-START.txt for precise execution. RC1 verifier targets RC1 only.

## Open closure register
| Gate | Status |
|---|---|
| RC2-01 full studio entry | Implemented overlay; actual host acceptance pending |
| RC2-02 all departmental workspaces | Existing 15 bundled; interactive verification pending |
| RC2-03 Hono API | Existing MEDIA authority reused; TIDCS domain endpoints remain unmounted |
| RC2-04 server persistence | Open; browser-local namespace only |
| RC2-05 private media | Open; existing MEDIA attachment workflow not replaced |
| RC2-06 product/policy sync | Open; local records unverified |
| RC2-07 professional creative collection | Partial; no newly verified product assets |
| RC2-08 scheduling/publication | Open; no automation or publication authority |
| RC2-09 language | 12 composition options, 4 host publication locales; 8 additional host locales open |
| RC2-10 AI production | Offline rendering and speech retained; natural voice/animation provider open |
| RC2-11 provider moderation | Open |
| RC2-12 administrative authority | Existing author permission used for entry; actual host verification pending |
| RC2-13 end-to-end | New synthetic runner prepared; not executed |
| RC2-14 release/rollback | Local package and isolation procedure prepared; live rollout not approved |

## Rollback
Stop RC2 local server and browser fixture. Use original `D:/TIDCS-HOST-RC1-DISK-D` and RC1 standalone package; the separate RC2 copy has no effect on either. Export a portable backup before moving to older preview; do not run two versions simultaneously at the same origin. Hosted namespace differs from standalone. No host migration has been authorized or applied by package creation. Do not delete existing databases or worktrees. Future staging deployment requires separate owner authorization, actual host integration, approved product/media policies, trusted moderation, full persistent project/API implementation, role revocation verification, scheduling and language coverage, release tests and explicit rollback rehearsal. PSC-01 remains incomplete.
