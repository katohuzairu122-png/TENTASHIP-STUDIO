# TIDCS — GROUP-07B.08
## Optional AI Generation Provider Integration Framework

Institution: INFINICUS LLC  
Programme: Tentaship Institutional Digital Content Studio  
Date: 17 December 2026  
Status: **Architecture specification — mock-only implementation target; no provider activated**  
Authority: GROUP-07B-OD-01, AV-D10, with AV-D01/D02/D03/D07/D08/D09/D11. Predecessor: GROUP-07B.07. Successor: GROUP-07B.09.

## 1. Objective, verified baseline and scope

Introduce a replaceable generation boundary for optional external image, motion, video, synthetic speech and text-generation services. TIDCS must remain able to design, narrate, animate, preview and render locally without external AI. Generation is an optional way to propose an input asset, not a replacement for the institutional composition, narration, verification, review or publication engines. Initial development delivers a closed capability contract and deterministic synthetic adapter tests only. No live service call, account creation, credentials, expenditure, external data transfer, provider selection, deployment, migration or publication is authorized by this specification. Advanced generative video and 3D production remain deferred under AV-D02; a future adapter shape is not approval to offer that capability.

Source inspection: `TIDCS-RC3H1C-STUDIO-SUPERVISED.zip` (SHA-256 `cf461e47359a1db713ce7952ac8925eefebe78cdb206a9da047c101a7d49c190`), `TIDCS-GROUP-07B-ARCH-01.md`, `TIDCS-GROUP-07B-OD-01.md` and the existing 07B.01–07 specifications. In particular:

- `CLAUDE.md`: no parallel identity, financial, moderation or publication authority; signed server authority; candidate-only local development.
- `integration/local-media-provider/binding.mjs`: existing bounded local raster normalization/screening adapter; explicitly `TIDCS-LOCAL-RASTER-REHEARSAL-NOT-APPROVED`; screening content status is `UNAVAILABLE`. This is not an AI generation provider, nor actual content moderation acceptance. Keep its closed interface and semantics unchanged.
- `src/08-persistence/private-media-custody.ts`: existing project-authorized raster input reservation, conditional private object creation, digest verification and quarantine receipt. Supports PNG/JPEG/WebP, absolute ceiling 8 MiB; host preflight may impose stricter limits. Do not bypass those checks, broaden MIME allowlists or claim this port supports external audio/video.
- `src/09-integration/asset-contract.ts`: local-only candidate gate and provisional asset quotas (20 intents, 32 MiB per author). Do not treat as provider budgets or commercial allowances.
- `src/08-persistence/server-audio-custody.ts` and `src/11-production/narration.ts`: verified bounded WAV with exact current project source, receipt, measured caption lineage and live authorization. Byte integrity is not attestation of speech origin. External synthetic speech cannot be disguised as existing local-engine evidence. Any future new speech origin requires separate compatible contract and review.
- 07B.07: provider-free deterministic frame contract, independent encoded-output verification; 07B.09 will own private video custody. No direct generated asset to renderer or publisher; the provider result is untrusted input.

RC3H1-C final supervised native acceptance and combined browser regression remain outstanding. 07B.01–07 are specifications rather than accepted runtime implementations. Do not mount or integrate this block in the native host until the required evidence is established. Candidate flags remain `providerAuthorized=false`, `publicationBlocked=true`, `releaseReady=false`. The fake adapter does not obtain real provider authority.

## 2. Logical architecture and authority boundaries

```
Local Studio / existing project and revision
     | optional generation brief (explicit action only)
     v
Trusted generation coordinator
     | current author + project + policy + data classification
     | exact brief/model approval + quote + atomic quota/budget reservation
     v
Closed capability adapter (MOCK ONLY in this block)
     | bounded response / status / cancel / reconciliation
     v
Private untrusted-result quarantine
     | actual type and bytes; safe decode; rights and content review
     v
Existing compatible asset intake or future separately approved intake
     | authorized asset reference only, with immutable lineage
     v
Existing local composition, rendering, review and publishing gates
```

Keep pure domain contracts independent of Hono, Next.js, queue infrastructure and any particular provider SDK. The application server is the policy enforcement point; client code may request, but cannot authorize, choose endpoints, supply credentials, claim moderation, spend or attach assets. A later isolated adapter worker owns only narrowly scoped outbound credentials and network policy, never production database admin credentials, publisher credentials or unrestricted object-store access. Local production remains usable when the provider gateway is off, unavailable, exhausted, cancelled or rejected. No automatic fallback to another service/model, no auto-generate on navigation or render, no unattended regeneration, no live streaming from provider URLs into the editor. A future activation must not silently enable other optional capabilities.

## 3. Closed capability catalogue

| Capability ID | Proposed output | Initial disposition |
|---|---|---|
| `image.decorative.v1` | Bounded still raster, e.g. non-brand background | First candidate mock; actual raster ingress still subject to existing preflight and review |
| `image.storyboard.v1` | Bounded still concept artwork | Mock only; never authoritative product screenshots |
| `text.creative-brief.v1` | Plain bounded text suggestions | Mock only; never authoritative facts, policy, translation or instructions to execute |
| `motion.suggestion.v1` | Proposed bounded motion preset parameters | Mock schema only; must pass 07B.02/.03/.06 closed validators; no arbitrary code |
| `video.clip.v1` | Short synthetic video candidate | Deferred live use and actual intake; no direct 07B.07 or publisher path |
| `speech.synthetic.v1` | Synthetic narration candidate | Deferred live use; separate speech-origin, voice rights, timing and custody contract required |

No unrestricted chat agent, arbitrary tools, URL fetch, browsing, script/HTML/SVG generation, executable effects, remote plug-in loading, identity impersonation, voice cloning, music or real-person deepfake workflow. No automatic official logo, mascot identity, product screen, QR destination, institutional claims or legal copy generation. Real approved artwork and product records remain authoritative. Capability choice is a closed enum, never a user-specified model string or arbitrary endpoint. Each model/profile combination has its own capability, formats, limits and disclosure restrictions. No provider compatibility claims or current pricing assumptions; these require verified model-specific documentation and account terms at a later activation review.

## 4. Versioned contracts and isolation

Proposed types (not deployed schema); exact known keys, canonical serialization, finite bounded safe integers, enums, length-limited arrays, versioned domain-separated SHA-256. Existing project/composition/asset digests retain their established semantics. Server resolves actor, scope, clock and authority. IDs opaque and server issued. Digests bind evidence, not proof of copyright, truthful content, origin attestation or approval.

| Record | Required fields / constraints |
|---|---|
| `GenerationCapabilityV1` | capability ID, schema version, allowed input/output classes, closed parameter ranges, cardinality, output ceiling, eligibility and policy digest |
| `ProviderProfileV1` | adapter ID/version, model ID/version or explicit immutable deployment pin, allowed capabilities, approved endpoint/region configuration references, credential reference, processing/retention/rights policy version, quote rules, operational status; no secret values in domain payloads |
| `GenerationBriefV1` | project ID/revision/composition digest, capability/profile revision, sanitized prompt and exact payload digest, approved reference descriptors (asset/version/digest/rights/disclosure reference), output parameters, purpose; no arbitrary URL, path, shell, system prompt, or authority fields |
| `GenerationQuoteV1` | quote ID, request/payload digest, profile/version, billing currency and integer minor-unit scale, unit and bounded units, estimated charge, enforceable maximum exposure, expiry, rate card/version, tax/fee basis and uncertainty; unknown bound blocks paid submission |
| `GenerationApprovalV1` | exact quote/request/profile and policy digests, allowed purpose and disclosure manifest, authorized principal, maximum exposure/currency, expiry, single-use nonce, explicit approval event; resolved by trusted server |
| `GenerationJobV1` | trusted job/attempt/idempotency IDs, project/revision, authorization/quote/reservation references, state, monotonic event version, remote ID only when verified, deadline, sanitized diagnostics |
| `GenerationResultV1` | job/attempt/profile revision, generated origin classification, output count/type/size/hash, provider-reported metadata (unverified), receipt references, quarantine state, original and normalized lineage, blocked flags |
| `GenerationAuditEventV1` | actor, scoped job/project, transition, server time, policy and evidence digests, sanitized reason, reservation/settlement refs, correlation ID; never full private prompts, bytes, signed URLs, tokens or API keys |

Adapter interface (illustrative TypeScript; not executed):

```ts
interface GenerationAdapterV1 {
  readonly adapterId: string;
  readonly contractVersion: 1;
  describe(): CapabilityDescriptor; // pinned, no live discovery by client
  quote(input: ApprovedQuoteInput): Promise<BoundedQuote>;
  submit(input: AuthorizedAttempt): Promise<SubmissionOutcome>;
  status(input: ScopedRemoteHandle): Promise<NormalizedJobStatus>;
  cancel(input: ScopedRemoteHandle): Promise<CancellationOutcome>;
  retrieve(input: ScopedOutputHandle): Promise<BoundedOutputStream>;
  reconcile(input: ScopedAttemptRef): Promise<ReconciliationOutcome>;
}
```

All types above are proposed logical types; adapt to actual code exports after implementation review. Mock implements every method with local fixtures, simulated clock, fake cost/reservation records, scripted faults and no network/SDK/secrets. `describe` is a static local descriptor, not a remote model search. Later `quote` may itself be a disclosure or billable operation; prefer local verified rate card. Never call external quote endpoint without separate authorization. Adapter cannot grant rights or mutate project authority. Provider IDs and error bodies treated as untrusted opaque data. Unknown responses map to closed error categories and fail closed. Prefer asynchronous durable attempts, not long HTTP connections; v1 specification does not select queue or database technology, create tables or reserve actual funds.

## 5. Activation, approval, privacy and security

Global state `disabled` initially. A future activation resolution must explicitly approve vendor/account and tenant, exact model/capability, region and subprocessors, processing terms including training/retention/deletion, legal rights and output use restrictions, credentials, endpoint/network allowlist, pricing and financial authority, maximum exposure, incident procedure and expiry. Staging and production remain distinct. Separate provider eligibility, per-job authorization and asset review. Configuration change invalidates outstanding quotes/approvals; kill switch prevents new outbound work and revokes pending dispatch leases. A kill switch is not proof that already accepted external work or cost ceased.

Data classification is conservative: synthetic fixture and separately authorized non-personal decorative creative brief are candidates for future disclosure. Publicly visible information is not automatically approved for external transfer. Disallow customer/employee personal data, customer lists, loyalty/account records, internal analytics, credentials, auth/session material, private customer conversations, restricted institutional policy, payment information, private product screenshots and unpublished assets unless a separate future reviewed policy explicitly permits a narrow class. No uploads of user/customer likeness or voice. An approved brand asset is not automatically approved for third-party transfer. Require explicit rights/disclosure review and actual byte/payload manifest, including any metadata, locale and reference attachments. Strip unnecessary metadata before authorized transfer and record the new digest. Inspect actual payload after transformations; classification cannot rely solely on regex or a model's self-report. If uncertain, refuse external submission and retain local workflow. No external safety check of confidential material merely to decide whether disclosure is safe.

Server resolves current author role, project scope, revision, policy and approval on every dispatch/poll/retrieval/import. Audit rights separately from creative authorization. Atomic compare-and-set or transactional lease validates revision, quote expiry, quota and approval use immediately before network submission; account for race where revocation occurs after external acceptance (quarantine result, prevent use, reconcile charge, request cancellation if permitted). Least privilege secrets in approved server-side secret manager; never in browser, prompts, ZIP, source code, Drive documents, log, result metadata or client config. Redact exceptions; no arbitrary provider endpoints or client-provided headers. HTTPS and fixed host/path allowlist, explicit DNS/IP controls against private/link-local targets and rebinding, strict redirect denial, bounded time/size, rate limits, TLS verification; private result access uses opaque handles and reauthorization. If provider requires signed result URL, validate against exact approved host/path and expiry; never expose or log it; stream through controlled worker and hash actual bytes. Treat prompt/response as data, not instructions to call tools, change policy, execute commands or upload more files. No client-selectable callback URL.

Initial mock uses local polling; later callbacks are opt-in and separate security acceptance. Verify signature against raw body with approved key, timestamp/replay window and dedupe event IDs. Callback acknowledges only a matching known job and expected account; fetch authoritative status via trusted adapter rather than trusting callback output/state or charge. Reject unknown, malformed, replayed, cross-account or out-of-order events. No callback directly promotes media or charges a new reservation. No external network in the initial tests; block real endpoints even if credentials happen to exist in environment.

## 6. Financial control and resource ceilings

No actual budget has been approved. Initial external spending limit = 0, active paid calls = 0, live adapters = 0. Mock currency/account records are explicitly simulated, not invoices, balance, payments or customer credits. Do not introduce a duplicate financial system or connect to Tentaship loyalty balances, business billing or Stripe. Future expenditure integration must reuse an approved authoritative budget/accounting mechanism or receive separate design authorization. Display estimates and verified actuals separately; never label estimate as charge or claim refunds before reconciliation.

Use integer minor units with explicit currency scale; no floats, FX assumptions or cross-currency totals. Quote binds exact input/model/count/parameters; show estimate, worst-case liability including known fees/tax, currency, expiry, retention/data disclosure and whether cancellation can still incur charges. Unpriced/variable or uncapped work is blocked until an enforceable cap is established with account controls and provider terms. Application reservations alone cannot guarantee an external provider's invoice ceiling. Require per-attempt, project, staff/tenant and period caps (amounts separately approved), strict admission before dispatch, and atomic reservation across all applicable limits. Available budget = approved cap − settled exposure − unresolved reservations − other committed liability, with no double counting. Charge reconciliation updates exposure atomically using unique provider billing event/attempt keys. Idempotent duplicate submission consumes no second reservation. Unknown outcomes retain maximum reserved liability; expiry alone never releases an externally uncertain reservation. Partial output or cancellation can still incur full cost. Overrun triggers incident, freezes new jobs, reports exposure and reconciles; do not silently increase budget. Any replacement attempt or different profile requires new quote and authorization unless explicitly identical idempotent reconciliation (not resubmission). No unbounded retries or automated fallback.

Candidate mock envelope (not real provider allowance): 1 output per attempt; 1 in-flight mock job per project; 2,000 Unicode code points per plain-text prompt and 4 KiB UTF-8 maximum; up to 2 approved references with aggregate 4 MiB maximum, subject to stricter existing intake/disclosure rules; raster result <= 3 MiB and <= 2048 px each axis, subject to actual preflight and decompression ceilings; text result <= 8 KiB; status body <= 32 KiB. Proposed future clip limit 10 seconds and 50 MiB, but no live clip processing, storage or promotion under this block. No proposed external speech ingestion at all in initial implementation. Mock clock: bounded 30 status observations, 10 minute deadline, synthetic cancellation/reconciliation; live limits must be validated per profile. All limits enforce both declared and actual decoded/streamed bytes, integer arithmetic, count and concurrency; abort on excess. No unlimited polling or real-world charge incurred in this operation.

## 7. State machine, cancellation and recovery

Logical transitions:

```
brief -> validated -> quoted -> approval-pending -> reserved
reserved -> dispatching -> accepted -> running -> result-received
result-received -> quarantined -> reviewed-eligible | rejected
reserved -> cancelled-before-dispatch
 dispatching/accepted/running -> cancellation-requested
 cancellation-requested -> cancelled-confirmed | result-received | outcome-unknown
 dispatching -> outcome-unknown | definite-rejection
 accepted/running -> failed | outcome-unknown
 any result before use -> stale/revoked (block current use)
```

This is a generation lifecycle, not a release lifecycle. `reviewed-eligible` means the compatible existing intake/review contract has accepted that exact output for a specified purpose; not publish approval. Maintain separate accounting state `not-reserved/reserved/uncertain/settled/released` and separate rights/moderation/use eligibility. Transitions require authorized server events, expected version, immutable event order and idempotent writes. Persist attempt ID and reservation before dispatch in future implementation; use provider's verified idempotency contract only where available. A network timeout after submit is not evidence of rejection. Do not resend an unknown attempt; use reconciliation by idempotency key/verified remote handle, or authorized manual provider/account review. If provider lacks reliable correlation, disable that capability until safe procedure is approved. Repeated poll/status is bounded, non-creating and only permitted if verified not separately billable; actual status and costs remain uncertain until verified. Stale completion or later callback cannot reactivate a cancelled, revoked or superseded project result. Never grant current use merely because an old result was once eligible.

On local stop, stop scheduling new work; mark dispatch outcome accurately, attempt remote cancellation if allowed, preserve cost reservation until authoritative outcome and billing settle. If remote cancel fails or is unsupported, expose `outcome-unknown`; do not claim external deletion, cessation or refund. On restart reconcile only owned known jobs; do not automatically start new jobs, kill unrelated processes or delete historical evidence. Retain minimal audit, policy and outcome metadata under approved retention; remove/quarantine private partials using job ownership and verified cleanup. Provider deletion/retention compliance needs evidence; local deletion does not delete external copies. No final acceptance receipt before cleanup/reconciliation criteria actually hold. Errors shown with stable codes such as `PROVIDER_DISABLED`, `CAPABILITY_UNAPPROVED`, `SOURCE_STALE`, `DISCLOSURE_DENIED`, `QUOTE_EXPIRED`, `EXPOSURE_UNKNOWN`, `BUDGET_EXHAUSTED`, `SUBMISSION_UNKNOWN`, `RESULT_LIMIT`, `RESULT_UNTRUSTED`, `REVIEW_REQUIRED`, `CANCEL_UNCONFIRMED`, `CLEANUP_UNVERIFIED`.

## 8. Output custody, provenance and review

Generated material remains quarantined. Bounded download to approved private job-owned staging only, never public browser CDN URL. Check output count, exact bytes, declared MIME and independently detected signature, dimension/duration/pixel/frame/decompression ceilings, malicious payload and metadata; decode in restricted sandbox with no network. Reject malformed, polyglot, executable, embedded active content, remote references, oversized or unknown content. Record input and output SHA-256, original/normalized derivative relationship, trusted source revision, immutable profile and policy versions, generation intent, provider-reported model/time (label claims), disclosure/rights review, moderation results and reviewer disposition. Avoid retaining raw prompts in durable audit; a future approved restricted private brief record may be necessary for reproducibility, under explicit retention policy. Raw output is not proof of license, verified speech, truthful product depiction, moderation, safe content or render acceptance. External nondeterministic generation is not guaranteed reproducible even with identical model parameters/seed; deterministic local rendering consumes pinned accepted asset bytes, never regenerates them during render.

For eligible raster outputs only, use the existing `PrivateMediaCustody` and host preflight, quota, quarantine and approved review. This block may test a fake handoff contract, not stage real assets or modify existing preflight. Do not treat `content=UNAVAILABLE` as approval. For video and speech, retain only mock descriptors; actual byte intake remains blocked until separate format-specific authorization and verification (07B.09 for eligible video custody; new reviewed narration origin for speech). Do not broaden the existing raster API. Motion suggestions must pass exact 07B.02/.03/.06 rules; text suggestions must be reviewed against authoritative product/policy claims and must never become verified source content automatically. No automatic brand/character replacement. Output must remain independently reviewed and have rights/use restrictions compatible with the intended institutional purpose. Approval of one asset/version/usage does not approve variants, crops or edits; revalidate derived use. Current project revision and authorization must be rechecked at import and render. If stale, archive evidence, block new production, require new reviewed manifest. 07B.09 defines authoritative audiovisual registry and object custody; 07B.11 is the existing publisher integration only. No direct publication, schedule, attachment, distribution or public URL from this adapter.

## 9. Studio experience and accessibility

Add an optional `AI assistance` panel concept to guided/advanced workspace, not a primary navigation dependency. When disabled, display local tools as available and an accurate disabled reason; no hidden network requests. Candidate workflow: choose a supported task -> prepare explicit creative brief -> select approved non-sensitive reference if permitted -> preflight privacy/rights -> present exact profile, outbound data, cost cap/expiry and explicit confirmation -> start job -> status/cancel/reconcile -> quarantine preview only after safe local decoding -> independent review -> attach through existing eligible asset workflow. Both modes use same trusted contract. Show `synthetic test`, `external generated`, `quarantined`, `stale`, `cost uncertain` and `not approved for publication` as distinct labels. No mock preview misrepresented as genuine AI output. No cost/processing promise; progress reflects actual verified stages, not invented percentage or ETA. Accessible status text, keyboard controls, focus return, confirmation dialog, screen-reader announcements, touch targets and localization consistent with existing Studio. Do not display provider raw errors, remote URLs, confidential prompts in shared lists, unauthorized job metadata or another staff member's cost detail. A rejected job offers edit brief or local alternative; does not auto-retry. Owner activation controls belong to existing authority and governance model, not ordinary staff or business/cashier workspaces.

## 10. Implementation sequence and acceptance matrix

Proposed filenames; confirm exports and dependency graph before coding. A: pure `src/11-production/ai-generation-contract.ts` (closed capability registry, schemas, validators, no network). B: `ai-generation-policy.ts` (immutable profile, disclosure, quote/approval, default deny; simulated integer reservation reference model). C: `ai-generation-job.ts` (state/event validation, idempotency, leases, uncertainty). D: `integration/mock-generation-adapter/` (deterministic fixture responses and injected errors, zero egress). E: `ai-generation-result.ts` (untrusted-result metadata and compatible intake handoff contract). F: `preview/av/ai-assistance-workspace.mjs` (mock/off UI and review labels; native candidate only after predecessor gates). G: `tests/av-ai-generation-*.test.mjs` (unit, adversarial, concurrency/fault and local browser fixture). No real provider SDK, HTTP adapter, new live queue, billing integration, credentials, schema/migration, route activation or external storage. Actual names and storage/auth integration are subject to source review. Native host acceptance requires exact inherited hashes, test results and complete restoration. The following 22 gates are mandatory before declaring this architecture's mock implementation accepted; they have not been executed.

| Gate | Required demonstration |
|---|---|
| A01 | Default-off: no live adapter, external call or charge; existing local production still functional |
| A02 | Unknown capability, model, fields, out-of-range values and invalid canonical inputs refused |
| A03 | Trusted current role/project/source resolution; foreign scope and revoked staff denied |
| A04 | Profile/model/policy change invalidates old approval and quote; no fallback |
| A05 | Actual payload disclosure allowlist, data minimization and rights; sensitive/uncertain content rejected |
| A06 | No secret, remote handle, prompt payload or signed URL leaks in client, logs, receipts or errors |
| A07 | Closed endpoint/egress/redirect policy tested with synthetic transports; no live network exercised |
| A08 | Exact quote binding, expiry, currency/unit arithmetic and unknown maximum rejection |
| A09 | Atomic multi-limit reservation under concurrency; duplicate cannot overspend or dispatch twice |
| A10 | Reconciliation idempotent; partial/failed/cancelled/unknown outcomes retain correct exposure |
| A11 | Timeout after dispatch enters unknown; no resend or implicit budget release |
| A12 | Monotonic state transitions and event dedupe; malformed/foreign/replayed status events rejected |
| A13 | Kill switch and role/source revocation block new dispatch and import; in-flight outcome tracked |
| A14 | Cancellation, unsupported cancel, late response and crash recovery preserve evidence |
| A15 | Output byte/type/signature/size/dimension/count validation and bounded resource processing |
| A16 | Quarantine cannot bypass preflight, rights, independent moderation and review; unavailable evidence blocks |
| A17 | Immutable input/output lineage, derivative digests, stale/archive denial and scope rechecks |
| A18 | External audio/video and arbitrary code/URL cannot enter unsupported current intake or renderer |
| A19 | Brand, Tentabot, product claims, protected information and local rendering contract remain intact |
| A20 | Accessible guided/advanced disabled/mock UI; truthful labels and explicit consent; no automatic requests |
| A21 | Fault injection proves partials cleaned or explicitly quarantined; no success with unresolved cleanup |
| A22 | Exact package/test/build and isolated host regression after predecessor acceptance; no provider, billing, publication, production or migration writes; blocked flags verified |

Each gate records fixture, expected outcome, actual observation, source/version digest, environment and result. Unit tests cannot establish real provider behavior; mock financial and callback scenarios cannot establish live billing or security acceptance. Later activation requires a separate provider-specific decision and conformance tests using only authorized isolated account/data/budget. Review service terms, processing region, residency, deletion and rights, model/version pinning, provider idempotency, status/cancel behavior, enforceable expenditure cap, transport/security and real output verification at that time. No provider ranking or vendor promise in this specification.

## 11. Self-review, decisions and roadmap

This design keeps AV-D10 optional rather than introducing an AI dependency. It separates activation authority from per-job approval, data disclosure from asset reuse rights, estimated cost from committed/settled cost, provider completion from quarantined result, and asset eligibility from publication approval. It addresses ambiguous submit timeouts and cancellation without pretending that local process termination prevents external cost. It protects exact source revisions and reuses existing media custody without treating the current raster adapter as a general multimedia ingestion service. Candidate security constraints, cost reservation model, limits and state names require tests and owner correction if inconsistent with the existing authority model. No actual provider, region, model, pricing, retention terms or expenditure authorized. No live provider documentation was needed to define this neutral contract; do not use it as a vendor integration guide. External video/speech and real provider networking are deferred; no genuine AI generation output has been produced. Actual durable job/accounting integration requires review of the host's existing services before any schema decision. RC3H1-C final receipt and combined browser validation, approved artwork/fonts and predecessor implementations remain necessary. This is architecture preparation only; no source package, runtime, database, secrets or production configuration changed.

Decision defaults selected without separate owner instruction: first candidate decorative raster, strict disabled/mock-only start, no automatic fallback or unknown-outcome resubmission, single-output/one in-flight mock job, conservative disclosure allowlist and separate financial lifecycle. These are technical proposals, not an allocation of funds or acceptance of vendor terms. All outputs remain `providerAuthorized=false`, `publicationBlocked=true`, `releaseReady=false` in this block.

Progress: 07B.01–07B.08 specification prepared (8/12, 66.7%); software implementation and host acceptance remain pending. Next **GROUP-07B.09 — Private Audiovisual Library and Provenance Architecture**: authenticated video custody, immutable source/output evidence, compatible intake, review, stale/archive/revocation and private retrieval. Then 07B.10 templates/product intelligence, 07B.11 publishing integration and 07B.12 combined acceptance. Preserve earlier files and upload this exact specification to the TIDCS architecture folder.
