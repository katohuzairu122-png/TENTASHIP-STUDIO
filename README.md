<!-- Historical source preserved in the P4D archive. -->

**Current repository baseline: P4D.05-08 governed local candidate. See [STUDIO-STATUS.md](STUDIO-STATUS.md) and [MIG-07](docs/migration/MIG-07-BASELINE.md). Native acceptance and publication remain blocked.**

# Tentaship Institutional Design & Communication — isolated design lab

**TIDCS v0.9.2 | Local only | No GitHub writes | No production integration**

This folder is an independent, executable design foundation for TIDCS-01–20. It is NOT a new application to deploy or a replacement for existing Tentaship services. It is a reviewable source package to integrate into the existing repository only after explicit owner approval. Nothing here claims a product is released.

## Run locally (Node 22+)

```sh
npm install
npm test
npm run preview
```

Open http://127.0.0.1:4173. Preview is an offline visual composition studio, not a live publisher. The distributed `dist/` files also permit the preview server to run with `node preview/server.mjs` without installing dependencies. No network requests or credentials are required by the preview.

## Contents

- `src/01-identity` — protected brand references, locale and direction rules.
- `src/02-catalogue` — proposed product taxonomy, release evidence gate.
- `src/03-design` — reusable media templates and mandatory zones.
- `src/04-policy` — proposed authority contracts; no actual role grants.
- `src/05-campaign` — campaign transition rules, independent review, 24-hour edit eligibility helper.
- `src/06-destinations` — trusted route registry resolver; preview QR is implemented separately.
- `src/07-application` — transactional persistence and trusted actor adapter contracts.
- `preview` — local design workbench, no live publication.
- `tests` — executable unit tests; `docs` and `integration` — architecture and acceptance plan.

The reference images informed the design grammar: consistent brand/footer, individual product identities, benefit-led headlines, visual storytelling, QR actions, language-specific editions, and institutional protection materials. Do not copy the bank's imagery, logo, palette or claims. Preview colours and text-only wordmark are temporary; actual logo, tokens, language catalogue, released services and product routes must be verified against the repo before integration.

## Release state

Local TypeScript build and 36 unit tests passed on Node 22.16.0 / TypeScript 5.8.3. Local HTTP smoke checks passed. Managed Chromium blocked browser navigation, so interactive browser acceptance remains pending. No repo build, hosted CI, database migration or deployment was performed. The GitHub API returned 404 for an exact `staging` branch; several staging-related feature and audit branches exist, but none has been selected or modified. Confirm the correct integration ref and staging environment before any push. See `integration/STAGING-GATE.md`.

## v0.2.0 studio (historical baseline)

Includes L03A–F local implementation: responsive workspace, local logo and image import, format-aware live canvas, editable layers, typography, color/gradient controls, crop/contain, focal positioning, undo/redo and session-only draft retention. See `docs/L03-VISUAL-ENGINE.md` for exact scope and acceptance steps. Projects and assets are held only in memory; refresh/close discards changes. Save/export/QR and actual brand approval remain pending.

Windows: double-click `START-STUDIO.cmd` from the extracted folder, then open http://127.0.0.1:4173. Stop an earlier preview with Ctrl+C before starting this version.

## v0.3.0 studio

Eight template families, 12 proposed language choices with English/Arabic starter copy, RTL layouts, four concept palettes, IndexedDB draft/asset saving, offline QR previews, SVG/PNG concept downloads and browser Print/Save as PDF. See `docs/L03-TEMPLATE-PRODUCTION.md` for scope, constraints and acceptance checklist. The prior v0.2.0 in-memory sessions do not migrate. The v0.3.0 preview is ready for local owner testing, not staging or publication.

## v0.4.0 local media production

Start with `node preview/server.mjs` (precompiled `dist` is included). Header must show v0.4.0. Navigate among Home, Brand Centre, Product Library, Design Studio, Asset Library, Publication Studio, Video Studio, Campaign Centre, Project Library, Quality Centre and Settings. Use Library/Inspector toggles, width sliders and Preview/Fit for editor space. Asset Library records provenance; Publication Studio captures page snapshots and supports same-size multi-page browser print; Video Studio exports storyboards, not rendered video; Campaign Centre exports JSON with self-contained SVG concept assets. Project Library provides backup/restore (unencrypted local files). No production or remote publication is supported.

Existing v0.3.0 IndexedDB is reused at the same loopback origin. Stop v03 before using v04; back up v04 before opening v03 because the older version cannot preserve the production records. Official brand assets, provider execution, server-side authority, database and browser acceptance are still pending. See docs/L11-MEDIA-PRODUCTION.md and docs/PRE-STAGING-COMPLETION.md.

## v0.5.0 product catalogue and campaign planning

Start the precompiled local package with `node preview/server.mjs` or `START-STUDIO.cmd`. The header shows v0.5.0. In Product Library, save proposed catalogue revisions. In Campaign Centre, capture existing media. In Campaign Planning, create a draft, set objective, audience, language, conditions, channels and planned UTC dates, link media, save, submit for local review, request changes, record local review or archive. Export catalogue and plan JSON. No scheduling, moderation, authorization or publishing is executed. See `docs/L02-L05-PRODUCT-CAMPAIGN.md` for the acceptance checklist and boundaries.

The same IndexedDB origin is used as v0.4.0, and prior records are normalized on recovery. Back up before downgrading; older versions may discard planning records. Do not run competing versions in the same browser origin. An optional `TIDCS_PORT` environment variable changes the loopback port, which also changes the browser storage origin. The default is 4173. Browser acceptance remains pending.

## v0.6.0 governance and release control

Start `node preview/server.mjs` or `START-STUDIO.cmd`. The header displays v0.6.0. Open Governance Centre to inspect proposed permissions and release blockers. The new governance domain/service contracts implement authorization, independent review, evidence binding, revision checks and an atomic persistence interface. Publication is always blocked; no runtime platform role mapping or database adapter exists yet. See `docs/L04-GOVERNANCE.md` and the updated PSC-01 register.

## v0.7.0 — local integration preparation
Start the included precompiled preview as before. New server-side modules in `src/08-persistence` and `src/09-integration` implement a parameterized SQL preparation store, PostgreSQL transaction wrapper, metadata version history, guarded HTTP boundary and asset integrity check. These are not connected to the preview or live Tentaship. See `docs/L08-L09-PERSISTENCE-INTEGRATION.md` and `integration/candidates/` for proposed integration. No migration or live route activation. Publication remains blocked.

## v0.8.0 — integrated local functionality

Start as before; header shows v0.8.0. A grouped, collapsible department sidebar replaces horizontal scrolling. Education & Protection manages editable guide drafts linked to catalogue revisions, with one A5 concept page per section generated directly into Publication Studio. Production Intelligence computes local workspace counts; Quality Centre assesses cross-layer records. Real user/campaign telemetry is not connected. Use same loopback origin for recovery and back up before downgrading (older versions may drop guides). Read `docs/L12-L14-INTEGRATED-FUNCTIONALITY.md` for acceptance steps, constraints and open dependencies. No remote actions, migration, or staging authorization.

## v0.9.0 — release reconciliation

Start with `node preview/server.mjs` or `START-STUDIO.cmd`. Header displays v0.9.0. Host logo references and light/dark palette presets are available in Design Studio; existing designs are preserved. Video Studio can attempt a silent concept WebM from captured frames on supported browsers. Actual render/browser acceptance is pending. Run `node scripts/host-preflight.mjs /path/to/disposable-host-checkout` for read-only compatibility diagnostics. `scripts/db-rehearsal.mjs` is not run by preview or tests; requires explicit opt-in, local disposable PostgreSQL database named tidcs_rehearsal and pg dependency. No host or shared database migration. See `docs/V09-RELEASE-RECONCILIATION.md` for exact status and rollback. No staging readiness claim.

## v0.9.1 — audit corrections

Run `npm run audit:local` for the local checks. Use Settings → Measure design layout to export browser measurements. Video Studio exports MP4 frame packages; `node scripts/render-video.mjs frames.json concept.mp4 narration.wav` renders locally if FFmpeg is installed (WAV optional). See `docs/V091-ENGINEERING-AUDIT.md`. No live authority, migration, publication or staging readiness.

## v0.9.2 — functional closure increment

See [V092-FUNCTIONAL-CLOSURE](docs/V092-FUNCTIONAL-CLOSURE.md). Adds a text-only MEDIA draft handoff under Settings, an isolated host composer overlay generator, request store cleanup, offline per-scene speech rendering, and optional localhost browser acceptance. All publication remains blocked in the lab; actual DB, host and browser acceptance are still outstanding. No GitHub writes.

## v0.9.3 — host integration and operational closure increment

See `docs/V093-HOST-INTEGRATION.md`. The existing campaign workspace links to a composition-to-MEDIA draft export; the handoff now includes visible conditions. Host overlay adds a feature-gated native publisher entry and import lock. The new `scripts/rehearse-host.mjs` prepares a separate local host copy from the pinned clean checkout; optional `--typecheck` uses offline dependencies only. No remote or database changes. Actual host compilation, browser acceptance, database rehearsal, approved imagery and trusted scheduling remain open. Do not classify as release-ready.

## v1.0.0-RC1 — limited local integration candidate (historical)

The package consolidates the owner-reported RC-01–08 results and corrected v0.9.3 source. See `docs/RC1-RELEASE-ASSESSMENT.md` for the current assessment (historical version sections above are not current status). Start with `node preview/server.mjs` or `START-STUDIO.cmd`. Use `node scripts/verify-rc1.mjs "D:/TIDCS-HOST-RC1-DISK-D"` to compare the existing local browser receipt and four tested host hashes. No deployment or full-program completion authorization.

## v1.0.0-RC2 — full-studio local integration increment (current)

See `RC2-START.txt` and `docs/RC2-INTEGRATION.md`. Adds a full-screen, feature-gated host studio route, all 15 workspaces, local account namespacing and guarded full-host fresh DB rehearsal. The previous draft-only overlay remains the RC1 rollback baseline. RC2 host build, browser and migration tests are pending; publication remains blocked.

### RC3H1-C numbered migration candidate
See `RC3H1-C-NUMBERED-START.txt`. This cumulative package retains the accepted server API candidate and adds a schema declaration, isolated numbered migration runner and regression tests. The prior host log confirms server API acceptance, not native browser acceptance. The generated snapshot and 181-entry disposable ledger must be verified by the Windows host runner before marking the numbered migration accepted.

### RC3H1-C native Studio audio library candidate
Numbered migration and API acceptance passed in the Owner's supplied 404-test, 181-ledger host log. This increment adds the native private audio library and same-origin gateway plus the focused real host browser rehearsal. See `RC3H1-C-STUDIO-START.txt` and `docs/RC3H1-C-NATIVE-AUDIO-LIBRARY.md`. Combined publisher acceptance and release authorization are not implied.

### RC3H1-C Studio shutdown correction

Use `RC3H1-C-STUDIO-START.txt` to restore a retained build and rehearse in a fresh local database. This correction addresses the process-state check and error masking only; it does not assert that the unreported browser failure is resolved. No custody API, migration SQL, host authentication or browser acceptance assertion has been weakened.

### RC3H1-C interrupted native overlay recovery

The last owner run stopped on an unresolved native backup marker before any mutation. Use `RC3H1-C-STUDIO-START.txt` for the exact recovery and runner. The repair preserves the previous backup and known candidate gateway, validates the original historical bytes and runs the full H1B verification before clearing the marker. Unknown files and unresolved build backups block the runner. Windows host recovery and native playback acceptance are still required.
