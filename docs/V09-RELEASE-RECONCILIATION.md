# v0.9.0 — release reconciliation; not release ready

Read-only host baseline: `katohuzairu122-png/ECHOGRID-FEEDBACK-APP` main `050d269a414fd70acb62f992273234fe847c555b`, inspected 2026-12-14. The migration journal reports 174 entries, last `0173_gov_eng_support_cases`. No migration number reserved; the actual target ref and latest journal must be rechecked. Previous read of exact `staging` returned 404. No remote writes.

## Implemented
- Repository mark geometry/dots/gradient sourced from `apps/web/src/lib/brand-mark.ts` and `brand-mark-svg.tsx`; two local raster lockups use the wordmark colour split in `logo.tsx`, fallback DejaVu Sans rather than host Poppins. Original mark is shown in header. Host light/dark palettes from `globals.css` available as selectable presets; saved compositions are not automatically recoloured. Brand source and rights note recorded when applying a reference. Actual production asset/version approval remains absent.
- Explicit fixed desktop viewport grid, independent scrollable panels, compact accessible collapsed navigation, scheduled viewport fitting and print positioning reset. Browser acceptance pending; screenshot capture method may contribute to visible whitespace.
- Silent local WebM renderer uses existing captured canvas SVGs and storyboard timings, 720x1280 at requested 24 FPS, max 120 seconds per run, cancellation and persistent concept notice. Browser MediaRecorder support needed; script narration is not synthesized and no Tentabot animation or external provider is connected. Timeline tests are not a video render test.
- Candidate SQL rejects null identity fields (SQL CHECK unknown previously passed); malformed evidence asset entries rejected. Drizzle schema and unmounted readiness route candidates included. Existing network authority remains source of truth; no new live role or publication entitlement. Older simulation lifecycle is not the authoritative publishing service.
- `scripts/host-preflight.mjs` reads a supplied host checkout without editing it, checks migration history and candidate table names, branch/ref, existing brand/authority contract. Does not perform a host build. Negative test on isolated TIDCS folder intentionally reports missing host files.
- `scripts/db-rehearsal.mjs` is opt-in, localhost-only with a dedicated `tidcs_rehearsal` database, creates a random isolated schema and removes only that schema. Exercises real SQL/adapter operations, stale revision and rollback when executed. Requires local PostgreSQL and `pg` dependency; NOT run here. No shared DB use or migrations authorized.

## Source links (pinned)
- https://github.com/katohuzairu122-png/ECHOGRID-FEEDBACK-APP/blob/050d269a414fd70acb62f992273234fe847c555b/apps/web/src/lib/brand-mark.ts
- https://github.com/katohuzairu122-png/ECHOGRID-FEEDBACK-APP/blob/050d269a414fd70acb62f992273234fe847c555b/apps/web/src/components/brand/logo.tsx
- https://github.com/katohuzairu122-png/ECHOGRID-FEEDBACK-APP/blob/050d269a414fd70acb62f992273234fe847c555b/apps/web/src/app/globals.css
- https://github.com/katohuzairu122-png/ECHOGRID-FEEDBACK-APP/blob/050d269a414fd70acb62f992273234fe847c555b/apps/api/drizzle/meta/_journal.json
- https://github.com/katohuzairu122-png/ECHOGRID-FEEDBACK-APP/blob/050d269a414fd70acb62f992273234fe847c555b/apps/api/src/platform/network-authority.ts

## REL status
| REL | status |
|---|---|
| 01 host reconciliation | partial; pinned file inspection; local preflight tool |
| 02 branding | source-derived mark and palettes implemented locally; font/approval pending |
| 03 templates | existing eight families; actual product imagery and institutional acceptance pending |
| 04 schema | unnumbered SQL hardened, Drizzle candidate uncompiled |
| 05 migration | guarded rehearsal runner included, unexecuted |
| 06 Hono | unmounted preparation/readiness candidates; actual host resolvers pending |
| 07 console | local studio navigation improved; no host mount |
| 08 authority | existing owner/delegation contract reconciled; production permission integration open |
| 09 media | silent storyboard WebM path added; render acceptance and real AI/video/narration pending |
| 10 publication/scheduling | still prohibited; use existing MEDIA and approved scheduler, not local drafts |
| 11 testing | local compilation/tests/static resources; interactive/host/security acceptance pending |
| 12 deployment/rollback | preflight and procedural plan; target, rehearsal and authorization open |

## Rollback and acceptance
Preserve previous folder and export portable backup before running this release; same loopback origin shares local records. Do not downgrade with newer records without backup. Confirm 0.9.0 header, logo presets, all departments, viewport bottom, fit/zoom, undo, export and recovery. In Video Studio, add two short scenes, capture each, render, play downloaded WebM, check duration and concept banner. Test cancellation and missing frame rejection. Test multiple viewport sizes.

For actual integration: run preflight against a disposable local host checkout; reconcile product/campaign identity, MEDIA approval/moderation, private asset versions, GOV-ENG policies, audit, CSRF and revocation locks; compile candidate code with actual host dependencies; generate migrations only via authoritative Drizzle journal after approval; perform real disposable rehearsal; verify browser and negative RBAC; owner approves integration ref. Rollback is restoration of prior application code and deactivation via approved feature control; additive schema retained until verified retention/rollback plan, not automatic DROP on shared databases. No staging push or publication authorized.
