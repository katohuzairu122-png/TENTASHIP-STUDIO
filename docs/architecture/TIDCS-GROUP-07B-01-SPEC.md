# TIDCS — GROUP-07B.01
## Timeline and Composition Foundation — implementation contract

Date: 2026-12-17 | Status: SPECIFICATION PREPARED; no runtime implementation or host integration performed.

### 1. Source baseline and scope

Inspected `TIDCS-RC3H1C-STUDIO-SUPERVISED.zip` (SHA-256 `cf461e47359a1db713ce7952ac8925eefebe78cdb206a9da047c101a7d49c190`). Source anchors:

- `src/11-production/production.ts`: existing `Scene`, `Production`, `addScene`, `runtime` and captured composition records. Scene limit 24, integer duration 1–120 seconds.
- `src/11-production/video-timeline.ts`: existing `videoTimeline` and `segmentAt`; silent concept export, 24 fps, 720×1280, total ≤120,000 ms. Preserve exact existing behavior.
- `src/11-production/narration.ts`: 22,050 Hz mono PCM WAV; sample count limit 2,646,000; measured `Cue`, `Receipt`, `verifyReceipt`, source verification and subtitle helper.
- `src/08-persistence/server-audio-custody.ts`: `ServerAudioCustody.productionInput` checks current confirmed custody, excluding stale and archived assets. Existing authoritative registry and storage remain the access boundary.

This block establishes an additive deterministic domain contract. No new database table, route, UI overlay, cloud service, external AI, codec binary or production mutation is part of 07B.01. No earlier API or legacy renderer is replaced. Future implementation locations proposed: `src/11-production/av-timeline.ts`, `tests/av-timeline.test.mjs`; exact build exports must be checked during implementation. No claim of tested implementation is made.

### 2. Candidate contract

The following fields are proposed, not deployed schema. Use explicit version tags and exact object shapes. Reject unknown properties rather than accepting arbitrary authority metadata.

| Record | Fields and invariants |
|---|---|
| Timeline | `format: tidcs-av-timeline-v1`, `id`, `revision`, `source`, `locale`, `canvas`, `durationSamples`, `scenes`, `tracks`, fixed blocked-release flags. |
| Source | Existing project UUID, immutable project revision, authoritative composition digest. References supplied by the trusted project service for native integration. Offline previews are distinctly labelled non-authoritative and cannot be rendered as release candidates. |
| Canvas | One of 1920×1080, 1080×1920, 1080×1080; 30/1 fps only in v1. These are target dimensions, not a verified encoder guarantee. |
| Scene | Stable ID, captured source scene reference/digest, integer `startSample`, `endSample`; ordered non-overlapping contiguous partition of the timeline. |
| Track | Stable ID, closed kind `visual`, `narration`, `caption`; explicit ordering. Future music/effects are deferred. |
| Clip | Stable ID, typed source reference, timeline half-open sample interval, source half-open sample interval, immutable digest. Typed narration references require verified asset provenance and exact project lineage. |
| Caption | Exact cue ID, text and sample range from verified narration. No implicit text replacement, time stretching or auto-translation. |

No public URLs, storage keys, roles, actor identifiers supplied by untrusted input, arbitrary renderer arguments, provider credentials or approval claims. Candidate flags always deny publication and provider activation. Validate serialized input before hashing and use the existing verified project/narration digest rules for their respective records; do not reinterpret the persisted JSONB composition digest as a new canonical digest.

### 3. Deterministic timing model

Use integer sample ticks at 22,050 ticks per second, matching current narration. At 30 fps exactly 735 ticks form one frame. This is a deliberately limited candidate timebase: future rational rates or other sample rates need separately versioned conversion rules.

- Video duration is an integer number of frames, `durationSamples = frameCount * 735`; `1 <= frameCount <= 3600`.
- Captured integer-second scenes map to `duration * 22050` ticks; maximum 24 scenes and 120 seconds total. Every scene boundary aligns to a frame; reject gaps, overlaps or duplicate IDs.
- Sample positions for audio and captions remain exact; they need not align to frames. Start is inclusive and end exclusive. At tick 735 frame 1 begins; at the terminal duration no frame is selected.
- A narration asset with a non-frame-aligned length is not stretched or trimmed. For a whole-asset fit, recommend an explicit visual extension to `ceil(samples/735)` frames; silence after the narration end is disclosed and the approved edit binds to a new revision. If the extension would exceed the duration limit, fail closed. No implicit padding, cropping or resampling of audio bytes.
- Frame preview selects the scene/layers at the frame's start tick. Captions remain anchored to measured cues; future burn-in uses explicit overlap semantics and sidecar export retains sample-derived timing. Do not derive phoneme-level lip synchronization from captions.
- Use safe integer checks; reject NaN, Infinity, negative values, numeric strings, zero-length intervals, and values outside declared bounds. Candidate maxima: 24 scenes, 8 tracks, 256 clips total; proposed limits subject to performance testing.

### 4. Versioning and input validation

Pure domain functions should parse/validate, convert captured scenes, calculate frame count and scene selection, produce canonical timeline bytes/digest, and apply non-destructive edits using expected revision. Only a trusted caller supplies authority; revision conflict fails without modifying the input. Canonical serialization uses documented fixed field order and explicit array ordering; require equivalent parsed values to have the same digest independent of JSON property insertion order. A changed source revision, scene order, frame bounds, track order, asset digest or cue must change the binding. Digests are not signatures or proof of rights. Reject invalid/duplicate identifiers and malformed digests; preserve locale from the existing closed catalogue. Do not mutate existing `Production`/`Scene` objects or their captured designs.

Future native integration must obtain audio via `ServerAudioCustody.productionInput` or an equivalent existing authorized service boundary, then validate exact WAV bytes and receipt, cue digest and current project head. Raw client metadata alone cannot mark narration verified. No publication or provider route is introduced. Offline fixtures use clearly synthetic evidence and remain non-authoritative. Revalidate authorization and source currency before future render/custody operations; stale data remains historical only.

### 5. Reference fixture: 60-second introduction

Six nominal ten-second captured scenes. No actual speech or brand asset generation is asserted. The final scene durations must be confirmed against the real measured narration.

| Scene | Frame interval | Sample interval | Subject |
|---|---|---|---|
| 1 | [0,300) | [0,220500) | Welcome |
| 2 | [300,600) | [220500,441000) | Scan participating business QR |
| 3 | [600,900) | [441000,661500) | Programme terms and consent |
| 4 | [900,1200) | [661500,882000) | Eligible purchase and progress |
| 5 | [1200,1500) | [882000,1102500) | Community and Messages |
| 6 | [1500,1800) | [1102500,1323000) | Closing brand statement |

Full timeline: 1,800 frames and 1,323,000 samples. Narration tracks must use actual verified sample intervals; the above is visual timing only. Synthetic edge example: 22,051 samples require 31 frames and 22,785 visual ticks; the 734-tick tail must be explicitly accepted, never alter the WAV.

### 6. Mandatory implementation acceptance cases

| Gate | Required executable evidence |
|---|---|
| T01 | Legacy silent timeline and all inherited tests remain unchanged and passing. |
| T02 | Six-scene 60-second fixture produces exactly 1,800 frames and 1,323,000 ticks. |
| T03 | Correct half-open frame/scene boundaries and terminal selection. |
| T04 | Non-frame-aligned narration remains sample-exact; explicit extension required. |
| T05 | Reject empty, oversized, duplicate, overlapping, gapped, negative, fractional and coercible input. |
| T06 | Reject unknown keys, invalid locale, arbitrary URL, injected authority/provider/release fields. |
| T07 | Canonical digest stable across property ordering; changes for material edits. |
| T08 | Stale expected revision refused; original captured source preserved byte-for-byte. |
| T09 | Current confirmed exact narration contract accepted via a trusted fixture; stale, archived, foreign, malformed or tampered evidence refused. Fixture results are not native custody acceptance. |
| T10 | Build/typecheck, package integrity, scoped tests and full regression evidence; no network or database writes for pure domain tests. |

### 7. Sequential programme and release boundary

07B.01 timeline → 07B.02 character inventory → 07B.03 motion editor → 07B.04 narration synchronization → 07B.05 subtitles → 07B.06 effects → 07B.07 rendering → 07B.08 optional AI adapter contract → 07B.09 private video custody → 07B.10 templates and product intelligence → 07B.11 draft publisher handoff → 07B.12 combined audiovisual acceptance.

Native Group 07B integration requires RC3H1-C final supervised acceptance and combined browser regression. Do not count architecture, synthetic fixtures or Linux unit tests as Windows host acceptance. No FFmpeg invocation, migration, host write or paid call authorized by this document. Keep source and previous packages unchanged. Future exact renderer settings, rights/licensing, 3D, generative providers, additional frame rates, cross-institution deployment and publication remain separate decisions.
