# v0.9.2 — Functional closure increment (not a staging candidate)

Source: cumulative v0.9.1 package. Host main rechecked read-only at `050d269a414fd70acb62f992273234fe847c555b`. No repository writes, PRs, branch creation, remote pushes, shared database migrations, deployments or provider calls.

## Delivered

1. **Existing MEDIA composer handoff**: Settings → MEDIA draft handoff exports bounded, single-language text JSON. This has no release evidence, media, destination, authority, schedule, targeting or approval fields. It rejects unrecognized fields, HTML brackets, control characters, oversized text and unsupported host locales. The separate host overlay generator checks the exact inspected Git commit and unchanged composer, and writes only a new folder outside the host. The proposed composer import loads text into the existing unsaved editor after confirmation. It does not call a mutation or publish endpoint; saving remains the user's deliberate action through the host's existing MEDIA implementation, with its own parser, current authority check, moderation and audit. No new publication tables or alternative permissions. The currently inspected host supports `en`, `fr`, `es`, `ar` in `apps/api/src/db/schema/network-posts.ts` and `apps/web/src/app/platform/network-moderation/moderation.ts`; the TIDCS design editor still has 12 local composition languages. Do not expand the authoritative locale list by assumption.
2. **Offline narrated MP4**: `scripts/render-narrated-video.mjs` uses local eSpeak to synthesize the narration for each captured scene. FFprobe verifies duration; overlong speech is rejected rather than clipped, silent scenes are padded, FFmpeg assembles a duration-matched WAV and the existing concept-marked MP4. Local test used two 3-second synthetic scene frames and English speech. FFprobe confirmed H.264 720×1280, 144 frames, AAC and 6 seconds. This is synthetic speech, not a natural-voice model, animated Tentabot or external media service. Supported voice codes are provisional and depend on local eSpeak; only English was exercised. Arabic and Urdu can use a supplied WAV under the previous workflow. No provider credentials needed.
3. **API cleanup**: an optional host `close(store)` hook runs even when opened request stores receive invalid input or command execution fails. Cleanup diagnostics cannot obscure the already-decided response. The actual host must supply connection cleanup and security integration before enabling the candidate API.
4. **Reproducible browser acceptance**: optional `scripts/browser-acceptance.mjs` runs a fresh Playwright context against localhost only. It tests version, text editing, persistence, SVG/PNG downloads, draft transfer, desktop bounds and mobile canvas. The managed test environment refused local navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`); no interactive acceptance claim.

## Preview and local testing

Use `node preview/server.mjs`. `npm test` requires TypeScript available via `npm install` or a local installation. `npm run audit:local` runs local tests plus syntax and HTTP resource checks. To run optional browser acceptance, install Playwright in this isolated folder (`npm install --no-save playwright`), have Chrome installed, keep preview running, and run `TIDCS_BROWSER_CHANNEL=chrome npm run accept:browser` in Git Bash. This is a fresh context, not the browser profile containing your real designs. Do not run both studio versions at once. Back up existing workspace from Project Library before downgrading.

To render narrated video: in Video Studio create scenes with narration and capture each scene's canvas. Export MP4 frame package; then run `node scripts/render-narrated-video.mjs "PATH/frames.json" "PATH/output.mp4" en`. Requires local `espeak`, `ffmpeg`, `ffprobe` on PATH. Do not overwrite an existing output. Shorten narration or lengthen scene if the engine reports speech too long. Use `node scripts/render-video.mjs frames.json output.mp4 narration.wav` for your own WAV.

## Host overlay (not mounted, not a complete integration)

The existing host paths are verified read-only, but full checkout and build dependencies are not available in this environment. Generate a candidate on a clean local checkout at the inspected commit, without modifying it:

`node scripts/prepare-host-draft.mjs "D:/path/to/Tentaship-host" "D:/TIDCS-HOST-OVERLAY-092"`

Output folder must not exist and must be outside the host checkout. This is a generated replacement of one existing composer source plus a new adjacent pure parser, with SHA-256 manifest. Review the diff; no automatic application, Git writes or staging. After separate owner authorization for local host integration, copy the two files to their paths in a separate host working copy, run host `pnpm --filter @echo-grid-feedback/web typecheck`, tests and browser checks with dedicated test accounts. The host action remains authoritative; do not use the handoff for actual publication until approval. This candidate does not mount the full studio inside PCC; it only bridges local concept text into an existing editor.

## PSC-01 closure register

| Block | Result |
|---|---|
| CLOSE-01 | Host revision and relevant official composer/authority source checked read-only. Full dependency/schema reconciliation remains open. |
| CLOSE-02/03 | Existing PostgreSQL adapters preserved; no local PostgreSQL/pg runtime available for actual rehearsal. Candidate DDL not executed. |
| CLOSE-04/05 | Text import overlay prepared; Hono candidate still disabled/unmounted and full console integration remains open. |
| CLOSE-06/07 | Existing MEDIA authorization is reused by the proposed import flow; no new permissions. GOV-ENG linkage and trusted evidence resolvers remain open. |
| CLOSE-08 | Host code explicitly disables scheduling and audience targeting. No activation or live scheduling implemented. |
| CLOSE-09 | Offline English speech and real MP4 verified; provider voice, animation and browser rendering remain open. |
| CLOSE-10 | Repository logo reference retained; genuine product imagery and professional creative approval remain open. |
| CLOSE-11 | Four host draft locales enforced; 12 local design locales retained. Native-language and interactive RTL acceptance open. |
| CLOSE-12/13 | Local regression and syntax/HTTP checks pass; full host dependencies, actual DB and browser checks remain open. |
| CLOSE-14 | Cumulative ZIP and partial host overlay generator delivered; not a staging integration package. |

All eight PSC-01 gates remain open or partial. Exact staging branch was previously not found. Confirm the correct target ref before any authorized integration. No production readiness claim. Remaining decisive evidence: actual disposable PostgreSQL rehearsal, complete host checkout typecheck/build, actual host console/API/persistence integration, trusted scheduling and approved policies/assets, interactive acceptance, Owner approval. Keep candidate migration unnumbered until authoritative host reconciliation.
