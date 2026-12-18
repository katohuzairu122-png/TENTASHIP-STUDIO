# TIDCS — GROUP-07B-ARCH-01

**Institution:** INFINICUS LLC  
**Programme:** Tentaship Institutional Digital Content Studio (TIDCS)  
**Date:** 2026-12-17  
**Status:** Proposed architecture; owner ratification pending  
**Authority:** Preparation only. No production deployment, expenditure, provider activation, migration or publication authorized.

## 1. Objective and continuity

Extend the existing TIDCS design, campaign, project, narration and publisher architecture into a governed audiovisual production system. Use Canva, Adobe Express, CapCut, Vyond and enterprise asset management as interaction and workflow benchmarks, not as feature-parity claims or dependencies. Tentaship is the first institutional use case. Independent commercialization is a future decision, not a prerequisite.

RC3H1-A is accepted. RC3H1-B's native local narration journey passed in the supplied Windows evidence. RC3H1-C's core server custody workflow passed, but its final supervised acceptance receipt and combined browser regression remain outstanding. This specification neither accepts that block nor modifies its implementation. Group 07B integration remains gated by that acceptance.

## 2. Architectural invariants

- Reuse existing authenticated project identifiers, immutable project revisions, composition snapshots, catalogue, brand tokens, copy review, narration custody, media screening and publisher boundaries. Do not create duplicate authority systems or a second project registry.
- Treat the studio workspaces as views over a unified production model. A timeline edit creates a new version; render and review evidence always binds to an exact version.
- Local-first production is the initial target. External AI is optional, disabled by default and gated by separate owner approval of provider, region, data transfer, credentials, quotas and expenditure.
- Asset possession is not proof of intellectual-property rights, speech origin, moderation or release approval. Retain these as separate assertions.
- No editor, renderer, generation adapter or asset store receives publication authority. Reuse the existing independent approval and publication path. Fail closed when authority, provenance, source currency or review evidence is absent.

## 3. Proposed owner decision register

All decisions below are proposals until expressly ratified. Permission to prepare architecture is not production authorization.

| ID | Proposed decision |
|---|---|
| AV-D01 | Unified project architecture; design, narration, animation and video share project context and revision lineage. |
| AV-D02 | Local-first deterministic 2D motion engine and local rendering; optional 3D and generative video deferred. |
| AV-D03 | Tentabot as the first reusable institutional character; exact approved logo, colours and character asset only. |
| AV-D04 | Measured narration sample boundaries and captions are authoritative for speech synchronization. |
| AV-D05 | Editable non-destructive timelines, explicit keyframes, reusable motion presets and closed transition vocabulary. |
| AV-D06 | First output formats: 16:9, 9:16, 1:1; suggested 1080p at 30 fps; MP4 H.264/AAC plus SRT and WebVTT sidecars, subject to renderer and licensing validation. |
| AV-D07 | Private audiovisual custody with immutable source and output digests; archive rather than silently replace. |
| AV-D08 | Product claim source references, dependency tracking and stale-content review queue. Never silently rewrite published content. |
| AV-D09 | Reuse existing role and publication authority; independent review of exact output required. |
| AV-D10 | AI adapters are capability-limited; no automatic provider fallback, paid calls or external transfers. |
| AV-D11 | Guided beginner production and advanced timeline views share one model, not duplicate engines. |
| AV-D12 | Tentaship-first deployment architecture; generalized multi-institution product subject to a separate isolation and commercial review. |

## 4. Proposed workspace design

Desktop: top project header (revision, locale, save status, review status); left library (scenes, templates, characters, media, text, narration); center composition preview; right properties inspector; bottom multi-track timeline. Accessibility: keyboard navigation, named controls, reduced-motion preview, visible focus, contrast, text alternatives. Mobile: scene cards, playback, text and template edits, review and approvals; advanced precision editing can be desktop-first. Avoid promising full mobile parity at first release.

Guided workflow: select institutional product → choose purpose and locale → choose template → prepare reviewed copy → attach exact narration → assign motion → preview → render → quality inspection → submit for independent review → authorized publisher.

Advanced workflow: direct scene and layer editing, timeline trimming, keyframes, track mute, transitions, caption positioning, zoom and scrubbing. Both modes must produce the same validated composition contract.

## 5. Proposed logical contracts (not database DDL)

| Record | Required concepts |
|---|---|
| Audiovisual composition | Existing project ID and revision; composition ID/revision; canvas dimensions; frame rate; locale; duration; ordered scenes; digest; schema version. |
| Scene | Stable ID; source design revision; duration; layers; bounded transform/keyframe values; transition reference. |
| Track | Stable ID; typed visual, narration, music, effects or captions; ordered clips; mute; gain; source references. |
| Clip | Asset/revision/digest; timeline start/end; source in/out; gain or visual properties; rights and review references. |
| Character | Approved asset version; bounded pose and gesture inventory; explicit anchors; brand and rights references. |
| Claim dependency | Catalogue/product revision; claim identifier; source evidence digest; dependent content revision and optional publisher reference. |
| Render job | Exact composition digest; verified input manifest; renderer version; settings; lifecycle; attempts; output digest; safe failure code. |
| Output receipt | Output format, dimensions, duration, track metadata, output hash, input manifest hash, renderer version; separate screening and review status; publication blocked by default. |

Validate all records server-side whenever they cross an authenticated boundary. Use closed enums, bounded lengths and counts, optimistic revision checks, canonical digest contracts, strict ownership and no caller-supplied authority. Final field names, limits, indexes and numbered migrations require actual source inspection and an isolated migration rehearsal.

## 6. Timing, motion and rendering

Use exact integer sample positions for narration and a rational frame-rate timebase for video; convert explicitly and consistently. At 30 fps, a 60-second composition contains 1,800 frames. At 22,050 Hz, 60 seconds contains 1,323,000 samples. Preserve narration duration and caption boundaries; never stretch speech implicitly to fit visuals. Scene duration mismatches require explicit user adjustment or a disclosed silence/trim operation. Captions may be exported as sidecars and optionally burned into the video; preserve Unicode grapheme boundaries and RTL layout, and check overlaps and clipping.

Initial keyframes: translation, scale, rotation, opacity; closed easing curves; finite values; bounded scene duration, layer count and resource use. Initial transitions: cut, fade, slide. Initial character animation: approved still poses, transform-based gestures, entrances/exits and simple mouth-state animation only when supported by the approved assets. Do not claim phoneme-accurate lip sync from caption timestamps alone.

Candidate renderer: existing browser scene renderer and bounded local FFmpeg-based packaging, subject to binary availability, license review, deterministic input/output tests and actual Windows rehearsal. No arbitrary FFmpeg command injection, shell interpolation, untrusted URLs or network fetching. Run isolated jobs with resource ceilings, cancellation, private output directories and sanitized errors. Inspect actual encoded video and audio streams; do not treat a successful exit code alone as a valid output.

## 7. Product-aware content intelligence

Authoritative product catalogue → source-bound claims → reviewed copy → visual and narration composition → verified media output → independent approval → authorized distribution. Store references to exact product revisions and policy evidence. On a source change, calculate affected content dependencies and flag items for review. Block new production or release when required source evidence is stale. Existing published content is not automatically edited, removed or republished; authorized staff decide its disposition. Do not fabricate offers, guarantees, prices, eligibility or product availability.

## 8. Proposed development sequence

| Block | Scope | Acceptance output |
|---|---|---|
| 07B.01 | Timeline and composition foundation | Validated versioned contract; timebase, deterministic ordering, bounds and conflict tests |
| 07B.02 | Character and mascot management | Approved Tentabot asset references, poses, rights and brand integrity |
| 07B.03 | Scene composition and motion editor | Real preview, editable keyframes, no destructive source edits |
| 07B.04 | Narration synchronization | Exact current confirmed narration input; measured sample/frame alignment |
| 07B.05 | Subtitles | SRT/WebVTT generation, RTL and clipping tests |
| 07B.06 | Transitions and effects | Closed transition presets, deterministic preview and reduced-motion handling |
| 07B.07 | Local audiovisual rendering | Real playable MP4, stream inspection, bounded rendering and failure cleanup |
| 07B.08 | Optional AI adapter contract | Mock adapter conformance only; live provider activation separately authorized |
| 07B.09 | Private video library and provenance | Authenticated durable custody, digest checks, stale/archive/revocation behavior |
| 07B.10 | Institutional templates and claim dependencies | Reusable guided workflows, revision-bound claim evidence and stale-content detection |
| 07B.11 | Existing publisher integration | Draft-only handoff of verified output; independent screening/review; publication remains gated |
| 07B.12 | Combined audiovisual acceptance | Real native browser and renderer journey; regression, access denials, resource cleanup, durable receipt |

## 9. First reference production

Proposed 60-second Tentabot introduction. Six scenes, nominally 10 seconds each: welcome; scan participating business QR; review programme terms and join; eligible purchase and progress; Community and Messages; closing brand statement. Use the existing approved script and brand assets, not generated substitutes. Timing is provisional until exact verified narration is measured. Any public output requires source, rights, screening and review acceptance. This reference is a test scenario, not a promise that all features are enabled in production.

## 10. Acceptance and security gates

Before Group 07B native integration, obtain RC3H1-C supervised receipt and combined browser acceptance. For each subsequent development block: verify inherited package hashes; add focused positive and negative tests; type-check; isolate local fixtures; use exact authorized disposable database if needed; demonstrate actual media or UI behavior; preserve diagnostic and migration evidence; verify restoration of host config and build. Maintain publicationBlocked=true, providerAuthorized=false and releaseReady=false until separately authorized gates actually pass.

Final acceptance includes real 60-second audiovisual output (or measured-duration equivalent), correct stream format, exact source-bound narration and caption timeline, version invalidation, foreign project and role-revocation denial, archive behavior, no external calls in local mode, no unauthorized publication writes, and clean host recovery. Do not claim 3D, generative video, all-language voice availability, mobile parity or commercial product readiness until verified.

## 11. Owner ratification and next action

Proposed approval: ratify AV-D01 through AV-D12 as architecture targets only, subject to existing acceptance and separately approved operational limits. Unselected or modified decisions remain pending. On ratification, prepare the 07B.01 implementation contract and source-aligned package once the prerequisite acceptance evidence is available. No laptop interaction is needed to review this architecture.
