# TIDCS — GROUP-07B.12
## Combined Audiovisual Acceptance Architecture — Implementation and Evidence Contract

**Institution:** INFINICUS LLC  
**Programme:** Tentaship Institutional Digital Content Studio (TIDCS)  
**Date:** 2026-12-17  
**Version:** 1.0, architecture baseline  
**Status:** SPECIFICATION PREPARED — no Group 07B software acceptance or release authorization.  
**Authority:** GROUP-07B-ARCH-01 and GROUP-07B-OD-01 (AV-D01–AV-D12).  
**Scope:** All eleven Group 07B predecessor contracts; controlled implementation and combined acceptance in an isolated candidate environment; no actual publication, expenditure, provider activation, production deployment or shared database migration.

### 1. Purpose, source evidence and baseline boundary

This is the final architecture block, not a test execution report. It consolidates each predecessor's mandatory acceptance gates without replacing its detailed implementation contract. A completed specification does not establish implemented, installed, integrated, accepted or released software. The programme seeks a deterministic, locally operable, institution-aware media workflow: composition -> reusable character -> motion -> exact narration and captions -> protected transitions -> HD local render -> independent verification -> private custody -> source-aware review -> existing draft publisher. Optional AI remains a mock-only branch and must not be required for any local production operation.

Source review performed for this document: read the mounted master architecture, owner resolution and 07B.01–11 Markdown contracts; extracted all gate rows and computed source SHA-256 digests. Independently checked the supervised RC3H1-C ZIP checksum, ZIP readability and each of its 556 manifest file hashes. Its manifest records 446 passed/0 failed standalone tests (`PASS_STUDIO_SUPERVISED_RETRY04_HOST_PENDING`), `hostAcceptance=false`, `releaseReady=false`, `publicationBlocked=true`. This is existing package-reported test evidence, not a new test run. No Group 07B source, actual Windows host, renderer or database was executed or changed in this operation.

**Host acceptance status:** the prior retry03 host log shows successful native Next build/typecheck, scoped CSP, authorized Studio navigation, six voice profiles, real audio playback, encrypted local reload, revocation denial, server custody confirmation and recovered exact private WAV/captions. The subsequent owner diagnostic showed a 181-entry migration ledger, one confirmed narration asset and one issued/reserved/confirmed audit event each; no final Studio acceptance receipt, retained native overlay/build backup and two private rehearsal directories. This is incomplete H1C acceptance, not a failure of the demonstrated custody path. The exact interruption cause is not established. Preserve retry03 and its evidence; never reuse it as a clean test DB. The supervised retry04 package is the next owner-executed candidate. Prior publisher acceptance on 180 ledger entries cannot establish combined acceptance on 181. No newer final host receipt was provided in this conversation.

#### Pinned source register

| Source | SHA-256 | Use |
|---|---|---|
| `TIDCS-RC3H1C-STUDIO-SUPERVISED.zip` | `cf461e47359a1db713ce7952ac8925eefebe78cdb206a9da047c101a7d49c190` | Supervised candidate, not accepted host |
| `TIDCS-GROUP-07B-ARCH-01.md` | `05b7a5567c5d13476cdfd7708b15c30515f919a5dee40a649d37d6893ea250b6` | Master architecture |
| `TIDCS-GROUP-07B-OD-01.md` | `8abf9783733f9709c926cac253a68a7bb665f78924366ccd232a1161bf19c487` | Architecture-only resolution |
| `TIDCS-GROUP-07B-01-SPEC.md` | `0ab8374504ff9e403e214d1f3aa5702317cbbd2ca62ae99fcacf8d6f199ec3fa` | 07B.01 — Timeline foundation |
| `TIDCS-GROUP-07B-02-SPEC.md` | `abd8d9150aa7da76455b581b41e96280a5773fd010bf02beef2698506e60d560` | 07B.02 — Institutional characters |
| `TIDCS-GROUP-07B-03-SPEC.md` | `b6729c2b98ebaa047caa20064d983e9c20065adfe8779eb17b0b4fde7dc8ed0a` | 07B.03 — Scene and motion editor |
| `TIDCS-GROUP-07B-04-SPEC.md` | `c44675b758eb10351bab78200c6669b405ee7fb31394051cae4c181d24860e1b` | 07B.04 — Narration synchronization |
| `TIDCS-GROUP-07B-05-SPEC.md` | `eea04ec4e3637c354ac4c5573871263dada9fa29e9dac0a146e2f8456f6dd6b5` | 07B.05 — Subtitle composition |
| `TIDCS-GROUP-07B-06-SPEC.md` | `e0394ff5623caab59edc6f2620f63a0e1b030d90ed883e885c951e6130ab63ea` | 07B.06 — Transitions and effects |
| `TIDCS-GROUP-07B-07-SPEC.md` | `0c9597d08cd50b289783eb33c78c8de65bc0a1a990337869bd2270f510c680c3` | 07B.07 — Local rendering |
| `TIDCS-GROUP-07B-08-SPEC.md` | `9f6ce739f4236e1cad02e62e3800adc520536df867edcd98643d69ce68c19e79` | 07B.08 — Optional AI framework |
| `TIDCS-GROUP-07B-09-SPEC.md` | `f413d40c085c7b67bc18b5618bd7914f4e69a2b35ea1947aad087a6b391a87d2` | 07B.09 — Private AV custody |
| `TIDCS-GROUP-07B-10-SPEC.md` | `281b3c23f886fc05d72f40ecdf3fbd4f1c43e1c48e9805fa324904f44542553f` | 07B.10 — Templates and product intelligence |
| `TIDCS-GROUP-07B-11-SPEC.md` | `fa0804bbc25ea41e72140156f1586a475534f6694737a6b1fba21e631d0d19a6` | 07B.11 — Governed publishing |

A changed source digest requires a documented diff, compatibility analysis and owner-visible baseline amendment before execution. Do not silently substitute a later host commit or unrelated Tentaship main repository package. Historical receipts remain immutable. The accepted implementation must bind to its actual source, migration and test manifests; do not copy the current 556-file count into a future candidate with changed contents.

### 2. Authority and acceptance levels

The architecture-only resolution is interpreted from the Owner's earlier instruction to proceed. It does not authorize operational actions. Preserve all AV-D01–AV-D12 constraints, including local-first operation, verified Tentabot identity, source-bound institutional claims and existing publication authority. Approval of this document is not release approval.

| Level | Meaning | Evidence required | Present status |
|---|---|---|---|
| A0 Architecture | Closed written contracts and traceability | Source register, design constraints, explicit open decisions | Prepared, 12/12 with this document |
| A1 Standalone implementation | Actual additive implementation in separate package | Reproducible tests, build/typecheck, manifest, independent code review | Pending for 07B |
| A2 Isolated subsystem integration | Real execution against scoped fixtures; not live host | Native codecs, font/rig evidence, bounded operations, real local DB/object store where relevant | Pending |
| A3 Native combined acceptance | Exact intended host, accepted predecessor chain, actual Studio and composer browser journeys | Fresh isolated DB, actual migrations, actual gateway/roles, render and custody, cleanup receipt | Pending |
| A4 Operational readiness (08A) | Repeatable authorized operations and recovery | Workstation compatibility, throughput, recovery, runbooks, operator testing | Pending |
| A5 Security/governance (08B) | Independent risk and policy closure | Security/rights/privacy/legal/retention/cost and provider decisions | Pending |
| A6 Final integration (08C) | Approved host integration candidate, release plan | Actual supported MEDIA video compatibility, integration controls and explicit owner authorization | Pending |
| A7 Production activation | Separate operational authorization; not a consequence of A0–A6 | Approved release-grade rendering, real moderation/approval and publication authority, deployment plan and rollback | Withheld |

A0 is counted by specification completeness only. A1–A7 cannot be inferred from A0. Test reports must distinguish pure unit, mock adapter, real local integration, real native browser and production evidence. Synthetic actors and content can be exercised with actual local components, but synthetic moderation, rights, claim approvals or product data are not real institutional evidence. Where actual approved brand assets or locale evidence are required, synthetic fixtures cannot pass that requirement. Partial milestones must state their exact scope and must not be used to mark an unmet gate PASS.

### 3. Implementation sequence and dependency graph

Use the actual repository structure and pinned manifests before choosing new files. Work sequentially from the last accepted source; isolated pure development may be prepared only within authorized scope, with all native integration blocked until RC3H1-C final and combined acceptance. Every change is additive; existing silent concept renderer, raster paths, narration, copy review and publisher behavior are regression requirements. Do not rewrite the host project registry, ledger, storage authority, authentication or existing media jobs. No arbitrary route, migration number or new role is granted by this document.

| Stage | Deliverable and prerequisite | Exit requirement |
|---|---|---|
| P0 — H1C closure | Preserve retry03; execute supervised retry04 only on stopped isolated host; independently verify clean recovery and final receipt; then combined publisher+narration regression with exact 181 ledger baseline | Actual accepted H1C chain, not concatenated partial reports |
| P1 — 07B.01 | Versioned timeline and exact integer timebase | 10 T gates; existing legacy output preserved |
| P2 — 07B.02 | Reusable character definition, deterministic rig and rights manifest; depends on P1 | 12 C gates; approved Tentabot pack for native brand acceptance |
| P3 — 07B.03 | Non-destructive scene/motion commands and shared evaluator; P1–P2 | 14 M gates; real editor journey |
| P4 — 07B.04 | Trusted narration resolution, cue placement, speech activity, transport; P1–P3 + H1C | 16 S gates; real browser audio and clock evidence |
| P5 — 07B.05 | Exact captions and layout/sidecar contract; P4 | 17 C gates; pinned fonts, actual complex-script rendering |
| P6 — 07B.06 | Closed transition/effects evaluator; P3–P5 | 18 E gates; protected-content tests |
| P7 — 07B.07 | Local encoder, verifier and resource supervision; P1–P6 | 20 R gates; actual decoded HD output |
| P8 — 07B.08 | Optional mock adapter and spending/reconciliation controls; local workflow must not depend on it | 22 A gates; zero live calls; actual negative traffic test |
| P9 — 07B.09 | Private AV custody and trusted verifier; P7–P8 | 23 L gates; real isolated DB/storage and fault replay |
| P10 — 07B.10 | Source-aware institutional templates and review queue; P1–P9 | 24 PI gates; exact dependency/currentness evidence |
| P11 — 07B.11 | Existing composer readiness, draft handoff and conditional compatible AV MEDIA extension; P9–P10 | 25 PUB gates; actual compatible isolated attachment required for full scope |
| P12 — 07B.12 | Combined reference production and cross-boundary failures using same candidate | All 201 predecessor gates plus 26 combined gates in section 10; independent receipt and clean restoration |

All predecessor gate IDs are namespaced in Appendix A to resolve the duplicate `C01` series in character and subtitle documents. Do not renumber or overwrite them. A requirement may be evidenced by the same actual test across gates, but each row must map to that test and its evidence, including negative assertions. The count is requirements, not a test-case or assertion count. The 26 new combined gates target integration seams and do not waive a predecessor requirement.

### 4. Cross-contract invariants and explicit reconciliation

| Dimension | Governing rule |
|---|---|
| Identity | Existing institution, project UUID/revision, actual source digest, actor authorization, environment namespace and typed immutable source refs. No new authority from browser, receipt or opaque ID alone. |
| Timing | 22,050 ticks/sec; 735 ticks/frame at 30 fps; N=1..3,600; D=735N. Scene partition contiguous, half-open, no terminal frame. Audio placements and cues are sample-exact; no implicit trimming, stretching or overlap. |
| Caption sampling | 07B.05 and 07B.07 explicitly govern burn-in: frame f selected if a <= 735f < b; range [ceil(a/735),ceil(b/735)). 07B.01's earlier reference to future overlap semantics is resolved by this later precise contract, not by interval-intersection rendering. Preserve sub-frame cues in sidecar; block burn-in if none visible. |
| Transition | 07B.06 owns first L incoming frames; frozen eligible outgoing decoration only; no audio/caption time shift; at least one ordinary incoming frame. Incompatible protected contexts -> cut. |
| Output | Three HD profiles, H.264/AAC-LC MP4, 30 fps; original mono 22,050 Hz PCM stays immutable. Derivative 48 kHz audio target 1,600N samples before AAC; presentation verification includes priming/padding. No silent format downgrade. |
| Determinism | Exact canonical contract and frame state; pinned compositor/font/codec configuration. Identical encoded bytes across different environments are not guaranteed. Verify exact stored output digest, decoded timing, protected content and provenance. |
| Protected content | Official mark, qualifying conditions, approved destinations and selected claims remain visible and accurate. Protected or incompatible planes not blended or hidden. Preserve visible local candidate mark. |
| Optional AI | Mock-only; zero active live adapters, zero spend, no external transfer/fallback, no claims or brand authority; uncertain dispatch retains reservation in simulated state. |
| Custody | Original components immutable; conditional write/readback/transactional confirmation, no distributed-transaction assumption; stale/archive distinct from integrity or approval; current live authorization for retrieval. |
| Currentness | Trusted source re-resolution on reserve, verify, confirm, review/handoff. Source revision change even if wording identical invalidates current eligibility pending explicit rebind. No automated published-content rewrite, deletion or reissue. |
| Publishing | Existing composer, copy review, MEDIA jobs, roles and publisher only; draft save explicit; attachment distinct from approval. Existing raster PNG/JPEG/WebP 3 MiB provenance limits remain intact. A separate approved video extension must be proven; mock or denial alone does not pass actual video attachment. |
| Release | All local candidates `publicationBlocked=true`, `providerAuthorized=false`, `releaseReady=false`. Marked test outputs remain marked. No real moderation PASS from fixtures, no automatic publication or paid provider activation. |

Initial engineering ceilings are provisional and must be jointly validated: 24 scenes, 120s, 1 active local renderer, 64 MiB compositor buffer target, 768 MiB worker cap, 512 MiB scratch cap, 200 MiB MP4 and 205 MiB complete production package, bounded <=4 MiB intake segments, 8 retained assets/project, 1 GiB logical/project and 2 GiB logical/actor (retained plus reserved; separate physical quotas and institution cap). Enforce the strictest relevant bound per operation. Resource budgets are not additive permission to allocate beyond a runner or host limit. A single 1920x1080 RGBA frame = 8,294,400 bytes; at 3,600 frames, raw video alone = 29,859,840,000 bytes, requiring streaming. Do not relax bounds automatically on resource failure. Storage/codec/worker constraints are verified, not assumed from provider names.

### 5. Representative combined production and exact test vectors

The canonical synthetic reference is a six-scene, nominal 60-second institutional introduction. Every scene has an approved-in-fixture source context (explicitly synthetic), stable scene/layer IDs, licensed or synthetic rig fixture, protected mark and allowed motion. Do not substitute invented product availability for real Tentaship facts. Use the proposed template sequence from earlier contracts, but bind actual narration to measured receipt cues, not estimated lines.

| Scene | Frame interval | Tick interval | Synthetic teaching purpose |
|---|---|---|---|
| 1 | [0,300) | [0,220500) | Institutional welcome |
| 2 | [300,600) | [220500,441000) | Business QR scanning |
| 3 | [600,900) | [441000,661500) | Participation and programme terms |
| 4 | [900,1200) | [661500,882000) | Eligible purchase and progress |
| 5 | [1200,1500) | [882000,1102500) | Community and Messages |
| 6 | [1500,1800) | [1102500,1323000) | Closing brand statement |

Expected frames 1,800, source-clock duration 1,323,000 ticks, derivative PCM length 2,880,000 samples at 48 kHz. Each profile must be tested with explicit adapted layout rather than cropping a single production. Run at least one real full 120s profile at the actual ceilings; additionally run bounded stress scenarios with 24 scenes, maxima of clips/cues and archive reservations separately and in combination where valid. If a valid maximal composition cannot run within measured capacity, report the failed gate and propose reviewed contract changes instead of claiming acceptance.

| Vector | Expected assertion |
|---|---|
| tick 734 / 735 / D | frame 0 / frame 1 / no frame; exact scene boundary at tick 220500 selects scene 2 |
| S=22051 | ceil(S/735)=31 frames, 22785 visual ticks, explicit 734-tick silent tail; unchanged original WAV |
| Malformed cue [1,2) | reject at verified narration validation (below existing 23-sample minimum); floor-ms endpoints also collapse to 0. Pure negative fixture only; no valid receipt or export can be claimed |
| Valid-length timing fixture [1,24) | 23 samples, no frame-start sample inside; floor-ms interval [0,1) has positive duration; retain sidecar/transcript, block burn-in |
| Valid-length timing fixture [734,758) | exactly frame 1 visible, original 24-sample cue retained; readability warning, floor-ms interval [33,34) |
| Cue crossing scene boundary | Same source identity and timestamps, new protected-region check for new scene, no duplication |
| L=15 at B=300 | 15 incoming transition frames [300,315); outgoing eligible frozen plane at frame 299; at frame 314 incoming only; frame 315 ordinary incoming; duration unchanged |
| Source revision changes during encoding | Complete local diagnostic may be retained as blocked historical candidate; never confirm as current under new revision; fresh authoritative preflight required |
| Source revision changes after private custody | Immutable bytes retained, review/currentness invalidated, new-use/handoff denied |
| Role revoked after first retrieval segment | Next authorized request denied; active stream cancellation behavior measured, no claim of recalling already delivered bytes |

For all twelve narration preparation locales, use verified per-locale fixture records and approved fonts/wording for the relevant scope; record language review separately from visual glyph tests. Test Arabic and Urdu RTL, Hindi/Bangla shaping, Chinese wrapping, mixed-direction digits, diacritics and grapheme clusters. No runtime translation or linguistic accuracy claim. An unavailable approved locale blocks that scope; do not silently replace with English. Synthetic character/brand fixtures must never be labeled as actual approved Tentabot.

### 6. Isolated execution, migration and host recovery

P0 is the only immediate owner workstation action already prepared in the supervised candidate. When the owner returns to the workstation, use the existing verified package and its documented recovery procedure; inspect exact owned process identity before stopping anything. Do not broadly kill Node, Next, browsers or Docker. Preserve the original backup, candidate logs and retained private directories. Use exact authorized roots, verified free loopback ports, explicit dedicated test DB and synthetic actors only. No inherited production environment variables or secrets in logs. Confirm original H1B source integrity and retained Next build restoration before starting subsequent work. The existing `scripts/verify-rc3h1c-package.mjs`, `scripts/recover-rc3h1c-studio-interruption.mjs`, `scripts/run-rc3h1c-studio.sh` and `scripts/rc3h1c-studio-supervise.mjs` are relevant source anchors, not instructions to rerun now. Read their actual guards before any action.

For the new combined 07B candidate, future implementation must create a separate manifest-bound supervisor and runbook (names proposed `scripts/verify-07b-candidate.mjs`, `scripts/run-07b-acceptance.sh`, `scripts/07b-acceptance-supervise.mjs`). Do not guess the migration journal ordinal or copy production environment data. Before host mutation, snapshot exact source/build/env hashes and paths, verify accepted receipt chain and DB target identity/loopback port; compare all migration checksums against approved candidate ledger and confirm fresh database is empty before migration. H1C accepted baseline is expected to contain 181 entries; later reviewed additive 07B migrations may increase this, so bind exact expected count and hashes to the candidate rather than hardcoding 181 as the final 07B count. No production/staging/shared migration. No unrelated files or directories deleted. Any unknown host drift is a blocker requiring reconciliation.

Supervision requirements: parent retains owned worker identity, endpoint leases, append-only trace with sequence and stage, bounded deadlines for all waits/requests, exact child exit signal/code and resources. On success, confirm browser closure, owned listener shutdown, API/DB connection closure, temporary worker and object-store cleanup (or explicitly authorized retained isolated evidence), source/build/config/env restoration, package and prior chain integrity, no production traffic or live publication writes. On interruption, durable last checkpoint, primary diagnostic and separate cleanup diagnostic must remain; zero exit without all milestones is failure. Reconcile any uncertain operations; do not auto-replay a potentially committed action or overwrite an artifact. A final success receipt is written only after cleanup and readback, not before. Keep preserved receipts/logs under scoped private access. If a recovery marker remains, next execution fails closed until explicitly recovered; never use trace presence as success.

### 7. Test execution and evidence strategy

All requirements must be demonstrated by actual test artifacts in future implementation. Pure tests cover strict parsers, deterministic math, canonical hashes, state transitions, negative refs, boundary cases and resource limits without network. Property tests should generate valid and malformed intervals, nonfinite/coercible fields, duplicated IDs, canonical key order and epoch races; record seed and generator version. Golden evaluator tests compare exact calculated state, pinned font layout and compositor frames under the same configuration. Decode video using independently invoked pinned verifier; metadata/encoder exit alone is insufficient. Test real output seek/pause and caption behavior with actual browser playback. Test exact decoded frame presentation and audio priming/end handling; compare to expected sample windows using an explicit recorded quantitative verification method and tolerances reviewed before execution. A lossy AAC decode is not original PCM hash equality. Validate source PCM digest separately and report measured clock deviation/dropped frames. No invented performance pass thresholds: where predecessors specify limits, test them; where no latency target exists, capture measurements and require reviewed criteria before claiming operational readiness.

Isolation test uses synthetic admin author, second foreign author, separate current reviewer, support/revoked-role fixture and customer/cashier/no-role denial fixtures where supported by existing roles; do not invent role permissions. Use actual server-side authorization and same-origin route checks, no browser-provided claims. Exercise guided and advanced edits and verify canonical equality. Test mobile review/navigation, keyboard focus, reduced motion, locale direction and accessible transcript. Native browser candidates must be exercised on the actual Windows isolated host; Chromium plus any other approved supported browsers, including Firefox and WebKit where supported by the host test stack. Record exact versions and limitations; a skipped required browser is not accepted. No production user accounts.

Fault injection points: before/after reservation; interrupted segment; conditional store write before DB confirm; commit then response loss; verifier failure; process crash and cancellation; stale revision at each check; foreign/revoked actors; mock provider uncertain outcome; duplicate/missed source event; draft save response loss; attachment reservation/confirmation mismatch and detach. Observe state, audit, cleanup and recovery, not just returned errors. In each case verify no duplicate successful origins, no committed bytes overwritten, no unauthorized work, no unaccounted reservation, no live publication. Unknown outcome remains blocked and retains appropriate capacity; report cleanup failures separately. Use fault flags scoped exclusively to fixture environment and test-only build. A success path and denied path must both be evidenced.

### 8. Evidence contract, release decisions and audit

Proposed evidence schema (not implemented). Canonical receipt and trace must use versioned schema, strict fields, safe integer sizes/times, relative evidence filenames, cryptographic file digests and unique gate IDs. Exact actor identity and secrets stay in restricted evidence, not public logs. Separate independent evidence types rather than one boolean asserting everything.

```json
{
  "format": "tidcs-07b-combined-evidence-v1",
  "runId": "<unique-isolated-run>",
  "environment": "isolated-native-candidate",
  "status": "NOT_RUN",
  "candidateDigest": null,
  "acceptedPredecessorReceiptDigests": [],
  "sourceManifestDigest": null,
  "migrationLedgerDigest": null,
  "expectedMigrationCount": null,
  "actualMigrationCount": null,
  "runnerExitCode": null,
  "sourceRestored": null,
  "buildRestored": null,
  "environmentRestored": null,
  "resourcesReconciled": null,
  "gateResults": [],
  "evidence": [],
  "unresolvedBlockers": [],
  "publicationBlocked": true,
  "providerAuthorized": false,
  "releaseReady": false
}
```

Example only; null/empty values are explicitly NOT_RUN and cannot pass acceptance. For each required ID store `status` (NOT_RUN, PASS, FAIL, BLOCKED, or REVIEW_REQUIRED), actual test or manual acceptance case IDs, execution scope, evidence kind (pure/mock/real-isolated/native), input and output digest refs, timestamps, expected vs observed result, and specific reason for any non-PASS. Store independent result records for integrity, currentness, rights, locale, security scan, moderation, review, attachment capability and publication state. Real moderation stays unverified in this scope. No PASS by skipped tests, fake receipts or client flags. Missing/inconsistent result -> BLOCKED. Evidence audit verifies SHA-256 files, all expected gate IDs exactly once, immutable sources, actual worker exit and cleanup before success; rejects duplicate or unknown gates. Keep machine-readable result plus human report with counts and explicit coverage; redacted logs and exact command/versions/seed. No unexplained differences between report and raw artifacts. Append a corrected result as a new run with predecessor link, not mutation of old receipt. Acceptance verifier and test runner must be independently reviewed; fixture flags cannot escape isolated environment. A status of `PASS` for combined local scope is not production `releaseReady`.

### 9. Outstanding decision and blocker register

| ID | Required decision/evidence | Closure owner or authority | Current disposition |
|---|---|---|---|
| B01 | Supervised retry04 receipt and combined native H1C publisher+narration regression | Owner workstation and QA | Block native integration |
| B02 | Actual host MEDIA video format, size, processing, preview, captions and policy compatibility | Existing MEDIA/official publishing owners | Unknown; do not attach real AV until verified |
| B03 | Official Tentabot art, parts/rig and asset-rights evidence | Owner/brand rights reviewer | Unverified; synthetic only until supplied |
| B04 | Approved local fonts, font redistribution and multilingual review | Owner/locale and rights reviewers | Pending; visual shaping != linguistic approval |
| B05 | FFmpeg/FFprobe binary provenance, codec licensing and pinned toolchain, renderer measured limits | Engineering + appropriate rights/legal reviewer | Pending |
| B06 | Trusted independent verification for encoded output and security scan | Engineering/security/host authority | Pending; fail closed if insufficient |
| B07 | Private storage binding, capacity, encryption/access logging, jurisdiction, retention/erasure, cost and recovery policy | Owner/08B review | Pending; no infrastructure activation |
| B08 | Authoritative product/policy/release source mapping, approved claims and localization | Existing product and policy owners | Pending; synthetic claims not production facts |
| B09 | Video attachment typed extension, reviewed migration and real isolated compatible host evidence | Owner/host MEDIA | Pending; existing raster contract preserved |
| B10 | Optional external AI provider, terms, data transfers, quotas, spend authority and credential management | Owner/legal/security | Withheld, mock-only and zero expenditure |
| B11 | Actual independent audiovisual moderation and unmarked publication-grade renderer contract | Existing review/publication authority + Owner | Withheld, separate release process |
| B12 | Cross-institution commercialization/tenant isolation, operational support and release | Owner | Deferred, Tentaship-first |

Owner approval is required for material changes to architecture, authority, paid providers, production storage/deployment, new migration application to a shared environment or publication. No separate approval is inferred from a phone-based architecture instruction. Technical candidate limits are proposed and require measured validation. The eventual owner acceptance dashboard must show design completion separately from actual implementation and execution. Do not show a green release indicator because 12 specifications are present.

### 10. Mandatory combined acceptance gates (additional to Appendix A)

The following 26 gates exercise cross-module seams. All are NOT_RUN. They are intended for future execution in a controlled local candidate environment, with appropriate real asset/host evidence where required. No actual publication or paid AI work belongs in these tests.

| ID | Cross-block test and expected outcome | Evidence required |
|---|---|---|
| AV-01 | Baseline and accepted predecessor chain: verify exact source and candidate manifest, prior receipts, accepted H1C combined native regression, fresh isolated DB and approved journal; reject drift. | Actual hash/ledger/receipt verification and host preflight log. |
| AV-02 | All predecessor gates map to actual evidence; reject missing IDs, duplicate C-series without namespace, mock masquerading as native, skipped required tests or unsupported host path. | Independent matrix verifier results and complete namespaced gate report. |
| AV-03 | Create six-scene fixture from existing immutable source; exact 1800 frames, 1323000 ticks; guided and advanced edits agree; reject stale revision. | Canonical source, commands, timeline/scene digests and independent frame arithmetic. |
| AV-04 | Approved rig/reference resolution; real Tentabot only when exact approved art and rights exist; synthetic character remains labeled. Protect geometry, color and required mark. | Rig/art digest, rights refs and actual rendered frame checks; denied incompatible assets. |
| AV-05 | Motion, gesture and scene transforms deterministic at first/boundary/final frame; transitions do not retime; reject protected occlusion and incompatible scene blend. | Golden state/frame comparisons and invalid transition/transform cases. |
| AV-06 | Actual trusted current confirmed WAV/cue/source retrieval and sample placement; reject tampered, stale, archived, revoked or foreign assets before render. | Actual isolated auth/custody traces, original WAV digest, measured cue map. |
| AV-07 | Native audio transport seek/pause/resume, autoplay failure, source invalidation and dropped-frame handling; animation uses shared clock; no false phoneme timing. | Real browser playback measurements and denial logs. |
| AV-08 | Exact cue mapping, sub-frame and floor-ms edge handling, no invisible burn-in or silent word edits; real RTL/complex-script layout, fonts and accessibility. | Frame/cue readback, actual sidecars, shaping and language-review evidence separately. |
| AV-09 | Full HD render for each explicit aspect profile with real local FFmpeg/FFprobe, 30 fps exact frame count and independent decoding; candidate mark remains. | Encoded files, output receipts, independent decoded PTS/frame checks and visual inspection. |
| AV-10 | Audio assembly preserves source bytes and exact placements; derivative resampling and encoded presentation handle priming/padding; no hidden stretch, clipping or trim. | PCM source/derived digest, sample count, decoded timing and documented measured alignment. |
| AV-11 | Max-duration and bounded workload tests; resource ceiling and cancellation faults do not leave owned subprocesses, unbounded buffers or successful partial exports. | Measured CPU/memory/scratch/time, process trace, cancellation/readback. |
| AV-12 | Mock AI disabled/live-dispatch denied; local render works without network AI; simulate uncertain/cancelled cost and reconciliation without duplicate reservation. | Traffic-denial evidence, mock events, zero actual calls/spend and valid local output. |
| AV-13 | Actual bounded private video intake confirms exact independently checked components; reject oversized, gaps, conflicting duplicate segments and forged receipt. | Real local DB/store audit, byte/digest and bounded transfer measurements. |
| AV-14 | Store-write/DB-confirm interruption and response loss reconcile exactly once; no public visibility for reserved/failed artifacts or lost capacity. | Fault traces, conditional object state, quota/audit and committed readback. |
| AV-15 | Private retrieval and historical archive enforce scope/live authority; revocation, corruption and expiry fail closed; no public object URL or overwrite. | Real gateway status/headers/range behavior, audit and origin immutability evidence. |
| AV-16 | Use exact template revision and synthetic-authorized product evidence, occurrence-level bindings across copy, narration, captions, design and destinations; distinguish creative text. | Dependency manifest, localized wording and independent reviewer/source checks. |
| AV-17 | Change source between render, intake, review and handoff; re-resolve and block stale advancement; same text new revision requires rebind; no rewrite. | Race traces, retained old bytes, deduplicated review queue and new candidate lineage. |
| AV-18 | Readiness inspection creates no record; explicit existing composer draft save and exact reviewed-copy import; unknown response reconciles without duplicate. | Real browser, existing draft readback and audit; no publication records. |
| AV-19 | Actual supported isolated AV MEDIA capability and typed attachment path verified against existing authority; preserve 3 MiB raster guard; unsupported video remains blocked and gate pending. | Host capability matrix, real local synthetic video job/attachment provenance, raster regression. |
| AV-20 | Attachment exact revision/context and reviewed-copy binding; revoked actor/draft edit/source change denies; explicit cancellation/detach preserves origin and prevents draft preview. | Real host API/browser denial, cancellation and detachment receipts; immutable origin. |
| AV-21 | Candidate flag and mark enforcement: deny submit, approve, schedule, publish, alternate routes and client-forged flags; simulated moderation cannot promote. | Direct API and browser denial; before/after authoritative publication/audit readback. |
| AV-22 | Source change after simulated publication produces internal review-only item; no external notification, deletion, automatic rewrite or republication. | Isolated synthetic reference/event reconciliation, deduplication and unchanged official revision. |
| AV-23 | Actual mobile/desktop accessibility, guided/advanced parity, all required locale and supported-browser journeys; scoped CSP, cache and auth regression. | Native test artifacts, screenshots where needed, actual language/layout evidence, prior browser regression. |
| AV-24 | Full prior suite + new suite, build/typecheck, closed schemas, exact manifest and migration verification; no regressions to silent video, narration, raster, copy or official publisher. | Reproducible commands and logs, package hashes, ledger, failure/skip counts. |
| AV-25 | Supervisor interruption and cleanup: primary error preserved, owned process tree and listeners stopped, database/storage resources reconciled, originals restored; success receipt only after readback. | Durable checkpoints, exit status, before/after hashes and exact cleanup evidence. |
| AV-26 | Independent final receipt reconciliation: all 201 + 26 gates PASS at required evidence scope; no unapproved expenditure, provider, real moderation approval or publication; blockers remain accurately reported. | Final machine-readable receipt, human report, evidence digests, independent reviewer disposition; release flags remain blocked. |

### 11. Programme closure, next actions and self-review

**Architecture deliverable:** Group 07B.01–12 specifications prepared (12/12, 100% architecture documentation). Implementation, combined runtime acceptance and operational release are pending. The prior architecture ratification does not itself authorize deployment or provider activation. The 201 inherited gates and 26 combined gates below are planned requirements (227 distinct namespaced requirements), not passed test cases. This document establishes a controlled acceptance plan, not a release certificate.

**Immediate next action when workstation available:** complete the existing supervised RC3H1-C retry04 host rehearsal and obtain its durable final receipt, then complete combined H1C regression on the correct ledger. Do not repeat a previously accepted standalone step without evidence-driven reason. Once prerequisites and scope are authorized, start 07B.01 implementation in an additive isolated package, then follow the sequence above. 08A operational acceptance, 08B security/governance and 08C final host integration remain separate stages. Architecture of those stages can be prepared without a laptop; actual tests and activation cannot be claimed from documents. Keep all artifacts in the dedicated Google Drive TIDCS folders, using Architecture and Roadmaps for specifications, Current Development for the latest candidate, Historical Packages for immutable old candidates, and Validation and Governance for actual receipts/reports and resolutions.

**Self-review:** All eleven gate tables were extracted from the mounted source documents with exact IDs and requirement text; counts verified against their source rows, including duplicate local C identifiers resolved by namespace. Package checksum and manifest integrity were checked; no standalone runtime tests rerun. Reconciled the earlier caption overlap ambiguity by explicitly using the later 07B.05/07B.07 frame-start rule; added a sidecar floor-ms collapse vector so an invisible burn-in cue is not automatically assumed sidecar-valid. H1C 181 ledger and prior 180 publisher evidence are not conflated. Actual video attachment remains a conditional blocker, not assumed from prior image success. Explicit candidate scope prevents a mock or synthetic moderation result from becoming release evidence. No production system, real customer, external provider, credentials, database, renderer or host has been modified. Decisions introduced by this consolidation are the acceptance-level taxonomy, 26 cross-block requirements, namespaced matrix and evidence schema. These are engineering proposals subject to owner correction and later measured validation. Approval of a document is not approval of these operational actions.

## Appendix A — Consolidated predecessor acceptance traceability

This appendix reproduces predecessor gate requirements from the pinned source documents, using `07B.xx/local-ID` as the canonical ID. The source contracts retain their detailed scope, limits and required evidence. All rows are **NOT_RUN** for the new Group 07B implementation; existing baseline evidence is recorded separately. There are 201 inherited rows. The same executed test may support multiple requirements only with explicit evidence mapping.

#### 07B.01 — Timeline foundation (10 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.01/T01 | Legacy silent timeline and all inherited tests remain unchanged and passing. | NOT_RUN |
| 07B.01/T02 | Six-scene 60-second fixture produces exactly 1,800 frames and 1,323,000 ticks. | NOT_RUN |
| 07B.01/T03 | Correct half-open frame/scene boundaries and terminal selection. | NOT_RUN |
| 07B.01/T04 | Non-frame-aligned narration remains sample-exact; explicit extension required. | NOT_RUN |
| 07B.01/T05 | Reject empty, oversized, duplicate, overlapping, gapped, negative, fractional and coercible input. | NOT_RUN |
| 07B.01/T06 | Reject unknown keys, invalid locale, arbitrary URL, injected authority/provider/release fields. | NOT_RUN |
| 07B.01/T07 | Canonical digest stable across property ordering; changes for material edits. | NOT_RUN |
| 07B.01/T08 | Stale expected revision refused; original captured source preserved byte-for-byte. | NOT_RUN |
| 07B.01/T09 | Current confirmed exact narration contract accepted via a trusted fixture; stale, archived, foreign, malformed or tampered evidence refused. Fixture results are not native custody acceptance. | NOT_RUN |
| 07B.01/T10 | Build/typecheck, package integrity, scoped tests and full regression evidence; no network or database writes for pure domain tests. | NOT_RUN |

#### 07B.02 — Institutional characters (12 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.02/C01 | Strict definition parser rejects extra keys, missing parts, duplicate IDs, bad types, cyclic/disconnected rig, invalid pivots and bounds. | NOT_RUN |
| 07B.02/C02 | Missing, unapproved, revoked, digest-mismatched, wrong institution or incompatible art is denied; synthetic fixture is not approved artwork. | NOT_RUN |
| 07B.02/C03 | Brand geometry and color protected; unauthorized recolor, mirroring, substitution and required-mark occlusion rejected; source bytes unchanged. | NOT_RUN |
| 07B.02/C04 | Neutral pose and explicit variants render deterministic transform values at exact first, intermediate and final frame; terminal frame absent. | NOT_RUN |
| 07B.02/C05 | Nested pivots, parent/child order, stable z-order, limits, integer interpolation and single-frame behavior verified. | NOT_RUN |
| 07B.02/C06 | Clip overlap, implicit trim/retime, unknown gesture, excessive resource demand rejected before allocation. | NOT_RUN |
| 07B.02/C07 | Reference six-scene fixture produces exact 1,800 frames and 1,323,000 ticks; scene boundaries and reuse work. | NOT_RUN |
| 07B.02/C08 | Revision conflict leaves original timeline/scene unchanged; digest stable under property reorder and sensitive to material changes. | NOT_RUN |
| 07B.02/C09 | Narration source is current and exact; stale/archived/foreign data refused; no invented lip sync or silent substitution. | NOT_RUN |
| 07B.02/C10 | Guided/advanced presentation uses one contract; reduced-motion and RTL do not alter source; preserve captions and locked mark. | NOT_RUN |
| 07B.02/C11 | All legacy tests pass, typecheck, package hashes and executable domain regression evidence; no host, external provider or database writes in pure tests. | NOT_RUN |
| 07B.02/C12 | After RC3H1-C final acceptance and 07B.01 implementation, native integration requires actual approved Tentabot asset pack and browser/renderer/rights acceptance. No synthetic or architecture-only evidence counted as native PASS. | NOT_RUN |

#### 07B.03 — Scene and motion editor (14 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.03/M01 | Legacy design/scene/export behavior and prior regression tests unchanged; exact source captured bytes preserved. | NOT_RUN |
| 07B.03/M02 | Strict parser rejects unknown keys, malformed references, duplicate IDs, invalid bounds, nonfinite/coercible values and excessive counts. | NOT_RUN |
| 07B.03/M03 | Exact 1800 frames/1,323,000 ticks, half-open intervals and terminal rejection; no accumulated timing drift. | NOT_RUN |
| 07B.03/M04 | Golden transform values for identity, translation, pivoted rotation, scale, opacity and character parent/child; deterministic integer interpolation and negative tie rounding. | NOT_RUN |
| 07B.03/M05 | First/intermediate/final frames, single-frame clips, hold and linear interpolation; same-channel overlap rejected, disjoint channels accepted. | NOT_RUN |
| 07B.03/M06 | Scene duplicate remaps IDs; reorder and resize are atomic, preserve immutable source and flag audio alignment unresolved. | NOT_RUN |
| 07B.03/M07 | Revision conflict, failed command, cancellation and undo/redo preserve prior source and create no unauthorized revision. | NOT_RUN |
| 07B.03/M08 | Protected layers cannot be unlocked through motion commands; transformed bounds, visibility, conservative occlusion, required claims and brand rules fail closed. | NOT_RUN |
| 07B.03/M09 | Guided and advanced equivalent edits produce identical canonical content; property reordering stable, material edits change digest; UI state not part of digest. | NOT_RUN |
| 07B.03/M10 | Layout contain and explicit portrait/landscape/square profiles; zoom-independent pointer mapping, keyboard edits, mobile usability, RTL and reduced-motion preview. | NOT_RUN |
| 07B.03/M11 | Stale/foreign/revoked/tampered assets rejected before decoding; synthetic character never passes as approved Tentabot; no arbitrary provider, storage or publication paths. | NOT_RUN |
| 07B.03/M12 | Preview and evaluator agree at sampled frames, stale/cancelled frame requests do not replace current preview; bounded resource handling and diagnostics. | NOT_RUN |
| 07B.03/M13 | Build/typecheck, package integrity, pure domain and isolated browser tests, full regression results recorded. No native PASS implied by mock/architecture results. | NOT_RUN |
| 07B.03/M14 | After prior gates, native host browser verifies actual source-bound scene editor and authorization, with approval and publication blocked. Formal audiovisual render acceptance remains 07B.12. | NOT_RUN |

#### 07B.04 — Narration synchronization (16 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.04/S01 | Legacy narration, custody, silent video and all inherited regression tests pass; no prior manifest drift. | NOT_RUN |
| 07B.04/S02 | Exact 735-tick frame mapping, 60s and 120s bounds, half-open terminal and no cumulative drift. | NOT_RUN |
| 07B.04/S03 | Whole WAV unchanged; explicit extension/shortening proposal, no hidden crop/pad/stretch; edge S=22051 verified. | NOT_RUN |
| 07B.04/S04 | Cue offset exact, caption bytes unchanged, scene-crossing and sub-frame cue retained, gaps silent. | NOT_RUN |
| 07B.04/S05 | Reject unknown fields, NaN/fractional/negative/out-of-range values, invalid overlaps, duplicate IDs, bad limits and malicious refs before allocation. | NOT_RUN |
| 07B.04/S06 | Current confirmed exact production input accepted through trusted fixture; foreign, revoked, stale, archived, reserved, missing and tampered input rejected. | NOT_RUN |
| 07B.04/S07 | Validate WAV/cue/source/locale/origin consistency using existing digest rules; no browser authority or synthetic receipt elevation. | NOT_RUN |
| 07B.04/S08 | Mouth energy determinism and exact threshold, min/max PCM, silent gaps, interior silence, speaker boundaries, disabled/voiceover; no phoneme claims. | NOT_RUN |
| 07B.04/S09 | Scene-local speaker assignment and approved rig/variant only; reject absent targets, overlaps and conflicting mouth writers. | NOT_RUN |
| 07B.04/S10 | Gesture anchor ceil mapping and explicit offset/fit; conflict/scene overflow fails closed; source edit invalidates binding. | NOT_RUN |
| 07B.04/S11 | Expected revision conflicts and canonical digest changes; original source/WAV immutable, undo is new revision. | NOT_RUN |
| 07B.04/S12 | Real browser playback, pause/resume/seek, explicit gaps, terminal, throttling, rejected autoplay and interrupted audio; report measured foreground clock deviation and dropped frames. | NOT_RUN |
| 07B.04/S13 | Abort/epoch race, changed actor/head/asset state, stale fetch disposal, URL/buffer cleanup and cross-scope isolation; revalidate after asynchronous work. | NOT_RUN |
| 07B.04/S14 | Keyboard and mobile guided controls, RTL, captions and reduced-motion preview, no implicit locale/voice substitution. | NOT_RUN |
| 07B.04/S15 | Actual native trusted custody + approved rig integration following RC3H1-C and 07B.01–03 gates; exact project/audio/character provenance, zero publication writes, blocked flags preserved. | NOT_RUN |
| 07B.04/S16 | Type/build, syntax, scoped and full regression, package hash, actual host evidence and cleanup; no release or provider activation claims. | NOT_RUN |

#### 07B.05 — Subtitle composition (17 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.05/C01 | Legacy captions/narration/custody/silent video behavior and inherited regression unchanged. | NOT_RUN |
| 07B.05/C02 | Exact sample mapping and half-open selection, terminal and gaps, no overlap; 30fps visibility arithmetic verified. | NOT_RUN |
| 07B.05/C03 | Non-frame-aligned and minimum-length cues preserved in sidecars, zero-frame burn-in rejected without altering text/timing. | NOT_RUN |
| 07B.05/C04 | Current verified source and exact lineage accepted through trusted fixture; foreign/revoked/stale/archived/tampered denied. | NOT_RUN |
| 07B.05/C05 | Exact text preservation, composite IDs, duplicate/overlap/unknown keys/unsafe integer and malformed Unicode rejected. | NOT_RUN |
| 07B.05/C06 | All twelve locale fixtures, bidi mixed text and complex-script shaping validated by actual output inspection. | NOT_RUN |
| 07B.05/C07 | Grapheme-safe wrap, no dropped text, unsupported glyph/overflow hard errors; pinned font rights/version evidence. | NOT_RUN |
| 07B.05/C08 | All three aspect ratios, safe rectangle, actual ink bounds and protected layer collision checked; impossible fit blocks. | NOT_RUN |
| 07B.05/C09 | Approved style profiles only, actual contrast target check, revision conflict and non-destructive undo. | NOT_RUN |
| 07B.05/C10 | Exact reading-rate/dwell diagnostic rules and review state; no inferred word timing or auto-retime. | NOT_RUN |
| 07B.05/C11 | Deterministic SRT/VTT byte fixtures, floor-ms endpoints, literal text/ampersand handling, safe names and bounded bytes. | NOT_RUN |
| 07B.05/C12 | Representative player parsing/readback, correct cue intervals and text; distinguish sidecar from burn-in. | NOT_RUN |
| 07B.05/C13 | Shared clock playback/seek/pause/terminal, mobile/RTL/keyboard/transcript and reduced-motion behavior tested in browser. | NOT_RUN |
| 07B.05/C14 | Abort, scope change, stale response, bounded work and cleanup, no cross-project data or network provider. | NOT_RUN |
| 07B.05/C15 | Preview and renderer consume same immutable caption layout and frame selection; rendered visual and encoded sync acceptance deferred to 07B.07. | NOT_RUN |
| 07B.05/C16 | Native integration after predecessor acceptance; authoritative source, real browser acceptance, blocked flags, zero publication writes, cleanup. | NOT_RUN |
| 07B.05/C17 | Build/typecheck, targeted/full regression, package integrity and verified host evidence. | NOT_RUN |

#### 07B.06 — Transitions and effects (18 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.06/E01 | Legacy silent concept timeline/render tests and immutable captured designs unchanged. | NOT_RUN |
| 07B.06/E02 | Strict parser/closed preset versions reject malformed values, refs, unsupported effects, stale/unknown bindings. | NOT_RUN |
| 07B.06/E03 | Cut selection, half-open intervals, exact terminal behavior; no first-scene or phantom boundary. | NOT_RUN |
| 07B.06/E04 | Exact 30-frame and 2-frame weights/offsets, deterministic rounding, no cumulative drift; endpoint continuity. | NOT_RUN |
| 07B.06/E05 | 60s reference remains 1800 frames and 1,323,000 ticks; no audio, cue or scene retiming. | NOT_RUN |
| 07B.06/E06 | Crossfade/slide synthetic fixture evaluates both planes at specified frames, clips safely, no uninitialized pixels. | NOT_RUN |
| 07B.06/E07 | Protected plane/source ordering and underlay invariance; equivalent context required, changed claims/rights/QR or layout blocked. | NOT_RUN |
| 07B.06/E08 | Speaking-character, material UI and stale-context persistence rejected; incoming character evaluated only at actual current frame. | NOT_RUN |
| 07B.06/E09 | Caption intervals and sidecar bytes preserved; transition-frame visibility and collision validated, zero-frame burn-in blocked. | NOT_RUN |
| 07B.06/E10 | Highlight/marker bounds, stroke and contrast checks; hidden/revoked target and protected overlaps rejected. | NOT_RUN |
| 07B.06/E11 | Closed nonoscillatory effect vocabulary; no arbitrary code, remote resources or unapproved color/flash presets. Combined frame QA required. | NOT_RUN |
| 07B.06/E12 | Atomic revision edits, undo/redo and reorder/rebind conflict tests; no silent cut conversion or stale overwrite. | NOT_RUN |
| 07B.06/E13 | Bounds and quotas including two-plane combined complexity, overlays, frame count, memory, cancellation and release of buffers. | NOT_RUN |
| 07B.06/E14 | Canonical effect/compatibility receipt changes when dependency changes; valid historical record cannot authorize new render. | NOT_RUN |
| 07B.06/E15 | Shared transport, seek/replay determinism, stale epoch discarded, revoked actor denied and buffers cleared. | NOT_RUN |
| 07B.06/E16 | Guided/advanced equivalence, mobile/keyboard, reduced-motion and accessible captions; actual native browser evidence required. | NOT_RUN |
| 07B.06/E17 | 07B.07 uses same evaluated frame states; actual encoded video validation, policy and quality acceptance remain distinct. | NOT_RUN |
| 07B.06/E18 | No external provider calls, publication, storage writes or weakened permissions; existing H1C acceptance preserved. | NOT_RUN |

#### 07B.07 — Local rendering (20 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.07/R01 | Verify exact accepted predecessor and legacy baseline; full inherited tests and prior 24 fps concept export unchanged; native integration gate satisfied separately. | NOT_RUN |
| 07B.07/R02 | Strict manifest/profile parser rejects unsupported values, malformed refs, user paths/flags/URLs, injected authority, invalid dimensions and over-limit inputs. | NOT_RUN |
| 07B.07/R03 | Trusted current confirmed narration and exact assets resolved; stale/archived/foreign/revoked/tampered inputs denied, synthetic receipts cannot grant authority. | NOT_RUN |
| 07B.07/R04 | 60s fixture exact 1800 frames and 1323000 ticks; all three HD profiles decode at 30 CFR, correct dimensions/PTS, no extra terminal frame. | NOT_RUN |
| 07B.07/R05 | Exact PCM copy, whole-asset placement, silence, non-aligned 31-frame fit and no hidden trim/stretch; expected derivative 1600 samples/frame. | NOT_RUN |
| 07B.07/R06 | Real local MP4 H.264/AAC candidate encodes and fully decodes; closed stream map, intended SDR metadata, no unexpected stream, valid duration/size. | NOT_RUN |
| 07B.07/R07 | Encoder delay/padding and playable decoded length established; synthetic impulses align within proposed tolerance, no cumulative drift or unaccounted missing speech. | NOT_RUN |
| 07B.07/R08 | Shared evaluator output: scene/keyframe/gesture, compatible transition endpoints, protected planes and caption selection match exact frame rules. | NOT_RUN |
| 07B.07/R09 | Incompatible transitions, protected collisions, wrong QR, obscured required text/branding/mark, missing glyphs and incorrect layout block render or output verification. | NOT_RUN |
| 07B.07/R10 | Multilingual approved font and shaping fixtures, sidecar exact hashes/readback, burn-in zero-frame cue block; no hidden cue edits. | NOT_RUN |
| 07B.07/R11 | All source, environment, frame-stream, PCM and artifact digests verified; repeated pinned render comparison; explicit scope of reproducibility, no unsupported cross-platform claim. | NOT_RUN |
| 07B.07/R12 | Approved executable/capability, no shell injection or network, private filesystem scope, bounded stdout/diagnostics, process containment and dependency licensing evidence. | NOT_RUN |
| 07B.07/R13 | At-limit and over-limit resource tests with backpressure; enforce scratch/output/memory/time caps, no all-frame allocation, fail without silent downgrade. | NOT_RUN |
| 07B.07/R14 | Cancel/timeout/interrupt and owned-process cleanup; verified no live children or unowned deletion; interrupted attempts never succeed. | NOT_RUN |
| 07B.07/R15 | Source edit, archive/revocation mid-render or before promotion, stale async epoch and idempotence conflict rejected; no fresh current authority from prior output. | NOT_RUN |
| 07B.07/R16 | Encoder nonzero, zero-exit invalid media, truncation, extra stream, wrong PTS, corruption, probe failure, disk full and cleanup failure cannot produce success receipt. | NOT_RUN |
| 07B.07/R17 | Atomic no-overwrite local promotion, verified bytes and cleanup before final receipt; interrupted promotion reconciled; no arbitrary output path or public access. | NOT_RUN |
| 07B.07/R18 | Actual protected decoded quality and QR/legibility/readability evidence, approved safety checks and representative player playback; unresolved review stays blocked. | NOT_RUN |
| 07B.07/R19 | Guided/advanced parity, mobile readiness/review, keyboard controls, progress/cancel, safe error diagnostics; no browser screen recording or remote shell. | NOT_RUN |
| 07B.07/R20 | Native isolated Windows end-to-end candidate using real authorized assets/narration; package/build/regression and recovery evidence; no production/publisher/provider writes; all output flags remain blocked. | NOT_RUN |

#### 07B.08 — Optional AI framework (22 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.08/A01 | Default-off: no live adapter, external call or charge; existing local production still functional | NOT_RUN |
| 07B.08/A02 | Unknown capability, model, fields, out-of-range values and invalid canonical inputs refused | NOT_RUN |
| 07B.08/A03 | Trusted current role/project/source resolution; foreign scope and revoked staff denied | NOT_RUN |
| 07B.08/A04 | Profile/model/policy change invalidates old approval and quote; no fallback | NOT_RUN |
| 07B.08/A05 | Actual payload disclosure allowlist, data minimization and rights; sensitive/uncertain content rejected | NOT_RUN |
| 07B.08/A06 | No secret, remote handle, prompt payload or signed URL leaks in client, logs, receipts or errors | NOT_RUN |
| 07B.08/A07 | Closed endpoint/egress/redirect policy tested with synthetic transports; no live network exercised | NOT_RUN |
| 07B.08/A08 | Exact quote binding, expiry, currency/unit arithmetic and unknown maximum rejection | NOT_RUN |
| 07B.08/A09 | Atomic multi-limit reservation under concurrency; duplicate cannot overspend or dispatch twice | NOT_RUN |
| 07B.08/A10 | Reconciliation idempotent; partial/failed/cancelled/unknown outcomes retain correct exposure | NOT_RUN |
| 07B.08/A11 | Timeout after dispatch enters unknown; no resend or implicit budget release | NOT_RUN |
| 07B.08/A12 | Monotonic state transitions and event dedupe; malformed/foreign/replayed status events rejected | NOT_RUN |
| 07B.08/A13 | Kill switch and role/source revocation block new dispatch and import; in-flight outcome tracked | NOT_RUN |
| 07B.08/A14 | Cancellation, unsupported cancel, late response and crash recovery preserve evidence | NOT_RUN |
| 07B.08/A15 | Output byte/type/signature/size/dimension/count validation and bounded resource processing | NOT_RUN |
| 07B.08/A16 | Quarantine cannot bypass preflight, rights, independent moderation and review; unavailable evidence blocks | NOT_RUN |
| 07B.08/A17 | Immutable input/output lineage, derivative digests, stale/archive denial and scope rechecks | NOT_RUN |
| 07B.08/A18 | External audio/video and arbitrary code/URL cannot enter unsupported current intake or renderer | NOT_RUN |
| 07B.08/A19 | Brand, Tentabot, product claims, protected information and local rendering contract remain intact | NOT_RUN |
| 07B.08/A20 | Accessible guided/advanced disabled/mock UI; truthful labels and explicit consent; no automatic requests | NOT_RUN |
| 07B.08/A21 | Fault injection proves partials cleaned or explicitly quarantined; no success with unresolved cleanup | NOT_RUN |
| 07B.08/A22 | Exact package/test/build and isolated host regression after predecessor acceptance; no provider, billing, publication, production or migration writes; blocked flags verified | NOT_RUN |

#### 07B.09 — Private AV custody (23 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.09/L01 | Exact inherited source/package/receipt chain verified; RC3H1-C supervised final receipt and combined browser regression plus all relevant predecessor acceptance present. | NOT_RUN |
| 07B.09/L02 | Existing raster and narration custody/limits/authority and official-media raster attachment contracts unchanged; no parallel authority or public storage. | NOT_RUN |
| 07B.09/L03 | Closed schemas reject foreign fields, malformed/duplicate JSON, invalid digests, paths, URLs, user role/state/approval spoof and unsupported components/origins. | NOT_RUN |
| 07B.09/L04 | Current active author and project-owner checks for all operations; foreign project/asset, unauthenticated/cashier/revoked actor, stale scope and CSRF rejected without metadata leakage. | NOT_RUN |
| 07B.09/L05 | Exact component inventory derived from selected caption mode; missing, extra, duplicate or altered component, sidecar/transcript and hash/length mismatches blocked. | NOT_RUN |
| 07B.09/L06 | Verified 07B.07 real MP4 candidate with correct environment, manifest, frame/PTS/audio/cue/protected evidence accepted only via trusted independent verification; forged local receipt cannot confirm. | NOT_RUN |
| 07B.09/L07 | Exact source lineage resolved from authoritative project and narration `productionInput`; stale, archived, foreign, corrupted or rights-withdrawn input cannot confirm. | NOT_RUN |
| 07B.09/L08 | Decode/scan isolation tests for malformed/unsupported container, spoofed MIME, excessive dimensions/frames, malformed captions, hostile metadata, verifier unavailable/timeout and resource exhaustion; no trust downgrade. | NOT_RUN |
| 07B.09/L09 | Bounded streamed transport and scratch: boundary sizes, chunk order, exact replay, conflicting duplicate, short/oversized/truncated input, cancel, stalled client; no whole-MP4 buffering. | NOT_RUN |
| 07B.09/L10 | Atomic per-project/actor/environment quotas under concurrent reservations; physical staging/retained counters and archived bytes counted; missing global cap fails closed. | NOT_RUN |
| 07B.09/L11 | Scoped idempotency and lease/epoch fencing: lost response, duplicate request, stale worker and cancellation race cannot create conflicting or multiple confirmations. | NOT_RUN |
| 07B.09/L12 | Conditional-create store collision and metadata/byte mismatch tests; immutable final keys; no overwrite of confirmed object or cross-environment lookup. | NOT_RUN |
| 07B.09/L13 | Fault after each component write, after all writes before DB confirmation and after DB commit before response; trusted exact reconciliation, no early exposure or duplicate audit. | NOT_RUN |
| 07B.09/L14 | Mid-flight source edit, rights withdrawal, role revocation and lease expiry prevent new confirmation; residual objects inaccessible, reservations retained until safe cleanup. | NOT_RUN |
| 07B.09/L15 | Confirmed immutable identity/origin/component digests and transactional audit; unauthorized update/delete/truncate blocked in disposable registry test; no new review authority. | NOT_RUN |
| 07B.09/L16 | Private retrieval only after verified component/segment integrity; missing/corrupt object and segment/manifest mismatch deny before response bytes; incident recorded. | NOT_RUN |
| 07B.09/L17 | Actual browser authenticated bounded MP4 range preview/seek and sidecar retrieval; correct range headers, caps, invalid/multi-range denial, no public URL/cache, safe download metadata. | NOT_RUN |
| 07B.09/L18 | Archive idempotence and authorized historical inspection; stale/archived assets labelled, never current production or attachment eligible; revoked owner denied history. | NOT_RUN |
| 07B.09/L19 | Currentness invalidation on project/timeline/asset/rights/policy change; historical digest preserved; new output must have new manifest/version; no source relabel. | NOT_RUN |
| 07B.09/L20 | No public sharing, attachment or publication routes; all candidate flags fixed, synthetic-only assets cannot escape test mode; external generated video/voice refused. | NOT_RUN |
| 07B.09/L21 | Accessible guided/advanced and mobile metadata/preview journeys, bounded filtering/pagination, localized status, accurate progress, safe audit/log redaction and no cross-scope enumeration. | NOT_RUN |
| 07B.09/L22 | Owned staging cleanup and recovery after interruption; storage/DB consistency and quota accounting; isolated restore verification; retained archive not deleted, no false cleanup receipt. | NOT_RUN |
| 07B.09/L23 | Native isolated actual end-to-end candidate acceptance: render -> verify -> durable custody -> reload -> inspect provenance -> preview/seek -> stale/archive -> denial; package/build/host restoration evidence; no provider/billing/publication/production writes. | NOT_RUN |

#### 07B.10 — Templates and product intelligence (24 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.10/PI-01 | Existing six static templates, concept rendering, product metadata proposal and campaign planning regressions pass unchanged. | NOT_RUN |
| 07B.10/PI-02 | Installed schema, arbitrary evidence string and client availability claim cannot establish release. Product proposal still forced unverified. | NOT_RUN |
| 07B.10/PI-03 | Closed template and claim schemas reject malformed/unknown/oversized inputs, duplicate keys and unstable canonicalization; exact digest reproducibility across runtimes. | NOT_RUN |
| 07B.10/PI-04 | Template revision/approval resolved independently; retired, forged or incompatible template rejected for new production; earlier revision remains intact. | NOT_RUN |
| 07B.10/PI-05 | Eight synthetic templates instantiate via existing project authority with all mandatory zones, explicit locale/profile and no hidden defaults. | NOT_RUN |
| 07B.10/PI-06 | Required source, qualifier, approved destination and UI evidence present; missing/expired/ambiguous or out-of-scope evidence fails closed. | NOT_RUN |
| 07B.10/PI-07 | Current source values and exact localized wording map to claim occurrences; price/minor unit, currency, eligibility and jurisdiction mismatch rejected. | NOT_RUN |
| 07B.10/PI-08 | Arbitrary creative text, implied visual claims and uncatalogued speech require independent review, not false automated accuracy. | NOT_RUN |
| 07B.10/PI-09 | Mandatory conditions cannot disappear from text, narration, captions or relevant active visual intervals; protect through motion/transitions and all output profiles. | NOT_RUN |
| 07B.10/PI-10 | Twelve preparation locales handled without claiming publisher/legal parity; missing approved translation blocked; RTL and complex-script rendering validated. | NOT_RUN |
| 07B.10/PI-11 | Copy reviewer distinct and currently authorized; old source or variant digest, unreviewed copy and forged approval rejected. | NOT_RUN |
| 07B.10/PI-12 | Exact immutable template/source/occurrence dependencies present in saved project revision, render manifest and AV origin; digest tampering or missing edge blocks. | NOT_RUN |
| 07B.10/PI-13 | Source revision, effective-time expiry, rights, destination, policy and template changes flag exact affected artifacts, not unrelated ones. | NOT_RUN |
| 07B.10/PI-14 | Textually identical new source revision still requires explicit rebind; source changes during render/intake/review block governed advancement. | NOT_RUN |
| 07B.10/PI-15 | Duplicate, delayed, out-of-order and missed events reconciled with authoritative source read; incomplete/stale index cannot give false currentness. | NOT_RUN |
| 07B.10/PI-16 | Concurrent project edits and template refresh reject stale expected revisions; no overwrite of original scene, audio or media. | NOT_RUN |
| 07B.10/PI-17 | Foreign project, unauthorized role, impersonation, revoked authority and cross-environment references denied at every route; no metadata leak. | NOT_RUN |
| 07B.10/PI-18 | Review queue deduplication, traceable assignment, audited disposition, retained history and failure recovery demonstrated. | NOT_RUN |
| 07B.10/PI-19 | Archived/stale AV output remains inspectable only within 07B.09 authorized historical rules; blocked as new production input. | NOT_RUN |
| 07B.10/PI-20 | Source changes after simulated publication flag review only; no mutation, deletion, retraction, public notification or republish of existing official content. | NOT_RUN |
| 07B.10/PI-21 | Both UI modes use same validator; mobile, keyboard, contrast and accessible evidence/reason presentation tested; no false claim of phone rendering. | NOT_RUN |
| 07B.10/PI-22 | Bounds enforced for graph, slot, cue, manifest, pagination and work queue; interrupted work resumes safely; no unchecked truncation. | NOT_RUN |
| 07B.10/PI-23 | No external requests, AI provider activation, paid calls, real customer data or unauthorized source writes; synthetic mode cannot escape isolated boundary. | NOT_RUN |
| 07B.10/PI-24 | End-to-end reference fixture: current claim -> approved template candidate -> measured narration -> animated/rendered private candidate -> source change -> review flag -> revised artifact; old bytes retained, all candidate flags blocked, exact audit and clean host recovery. | NOT_RUN |

#### 07B.11 — Governed publishing (25 gates)

| Canonical gate ID | Original required result | Status |
|---|---|---|
| 07B.11/PUB-01 | Exact accepted predecessor source and H1C combined receipt chain; prior raster/copy/legacy behavior preserved; actual host capability matrix with unknowns. | NOT_RUN |
| 07B.11/PUB-02 | Closed commands, scope, exact canonical digests and version checks; malformed/oversized/unknown fields denied; caller flags cannot grant authority. | NOT_RUN |
| 07B.11/PUB-03 | Active authenticated author, owned current project and target draft required; cross-project/foreign/disabled/customer/cashier denied without leakage. | NOT_RUN |
| 07B.11/PUB-04 | Only confirmed, current, independently verified 07B.09 AV origin and exact components eligible for scoped handoff; stale/archived/corrupt source rejected. | NOT_RUN |
| 07B.11/PUB-05 | 07B.10 occurrence coverage and current authoritative claim/rights/policy/locale checks; missing or unknown evidence blocks. | NOT_RUN |
| 07B.11/PUB-06 | Existing copy review binds exact source/variant/title/body/locale and distinct current reviewer; modified/pending/foreign/revoked review refused. | NOT_RUN |
| 07B.11/PUB-07 | Readiness inspection and composer navigation create no records; only explicit existing save creates private draft; exact readback. | NOT_RUN |
| 07B.11/PUB-08 | Uncertain draft save reconciled without duplicate post; idempotency scoped to exact payload and actor; conflicts safe. | NOT_RUN |
| 07B.11/PUB-09 | Unsupported/unknown/disabled video channel refuses actual attachment; synthetic simulation labeled; raster MIME and 3 MiB guard unchanged. | NOT_RUN |
| 07B.11/PUB-10 | Verified actual compatible AV MEDIA adapter uses existing job and quota authority, never raster buffer or parallel job system; if unavailable gate remains pending. | NOT_RUN |
| 07B.11/PUB-11 | Bounded private transfer, exact source/prepared/component digests and conditional storage; oversized/mismatched/partial input fails; no arbitrary URL/key. | NOT_RUN |
| 07B.11/PUB-12 | Exact official revision/content and project/custody scope guarded at reservation and confirmation; concurrent source change/revocation/draft edit blocks. | NOT_RUN |
| 07B.11/PUB-13 | Immutable provenance binds actual official job/attachment and original/prepared AV evidence; tamper/update/delete/truncate rejected by applicable controls. | NOT_RUN |
| 07B.11/PUB-14 | Same-operation replay and timeout/queue-response-loss reconciliation do not create duplicate job or overwrite committed bytes. | NOT_RUN |
| 07B.11/PUB-15 | Existing processing/failure/status/recovery authority observed; synthetic screening never sets real moderation PASS or release readiness. | NOT_RUN |
| 07B.11/PUB-16 | Cancellation/detachment uses existing host, revokes bound draft preview, preserves origin and AV library history; unknown result stays blocked. | NOT_RUN |
| 07B.11/PUB-17 | Attached draft cannot silently change text/revision or replace media; explicit detach and fresh review required. | NOT_RUN |
| 07B.11/PUB-18 | Authenticated same-origin preview and bounded range transport (if supported), no-store, revocation, cross-scope denial and no public bucket path. | NOT_RUN |
| 07B.11/PUB-19 | Actual required captions/transcript/profile/locale support validated; unsupported delivery blocked, no silent text/timing/format changes. | NOT_RUN |
| 07B.11/PUB-20 | Visible candidate mark and blocked status retained; direct and alternate submit/publish/schedule/approval endpoints denied; no live revision writes. | NOT_RUN |
| 07B.11/PUB-21 | Exact official-reference dependency reconciliation in isolated fixture; changed product/rights/policy creates deduplicated internal review issue, never auto-edits/distributes. | NOT_RUN |
| 07B.11/PUB-22 | Existing official composer desktop/mobile, navigation, accessibility, Arabic/Urdu direction and all twelve prior text journeys pass; no unverified linguistic claim. | NOT_RUN |
| 07B.11/PUB-23 | Audit, least privilege, log redaction, bounded resources, cancellation and recovery verified; no external traffic, expenditure or real provider calls. | NOT_RUN |
| 07B.11/PUB-24 | Real isolated native build/browser/DB/object-store evidence, prior regression chain, durable worker result and clean original host restoration; no actual submission/publication. | NOT_RUN |
| 07B.11/PUB-25 | Final evidence reports actual vs simulated paths separately; unsupported video/failed/unknown gate stays pending; `publicationBlocked=true`, `providerAuthorized=false`, `releaseReady=false` unchanged. | NOT_RUN |

**End of controlled architecture specification.**
