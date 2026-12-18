# TIDCS — GROUP-08C-ARCH-01
## Final Host Integration and Controlled Release Architecture

Institution: INFINICUS LLC
Project: Tentaship Institutional Digital Content Studio (TIDCS)
Host: Tentaship / `katohuzairu122-png/echogrid-feedback-app`
Date: 2026-12-17
Status: ARCHITECTURE COMPLETE — IMPLEMENTATION, HOST ACCEPTANCE AND RELEASE PENDING
Predecessors: GROUP-07B.12, GROUP-08A-ARCH-01, GROUP-08B-ARCH-01
Scope: A6 final integration design; A7 activation remains separately authorized.

## 1. Purpose, source reconciliation and boundary

This contract closes the architecture preparation sequence, not the software programme. It specifies how to reconcile, package, integrate, qualify, release and recover TIDCS within the existing Tentaship host without replacing its authority, publishing, customer, loyalty, business, billing, B2B or media infrastructure. The current task is documentation only; it creates no branch, pull request, migration, deployment, credentials, grant, external request or publication.

Sources inspected in the mounted working directory: GROUP-07B.12 (including the consolidated predecessor gate register), GROUP-08A-ARCH-01, GROUP-08B-ARCH-01; the supervised H1C archive manifest, documented start procedure, runner, native recovery documentation, package verifier, migration generator, historical host preflight and host integration documentation, and native audio gateway policy. Independently computed the ZIP SHA-256, checked ZIP CRC readability and compared all 556 manifest entries to archived bytes. All matched. These integrity checks do not run any application or verify a live host. The archive reports 446 passed/0 failed standalone tests; those tests were not rerun. Current manifest says `status=CANDIDATE`, `hostAcceptance=false`, `releaseReady=false`, `publicationBlocked=true`; recorded prior server API acceptance is 400 tests on 180 formal migrations. Exact historical source commit: `050d269a414fd70acb62f992273234fe847c555b`. The live target HEAD, deployed service versions, actual migration ledger, runtime flags and storage bindings have NOT been inspected in this operation. Do not infer them from repository summaries or the old rehearsal. The user has not supplied a newer complete H1C acceptance receipt in the present chain.

The known interrupted native retry03 preserved its 181-entry isolated ledger and one confirmed narration asset, but lacks a complete final Studio receipt. Its custody-path observations are useful evidence, not a substitute for supervised final acceptance. Preserve all prior receipts, private test evidence, database and backups. The exact interruption cause is not established. P0 remains the first workstation task. Do not restart accepted work without a reason or repeat already proven gates merely for cosmetic completion; any gate affected by new code, policy, environment or build must nevertheless be rerun.

### Integration principles

- Existing host identity, authorization, official publisher, data stores, media policy and product sources remain authoritative. The standalone TIDCS package and proposed `tidcs:*` names do not grant runtime authority. Native H1C requires current host `network:author` authorization and scoped routes; separate review and publication checks remain mandatory.
- Maintain the accepted raster, copy, campaign, attachment and narration workflows and legacy concept renderer. The local HD renderer remains independently usable without external AI. Existing voice provenance, verified captions and source timing remain authoritative.
- No new shared schema, network destination, provider, privilege, public storage, live expenditure or external publication by default. Architecture-level AV-D01–D12 direction is not operational approval. OPS-D01–D08 and SEC-D01–D12 remain proposed until ratified separately. Neither an A6 receipt nor an architecture acknowledgement can authorize A7.
- The historical `integration/STAGING-GATE.md` prohibits a default staging push and specifies no PR. Preserve the isolated package workflow. Do not create a remote branch or PR or assume a later integration method without a separate Owner decision that explicitly supersedes the historical restriction for the exact target. No direct push by default either.

## 2. Acceptance hierarchy and critical path

| Level | Required exit evidence | Present scope |
|---|---|---|
| A0 | Architecture package and traceability | Written specifications complete, policy decisions open |
| P0 (precondition) | Supervised H1C final receipt and combined native publisher/narration regression | Pending |
| A1 | 07B additive standalone implementation, build/typecheck/tests and reproducible package | Pending |
| A2 | Real isolated subsystem integration, actual decoder/custody and fault evidence | Pending |
| A3 | Actual native host browser/API combined 07B acceptance | Pending |
| A4 | 32 operational requirements, measured targets, operator and recovery evidence | Pending |
| A5 | 40 security/governance requirements and independent approval | Pending |
| A6 | Final reconciled target, release artifact, migration rehearsal, regression, rollback and decision evidence | Pending |
| A7 | Separate scoped Owner release authorization and production controls | NOT AUTHORIZED |

Dependencies: P0 -> A1 (isolated preparation may precede P0 only if separately authorized and no native integration) -> A2 -> A3 -> A4/A5 -> A6 -> explicit A7. A4 and A5 can share evidence but both must close. The twelve 07B blocks follow the dependency order established in 07B.12. A6 begins with a fresh read-only target comparison; if it reveals material drift, requalify affected A1–A5 before A6 closure. A6 does not automatically open traffic, grant roles, activate providers or publish. A7 is a future distinct operation; keep its record absent until actually approved.

The consolidated required gate count is 227 (07B, including 26 combined) + 32 (08A) + 40 (08B) = 299 inherited requirements. This document adds 30 integration/release-readiness gates, producing 329 specified requirements. Not 329 executable tests; many require multiple test cases or manual independent evidence. P0 acceptance is separately required, not added to these counts. A6 acceptance covers candidate readiness under disabled live publication, and is not a production deployment report. A7 execution and post-deployment observations are separate records, not fabricated A6 results.

## 3. Host reconciliation and integration contract

Create a new immutable target inventory before editing, via read-only inspection of the explicitly selected checkout and authorized environment metadata. Record repository identity, commit SHA, clean status or exact approved patch set, target branch/environment ID, package lock digest, build/dependency versions, route registrations, migration journal tags and file hashes, actual ledger and schema signatures, feature configuration schema (no secret values), role resolution, media storage and moderation capability, host supported locales, UI anchors and existing open-work conflicts. Owner reviews intended target; a stale baseline cannot be made current by resetting a user's worktree. Preserve a dirty checkout and report conflicts. Use a separate local copy with an allowlist and before/after hash inventory. Source inspection of the historical pinned commit is not verification of the latest host.

| Host surface | Existing integration anchor or source evidence | Required reconciliation |
|---|---|---|
| API / web | historical `apps/api`, `apps/web` workspace; `scripts/host-preflight.mjs` checks root/package/role/brand/journal paths | Inspect actual packages, route collisions, package/deployment runtime, cross-origin policy, server/client boundaries |
| Host authority | historical `network-authority.ts`, `network-moderation.routes.ts`, role middleware; native current `network:author` | Effective capability map, independent review/publish grants, inactive/revoked/foreign deny, no broad platform admin bypass |
| Studio routes | `integration/host-*` overlays and `prepare-rc3h1b.mjs`, `prepare-rc3h1c-studio.mjs` | Retain accepted handlers, verify actual registration and flags, closed path/method allowlist, no generic proxy |
| Official composer | `integration/host-draft`, copy review and host full publisher candidates | Reuse existing save/submit/publish decisions; no second composer authority; require exact reviewed content and actual draft ID/revision |
| Native audio | `integration/host-audio-library/gateway-policy.ts`, `integration/host-server-audio` | Preserve bounded audio path, exact provenance, source currentness and confirmed custody; no widening existing audio limits to support video |
| Media | existing private media, attachment API and provenance candidates | Maintain existing raster constraints, implement separate reviewed compatible AV contract through existing MEDIA; actual moderation capability required |
| DB | historical PostgreSQL/Drizzle host, `apps/api/drizzle/meta/_journal.json` | Verify target dialect/runner, ledger, constraints, migrations and collisions; allocate numbers only after reconciliation |
| Brand/UI | historical brand mark and CSS anchors; 07B protected layers | Inspect actual current brand; bind approved assets, accessibility and locale behavior, no alternate institutional identity |
| Execution | historical workstation scripts and existing host deployment workflow | Separate workstation/worker/host roles; verify actual build and approved target; no production secrets copied |

Design a per-file integration change register: path, source hash, expected original hash, new hash, additive/modified classification, requirement IDs, affected services, review and regression scope. Anchors must match uniquely; ambiguity, unexpected content, symlinks/path escapes and generated-file conflicts block. Changes to host configuration, role catalogs, migration snapshots, and lockfiles require specific review. Do not copy a preview server as a public production API. Native routes use actual current host middleware, actor resolution, no-store responses where private, validated payload bounds and response cancellation. Large AV transfers use bounded segments as defined by 07B.09; do not buffer 200 MiB through the existing audio/raster endpoint. Actual platform transport limits remain to be verified.

Preserve intended 07B presentation profiles, 22,050 integer ticks/sec, 30 fps, 735 samples/frame, exact source intervals, no hidden retiming, protected institutional content and independent output verification. Keep old silent renderer and original caption export contracts. Any API/schema evolution is explicit, versioned and tested for old and new clients; no silent fallback to a more permissive path.

## 4. Package and environment release topology

Proposed sequence of artifacts (filenames for future implementation, not files created here):

| Candidate | Purpose | Scope |
|---|---|---|
| Current H1C supervised ZIP | Accepted recovery procedure candidate | Historical isolated host only |
| `TIDCS-07B-<revision>-CANDIDATE.zip` | Additive standalone code and source/test manifests | A1/A2; no shared writes |
| `TIDCS-07B-<revision>-HOST-REHEARSAL.zip` | Explicit host overlay, exact diff, migration plan and native acceptance runner | A3, isolated target only |
| `TIDCS-08C-<revision>-RELEASE-CANDIDATE.zip` | Reconciled target, reproducible build, release evidence, recovery plan | A6, still publication blocked |
| A7 approved artifact identity | Exact tested build(s), deployment manifest, approved window, activation scope | Only after separate written authorization |

Each package has a manifest with complete relative file inventory and SHA-256, unique candidate ID, source and dependency identities, build provenance, base host identity, required capabilities and flags, migration plan and checksums, evidence index, SBOM and rights/third-party notices, runtime/toolchain requirements, explicit install/recovery procedures, `publicationBlocked=true`, `providerAuthorized=false`, `releaseReady=false` unless separately warranted by a scoped approved decision in the appropriate authority. Candidate labels cannot set these booleans authoritatively. Do not include real environment files, production media, tokens, account data or secrets. Verify full file set, duplicate archive entries, path traversal, symlinks, zip size and extracted count/size limits before extraction. Independently review source/toolchain provenance; SHA-256 alone proves matching bytes, not trust in the producer. Pin dependencies and executable digests. Rebuild and compare with reviewed output; where binary builds are nondeterministic, verify actual versioned build provenance and artifact digests and explain differences. Do not promote an untested rebuild. Retain historical packages without overwriting them.

| Environment | Data and controls |
|---|---|
| Standalone development | Local synthetic data, no production credentials, mock AI only |
| Isolated native rehearsal | Separate host root, loopback services and disposable database/storage, scoped synthetic roles, no live publish |
| Shared staging (future) | Separate approval, distinct DB/storage/secrets/accounts; staging-only flags; sanitized fixtures; explicit actual deployment method |
| Production (future A7) | Exact approved artifact and environment, approved migration/rollback, authorized operators and runtime permissions |

Environment identity must be proven from effective bindings, not a display label. No inherited production credentials. Enforce environment-scoped keys, least privilege, server-side flags, restricted network egress and explicit approved origin policies. Staging is not a substitute for isolated acceptance; any shared staging execution requires separate authorization. A preview, local mock, or feature flag with a disabled UI is not evidence that routes are securely inaccessible. Test direct APIs and alternative clients.

## 5. Migration and storage integration strategy

Historical H1C source records `0180_tidcs_narration_assets` as a candidate, unnumbered source schema hash `0ef78fb3be9151acc425c2edf8dee09d4e94ef1dc7480ed8a897c4272a0902cb`, 180 prior formal migrations and a 181-entry isolated rehearsal. Do not copy the candidate ordinal into an unrelated current host. The number and checksum are historical evidence, not proof it has been deployed. Do not blindly reapply or renumber an already committed migration. Read the actual journal and ledger (including drift, partial applies, schema signatures, constraints and existing names), identify whether an equivalent change exists, and author a reviewed reconciliation plan. Divergent history, equivalent-but-different schemas or unrecognized ledger entries require manual reconciliation before new migrations. Never edit previously applied migrations or falsify journal/receipt contents to obtain a pass.

Future changes: use additive expand -> compatible code -> controlled backfill (only if actually needed) -> verify -> separate authorized contraction if justified. Existing projects, revision lineage, audio custody, media jobs, drafts and permissions remain readable by compatible rollback versions. New tables/columns/indexes are chosen only after comparing actual host schema. Constraints, uniqueness/idempotency, foreign keys and concurrency assumptions must be demonstrated in the real disposable DB. Scope new rows and byte custody to authoritative project and actor. Test transaction abort, duplicate operation, failure after object write, response loss, interrupted migration, existing row backfill, stale revision and reconciliation. Do not automatically retry uncertain commits. Account for DB/object-store operations separately; they are not one atomic distributed transaction.

Rehearse fresh migration history and a representative sanitized upgrade copy at approved source and destination versions. Verify schema/ledger snapshots, existing record counts and invariant queries, compatibility with prior runtime and ability to recover. Test lock duration, write amplification and resource use against approved 08A targets; no guessed production timings. Create verified backups and restore them to an isolated destination; prove that the recovery is usable, not merely that a backup exists. Document data-loss risk, RPO/RTO and independent restore evidence. Values remain subject to OPS-D04/SEC-D05 ratification. Real DB migration is not authorized by this plan. Keep prior isolated databases and evidence; no destructive reset to make a retry pass. No restoration over a live environment without explicit incident/restore authorization and reconciliation of writes since backup.

## 6. Native acceptance and host regression

P0 first: use the existing verified archive and exact documented supervised workflow on the stopped owner-controlled isolated host `D:/TIDCS-HOST-RC3`. Prior native recovery retained backups/overlay and private rehearsal directories. Stop only proven owned processes; do not delete unknown backups or broadly terminate Node, Next, browser or Docker processes. Do not rerun during this architecture activity. When authorized on the workstation, verify ZIP, manifest and focused interruption tests, invoke the existing recovery script with `--restore-stopped-isolated-host`, then the supervised runner. Its actual source guards exact database `tidcs_rc3h1c_studio_retry04`, loopback DB binding `127.0.0.1:55432`, empty DB, prior receipt and H1B verification; it isolates environment files and restores them on exit. The start document's older retry03 instructions are superseded by its final supervised note and actual runner. If retry04 is nonempty or interrupted, preserve it and use only a separately approved fresh candidate; do not reset it. A zero exit without verified trace checkpoints, final receipt and resource/source/build/env cleanup is not acceptance. H1C combined publisher/narration regression must be executed against the correct 181-entry historical chain before Group 07B native work. No owner laptop assumed connected here.

Later A3 and A6: run actual native web/API with scoped fixtures, supported browsers and devices as approved in OPS-D01. Validate the six-scene 60-second reference production, alternate formats, 120-second limit, complex scripts/RTL, source-bound claims, actual output decoding, private segment intake, independent verifier, rights, review, actual compatible AV attachment and draft handoff. Use existing MEDIA route and job authority; synthetic moderation does not establish live readiness. If current MEDIA contract remains raster-only for this integration, block full AV publishing integration; no fake attachment success or alternate public path. The initial production scope cannot silently contract to a raster-only scope while claiming Group 07B passed.

Cross-host non-regression matrix (actual available journeys and role grants discovered on target; synthetic fixtures only): public landing/navigation, account sign-in and session renewal, business registration and workspace, customer membership and loyalty card, cashier branch-scoped purchase/redemption authority, business management, B2B access/directory and messaging, Community, localization and mobile/PWA, billing/entitlement read-only assertions, platform console/permission checks, existing official publisher/draft/review/media and audit. These are selected regression risk surfaces, not assertions of current live implementation or new feature approvals. Avoid real purchases, real customer changes, notifications to actual users, external charges, public posts or real data. Test denied API attempts for inactive/foreign roles, invalid origin, disabled route, unknown IDs, forged receipts, stale revisions and revoked authority; prove no side effects in durable state. Run impacted host suite (lint/typecheck/build/tests, migration/schema validation and browser regressions) plus existing relevant package suites. Record exclusions and require review; no required skip counts as PASS. A material change to target head, config, build, schema, role catalog or media contracts invalidates affected results. Rerun appropriate tests and link evidence; do not merely copy prior test counts.

## 7. Feature controls and authorized release choreography

Use actual host configuration and discover existing supported flags. Historic `TIDCS_DRAFT_HANDOFF_WEB_ENABLED` is a specific existing integration flag; do not assume a new proposed flag is implemented or enabled. Define a capability matrix for Studio entry, guided authoring, renderer supervision, audio/AV custody, product intelligence, draft handoff, attachment, and publication eligibility. Registry names and semantics must be approved in the target mapping before code. Default deny for absent/malformed flag, unknown environment, unavailable policy, revoked role or unverified source. Enforce flags on server and worker, not merely in navigation. Separate authoring, rendering, intake and handoff controls from host publication authority. Existing publisher operation is never authorized by a TIDCS flag alone. Keep external AI calls, provider credentials and paid usage disabled; authorized spend remains $0. Emergency disable stops new work while allowing narrowly authorized safe reconciliation/cleanup; do not drop committed receipts or reservations. Audit every config change with scope, actor, reason, old/new value references and expiry if applicable.

A6 controlled rehearsal: (1) read-only target inventory and scope approval; (2) verify exact candidate and predecessor evidence; (3) qualify migration and compatibility on fresh isolated copies; (4) rehearse actual deployment build, private preview and regression with all live publication blocked; (5) prove rollback, fault reconciliation and resource cleanup; (6) independent A6 review and scope-limited readiness receipt. If target or configuration changes, update diff and rerun affected gates. No merge, push, deployment, provider activation or publication occurs by implication.

A7 future separate operation, subject to explicit approval: exact repository commit/artifact digest, approved environment identity, migration plan, pre-change backups and verified restore, maintenance window/timezone, named operators and approvers, expected service versions, feature cohorts, monitoring thresholds and rollback triggers, expiry/revocation scope. Recheck these immediately before applying. Use the Owner-approved integration method (not presumed PR, direct push or staging). Promote exact verified artifacts. Keep new Studio capabilities disabled until migration/readback and service smoke tests prove compatible. Activate only a small approved staff cohort if separately approved, then expand only after observed metrics and review. Publication-grade authorization and moderation require independent evidence, not inferred from rollout. If staging/production execution is unapproved, stop after readiness dossier. No external or actual publishing test in production without exact separate permission. No automatic release based on test counts or clock.

## 8. Observability, rollback and incident controls

Before any future change capture a baseline of error rates, latency, permission denials, job queues, storage/DB limits, artifact/service identifiers and applicable business invariants, without logging secrets or personal content. Record alert thresholds approved under OPS-D02/D03/D06/D07 and SEC-D11; use measured isolated results to propose them. No invented live SLA. Track actual release and feature states, not an optimistic progress percentage. Readiness view links to immutable evidence, open incidents and decision IDs. Do not expose private media, customer data, access tokens, prompts or raw environment content in dashboard, telemetry or Drive. Independent operator verifies monitoring access and privacy.

| Trigger | Required response |
|---|---|
| Any unauthorized access, public disclosure, publication or external charge | Stop affected capability immediately under approved incident authority; preserve evidence, contain, escalate S1, assess actual exposure; no automatic resume |
| Migration mismatch, broken compatibility, integrity failure | Block activation; stop further writes if authorized; preserve state; reconcile before selecting recovery path |
| Required regression fails or approved performance threshold exceeded | Halt expansion; assess blast radius; restore compatible prior code/config if safe |
| Render/worker crash, orphaned object, uncertain commit | Stop new operations as needed; preserve exact logs, object/DB references and reservations; reconcile, do not blindly retry |
| Revocation or changed product/policy evidence | Deny affected new operations, mark eligible content stale and refer to existing reviewer/publisher authority |

Rollback preference: disable new entry points and stop new jobs, reconcile in-flight work, revert approved feature configuration, deploy known compatible previously verified artifact where authorized, verify DB/object consistency and existing host functionality. Preserve valid confirmed media and drafts. Do not automatically drop new tables or rollback a migration after writes. Restore only through approved incident process, using tested restore and assessment of new writes, retention and legal holds. Forward repair may be safer than destructive DB rollback; decision requires documented authority. Recheck effective flags, current roles, private storage, ledger, existing customer/business workflows and error rates. Record before/after versions, timestamps, affected records, evidence and independent resume decision. A rollback drill must include code/flag rollback and data recovery in isolated rehearsal. A failed rollback or unknown state is a release blocker; emergency action cannot grant authority to publish or spend.

## 9. Decision register and release dossier

All decisions below are proposed, not approvals. They supplement the 8 OPS and 12 SEC decisions. Any A7 authorization must refer to the exact approved version and target, not a generic 'Proceed'.

| Reference | Decision required |
|---|---|
| INT-D01 | Select target host commit and environment, authorize integration scope and delivery method; reconcile historical no-PR/no-default-push rule. |
| INT-D02 | Ratify integration file/route/role map, dependencies and compatibility/versioning plan. |
| INT-D03 | Approve actual migration numbering, additive/backfill strategy, data/storage boundaries, recovery and restore verification. |
| INT-D04 | Approve supported release artifact, runtime build/toolchain and distribution/installation procedure. |
| INT-D05 | Approve capability flags, initial staff cohort, staged activation scope and emergency-disable authority. |
| INT-D06 | Approve regression matrix, accepted scope, independent reviewers and evidence completeness criteria. |
| INT-D07 | Approve monitoring thresholds, maintenance window, incident ownership, rollback and resume authority. |
| INT-D08 | Separately approve A7 target, exact digests, release window and scope; external providers/spend/publication remain independent approvals. |

INT-D01–07 scope A6; INT-D08 is the future A7 authorization, not required to exist for a blocked-release A6 candidate. Document ratified decisions, residual risk and expiry. Unresolved mandatory safety gates cannot be waived as passed. Defer nonessential optional work only with explicit scoped decision and do not claim untested functionality. Dossier: target inventory; source-diff review; artifact manifests/SBOM; migration/recovery proof; 07B/08A/08B gate evidence and accepted P0 chain; A6 gate register; role/capability matrix; actual MEDIA capability and moderation readiness boundaries; test/build/operational/security reports; decisions; runbook; incident/rollback plan; separate A7 approval form. No real credentials or sensitive artifacts in Drive architecture documents. Store restricted native evidence in approved private location. Use Drive Validation and Governance for sanitized reports, Current Development for candidate packages, Historical Packages for preserved superseded artifacts.

## 10. Mandatory final integration acceptance gates

Each `08C-INT-*` ID is additional to inherited 299 requirements. All are NOT_RUN; A6 closure requires independently verified evidence for all, not the future live A7 operation. Testing A7 guards is permitted only in isolated fixtures; actual activation is prohibited here. A6 can establish readiness to seek A7, not permission to execute. No mock for real native capability, genuine rights or actual moderation evidence where required.

| ID | Acceptance requirement | Required evidence |
|---|---|---|
| 08C-INT-01 | P0 H1C supervised final receipt and combined native regression | Exact predecessor receipts, 181 historical ledger proof, cleanup and independent readback |
| 08C-INT-02 | All inherited A1–A5 gates reconciled | Complete 299-ID register, source/config binding and approved applicable decisions |
| 08C-INT-03 | Target identity and scope verified | Explicit approved target inventory, actual HEAD and clean or reviewed diff, environment identity |
| 08C-INT-04 | Preserve source and accepted lineage | Allowlisted separate copy, before/after hashes, drift/conflict negative tests |
| 08C-INT-05 | Dependency/route/schema collision review | Actual target inspection, exact source anchor matches, reviewed integration map |
| 08C-INT-06 | Reuse host authorization and governance | Native effective role tests; no duplicate authority or broad privilege; actual reviewer and publisher boundaries |
| 08C-INT-07 | Complete candidate inventory and source provenance | Independently verified archive hashes, safe extraction negative fixtures, no secrets |
| 08C-INT-08 | Reproducible build/toolchain identity | Locked dependencies, SBOM and actual build/typecheck/lint, reviewed output digest |
| 08C-INT-09 | Distinct environment binding and traffic isolation | Effective DB/storage/service identity checks, denied wrong-target and external traffic |
| 08C-INT-10 | Safe additive migration design | Actual journal/ledger/schema comparison, approved numbering/checksums, no altered applied history |
| 08C-INT-11 | Fresh isolated migration successful | Actual empty DB migration and independent schema/ledger inspection |
| 08C-INT-12 | Representative upgrade and compatibility | Sanitized upgrade rehearsal, before/after data invariants and prior-client compatibility |
| 08C-INT-13 | Failure and uncertain commit recovery | Injected migration/custody failure, correct durable state and no duplicate or destructive retry |
| 08C-INT-14 | Backups and restoration qualified | Verified isolated DB/object restore, policy checks, measured recovery and approved objectives |
| 08C-INT-15 | Native Studio production journey | Actual A3 reference render, captions, sound, private custody, review and source-bound provenance |
| 08C-INT-16 | MEDIA compatibility and independent review | Actual private compatible AV attachment with existing moderation controls; no mock approval |
| 08C-INT-17 | Legacy TIDCS regression | Accepted silent renderer, narration, copy and raster flows preserved on candidate |
| 08C-INT-18 | Adjacent host regression | Actual impacted repository/browser suite, scoped customer/business/cashier/B2B/community/console fixtures |
| 08C-INT-19 | Locale/mobile/accessibility compatibility | Actual supported locale inventory, approved browser/device runs and keyboard/RTL evidence |
| 08C-INT-20 | Feature disable and scoped enable fail closed | Direct API negative checks, role and flag precedence, invalid environment and missing policy |
| 08C-INT-21 | Revocation, stale sources and denied operations | Actual denied side effects, immutable evidence, proper reconciliation |
| 08C-INT-22 | No external provider, spend or publishing by default | Network and durable state assertions, mock-only AI, $0, publication controls |
| 08C-INT-23 | Release manifest and deployment procedure rehearsal | Exact isolated build/deploy rehearsal, service version readback, documented method and command review |
| 08C-INT-24 | Monitoring and privacy | Approved thresholds, redacted logs, scoped diagnostic access and synthetic alert drills |
| 08C-INT-25 | Rollback of compatible code/config | Isolated rollback drill, prior artifact, in-flight work handling and old workflow verification |
| 08C-INT-26 | Incident escalation, data recovery and resume control | Failure drill, decision owner, restore/reconcile evidence, no automatic resumption |
| 08C-INT-27 | Final receipt and cleanup | Resource exit, source/build/env restored, reconciled DB/object reservations, no orphaned processes |
| 08C-INT-28 | Independent release readiness review | Full dossier, applicable INT-D01–07/OPS/SEC approval refs, verified gate evidence, unresolved blockers absent |
| 08C-INT-29 | A7 authorization boundary verified | Denied fixture activation without exact authority, wrong artifact/target/expired approval rejection; no real activation |
| 08C-INT-30 | Evidence integrity and scope closure | Exact 329-ID coverage, digest validation, immutable correction links, separate A6 status and A7 not authorized |

## 11. Evidence contract and controlled closure

Proposed machine-readable A6 receipt (NOT a result):

```json
{
  "format": "tidcs-08c-integration-evidence-v1",
  "runId": null,
  "candidateDigest": null,
  "targetHostCommit": null,
  "targetEnvironmentId": null,
  "targetInventoryDigest": null,
  "sourceManifestDigest": null,
  "buildArtifactDigests": [],
  "migrationPlanDigest": null,
  "migrationLedgerDigest": null,
  "effectiveAuthorityMapDigest": null,
  "effectiveFeatureConfigDigest": null,
  "predecessorReceiptDigests": [],
  "decisionRefs": [],
  "gateResults": [],
  "rollbackEvidenceRefs": [],
  "cleanupEvidenceRef": null,
  "independentReviewerRef": null,
  "unresolvedBlockers": [],
  "a6Status": "NOT_RUN",
  "a7AuthorizationRef": null,
  "a7Status": "NOT_AUTHORIZED",
  "publicationBlocked": true,
  "providerAuthorized": false,
  "releaseReady": false
}
```

Use namespaced gate IDs from the exact predecessor contracts; do not rename an inherited ID to make counts align. Per gate: ID, scope, kind (pure/mock/real-isolated/native/manual decision), case IDs, expected/observed, artifact hashes, environment and source linkage, run timestamps, decision refs, independent reviewer, status and non-PASS reason. `NOT_RUN`, `FAIL`, `BLOCKED`, `REVIEW_REQUIRED` are not PASS. Null required values cannot pass. Record executed commands and actual exit codes, version/hash of independent verifier and raw evidence index, redacted diagnostics, relevant before/after state and cleanup. Do not confuse a report's assertion with independent evidence. A verified gate reused from earlier run must demonstrate unchanged relevant contract, artifact and environment or documented equivalence, reviewed by independent verifier; otherwise rerun. Verify exact expected ID sets, uniqueness and digests. An A6 receipt is separate from A7 approval, deployment receipt, rollout and subsequent release observation. Keep immutable earlier results; corrections create a new linked run. Never flip a status by manually editing a manifest. A6 may finish with approval to seek A7 only; `releaseReady`/publication/provider status cannot be promoted by this document.

### Closure and immediate next action

A0 documentation closure: all 12 Group 07B architecture blocks, 08A, 08B and 08C are written. Actual software acceptance remains incomplete. 329 specified gates total, zero newly executed for this design. The supervised archive verification is fresh integrity evidence only; recorded 446 standalone passes are historical package reports. The next actual authorized workstation milestone is supervised H1C recovery and final acceptance, followed by combined native regression. Only thereafter proceed with Group 07B implementation and its staged integration per 07B.12, then execute 08A, 08B and 08C acceptance. Prepare a separate Owner decision review of OPS-D01–08, SEC-D01–12 and INT-D01–08 (28 proposed decisions); ratify only those appropriate to the specific stage. Current external spend $0, providers disabled and live publication blocked. Do not request credentials or deploy from this specification.

Self-review: reconciled historical source baseline and actual archive manifest with 07B.12, 08A and 08B boundaries; 30 unique added integration gates; 299 inherited + 30 = 329; preserved no-PR/no-default-push historical restriction pending Owner decision; no unverified current host or migration ordinal assumed. Actual target inventory, integration implementation, deployment method, policy decisions, runtime testing, real video attachment and moderation, asset rights, measured performance and acceptance remain outstanding. No production or staging mutation, runtime test run, migration, provider activation, expenditure or publication performed.

## Appendix — Pinned local source checksums

```text
a680db36d5399454f46a12f67991a125b90ad0d2069f43a97845aa1fa99d8547  TIDCS-GROUP-07B-12-SPEC.md
00a40c4ef4e467c0a77232f7871d19dccd5c2a0910fdb29a017177bed1783350  TIDCS-GROUP-08A-ARCH-01.md
f63e09b81f5d27f3fd71bb88cb4a405880a9a8327f85c5d99ff50de40d1ea27e  TIDCS-GROUP-08B-ARCH-01.md
cf461e47359a1db713ce7952ac8925eefebe78cdb206a9da047c101a7d49c190  TIDCS-RC3H1C-STUDIO-SUPERVISED.zip
```
