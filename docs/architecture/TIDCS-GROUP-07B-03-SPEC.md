# TIDCS — GROUP-07B.03
## Scene Composition and Motion Editor Architecture — Implementation Contract

Institution: INFINICUS LLC | Date: 2026-12-17 | Status: SPECIFICATION PREPARED; runtime implementation, native host acceptance and release pending.

### 1. Authority, baseline and scope

Derived from GROUP-07B-ARCH-01, GROUP-07B-OD-01 (AV-D01–D12), GROUP-07B-01-SPEC and GROUP-07B-02-SPEC. This is architecture preparation within the recorded architecture-only boundary. It does not authorize a host write, database migration, external AI service, expenditure or publication.

Inspected source: `TIDCS-RC3H1C-STUDIO-SUPERVISED.zip`, SHA-256 `cf461e47359a1db713ce7952ac8925eefebe78cdb206a9da047c101a7d49c190`. Predecessor spec SHA-256: 07B.01 `0ab8374504ff9e403e214d1f3aa5702317cbbd2ca62ae99fcacf8d6f199ec3fa`; 07B.02 `abd8d9150aa7da76455b581b41e96280a5773fd010bf02beef2698506e60d560`.

| Source anchor | Existing capability | 07B.03 extension |
|---|---|---|
| `src/03-design/composition.ts` | `Composition`, `Layer`, normalized percentage rectangles, ordered bottom-to-top text/image/art/shape layers, `updateLayer`, `moveLayer`, `applyPalette`, `addLayer`, `deleteCustomLayer`; maximum 40 layers via addLayer | Read-only captured source and additive motion overrides. Do not alter legacy object layout or its editor behavior. |
| `src/11-production/production.ts` | `Scene`, optional captured `doc`, `addScene` deep-clones input; 24 scenes, integer duration 1–120 seconds | Explicit conversion to 07B.01 frame-aligned scenes; require actual captured composition for production. |
| `src/11-production/video-timeline.ts` | `videoTimeline`, `segmentAt`; silent concept export at 24 fps, 720×1280, 120-second total | Preserve this exact legacy path; add separate 30-fps audiovisual scene evaluation. |
| `preview/app.mjs`, `preview/production.mjs`, `preview/video.mjs` | Existing preview/editor/production entry points | Candidate UI integration anchors; inspect exact runtime dependencies when implementation starts. |
| `src/11-production/narration.ts`, `src/08-persistence/server-audio-custody.ts` | Measured audio receipts and current confirmed custody | Read-only timing/provenance references; no audio trim, resampling, rendering or speech analysis in this block. |

07B.01 and 07B.02 are specifications, not implemented APIs. Proposed source modules and fields below are contracts for sequential implementation. Keep one project identity, one timeline and one authorization system. Do not replace the existing publisher, design canvas, asset custody or approved brand system.

### 2. Workspace and editing modes

Desktop: project/revision/status header; left scene list and layer tree; central artboard with selected object bounds, pivot, guides and safe areas; right inspector with numeric controls and keyframe buttons; bottom scene ruler and synchronized tracks. Timeline shows playhead, selected scene, visual clips and read-only narration/caption reference lanes. Clip and layer selection refer to stable IDs, never positional indices as persistent identity. Preview zoom, pan, selection, snap preference, collapsed rows and reduced-motion settings are ephemeral UI state; they do not change the content digest.

Guided mode: choose captured scene, target layer or approved character, select an eligible motion preset, explicitly fit its duration, preview, then commit a validated edit. Advanced mode: bounded translation, uniform scaling, rotation, opacity, pivot selection for eligible non-protected objects, keyframes and layer order. Both produce the same strict edit commands and candidate composition. No arbitrary code, user-defined curves, CSS/HTML, shader, SVG or procedural effects input. Presets are versioned and expanded deterministically into the same closed channels. The advanced inspector must not provide a bypass around guided locks or authority.

Mobile: scene cards, select/reorder with accessible controls, preset choice, numeric placement and duration controls, preview, review and save. No requirement for full desktop drag/keyframe parity in initial release. All essential editing operations have keyboard or button alternatives; focus order, accessible labels, visible focus and contrast are required. Reduced motion affects preview only: show a static evaluated frame, avoid autoplay; export is not silently changed. RTL mirrors UI navigation/layout where appropriate, not the actual source art, logo, text or gesture semantics. Zoom does not affect output size.

### 3. Additive scene and motion contract (not deployed DDL)

Reuse the 07B.01 timeline record, `visual`, `narration`, `caption` track kinds and 07B.02 character source refinement. Do not introduce incompatible track types. Motion metadata is an explicitly versioned visual clip refinement inside the next agreed timeline schema revision, not a disconnected document with independent authority. Exact field names and migration compatibility must be reviewed at implementation. Persist closed ordered arrays, strict keys, safe integers, stable bounded identifiers and SHA-256 digests. No caller-supplied actor, role, approval, provider, storage key, raw URL or arbitrary render options.

| Candidate record | Required concepts |
|---|---|
| SceneBinding | Timeline scene ID, existing project UUID/revision/composition digest, captured source scene ID and immutable digest, explicit canvas-fit policy, source layer order, immutable source reference. |
| VisualObjectBinding | Scene-local instance ID, typed source (`captured-layer`, `approved-character`, `approved-raster`, `closed-shape`), exact source version/digest, base placement and visibility, stable order. Text uses the validated captured layer; edits to source copy use existing design/review flow. |
| MotionChannel | Target instance, closed property `x`, `y`, `scale`, `rotation`, `opacity`; ordered frame-relative keyframes. Character joint channels remain governed by 07B.02, not duplicated here. |
| Keyframe | Integer local frame index, bounded integer value, outgoing interpolation `hold` or `linear` (last keyframe has no outgoing segment). |
| MotionClip | Stable ID, target object ID, scene-contained half-open global sample interval, declared channels, optional exact preset revision and repeat mode, immutable source dependencies. |
| LayoutProfile | Exact canvas and explicitly approved contain/placement transform; no source reflow or crop of protected elements without a separately validated new captured design. |
| EditCommand | Closed operation, expected timeline revision, target scene/object/clip IDs and validated payload. Successful command returns new immutable timeline; failure changes nothing. |

The base visual layer remains the existing `Layer` type. Imported geometry conversion is explicit (percentage × 100 to basis points); if the legacy geometry cannot be represented exactly under the documented candidate quantization rule, present a rounding proposal or reject, never silently modify its captured source. Preserve original `Composition` bytes and authoritative persisted digest. A new audiovisual digest binds the canonical motion metadata and source references separately; never substitute it for the existing JSONB composition digest. A motion preset may reference an approved asset only after existing trusted rights/custody resolution.

### 4. Coordinate system and deterministic evaluation

Initial output canvases from 07B.01: 1920×1080, 1080×1920, 1080×1080. At import, use explicit contain fit with background fill and preserve aspect ratio; if protected artwork or conditions cannot be displayed legibly in a target format, require a separately captured source layout. No automatic stretching, hidden cropping, mirroring or changing source typography. Candidate safe-area guide: 5% inset each edge, subject to template-specific stricter boundaries; guide alone does not prove channel-specific compliance. Selection bounds and guide coordinates are in artboard space; map pointer movement through inverse viewport transform then quantize to persisted integer units. Screen pixels and zoom are never the motion timebase or persisted geometry.

Inherit 07B.02 numeric limits: normalized anchors 0–10,000, signed offsets [-20,000,20,000], uniform scale [2,500,20,000] basis points, rotation ±180,000 millidegrees or narrower target-specific bound, opacity [0,10,000]. Base opacity derived from captured layer opacity, not reset implicitly. Base position and clip transforms are separate; proposed x/y channels represent offsets from the explicitly fitted base placement; scale is a uniform multiplier; rotation is relative to approved base orientation; opacity is absolute effective opacity for eligible layers. Default offsets 0, scale 10,000, rotation 0; base opacity remains exact after quantization. Reject unsupported values rather than clamp on persisted validation. UI may preview bounded snapped values before explicit commit. Pivot is fixed for a clip, normalized in local object bounds; no animated pivots in v1. Protected brand components remain subject to stronger lock rules.

Use T(position) × R(rotation) × S(scale) × T(-pivot), with source-local base placement/pivot adjustment documented so the identity motion reproduces the fitted base geometry. Evaluate parent character transforms first, then children as specified in 07B.02. Render visual objects in stable bottom-to-top order; no ambiguous z-order ties. Nested arbitrary scene groups, masks, path morphing and non-uniform scaling deferred. Numerical transform determinism is distinct from pixel-identical rendering across browsers; encoder/raster differences are 07B.07 concerns.

Timing: 22,050 sample ticks/sec, 735 ticks/frame, 30 fps; at global frame f use tick f×735. Visual motion clip bounds and scene boundaries are frame-aligned. For clip [s,e), local frame k=(globalTick-s)/735 at valid frame-start ticks. Require keyframes at local frame 0 and the final displayed frame N-1; single-frame clip has one key. Reject duplicate/out-of-order/out-of-range frames and zero-length clips. A segment from f0,v0 to f1,v1 uses hold or exact rational linear interpolation `v0 + (v1-v0)*(k-f0)/(f1-f0)` rounded to nearest integer, ties away from zero on the full rational value. Implement integer numerator arithmetic with safe bounds or BigInt, not cumulative floating delta. Exact keyframe wins; explicit angle values, no shortest-path wrapping. At terminal tick no active frame. Outside a clip, return to declared base state; continuity must be designed explicitly with adjacent clips or full-scene clips, never extrapolate. Reject overlap writing the same target/property; disjoint channels can coexist. Character root motion and approved joint gesture coexist only when disjoint as specified in 07B.02.

Example: ten-second scene has 300 frames [0,300). A full-scene motion from offset -3000 to 0 with keys at frames 0 and 60 and final key at 299, linear then hold, evaluates -1500 at frame 30, 0 at frame 60 and 299; frame 300 belongs to the next scene. A two-second entrance can use a shorter [0,60) clip only with explicit end key at frame 59 and base continuity; no invisible frame 60 key on that clip. This avoids endpoint/off-by-one ambiguity.

### 5. Editing operations and state integrity

| Operation | Required semantics |
|---|---|
| Create/duplicate scene | Reference immutable captured source; allocate unique scene/instance/clip IDs, deep-copy editing metadata and remap dependencies. No copy of private storage objects. |
| Reorder scenes | Keep stable scene IDs; recompute contiguous frame-aligned ranges atomically. Move only scene-local visual clips and scene-relative metadata. Never silently shift verified global narration/cues; require explicit fit/rebinding in 07B.04. Mark affected synchronization unresolved. |
| Change scene duration | Explicit target frame count; retain contained clips only. If a clip falls outside new bounds, reject or require explicit compatible edit, not truncation. Recompute total ≤3600 frames and contiguous scene partition. Do not change narration bytes or timing. |
| Move/scale/rotate object | Commit bounded transforms or keyframe edits to eligible target only; reject unauthorized protected target modifications. |
| Add/remove keyframe | Validate channel and frame; mandatory first/final keys cannot be removed unless the entire channel is removed via explicit command. A new key at existing frame requires explicit update. |
| Apply/remove preset | Bind exact version, target compatibility and fitting mode. Preserve baseline source. No silent retime, implicit repeat or overwrite of existing channels. |
| Reorder layer | Stable object order; protected relationships and visibility remain valid. No moving a protected mark below an occluding layer. |
| Undo/redo | Session history stores immutable prior/new validated snapshots or closed inverse commands; each commit checks current expected revision and creates a new revision. No resurrection of revoked assets or silent overwrite of concurrent changes. |

Use staged ephemeral edits during pointer drag. Commit once on explicit release/confirmation; cancellation restores prior preview. Atomic validation covers entire candidate, references, bounds, conflicts and quotas before replacing editing state. Proposed save states: clean, dirty, saving, conflict, failed. A local preview can survive a failed save as a distinct draft, never as an authoritative source. On future native save, use existing project authorization and expected revision boundary; do not invent a second project database or overwrite newer revision. A stale source cannot enter a new production render; historical inspection remains read-only. Offline preview uses labelled synthetic/non-authoritative sources only. No new route, schema or storage keys authorized here.

### 6. Brand, product claims and accessibility constraints

Maintain the approved Tentaship logo geometry, approved mark placement, palette, required institutional conditions and legibility. Existing `Layer.locked` is an editor property, not sufficient institutional authorization: a legacy user unlock action cannot grant permission to animate protected content. Trusted template/brand policy derives protected layer IDs and allowed transforms; do not infer protection from display names alone. Required brand, eligibility/conditions and other protected claim layers are static in v1 unless a later approved template explicitly grants a restricted motion. Never hide, fade to zero, clip, mirror, stretch, recolor or cover required information. Check actual transformed bounds and conservative occlusion at every displayed frame (≤3600) before a candidate can satisfy production checks; unsupported geometry/overlap fails closed rather than claiming pixel-level proof. Required source text remains unchanged; changes to claims must go through the existing source/review pathway. Preserve approved art rights and private custody. Do not use fabricated product screens, live customer data, unapproved QR destinations or unavailable product promises. Synthetic reference scene is not a real application capture.

User controls may show selection handles, paths and safe-area guides; none become output layers. For composition preview, avoid rapid flashing, expose reduced-motion setting, meaningful layer names and keyboard focus; caption lanes stay read-only and visible when supplied. Detailed caption layout and motion effects belong to 07B.05/06. No phoneme timing derived from text or caption boundaries. No AI execution or asset generation in this block.

### 7. Resource and security boundaries

Inherit 07B.01 limits: 24 scenes, 3600 frames, 8 tracks, 256 clips total. Inherit 07B.02: 4 characters/scene, 16 character instances/project, 128 character motion clips/project, 64 keys/channel, 4096 keys/timeline. Candidate scene limit: 40 total visual objects per scene including captured layers and characters (reject rather than silently omit; a full existing scene may need an explicit new design before adding objects). Candidate visual motion clip cap 128 across timeline, counted within 256 total clips and shared 4096 key budget including character channels; never double count a character record. Candidate history max 32 snapshots, plus byte-size budget validated during implementation; no unbounded full-copy history. Limit decoded assets using existing stricter raster/custody and 07B.02 resource rules. Preflight input length/counts before allocating; reject nonfinite/coercible values, untrusted prototype properties, duplicate IDs, unknown keys, invalid references and unsafe dimensions. Bound CPU/memory, yield/cancel preview work, avoid stale frame races using request epochs. Actual frame-rate performance is not verified.

Source resolution is opaque and trusted, with exact project and institution scope; no fetch by arbitrary user URL or path, no browser-supplied rights or approval assertions. Revalidate live authorization, current source and digests before future render, custody and review operations. Preserve blocked release flags, existing moderation and publication separation. No network, encoder, shared database writes or deployment for pure domain tests.

### 8. Integration sequence and candidate implementation files

Phase A: after 07B.01 domain implementation, add strict visual binding/keyframe contracts, canonical serialization and deterministic scene evaluator. Phase B: integrate compatible 07B.02 character definitions and channel conflicts. Phase C: add pure edit command/revision logic and source conversion tests. Phase D: add isolated preview state, guided controls and advanced inspector using one validator, then browser tests with synthetic non-authoritative fixtures. Phase E: native integration only after RC3H1-C final supervised and combined browser acceptance, actual 07B.01/02 implementation gates and approved asset pack when character production is tested. Do not change accepted H1C host overlay or numbered 0180 migration for architecture preparation.

Candidate modules: `src/11-production/av-scene.ts`, `av-motion.ts`, `av-edit.ts`, `tests/av-scene.test.mjs`, `tests/av-motion.test.mjs`, `tests/av-edit.test.mjs`; candidate preview module `preview/av/motion-editor.mjs`. Exact names/export paths and build commands require actual code review at implementation. No claim that these files exist now. Preview/render evaluation should consume the same deterministic scene state; 07B.07 owns actual encoded output, and 07B.09 owns durable output custody.

### 9. Reference six-scene acceptance fixture

Reuse 07B.01 six ten-second scenes; total 1800 frames, 1,323,000 sample ticks. Synthetic geometric character `SYNTHETIC_NOT_TENTABOT`; test approved identity separately only after asset availability. Use placeholders, not fabricated screenshots. Each clip follows measured frame boundaries and leaves protected title, brand and conditions visible. Actual audio timing remains unresolved until verified narration is bound in 07B.04.

| Scene | Global frames | Candidate motion |
|---|---|---|
| Welcome | [0,300) | Character root entrance then approved wave; static brand. |
| Scan QR | [300,600) | Explicit right presentation gesture and bounded highlight position on a synthetic screen placeholder. |
| Join | [600,900) | Demonstration gesture; terms and consent remain static and readable. |
| Purchase | [900,1200) | Acknowledge, show eligible progress with verified source claims; no invented rewards. |
| Community | [1200,1500) | Left presentation gesture and bounded movement of nonprotected artwork. |
| Closing | [1500,1800) | Closing pose and nod; static exact institutional promise. |

### 10. Mandatory implementation acceptance gates

| Gate | Required executable evidence |
|---|---|
| M01 | Legacy design/scene/export behavior and prior regression tests unchanged; exact source captured bytes preserved. |
| M02 | Strict parser rejects unknown keys, malformed references, duplicate IDs, invalid bounds, nonfinite/coercible values and excessive counts. |
| M03 | Exact 1800 frames/1,323,000 ticks, half-open intervals and terminal rejection; no accumulated timing drift. |
| M04 | Golden transform values for identity, translation, pivoted rotation, scale, opacity and character parent/child; deterministic integer interpolation and negative tie rounding. |
| M05 | First/intermediate/final frames, single-frame clips, hold and linear interpolation; same-channel overlap rejected, disjoint channels accepted. |
| M06 | Scene duplicate remaps IDs; reorder and resize are atomic, preserve immutable source and flag audio alignment unresolved. |
| M07 | Revision conflict, failed command, cancellation and undo/redo preserve prior source and create no unauthorized revision. |
| M08 | Protected layers cannot be unlocked through motion commands; transformed bounds, visibility, conservative occlusion, required claims and brand rules fail closed. |
| M09 | Guided and advanced equivalent edits produce identical canonical content; property reordering stable, material edits change digest; UI state not part of digest. |
| M10 | Layout contain and explicit portrait/landscape/square profiles; zoom-independent pointer mapping, keyboard edits, mobile usability, RTL and reduced-motion preview. |
| M11 | Stale/foreign/revoked/tampered assets rejected before decoding; synthetic character never passes as approved Tentabot; no arbitrary provider, storage or publication paths. |
| M12 | Preview and evaluator agree at sampled frames, stale/cancelled frame requests do not replace current preview; bounded resource handling and diagnostics. |
| M13 | Build/typecheck, package integrity, pure domain and isolated browser tests, full regression results recorded. No native PASS implied by mock/architecture results. |
| M14 | After prior gates, native host browser verifies actual source-bound scene editor and authorization, with approval and publication blocked. Formal audiovisual render acceptance remains 07B.12. |

### 11. Handoff, open decisions and release constraints

Prepared: scene editor architecture, transform and keyframe semantics, command boundaries, source mapping, UI modes, synthetic reference fixture and acceptance requirements. Pending: 07B.01/02 actual domain implementation, actual approved Tentabot assets, exact native UI/build integration, template-specific safe areas, measured performance, precise history byte cap and candidate encoder/render acceptance. Local-first 2D only; easing beyond hold/linear, arbitrary motion paths, masks, advanced 3D, effects and multi-institution tenancy remain deferred. The 5% safe area, 40-object inclusive cap and 32-history proposal are engineering defaults, not additional owner-authorized production limits. No code or host migration performed. Next specification: GROUP-07B.04 — Narration and Animation Synchronization, with verified sample-exact audio custody, explicit visual fit and non-phoneme-accurate mouth-state alignment.
