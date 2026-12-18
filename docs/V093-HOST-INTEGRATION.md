# v0.9.3 — Host integration and operational closure increment

Status: local implementation; not a staging candidate. Original repository read only. No PR, remote branch, push, shared database operation, deployment or provider execution.

## Delivered

- Existing studio campaign workspace links to the existing draft export form. The form now prefills visible headline, description **and conditions** without importing QR links, hidden layers, images or authority. The publisher must independently verify claims and conditions.
- The host overlay adds a native Institutional Media entry under the existing official publisher, not another publisher or an independent role system. Both the page and import require the explicit server flag `TIDCS_DRAFT_HANDOFF_WEB_ENABLED=true` and existing `network:author` permission. The page checks the current platform account and calls existing `/platform/network-moderation/access/me` with `no-store`. Existing MEDIA approval, attachment and moderation services remain authoritative. The flag is not added to any deployment configuration.
- Import cannot be performed into an existing saved post; while asynchronous file import is running the form submission is blocked and the file control disabled. No upload, save or publication occurs when importing. New page and composer labels are currently English; existing host locales remain en/fr/es/ar. No new language is accepted without host reconciliation.
- A local rehearsal command produces a new, separate copy of the exact committed host tree and applies only the four allowlisted overlay files. It verifies baseline, clean checkout, SHA-256 integrity, no path escape, and leaves the original checkout untouched. Optional offline dependency installation and web typecheck are available; no build or deploy command is executed. No existing runtime, schema, permissions, feature flags, or database data are modified.

## Host evidence

Read-only source inspection pinned to `050d269a414fd70acb62f992273234fe847c555b`. Four composer and two publisher page anchors confirmed exactly once. Existing workspace forwards capabilities. Host publisher `actions.ts` retains explicit save, submit and publish operations, and uses existing server API; it is not changed. Host DB locale catalogue has four values. This evidence verifies source anchors, not a host build. The standalone code does not mount the candidate Hono routes or apply the candidate schema.

## Rehearsal on the owner's computer

1. Back up the current studio using Project Library. Stop previous preview. Extract the ZIP to a new folder. Run `node preview/server.mjs` or `START-STUDIO.cmd`.
2. Locate the clean local **host repository** checkout (not the TIDCS studio). Its HEAD must match the pinned commit. Do not reset a working tree or discard changes to satisfy this requirement.
3. Run from the TIDCS directory, using the real host path and a new output path whose parent exists:

   ```bash
   node scripts/rehearse-host.mjs "D:/PATH/TO/EXISTING/HOST" "D:/TIDCS-HOST-V093"
   ```

   To additionally attempt offline dependencies and host web typecheck, choose a different fresh destination and append `--typecheck`. Requires Git, tar, pnpm and a populated local package cache. No online install fallback. The resulting copy is not a Git checkout. Do not push it or deploy it. Inspect the returned report. Full host build and hosted CI remain distinct checks.
4. For an authorized, isolated local host runtime only, use the flag `TIDCS_DRAFT_HANDOFF_WEB_ENABLED=true` and the host's normal local configuration and **disposable** database. Verify owner or delegated author can open the existing publisher link; non-author, impersonation and disabled feature must be refused. Import an unapproved JSON concept file; confirm no draft is saved until the existing Save draft action. Do not connect to production or shared staging.
5. For standalone browser acceptance, install Playwright in the local TIDCS project if needed, start the studio and run `npm run accept:browser`. Review SVG/PNG, reload recovery and mobile layout. This test uses a fresh browser context, not the owner's saved work.
6. PostgreSQL candidate rehearsal: use a disposable local PostgreSQL database named `tidcs_rehearsal`, installed `pg` dependency and the existing `npm run db:rehearse` script with `TIDCS_ALLOW_DISPOSABLE_REHEARSAL=yes` and `TIDCS_REHEARSAL_URL` set locally. Never use a shared or production URL. This is not a host migration. Reconcile actual host schema, privileges and existing audit infrastructure before assigning a migration number.

## Closure register

| Item | Evidence/status |
|---|---|
| FINAL-01 host integration | Four-file overlay and separate-copy rehearsal implemented, actual host checkout unavailable here |
| FINAL-02 PostgreSQL | Not run: no local server |
| FINAL-03 console | Feature-gated native entry candidate; not mounted |
| FINAL-04 authoritative product/policy | Open |
| FINAL-05 MEDIA | Text-only handoff candidate; existing publishing pipeline preserved |
| FINAL-06 scheduling | Open; no scheduler or live publication |
| FINAL-07 product imagery | Open; no new approved photography or screenshots |
| FINAL-08 multilingual | Four host publishing locales preserved; eight remaining open |
| FINAL-09 authority | Existing author check and impersonation refusal reused; host runtime tests pending |
| FINAL-10 browser | Blocked by managed Chromium administrator policy |
| FINAL-11 security/dependencies | Local checks passed; host typecheck and dependency review not run |
| FINAL-12 release package | Cumulative local ZIP; not release-ready |

No gate is closed based solely on these local tests. A real host checkout, disposable DB, browser acceptance, institutional assets/policies, operational scheduling decisions and staging ref are required. Do not issue another release number as a substitute for evidence.
