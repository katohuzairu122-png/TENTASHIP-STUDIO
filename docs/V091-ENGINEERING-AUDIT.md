# v0.9.1 — Engineering audit and corrective increment

Classification: LOCAL VERIFIED INCREMENT. Not staging-ready. PSC-01 remains in force. No GitHub writes, no pull requests, no migration against a shared database, no publication.

## Actual fixes

- Capture a document, template and asset map before asynchronous export; use detached art generation instead of the mutable editor DOM. Snapshot multi-page publication and media package lists before processing. Capture the asset map for video rendering. Text wrapping no longer drops long words or splits grapheme clusters.
- Validate and clone the workspace before saving; an invalid workspace no longer replaces the last saved copy. Use a save-generation counter to avoid an older queued write advertising newer edits as saved. Enforce the existing 600-session limit before switching/loading and recheck image library capacity after asynchronous decode. Reject inconsistent template geometry at restore. Browser multi-tab concurrency and actual IndexedDB acceptance remain open.
- Explicit viewport sizing, grid placement, mobile canvas-first order and constrained fit. Settings → Layout diagnostic exports measured viewport, studio, artboard and navigation bounds on the user's own browser. Layout correction is not independently accepted.
- Static preview rejects untrusted Host headers, non-GET requests and non-public paths. No new endpoints. Asset verification checks declared raster signature in addition to hash/length (signature is not malware scanning). Null evidence and nonboolean route activation fail closed. Poison a dedicated database connection after uncertain COMMIT. Preserve 413 rejection on stream cancel error.
- Local MP4 frame-package export in Video Studio plus a real offline FFmpeg renderer. Validates bounded PNGs, scene timing, optional local WAV; renders H.264 at 720×1280, 24 fps, with a persistent concept banner and optional AAC audio. It does not generate speech or animate Tentabot. FFmpeg with libx264, AAC and drawtext is required on the user's computer. Frame package export itself needs browser acceptance. Two synthetic 1-second test frames were rendered both silent and with a test WAV tone and verified using ffprobe, 48 frames and 2 seconds in both files. The tone is not synthesized narration. No provider connected.

## Reproduce

- Start: `node preview/server.mjs`. Browser header and terminal show 0.9.1.
- `npm run audit:local` compiles, runs regression tests, syntax-checks preview and scripts, starts a temporary localhost server and probes its resources and negative HTTP controls. Requires Node 22+, TypeScript available (`npm install` if needed). This is not a dependency vulnerability scan.
- In Video Studio capture scenes, export MP4 frame package, then `node scripts/render-video.mjs /path/to/frames.json /path/to/concept.mp4 [/path/to/narration.wav]`. Output must not already exist. FFmpeg must be on PATH; drawtext must have access to a usable system font. Supplied WAV is padded or truncated to the storyboard runtime. No network I/O by this script. Do not use untrusted files as production assets; provider moderation remains pending.
- To investigate prior viewport issue: Settings → Measure design layout. Inspect JSON `studio.bottom` vs `viewport.height` in desktop mode, then exercise Fit, Library, Inspector, preview and department navigation. The managed test browser returns `ERR_BLOCKED_BY_ADMINISTRATOR`; no bypass attempted.
- Run `node scripts/host-preflight.mjs /path/to/disposable-host-checkout` for read-only compatibility. Do not run against production or treat a successful report as authorization. Actual host build, approved schema mapping, disposable database rehearsal and browser integration still required. Rehearsal requires separately provisioned local PostgreSQL + pg. Never target Neon production/shared staging from the local script.

## AUD-01–10 disposition

| Audit | Result |
|---|---|
| AUD-01 code/dependencies | Compilation, syntax, 133 tests, static HTTP check; no dependency vulnerability scan or full host source audit |
| AUD-02 visual/responsive | CSS/fit corrected; diagnostic delivered; browser acceptance blocked |
| AUD-03 professional media | Export stability/wrapping corrected; verified product photography and professional creative acceptance open |
| AUD-04 video/export | Actual silent/audio offline fixture render verified; browser WebM and exports not accepted; AI animation/speech pending |
| AUD-05 product assets | Repository-derived brand references retained; approved real product assets and Poppins fidelity pending |
| AUD-06 PostgreSQL | Guarded rehearsal candidate remains unexecuted; no local PostgreSQL or pg installed |
| AUD-07 host | Main and migration journal rechecked read-only; candidate route/schema unmounted and host build unexecuted |
| AUD-08 security | Local tests and guard checks pass; host RBAC, CSRF, revocation and real audit acceptance pending |
| AUD-09 publication | Live release and scheduling remain blocked; no provider moderation integration |
| AUD-10 PSC-01 | NOT READY. No gates closed solely by local tests or version number |

Host reference rechecked: main `050d269a414fd70acb62f992273234fe847c555b`; 174 migrations, latest `0173_gov_eng_support_cases`. The exact `staging` branch previously returned 404. No integration branch selected or migration number assigned. Do not treat the isolated package as a deployable host release.
