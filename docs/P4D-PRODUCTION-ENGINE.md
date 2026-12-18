# P4D.01–P4D.04 — Source-bound audiovisual production engine candidate

Status: local development, not formally accepted. The previous Windows run
13a5bbe35b754e08a8e8a8d8d78eb938 passed P4C's 11 stages with 674 automated
tests. Its 227 formal gates remain 206 review-required and 21 explicitly
blocked. No promotion, provider call, migration, publish or host changes.

## P4D.01 — Persistent source-bound workspace
The new additive route /preview/av-production/index.html retains existing
scene reorder, resize, duplication, motion, undo/redo and playback controls.
Save exports exact capture bytes, digests, immutable timeline source identity,
revision and all scene motion to a bounded workspace JSON. Open reconstructs
the editor and reruns inherited per-frame target/occlusion/safe-area checks.
Changing a capture, changing authority flags, or rebinding audio to a new
revision fails closed. Opening a bad file preserves the currently open
workspace. File-based persistence is explicitly user-directed, not a native
database, secure audit log, autosave, concurrent collaborative editor or
authenticated source. Reopened undo history is not retained. Keep each export
as a separate revision. The visual preview remains visual-only; the renderer
uses the exact saved editor state plus separately bound audio and rig.

For arbitrary local source captures use the existing ProjectComposition JSON
contract (full source text/shape layers). Build a local index:

    {
      "format":"tidcs-p4d-local-capture-index-v1",
      "id":"local-film",
      "projectId":"00000000-0000-4000-8000-000000000001",
      "projectRevision":1,
      "locale":"en",
      "canvas":{"width":1920,"height":1080,"fpsNumerator":30,"fpsDenominator":1},
      "captures":[{"id":"intro","sceneId":"scene-intro","durationSeconds":60}]
    }

Place intro.json alongside that index, and run:

    node scripts/p4d-workspace.mjs create source-index.json NEW-workspace.json

The local aggregate digest is derived from captured bytes, not a trusted host
composition digest. Actual host source resolver remains unmounted. The
server-internal adapter scripts/p4d-host-narration.mjs refuses all calls
without separately authorized exact source/capture resolution and delegates
current confirmed WAV/cue validation to existing P2A ServerAudioCustody
productionInput. It is not a native route, an authorization lease or an
approved way to export private host data. A positive adapter test uses the existing custody service with in-memory ports; revocation and changed source are denied. No live custody integration exercised.

## P4D.02 — Character rig
Bundled unapproved geometric placeholder has actual PNG body, head, arm,
two mouth variants, bounded rig joints, neutral pose and speech gesture.
The compositor resolves closed existing character definitions and verifies
all exact PNG hashes/dimensions; accepts a local rig directory with a valid
definition.json and <assetRef>.png files. Rig expression IDs open/closed,
pose neutral and gesture speak are required. No part substitution, arbitrary
network URIs or guessed rights. Uses inherited matrix evaluation and
keyframe interpolation; transforms actual sprite pixels and rejects lane
overflow. The bundled rig is NOT Tentabot and no tentative or actual brand
asset is approved. Owner-approved Tentabot layered PNGs, rights evidence,
brand geometry and authoritative resolver remain mandatory for that gate.

## P4D.03 — Narration and captions
Use PCM16 mono 22,050 Hz WAV of exactly timeline.durationSamples samples.
Provide your own recorded/synthesized narration only when authorized. The
cue intervals are integer samples, ordered, non-overlapping and must lie
within one visible scene. Non-cue gaps must be exact zeros and cue regions
must be nonempty. A cue that starts and ends between frame starts is refused.
For general input create a cue file (array with elements):

    {"id":"10000000-0000-4000-8000-000000000001","sceneId":"scene-intro",
     "startSample":22050,"endSample":88200,"caption":"Example narration"}

    node scripts/p4d-bind-audio.mjs WORKSPACE.json NARRATION.wav CUES.json NEW-AUDIO.json

The binder resolves exact scene source digests, validates WAV format/length
and writes a new binding exclusively. Mouth evaluation uses the existing
bounded 735-sample energy threshold; explicit speech intervals drive actual
rendered arm gestures and conditional PNG mouth variants. Not phonetic
visemes, natural speech identification, semantic alignment or voice cloning.
The demo uses real offline synthesized speech via FFmpeg flite (no external
service), not a tone. Cue text is fixture content; speech origin is unverified.
Caption mapping, SRT, VTT, transcript and burn-in are based on the same sample
clock. No automatic transcriptions or claim validation. All changes to the
workspace require a new audio binding.

## P4D.04 — General-purpose local renderer
    python -B scripts/p4d-render.py --workspace WORKSPACE.json --audio AUDIO.json --wav NARRATION.wav --output NEW-DIR
    python -B scripts/p4d-render.py --verify NEW-DIR

Optional --rig LOCAL-RIG-DIR and --font LOCAL-TTF. Exact copied inputs, rig
and generated source manifest are included in output. No overwrite; failed
attempts retain incomplete output and must not be reused. Supports 1–3600
frames at 30 fps, all three HD profiles, one complete existing visual track,
validated animated decorative shapes, solid background and supported sans
400 text. Unsupported art/gradients/font family/weight fail closed instead
of being silently replaced. Explicit cuts (no generalized transition/effects
authoring yet); blank extended visual spans stay blank. Portrait stacks the
character lane below source content. Protected notice and caption plates
are separate from source and rig, and overflows fail. Pillow with RAQM
required for rtl input. Font inventory, glyph coverage, all locale shaping
and legibility are not approved or comprehensively tested.

H.264 BT.709 and AAC-LC 48kHz render at exact source timeline duration.
The readback checks every decoded frame PTS, packet PTS, skip-sample priming,
MP4 edit and sample tables with general duration, full decode, source-derived
waveform correlation, and sampled decoded visual/text pixels at scene/cue
boundaries. It regenerates the plan using exact saved source bytes, rig and
font. Sampled comparisons use the same rasterizer reference, not independent
semantic vision or all-frame visual certification. Receipt is local integrity
evidence, not a signature. Single trusted local operator only, no malicious
media sandbox, ACL assurance, browser playback acceptance, cancellation
queue, generalized effects or concurrency certification. Subprocess timeouts
and bounded inputs/outputs are implemented; OS-level worker resource caps
and crash-durable process-tree supervision still pending.

Run the combined command in P4D-START.txt to collect fresh Windows evidence.
The optional browser script verifies edit, file save, reload, open, and tamper
denial; this environment lacked a working Chromium binary. Existing compiled
TS is unchanged. Full npm test was attempted but tsc was absent; direct Node
tests exercise immutable compiled JS. This candidate introduces only additive
JavaScript/Python/HTML/CSS, test data, tests and documentation.

## Closure limitations
P4D.01 local persistence/immutable render input, P4D.02 generic PNG rig
compositor, P4D.03 local actual waveform-driven candidate, and P4D.04
general-duration rendering are implemented. They do not close formal gates.
Actual approved Tentabot, authenticated host capture resolver/production
source, real verified rights/speech, production compositor/font approval,
native browser, generalized effects, P4D.05–08 and all release prerequisites
remain outstanding. Publication blocked; no provider authorization or spend.
