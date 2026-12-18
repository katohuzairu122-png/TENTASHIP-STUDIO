# TIDCS — GROUP-07B.02
## Institutional Character and Mascot Architecture

Institution: INFINICUS LLC | Date: 2026-12-17 | Status: SPECIFICATION PREPARED; implementation and host acceptance pending.

### 1. Authority, source and scope

Derived from GROUP-07B-ARCH-01, GROUP-07B-OD-01 (AV-D01–D12), and GROUP-07B-01-SPEC. The recorded architecture direction allows a deterministic local-first 2D character engine, with Tentabot as the first character; specific artwork still requires approval. No new owner decision or operational authorization is inferred by this specification.

Source baseline inspected: `TIDCS-RC3H1C-STUDIO-SUPERVISED.zip`, SHA-256 `cf461e47359a1db713ce7952ac8925eefebe78cdb206a9da047c101a7d49c190`.

- `src/01-identity/brand.ts`: fixed institutional name, owner, promise, `tentaship:approved-master-logo`, `tentaship:existing-brand-tokens`, existing locale/direction helpers.
- `preview/brand/mark.svg`, `lockup-light.svg`, `lockup-dark.svg` and PNG equivalents: existing repository brand artwork; preserve geometry and colors. The inspected mark is a speech bubble with five dots and a cyan/emerald gradient. Its presence is not proof of approval for every use.
- `src/03-design/composition.ts`: existing composition with text/image/art/shape layers, normalized rectangles, locked layer behavior and concept palettes (not authoritative brand tokens). Do not add a legacy layer kind or change existing serialization in this block.
- `src/11-production/production.ts`: captured Scene records, maximum 24 scenes, asset source and rights notes, and blocked-release quality assessment.
- `src/11-production/narration.ts` and `src/08-persistence/server-audio-custody.ts`: measured narration and current confirmed custody. Do not create a parallel voice store.
- The inspected archive includes six brand image files; no reusable Tentabot pose pack, rig, or confirmed character registry was located. Previous illustrative robot depictions are not approved assets.

This block defines the character domain contract and its proposed integration with 07B.01. It does not create runtime routes, alter the database, activate a provider, render video, publish or claim implementation. Final supervised RC3H1-C receipt and combined browser acceptance remain prerequisites for native audiovisual integration. Preserve all prior evidence. Candidate flags remain `publicationBlocked=true`, `providerAuthorized=false`, `releaseReady=false`.

### 2. Architecture and institutional boundaries

Use a versioned character inventory, not a new user identity or authority system. Logical pipeline: approved artwork and rights evidence -> immutable character revision -> closed pose/rig/gesture inventory -> character instance on timeline -> deterministic frame evaluation -> renderer -> existing custody, independent review and publishing boundaries. Character definitions are reusable across projects; project instances are revision-bound. Future persistence and native routes must reuse existing staff authorization and private asset custody, subject to later schema and API design. Inventory approval is not media approval or product claim verification.

Initial implementation profile: 2D layered raster sprites with a trusted, closed transform model and optional pose swapping. No arbitrary SVG import, scripts, URLs, executable rig code, 3D meshes, procedural identity generation or external motion service. Existing trusted vector logo may be rendered through a controlled internal path; no arbitrary user SVG is introduced. Preserve legacy raster quarantine and rights/moderation requirements. Asset bytes must be decoded and verified against existing approved private custody and resource constraints; metadata alone is not a proof of content or rights.

### 3. Proposed records (not deployed schema)

| Record | Required fields and invariants |
|---|---|
| CharacterDefinition | `format: tidcs-character-v1`, stable `characterId`, positive `revision`, `institutionRef`, display name, `brandRef`, `rig`, ordered `parts`, ordered `poses`, ordered `expressions`, ordered `gestures`, `rightsRef`, `assetManifestDigest`. Strict closed shape; no identity, provider or release authority supplied by client. |
| CharacterPart | Stable `partId`, opaque `assetRef`, exact `sha256`, MIME and decoded dimensions, integer `zIndex`, normalized anchor, associated joint, protected brand flag derived from approved manifest. No arbitrary file paths, public URLs, object keys or untrusted executable media. |
| RigJoint | Stable `jointId`, parent ID or null, rest position, pivot and bounded rotation limits. Exactly one root, connected acyclic tree, parents before children; no missing or duplicate joint IDs. |
| Pose | Stable `poseId`, complete joint transforms in canonical joint order and optional closed sprite variants. Required neutral pose; no mutation of asset bytes. |
| Expression | Stable `expressionId`, approved eye/mouth sprite IDs or whole-face variant. Must preserve the identity, branding, and part whitelist. |
| GesturePreset | Stable `gestureId`, bounded frame duration, compatible rig revision, joint transform channels with ordered keyframes and closed easing. Exact dependencies and immutable preset digest. |
| CharacterInstance | Stable `instanceId`, exact project/revision/source digest, character revision and manifest digest, scene reference, placement, pose/expression and preset references; no baked copies of the base asset. |
| CharacterMotionClip | Instance reference, `[startSample,endSample)` interval aligned to 735-tick frame boundaries, preset/revision, explicit repeat mode, conflict policy. Must lie within its scene; same-channel overlapping writes rejected in v1. |
| ApprovalEvidence | Trusted registry resolves actor, institution scope, revision, rights/moderation and brand evidence independently. Definition validity or user-supplied claims cannot establish approval. |

Candidate source modules: `src/11-production/character.ts`, `character-motion.ts`, `tests/character.test.mjs`, `tests/character-motion.test.mjs`. Exact exports and placement require implementation-time review. Build no separate character account, publisher, narration provider or media access mechanism.

### 4. Tentabot institutional identity manifest

Tentabot is a reusable named character, not the Tentaship logo itself. Required asset handoff: owner-approved neutral front view, approved body/face components or full-pose variants, transparent backgrounds, documented pivots, actual dimensions, original artwork source, ownership/license and allowed use, exact file hashes, approved brand mark placement and color-token references. Proposed first asset inventory: body, head, left/right upper arms, forearms and hands, eyes, mouth, optional lower body, and locked brand component (if approved artwork includes it). Do not invent missing anatomy, outfit, logo placement or physical proportions. If the supplied artwork is flattened, use whole-pose sprites and root transforms; never pretend a rig has been extracted. Rigged profile remains unavailable until compatible approved parts exist.

Protected geometry: logo shape, colors, relative proportions, local orientation, and placement within its approved parent artwork. No recolor, substitute, mirror, stretch, independent transform or occlusion by a character's own parts. Normal uniform scaling and whole-character movement are permitted within approved constraints; editorial cropping/occlusion of the mark is rejected where the template requires visible branding. Do not treat general concept palettes as official tokens. RTL layout must not mirror the logo or invert text. Approval is revision-specific; changed art creates a new digest and requires independent review. Retired versions remain historical, not eligible for new production unless explicitly reauthorized under existing governance.

### 5. Pose, expression and motion inventory

These are proposed identifiers and semantics, not available approved artwork or completed animations. Unsupported capabilities must be disabled, never silently substituted.

| Pose ID | Use |
|---|---|
| `neutral` | Default standing or seated neutral position as approved |
| `present-left`, `present-right` | Explain adjacent product information |
| `welcome` | Friendly open posture |
| `demonstrate` | Reference a real screen capture or instructional item |
| `thinking` | Introduce a question or clarification |
| `closing` | Conclusion and official sign-off |

Expression candidates: `neutral`, `friendly`, `attentive`, `concerned`, `celebrate`; no guarantee of asset availability. Mouth inventory: `closed`, `open`, optionally `wide` where approved. No phoneme accuracy claim. Motion presets: `idle`, `enter`, `exit`, `wave`, `nod`, `point-left`, `point-right`, `present`, `acknowledge`. Each preset has an explicit start/end, compatible pose/rig, frame-aligned duration and allowed target channels. No implied reward, approval, security verification or transaction success from expression or movement alone. QR or purchase demonstrations use authoritative product evidence and do not fabricate live UI or customer information.

### 6. Deterministic transforms and timing

Reuse 07B.01: 22,050 ticks/second, 30 fps, 735 ticks/frame, half-open intervals, max 3,600 frames and 24 scenes. Character transforms sampled at frame start. Captions and audio remain at exact sample positions. Use normalized integer local coordinates, 0–10,000 for anchors, signed offset bounded to [-20,000,20,000], millidegree angles within joint-specific limits (absolute cap ±180,000), uniform scale in basis points [2,500,20,000], opacity [0,10,000]. These are candidate engineering bounds, not established runtime performance guarantees. No NaN, Infinity, floating or coercible values in persisted geometry; calculate matrices from validated integer fields. Define local transform order T(position) × R(rotation) × S(scale) × T(-pivot), parent-before-child; use stable part z-order with unique zIndex. Screen placement uses existing artboard coordinates with explicit safe-area constraints. Use closed `hold` or `linear` interpolation initially; integer rounding ties away from zero. Exact keyframes win at boundaries. Require keyframes at frame 0 and the final displayed frame, with one keyframe allowed for a single-frame preset; no hidden terminal extrapolation. Angle paths use explicit values, no automatic shortest-path wrapping. For clips shorter/longer than presets, require a declared compatible exact fit or explicit whole-cycle repeat; no implicit trimming or retiming. Stop evaluating at terminal tick. Reject overlapping writes to same joint/channel; root placement and a gesture's joint channels may coexist only if disjoint. Pose establishes the initial state; motion overrides only declared channels. Expression variant is a discrete state change, not arbitrary image blending. No browser timer as authoritative timebase.

Candidate resource caps: 32 parts/32 joints, 16 poses, 12 expressions, 32 presets per definition; 4 characters per scene, 16 unique instances per project, 128 motion clips per project, 64 keyframes per channel, 4,096 total keyframes per timeline. Maximum 2,048×2,048 decoded pixels per part, 32 MiB aggregate decoded RGBA per active character definition, subject to existing stricter asset/custody limits and performance validation. Reject inputs before allocation; no silent truncation. Deterministic numeric evaluation is not a promise of byte-identical raster output across browsers/encoders; renderer version and platform-dependent rounding require later validation.

### 7. Narration, languages and accessibility

Existing current confirmed narration and immutable cues drive speech-active intervals. 07B.02 exposes compatible mouth states only. 07B.04 defines actual speech alignment; captions alone cannot establish phoneme or viseme timing. Explicitly label simple open/closed mouth animation as approximate; silence yields closed/neutral state. Do not change narration bytes, sample rate, script, speed or captions to fit gestures. Voice profile chosen through existing authorized narration flow, not a new identity clone. Never imply a human voice has consented based on a character definition. No external transfer or AI call. Preserve approved locale; body motions are direction-neutral by default, explicit left/right gestures use scene-relative anchors, no implicit RTL character mirroring. Keyboard-accessible pose controls, meaningful labels, captions, reduced-motion preview (static pose at current frame), no excessive flashing. Reduced-motion preference changes preview only unless a user explicitly produces a new edited timeline.

### 8. Editing, provenance and fail-closed behavior

Guided mode chooses approved character, scene placement, available gesture and expression from closed inventories; advanced mode exposes constrained transforms and later keyframes. Both reference same immutable definitions. Existing 07B.01 only defines `visual`, `narration`, `caption` tracks; character is a typed visual source/clip refinement, not a new incompatible track kind. Bind source by project UUID, project revision and authoritative composition digest using existing trusted service. Proposed pure domain edits require expected timeline revision and return a new immutable object; undo creates a new revision, never rewrites earlier snapshots. Canonical fixed field order, explicit array order and SHA-256; definition and manifest digests exclude their own digest field. Record renderer contract version, exact source versions, sprite digests, pose, gesture, keyframes and authoritatively resolved rights evidence in future render provenance. Reject stale/revoked/incompatible references before decoding or rendering. Revalidate source currency and live authority before future custody/approval operations. Candidate offline synthetic fixtures cannot satisfy real artwork, rights, release or role verification. No public delivery, no provider activation, no publication or new approval power.

### 9. Reference six-scene acceptance fixture

Synthetic 60-second visual layout from 07B.01; not an approved script, artwork or verified narration. Each scene is 300 frames, 220,500 ticks. Use a neutral geometric placeholder only in tests, clearly `SYNTHETIC_NOT_TENTABOT`. Tentabot mapping becomes eligible only once approved asset manifest is available.

| Scene | Frames [start,end) | Proposed pose/gesture | Product evidence requirement |
|---|---|---|---|
| Welcome | [0,300) | welcome / wave | Exact institutional identity |
| Scan QR | [300,600) | present-right / point-right | Approved participating business QR workflow |
| Join | [600,900) | demonstrate / present | Terms and consent, not automatic membership |
| Purchase | [900,1200) | neutral / acknowledge | Eligible purchase and actual progress |
| Community | [1200,1500) | present-left / point-left | Verified Community and Messages availability |
| Closing | [1500,1800) | closing / nod | Exact promise: One account. Every loyalty. |

No gesture is assigned a speech cue until the actual verified audio is available. Explicit fitting only; do not stretch speech. Portrait/landscape/square positions require separate validation. If a product changes, affected material requires revalidation under AV-D08; no automatic alteration of published content.

### 10. Mandatory acceptance gates

| Gate | Required evidence |
|---|---|
| C01 | Strict definition parser rejects extra keys, missing parts, duplicate IDs, bad types, cyclic/disconnected rig, invalid pivots and bounds. |
| C02 | Missing, unapproved, revoked, digest-mismatched, wrong institution or incompatible art is denied; synthetic fixture is not approved artwork. |
| C03 | Brand geometry and color protected; unauthorized recolor, mirroring, substitution and required-mark occlusion rejected; source bytes unchanged. |
| C04 | Neutral pose and explicit variants render deterministic transform values at exact first, intermediate and final frame; terminal frame absent. |
| C05 | Nested pivots, parent/child order, stable z-order, limits, integer interpolation and single-frame behavior verified. |
| C06 | Clip overlap, implicit trim/retime, unknown gesture, excessive resource demand rejected before allocation. |
| C07 | Reference six-scene fixture produces exact 1,800 frames and 1,323,000 ticks; scene boundaries and reuse work. |
| C08 | Revision conflict leaves original timeline/scene unchanged; digest stable under property reorder and sensitive to material changes. |
| C09 | Narration source is current and exact; stale/archived/foreign data refused; no invented lip sync or silent substitution. |
| C10 | Guided/advanced presentation uses one contract; reduced-motion and RTL do not alter source; preserve captions and locked mark. |
| C11 | All legacy tests pass, typecheck, package hashes and executable domain regression evidence; no host, external provider or database writes in pure tests. |
| C12 | After RC3H1-C final acceptance and 07B.01 implementation, native integration requires actual approved Tentabot asset pack and browser/renderer/rights acceptance. No synthetic or architecture-only evidence counted as native PASS. |

### 11. Deferred decisions and handoff

Specific Tentabot artwork, actual parts and proportions, supported expression variants, final logo placement, approved movement pack, asset rights, quantitative rendering performance and production custody schema are pending. Advanced skeletal deformation, 3D, photoreal generation, voice cloning, phoneme alignment, additional provider activation and multi-institution commercialization are deferred. No expenditure, deployment, migration or publication authorized. Proceed to 07B.03 Scene Composition and Motion Editor specification, using these contracts and 07B.01; runtime development remains sequential and gated. Current status: ARCHITECTURE PREPARED, actual character inventory unverified, implementation pending.
