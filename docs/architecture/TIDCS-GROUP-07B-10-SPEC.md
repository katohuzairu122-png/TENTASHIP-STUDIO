# TIDCS — GROUP-07B.10
## Institutional Templates and Product Intelligence Architecture — Implementation Contract

**Institution:** INFINICUS LLC | **Project:** Tentaship Institutional Digital Content Studio (TIDCS)  
**Date:** 17 December 2026 | **Status:** Architecture specification prepared; implementation and acceptance pending  
**Dependencies:** GROUP-07B-ARCH-01, OD-01, 07B.01–07B.09; RC3H1-C supervised final and combined browser acceptance.  
**Authority:** AV-D01, D05, D07, D08, D09, D10, D11 and D12. No production activation, schema migration, expenditure, provider activation, legal approval, publishing or alteration of historical evidence is authorized by this specification.

## 1. Objective, existing foundations and boundaries

Make TIDCS a product-aware institutional content production system. A staff member starts from an approved template and a current, scoped product evidence set rather than inventing product facts or manually transferring them between disconnected design, voice and video applications. Content dependencies persist from the first draft to the exact private audiovisual output, and eventually to the existing publishing authority. A change in an authoritative source identifies affected material for review; it never silently changes distributed material.

Inspected the local `TIDCS-RC3H1C-STUDIO-SUPERVISED.zip`, master architecture, OD-01 and preceding 07B contracts, especially 07B.07–09. The following are observed candidate source capabilities, not production assertions:

| Source anchor | Existing behavior and mandatory boundary |
|---|---|
| `src/02-catalogue/products.ts` | Ten proposed product IDs, initial availability `unverified`. `assertReleased` checks fields; it does not independently prove real release authority. Product names, promises and taxonomy are concept metadata. |
| `src/03-design/templates.ts` | Six static template entries; required zones `brand`, `product`, `promise`, `visual`, `action`, `footer`, `conditions`. Extend this template family, do not replace it. Shape validation does not establish approval. |
| `src/03-design/composition.ts` | Existing layered composition, source template ID, product ID, optional locale and QR URL, normalized geometry and concept palettes. Default headline uses proposed promise and default conditions explicitly say concept only. Do not mistake concept swatches for institutional brand or generic text for substantiated claims. |
| `src/05-campaign/planning.ts` | Versioned product records and campaign plans, twelve preparation locales, output links, local review fingerprint. Fingerprint is a noncryptographic change detector; campaign review is not publication authority. |
| `src/08-persistence/product-history.ts` | Append-only metadata proposals with expected revision and audit. Server explicitly forces `claim='unverified'` and empty release evidence. Preserve this constraint; do not turn the proposal endpoint into product release. |
| `src/09-integration/host-catalogue.ts` | Bounded read-only installed-table evidence, published/effective approved legal metadata for en/fr/es/ar, active publication policy metadata. All product availability remains unverified. Active policy bundle scope is `community_direct_publication_metadata_only`; do not assume audiovisual applicability. |
| `src/09-integration/copy-review-contract.ts`, `media-language-bridge.ts` | Current project/source-bound copy variant, independent reviewer, digest revalidation. Copy review is not legal translation approval, release, semantic claim verification or publication. |
| `src/09-integration/draft-handoff.ts` | Closed, text-only `tidcs-media-draft-v1`; observed source accepts en/fr/es/ar. Do not widen the route or add media or approval fields here. Actual host capability must be resolved, including any accepted later locale configuration. |
| `src/04-policy/governance.ts` | Proposed institutional principal/release evidence checks, explicitly not a browser permission grant. Reuse actual host authorization and independent review, not a new authority system. |
| 07B.01–06 | Shared 22,050 Hz source clock/30 fps, 24 scenes, 120 sec, character and approved asset references, protected layers, exact narration/caption cues, non-overlapping transitions. |
| 07B.07–09 | Sealed render manifest, candidate mark, local verification, mock-only AI generation, private immutable media custody. Dependency evidence extends these contracts without overriding them. |

Product intelligence means structured source resolution and deterministic dependency checks, not an assertion that AI understands all business facts. No connection to live customer data, arbitrary SQL, external retrieval, model calls, scraping or new product activation. Template approval, factual evidence, actual moderation, rights, copy review, custody and publication are separate evidence dimensions.

## 2. Architecture and authoritative knowledge boundary

```text
Existing product taxonomy + read-only approved source adapters
           -> scoped, time-bounded claim evidence resolver
           -> reusable institutional template revision
           -> guided project instance + claim occurrence manifest
           -> independent copy/claim/locale review requirements
           -> 07B.01–06 scene/motion/narration/caption composition
           -> 07B.07 render manifest and verified candidate
           -> 07B.09 private custody and exact source lineage
           -> 07B.11 existing governed draft handoff (future)
           -> existing independent moderation/review/publisher

Source change/expiry/revocation -> dependency lookup -> currentness evaluation
                              -> durable review item -> authorized disposition
```

Do not introduce a replacement product catalogue, new legal registry, new campaign service, separate identity store, new media custody or parallel official publisher. Product knowledge is a read model over the authoritative owners of specific facts. Evidence adapters are closed and read-only; authorize each source and field, not merely its network location. A host table, a route, a screenshot, a marketing slogan, an AI response, a client assertion, a successful unit test or an old launch announcement does not prove current availability.

| Claim family | Source required before factual use |
|---|---|
| Feature and release status | Actual authorized release evidence, environment, feature configuration and approved capability scope. Installed schema is diagnostic only. |
| Eligibility, reward and participation conditions | Effective approved programme/policy revisions, applicable audience, business/geography and validity; disclose material limitations as approved. |
| Price, fees and benefits | Approved dated commercial schedule, exact currency/minor units, applicable market, plan and taxes/conditions when relevant. Never infer price from old examples. |
| Product interface and instructions | Approved current role-specific workflow snapshot or accepted interaction evidence, bound to environment/revision. No synthetic screen represented as live. |
| Legal and privacy statements | Exact effective authoritative legal revision and approved locale/jurisdiction; no model-generated legal equivalence or rights promise. |
| QR and call to action | Existing approved destination reference and scope, exact resolved target digest, current eligibility. No arbitrary user URL or redirect fallback. |
| Institutional identity and artwork | Current brand, character, font and asset rights evidence from their existing authority. |
| Availability/expiry | Explicit effective interval and source-head resolution; fail closed on missing or ambiguous authority. |

Initial implementation uses synthetic, explicitly marked fixtures. Real approved release-evidence and commercial-source adapters require separate source-owner mapping and verification. No product currently declared released by this specification. Minimize data: public/institutional approved facts and sanitized instructional examples only. Do not retrieve customer identities, memberships, private messages, actual payment records or confidential business-specific values for content generation. Business-specific programme claims are excluded from initial generic institutional template scope unless an independently authorized, scoped adapter is later approved.

## 3. Versioned logical contracts (not deployed schema)

Use existing exact project/composition and narration digest routines without reinterpreting old hashes. New records use a versioned domain tag, strict canonical UTF-8 serialization, sorted keys/sets where semantics permit, preserved order for ordered content, explicit null/optional rules, safe integer values and SHA-256. Reject duplicate keys, unknown enum values, malformed references, unsupported locale or invalid Unicode. Preserve original text bytes where existing narration custody requires exactness; normalization for new copy records cannot mutate historical cues. Digest binding is not factual certification.

| Contract | Required content and authority |
|---|---|
| `InstitutionalTemplateRevisionV1` | Template ID and immutable revision; existing base template ID; supported purpose, product family, audience, locale/profile compatibility; closed slot schema, scene graph and duration bounds; protected zones; allowed character/motion/caption presets; asset references; template digest; owner/review evidence refs resolved by trusted authority. |
| `TemplateSlotV1` | Stable key, closed kind (`approved-claim`, `required-condition`, `approved-destination`, `brand`, `approved-asset`, `instruction`, `decorative`, `creative-copy`); target layer/scene or script segment; mandatory/optional status, source selector, allowed layout bounds, locale requirement, editing rules. No executable scripts or remote fetch URLs. |
| `ClaimEvidenceV1` | Stable claim key, product ID, source-kind/ID/revision/digest, exact structured approved value and/or approved localized wording, conditions, scope (audience, jurisdiction, product/channel/environment), effective-from/until, authority reference, trusted observation and revalidation time, status. No self-declared approvals. |
| `ProductEvidenceSnapshotV1` | Ordered closed evidence manifest, exact source-head identities, scope, evaluation time and source availability; digest; independently calculated unresolved reasons. Snapshot is historical evidence, not an authorization token. |
| `ClaimOccurrenceV1` | Occurrence ID, slot or manual location, source claim ID/revision, exact value/wording digest, mandatory qualifier IDs, language, scene/layer/clip/cue/visible interval, representation kind (text, narration, caption, interface illustration, QR or publisher copy). |
| `TemplateInstantiationV1` | Existing project ID/revision and composition digest, exact template revision and slot mapping, selected product/purpose/audience/locale/profile, evidence snapshot digest, occurrence set, required review refs and immutable context digest. |
| `ContentDependencyV1` | Scoped source key and revision/digest -> exact dependent project revision, representation/occurrence ID, manifest digest, optional private AV asset origin and exact official content revision reference from existing authority. Never reference mutable latest as historical proof. |
| `CurrentnessAssessmentV1` | Exact evaluated artifact/source digest, resolver version, checked-at and next-check-by, per-dependency currentness, reasons and derived candidate readiness. Not a grant. |
| `StaleContentReviewItemV1` | Stable affected-artifact/source-change identity, immutable previous and observed source refs, reason, first/last observation, status, existing owner/reviewer assignment and append-retained disposition history. No independent publication state. |

Source resolver response must be freshly obtained on the server and bound to the authorized scope. Never accept availability, effective time, reviewer role, currentness, source head, publication readiness, policy compatibility or claim approval from the browser. A valid object hash with a forged source reference fails. Use environment namespace; no cross-tenant or cross-project access. No customer identifiers in the new product intelligence records. Source references must be opaque, safe to display and independently resolved; raw confidential documents remain in their authoritative system.

Evidence status: `verified-current`, `unverified`, `not-yet-effective`, `expired`, `superseded`, `revoked`, `ambiguous`, `unavailable`, `scope-mismatch`. A verified-current result applies only to that exact claim, context and instant. Missing effective interval, wrong audience, unapproved language or uncertain current source is blocked. Even textually identical claim after source revision changes requires explicit evidence rebind and review; never silently replace a digest. A verified-current claim cannot certify the rest of the composition.

## 4. Institutional template registry and guided workflow

Retain the original static templates and their existing users. Add an audiovisual template revision contract that composes existing captured design scenes, approved assets and timeline presets. Initial lifecycle: `draft -> under-review -> approved -> retired` (logical, not new deployed approval states). Resolve transition authority through existing independent governance. Editing an approved definition produces a new immutable draft revision; existing projects keep their original version. Retired templates remain historical; cannot instantiate or refresh into new production until current approval is resolved. Template approval is distinct from approval of every instantiated project.

Initial candidate templates; all factual slots unresolved unless separately supplied by trusted evidence:

| Template | Purpose | Audience | Nominal plan |
|---|---|---|---|
| `institution-intro-av` | Tentaship platform introduction | Public | 6 scenes / 60 s |
| `customer-onboarding-av` | Explain participation and membership workflow | Customer | 6 scenes / 60 s |
| `cashier-training-av` | Authorized cashier workflow tutorial | Cashier | 8 scenes / up to 90 s |
| `business-onboarding-av` | Explain business participation and setup | Business | 6 scenes / 60 s |
| `b2b-explainer-av` | Explain approved business network participation | Business | 6 scenes / 60 s |
| `institution-update-av` | Approved product or policy announcement | Scoped audience | 4 scenes / 30 s |
| `commercial-campaign-av` | Approved campaign with explicit conditions | Scoped audience | 3–6 scenes / 15–60 s |
| `protection-guide-av` | Approved rights/support guidance | Public | 6 scenes / 60 s |

Durations are starter layouts, not invented speech timings. Measured narration and actual scene capacity govern final timeline; no hidden truncation/time stretching. Full HD 16:9, 9:16, 1:1 target profiles use explicitly adapted source layouts under 07B.03; no auto-cropping of legal text, QR or brand. Templates carry the existing seven zones and any additional required conditions; every mandatory slot must be present at every relevant active interval. Template applicability is the intersection of product, role, jurisdiction, channel, language, rights, feature availability and time. Incompatible combinations block with reason. No auto-substitution of another product, plan or language.

Guided mode: choose purpose -> product -> audience and locale -> inspect evidence and unresolved slots -> choose compatible template -> populate approved structured slots -> write creative copy in clearly labeled editable fields -> capture scenes -> verify occurrence coverage -> prepare narration/motion/captions -> review -> render blocked candidate -> private custody -> existing authorized draft handoff when separately eligible. Advanced mode may adjust allowed layout, visuals and motion but uses the same schema, source resolver, claim occurrence tracking and protected content checks. Mobile initially supports selection, evidence inspection, permitted edits, preview and review; no requirement to render locally on phone. Empty required fields and unresolved sources can exist in clearly marked concept drafts, but cannot be hidden or exported as verified factual production. Use the existing project creation/revision workflow, optimistic compare-and-swap and exact save receipt. Do not autosave a source refresh over concurrent user edits.

## 5. Claim binding, editorial verification and multilingual content

Deterministic checks cover closed structured values and exact approved wording, required qualifiers, selected scope, provenance, representation presence and time. They cannot establish the truth of arbitrary prose, an implied promise, an image or a voiceover merely by regex, OCR or an AI confidence score. Classify creative/manual additions as `unreviewed`; mark factual/ambiguous content for independent review. Reviewers inspect the actual artifact and the source evidence, including implicit visual claims. No automated factual guarantee.

Track every claim occurrence across visible text layers, narration script, measured caption cues, approved UI captures, character gestures with implied claims, approved QR targets and publisher title/body. The 07B.10 manifest must inventory all relevant representations, including free-text layers and speech. An omitted occurrence is not permission to bypass a source check; unresolved coverage blocks the governed handoff. Any new or altered claim needs exact source binding and review; a creative slot cannot contain unchecked price, eligibility, reward or guarantee. No unattended marketing rewrite. Required conditions cannot be hidden in a non-visible layer, omitted from a narration variant when required by the policy, or made illegible during a transition. Validate actual 07B.07 output and 07B.09 origin, not only template configuration. Keep the visibly blocked candidate mark.

Structured numeric claims use typed canonical values (currency/minor units, exact unit, applicable scope and terms); formatting is locale-specific but must preserve meaning and value. No guessing exchange rates, conversion or tax treatment. No default legal wording or default approval date. For approved translated factual wording, bind exact source-claim revision and locale-specific review evidence. Use the existing twelve preparation locales (`en ar fr es de hi bn ur sw tr zh tl`) and separate actual host/policy locale readiness. Legal metadata lookup in inspected source is four-language; do not advertise legal support or publisher parity for all twelve. Approved product copy variant does not constitute approval of translated legal conditions. Missing approved localized evidence = preparation only; no silent English fallback as if approved translation. Preserve RTL text/logo rules, font shaping, captions and source audio as defined in 07B.02–05. Independent linguistic review and platform reporting of language defects remain separate; a report is not a review grant.

Example (synthetic, not live product facts): template `customer-onboarding-av`, scope customer/en, feature claim `demo-membership-flow` at source r7, condition `demo-eligibility` at r3, destination `demo-help` at r2. Scene title and narration reference the same exact claim and required condition. If condition changes to r4, both occurrences and output become stale for new governed use. Keep r3 text and audio in historical custody. A reviewer may select a refreshed template instance, create a new source revision, regenerate/verify affected narration and caption timing, re-render, save a new asset and request independent review. No silent correction of the r3 video, no assertion of real Tentaship eligibility or deployment.

## 6. Dependency graph and currentness engine

Immutable forward dependencies are written with the exact project revision and later manifest/origin; maintain an authorized reverse index for affected-content lookup. Proposed graph edges: template revision; product and claim source revisions; legal and publication policy revisions; locale/review refs; brand/character/font/asset rights; approved destination; approved UI evidence; composition; narration/cues; renderer; confirmed AV origin; existing official revision reference. Graph is acyclic by domain and revision ordering; do not allow arbitrary graph traversal or transitive dependencies inferred by textual similarity. Explicitly link derivative and published references when authoritative handoff returns them in 07B.11; do not fabricate a published link from a local ID.

Algorithm at governed preflight: resolve current project and actor; verify exact occurrence manifest and source context digest; independently resolve each required source current head, state and effective interval with trusted server time; compare exact scope/revision/digest and required qualifier set; evaluate current template/asset/rights/policy and locale; return reason-coded assessment for exact artifact. Recheck at render start, completion, custody confirmation, review and future publisher handoff; for lengthy operations recheck at commit. If authoritative state changes during work, preserve prior evidence, block promotion for new use and invalidate affected receipts. Re-evaluation after successful publication belongs to existing authorized governance. Currentness does not replace publication-time moderation or approval.

Illustrative reason codes (closed implementation set): `PRODUCT_RELEASE_UNVERIFIED`, `CLAIM_SOURCE_MISSING`, `CLAIM_SOURCE_CHANGED`, `CLAIM_EXPIRED`, `CLAIM_REVOKED`, `CLAIM_NOT_EFFECTIVE`, `CLAIM_SCOPE_MISMATCH`, `CLAIM_SOURCE_AMBIGUOUS`, `CLAIM_SOURCE_UNAVAILABLE`, `REQUIRED_CONDITION_MISSING`, `OCCURRENCE_UNBOUND`, `OCCURRENCE_MISMATCH`, `LOCALE_REVIEW_REQUIRED`, `LEGAL_LOCALE_UNAVAILABLE`, `TEMPLATE_RETIRED`, `TEMPLATE_APPROVAL_REQUIRED`, `DESTINATION_CHANGED`, `ASSET_RIGHTS_CHANGED`, `COPY_REVIEW_STALE`, `PROJECT_REVISION_CONFLICT`, `DEPENDENCY_INDEX_INCOMPLETE`, `PUBLISHER_CAPABILITY_UNVERIFIED`. Unauthorized callers receive safe scoped errors rather than source details.

Prefer source change notifications from actual approved authority if available, using authenticated origin, monotonic source sequence/version and idempotent event key. Events are hints: re-resolve current source; never trust a webhook's new state as authoritative. Initial isolated fixture uses explicit change events and bounded reconciliation, no production scheduler activation. Persist durable checkpoint/cursor for future worker, handle duplicate/out-of-order events, retry only read/reconciliation operations with bounded backoff, and retain failure evidence. Missed event, partial index or stale cursor does not permit release: on-demand currentness check remains mandatory. No full unbounded scan or querying other users' private content; scoped pagination and bounded reverse edges. Source expiry is checked even if no change event arrives. Absence of stale flag is not proof of freshness. Use source-state uncertainty as explicit `unknown/blocked`, not falsely current. No claim of complete distributed event ordering or exactly-once delivery; effects are idempotent.

## 7. Review queue and institutional governance

Proposed TIDCS view `Content Intelligence`: Source Evidence (current/unresolved), Template Registry, Claim Inspector, Dependency Explorer, Content Review Queue and Impact Summary. Read models only; integrate existing Platform Control Console/workspace authorization; do not expose to ordinary business, customer or cashier roles. Re-resolve current role at all reads and mutations; no impersonation bypass; source-owner permission distinct from author/reviewer permission. Record source authority resolution, exact change, impacted artifact identifiers and reviewer decision in existing audit infrastructure. Do not expose proprietary source material, raw prompts, private media URLs or secrets in notifications.

| Queue state | Meaning |
|---|---|
| `open` | Dependency issue detected; existing artifact remains historically immutable. |
| `triaged` | Authorized staff assessed impact/priority, not approval. |
| `remediation-in-progress` | New revision or authorized disposition being prepared. |
| `resolved` | Exact recorded authorized disposition verified; new production still needs independent approvals. |
| `superseded` | More recent source issue links to earlier issue; audit retained. |

Use deterministic dedupe key scoped to exact source change and affected immutable artifact, preserve earlier issues and timestamps. Repeated events update observation metadata only. If source flips back, do not auto-close existing issue or reapprove content. Authorized resolutions: revalidate exact evidence under current scope; prepare revised copy/production; keep historical concept; refer to existing publisher for distribution decision; escalate to appropriate policy/release owner. Acknowledging a warning is not a waiver. No auto-edit, takedown, hide, withdraw, archive, republish or price update of published material; existing authorized publisher determines disposition in its own workflow. No automatic customer/business notifications. Notifications may later be integrated via approved existing platform notification infrastructure; in this block use private internal review-item creation only. Record who/when/reason/source refs, no fabricated SLA or legal deadline. Prioritize by policy-defined impact (legal, privacy, eligibility, price, security, broken destination) rather than unvalidated AI score.

## 8. Resource, trust and privacy limits

Candidate engineering limits below require runtime and storage validation. Inherit stricter predecessor caps, especially 24 scenes, 120 s, 30 fps, 256 mapped cues and render/custody manifest/component budgets. If new metadata cannot fit inherited sealed manifest limits, block and explicitly revise contract before implementation; never truncate dependency records or loosen earlier limits by implication.

| Parameter | Proposed initial bound |
|---|---:|
| Approved template definitions in first fixture catalogue | 8 |
| Slots per template revision | 64 |
| Distinct claim evidence entries per production | 64 |
| Claim occurrences per production | 256 |
| Total distinct dependency edges per production revision | 512 |
| Canonical product-intelligence submanifest | 128 KiB, within inherited aggregate caps |
| Product knowledge source families | Closed allowlist, no arbitrary connectors |
| Dependency lookup page | 50 items |
| Reconciliation batch | 100 edges, cursor-based |
| Active reconciliation per isolated scope | 1 |
| Default freshness lease candidate | 5 minutes or shorter source expiry; not authorization cache |
| External provider calls / expenditure | 0 / $0 |

Freshness lease applies only to presentation of a previously inspected status, never to trust at commit, role checks or release. Server time and authoritative source status govern decisions. Define a maximum total query duration and row/byte budgets when adapter interfaces are implemented; fail closed if bounds not enforceable. Per-institution aggregate index/queue capacity and retention must be explicitly configured, not unlimited; index incomplete flag blocks affected currentness certification. No unauthorized content retention/deletion, no disclosure to AI, no write to source systems, no public media delivery. No secrets in manifest or log. Mock AI creative suggestions from 07B.08 remain untrusted, cannot mint claim evidence or approval. Real external access, provider selection, fees and data transfer remain withheld.

## 9. Implementation and integration sequence

Proposed implementation locations, not deployed modules or an instruction to mutate the existing host now. A: pure `src/02-catalogue/claim-evidence.ts` closed contracts, canonical digests, scope/effective-time validation, synthetic evidence ports. B: `src/03-design/av-templates.ts` versioned template contract, slot/zone and profile validation, non-destructive project instantiation. C: `src/11-production/av-claim-bindings.ts` occurrence coverage, deterministic checks, source/review requirements and additive render-manifest binding. D: `src/08-persistence/av-dependencies.ts` scoped append-retained graph, currentness evaluator and idempotent review item port; candidate schema only after reviewing existing migration journal, authority mapping, source services and transaction requirements. No guessed migration number or shared DB write. E: isolated `integration/host-product-intelligence/` read-only source adapters, authorization, transactional revision/edge commit and reconciliation tests, with no real source activation. F: `preview/av/product-intelligence-workspace.mjs` guided template selection, source inspector and review queue; same validated contract for advanced editing; native mount only after explicit gate. G: `tests/av-template-*.test.mjs`, `tests/av-claim-*.test.mjs`, `tests/av-dependency-*.test.mjs`, fixture-based integration and browser checks. H: bind 07B.07 and 07B.09 exact origin; 07B.11 must consume currentness and independent review evidence through existing official authority, not create a new publisher. Inspect actual imports/build/runtime boundaries before creating files. Preserve earlier packages, verified receipts and old static template functionality.

Atomicity: existing project revision creation and associated dependency evidence must commit consistently or remain in an explicit incomplete state that cannot be used for governed production. If cross-service commit is necessary, record pending state and reconcile under renewed scope, never falsely claim a complete reverse index. Use compare-and-swap on expected revision, exact idempotency keys with payload conflict rejection, and immutable prior evidence. No migration or API endpoint is authorized merely by this proposed sequence.

## 10. Mandatory acceptance gates (proposed, not executed)

| Gate | Required evidence |
|---|---|
| PI-01 | Existing six static templates, concept rendering, product metadata proposal and campaign planning regressions pass unchanged. |
| PI-02 | Installed schema, arbitrary evidence string and client availability claim cannot establish release. Product proposal still forced unverified. |
| PI-03 | Closed template and claim schemas reject malformed/unknown/oversized inputs, duplicate keys and unstable canonicalization; exact digest reproducibility across runtimes. |
| PI-04 | Template revision/approval resolved independently; retired, forged or incompatible template rejected for new production; earlier revision remains intact. |
| PI-05 | Eight synthetic templates instantiate via existing project authority with all mandatory zones, explicit locale/profile and no hidden defaults. |
| PI-06 | Required source, qualifier, approved destination and UI evidence present; missing/expired/ambiguous or out-of-scope evidence fails closed. |
| PI-07 | Current source values and exact localized wording map to claim occurrences; price/minor unit, currency, eligibility and jurisdiction mismatch rejected. |
| PI-08 | Arbitrary creative text, implied visual claims and uncatalogued speech require independent review, not false automated accuracy. |
| PI-09 | Mandatory conditions cannot disappear from text, narration, captions or relevant active visual intervals; protect through motion/transitions and all output profiles. |
| PI-10 | Twelve preparation locales handled without claiming publisher/legal parity; missing approved translation blocked; RTL and complex-script rendering validated. |
| PI-11 | Copy reviewer distinct and currently authorized; old source or variant digest, unreviewed copy and forged approval rejected. |
| PI-12 | Exact immutable template/source/occurrence dependencies present in saved project revision, render manifest and AV origin; digest tampering or missing edge blocks. |
| PI-13 | Source revision, effective-time expiry, rights, destination, policy and template changes flag exact affected artifacts, not unrelated ones. |
| PI-14 | Textually identical new source revision still requires explicit rebind; source changes during render/intake/review block governed advancement. |
| PI-15 | Duplicate, delayed, out-of-order and missed events reconciled with authoritative source read; incomplete/stale index cannot give false currentness. |
| PI-16 | Concurrent project edits and template refresh reject stale expected revisions; no overwrite of original scene, audio or media. |
| PI-17 | Foreign project, unauthorized role, impersonation, revoked authority and cross-environment references denied at every route; no metadata leak. |
| PI-18 | Review queue deduplication, traceable assignment, audited disposition, retained history and failure recovery demonstrated. |
| PI-19 | Archived/stale AV output remains inspectable only within 07B.09 authorized historical rules; blocked as new production input. |
| PI-20 | Source changes after simulated publication flag review only; no mutation, deletion, retraction, public notification or republish of existing official content. |
| PI-21 | Both UI modes use same validator; mobile, keyboard, contrast and accessible evidence/reason presentation tested; no false claim of phone rendering. |
| PI-22 | Bounds enforced for graph, slot, cue, manifest, pagination and work queue; interrupted work resumes safely; no unchecked truncation. |
| PI-23 | No external requests, AI provider activation, paid calls, real customer data or unauthorized source writes; synthetic mode cannot escape isolated boundary. |
| PI-24 | End-to-end reference fixture: current claim -> approved template candidate -> measured narration -> animated/rendered private candidate -> source change -> review flag -> revised artifact; old bytes retained, all candidate flags blocked, exact audit and clean host recovery. |

The gates are additional to all preceding acceptance requirements. Real Windows native browser, actual approved product/release evidence, institutional artwork, locale and host publisher capability tests remain mandatory. Synthetic pass cannot establish legal approval, production release, content accuracy across arbitrary prose, moderation or commercial readiness.

## 11. Self-review, decisions and handoff

Review: existing proposed products and static template library are preserved; unverified metadata cannot become authority. Explicit source scope and exact version bind claim occurrences to media lineage. Manual/AI creative content stays subject to human review. Separate product truth, linguistic quality, template approval, content screening, custody and publication. Source change is non-destructive; currentness checks do not depend on perfect event delivery. Bounds inherit predecessor manifest and timing limits, and source outage cannot be mistaken for approval. No source re-read is claimed for the live host; only the local candidate and architecture files were inspected.

Decisions selected for initial design without specific owner limit selection: eight template candidates, structured claim evidence plus exact wording, one scoped product context per production, explicit occurrence coverage, conservative invalidation on any source revision change, event-hint plus bounded reconciliation, internal review-only queue, no automatic semantic certification and no published-content mutation. Multi-product campaigns, personalized loyalty promotions, unrestricted knowledge ingestion/RAG, automated legal interpretation, real external AI generation, new publication channels and commercialization remain deferred. Proposed authority mapping, actual release evidence, localized source availability, policy applicability, retention, aggregate capacity, independent claim review ownership and event transport require approval and validation. No new runtime, database, external generation or production change was performed.

**Progress:** 07B.01–07B.10 architecture specifications prepared (10/12; 83.3%). Software implementation and acceptance pending, including RC3H1-C supervised final and combined browser acceptance. Candidate flags remain `publicationBlocked=true`, `providerAuthorized=false`, `releaseReady=false`. Next: **GROUP-07B.11 — Existing Governed Publishing Integration Architecture**, preserving draft-only handoff, existing moderation/review authority, and exact output/source verification. Then 07B.12 combined acceptance.
