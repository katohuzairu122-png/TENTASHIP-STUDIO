# INFINICUS LLC — TIDCS-ARCH-OD-02
## Consolidated Owner Decision and Architecture Ratification

**Programme:** Tentaship Institutional Digital Content Studio (TIDCS)  
**Date prepared:** 17 December 2026  
**Resolution version:** 1.0 — proposed for Owner ratification  
**Status:** AWAITING EXPLICIT OWNER DECISION; NOT EXECUTED OR SIGNED  
**Scope:** 28 operational, security and host-integration decisions; architecture direction only unless a subsequent authorization explicitly identifies a different scope.

## 1. Basis and purpose

The planned Group 07B, 08A, 08B and 08C architecture specifications are complete. This resolution consolidates the outstanding decisions in the three Group 08 registers. It does not replace their technical requirements, confer permission to operate a live system, establish legal compliance, or certify the implementation. The prior GROUP-07B-OD-01 architecture-only resolution remains in force within its recorded scope (AV-D01–AV-D12). No new operational decision is inferred from the request to prepare this consolidated resolution.

The decision register below uses **R** for a recommended architecture-level ratification (with actual operating values/authority reserved), **C** for a recommended conditional architecture direction requiring additional evidence or policy approval, and **H** for a recommended hold on an actual authorization. These are recommendations, not effective decisions. All 28 decision IDs remain pending Owner ratification until an explicit response is recorded. On ratification, the residual conditions in each row remain enforceable; acceptance tests and production approvals are not waived.

### Pinned reference documents

Hashes were computed from the mounted files for this resolution. These identify the documents reviewed; they are not a digital signature or proof of their runtime assertions.

| Reference | SHA-256 |
|---|---|
| TIDCS-GROUP-07B-OD-01.md | `8abf9783733f9709c926cac253a68a7bb665f78924366ccd232a1161bf19c487` |
| TIDCS-GROUP-07B-12-SPEC.md | `a680db36d5399454f46a12f67991a125b90ad0d2069f43a97845aa1fa99d8547` |
| TIDCS-GROUP-08A-ARCH-01.md | `00a40c4ef4e467c0a77232f7871d19dccd5c2a0910fdb29a017177bed1783350` |
| TIDCS-GROUP-08B-ARCH-01.md | `f63e09b81f5d27f3fd71bb88cb4a405880a9a8327f85c5d99ff50de40d1ea27e` |
| TIDCS-GROUP-08C-ARCH-01.md | `ce75ae6c338aa5feaf7a9c589c6eb445aee171a474fd1769d80a9c56180c6fa4` |
| TIDCS-RC3H1C-STUDIO-SUPERVISED.zip | `cf461e47359a1db713ce7952ac8925eefebe78cdb206a9da047c101a7d49c190` |

Historical baseline: host commit `050d269a414fd70acb62f992273234fe847c555b`; supervised package reports 446 passed standalone tests and prior integrity verification of 556 manifest entries. These tests were not rerun and the live repository, environment, migration ledger and permissions were not inspected for this decision. The interrupted isolated retry03 recorded 181 migration entries and confirmed audio custody but lacks a final receipt. The historical 0180 migration candidate is not a current host allocation. Preserve all evidence. P0 is not complete.

## 2. Operational resolution — OPS-D01 through OPS-D08

| ID | Recommended disposition | Proposed Owner direction | Evidence or authority still required |
|---|---|---|---|
| OPS-D01 | C | Adopt a Windows x64 reference workstation (at least 4 logical CPU threads, 8 GiB RAM, SSD and 10 GiB free working space) for qualification; qualify Chromium/Firefox/WebKit and actual supported phones. Initially support mobile editing, review, preview and readiness inspection, not local phone rendering. | Exact OS, hardware, toolchain, codec, device/browser results; approved supported matrix, no untested minimum claims. |
| OPS-D02 | C | Adopt 08A latency, rendering, preview and cancellation targets as benchmark objectives only. | Measure p95, repeated full-duration renders, worker lifecycle and failure-inclusive timings; approve supported scope and service targets after results. No SLA implied. |
| OPS-D03 | C | Adopt bounded local jobs and transfers; quotas remain design ceilings subject to actual capacity. | Peak memory and disk measurement, capacity accounting including reserved/archived objects, institution-wide physical limits and cost approval. |
| OPS-D04 | C | Require encrypted, scoped backups and independently tested restores; preserve confirmed media and acknowledged committed revisions within the tested scope. | Actual backup topology, verified restore, production RPO/RTO, retention and key policy coordinated with SEC-D03/05. No live restore authority. |
| OPS-D05 | R | Require complete ordinary staff journeys, independent reviewer and publisher workflows, accessibility assessment and locale-specific wording/rendering review; provide controlled language-error reporting. | Actual staff/test participants, approved language source and rights evidence, real devices, accessibility findings and scoped remediation. |
| OPS-D06 | C | Adopt S1–S4 incident classification, stop/containment for critical failures, escalation and independent closure. | Name responsible staff and approved internal channels, support coverage and response targets; no inferred 24/7 staffing. |
| OPS-D07 | C | Adopt redacted, scoped readiness and diagnostics; no secrets, raw customer content, prompts or unrestricted media access. | Approved telemetry destination, access, retention and privacy controls coordinated with SEC-D04/05/11. No external telemetry activation. |
| OPS-D08 | H | Require an exact approved release environment, maintenance window, compatible rollback and separate release decision. | A6 dossier, approved runbook, actual incident/rollback authority and A7 decision; no shared environment execution or deployment now. |

### Reference engineering targets (provisional, inherited from 08A)

| Measure | Candidate target |
|---|---|
| Warm navigation / edit acknowledgement / preview seek | p95 ≤2 s / 150 ms / 500 ms |
| Standard preview | ≥24 fps |
| 60 s / 120 s HD render | ≤5 min / 10 min |
| Cancel | ≤10 s or supervised escalation |
| Isolated local recovery | ≤15 min under declared prerequisites; zero loss of acknowledged committed state in the tested scope |
| Per-job worker memory / compositor buffers / scratch | ≤768 MiB / 64 MiB / 512 MiB |
| Media / package / transfer segment | ≤200 MiB / 205 MiB / 4 MiB |
| Logical retention | 8 retained productions/project; ≤1 GiB/project; ≤2 GiB/actor, including applicable reservations |
| Concurrent rendering | 1 per local runner |

These are candidate thresholds, not measured service commitments. No institution-wide storage capacity, network SLA or production recovery promise is selected. Preserve the 22,050 tick/s timeline and exact 735 ticks/frame, 30 fps. Do not solve performance failures by dropping output frames, altering narration, hiding protected content or widening limits without review.

## 3. Security resolution — SEC-D01 through SEC-D12

| ID | Recommended disposition | Proposed Owner direction | Evidence or authority still required |
|---|---|---|---|
| SEC-D01 | R | Reuse host identity, scoped authorization and independent review. Map each operation to actual effective grants; author, reviewer, publisher and administrator responsibilities remain separate. Proposed `tidcs:*` names do not create live grants. | Current host permission matrix, actual `network:author` and reviewer/publisher enforcement, negative authorization tests, periodic recertification. No grant changes. |
| SEC-D02 | C | Require supported privileged authentication, step-up for sensitive actions where supported, revocation and tightly scoped emergency procedures. | Actual authentication capabilities, approved privileged operators, escalation and audited emergency procedure; no bypass or shared credential. |
| SEC-D03 | C | Adopt environment isolation, private authenticated custody, encrypted transport and storage, protected secret management, key custody/rotation and workstation protections. | Inspect actual R2/host bindings, encryption/key settings, credential scopes, recovery and isolation; no new cloud provisioning or assumed encryption compliance. |
| SEC-D04 | C | Adopt purpose limitation, minimum necessary data and controlled data inventory. No new external customer-data transfer by default. | Applicable jurisdiction, data controller/processor responsibilities, privacy review, vendor terms and permitted transfer assessment. No legal conclusion inferred. |
| SEC-D05 | C | Adopt retention classes, controlled archival, legal holds, erasure/restriction review, backup expiry and lawful minimal audit records. | Actual approved numeric retention periods, disposal and restore procedures, statutory/contractual review. No new automatic purge or indefinite retention mandate. |
| SEC-D06 | R | Require evidence of rights for brand, Tentabot, fonts, artwork, narration voices, codecs and AI derivatives before use. Preserve approved identity; prohibit unsupported rights claims. | Asset registry and source/licensing evidence, applicable usage and redistribution rights, approved real rig and font inventory. |
| SEC-D07 | C | Require quarantine, independent media inspection, integrity, security scan and applicable moderation before eligible use. | Actual verifier and MEDIA compatibility, moderation evidence, provider approval if needed; no synthetic moderation counted as actual approval. |
| SEC-D08 | R | Require pinned dependencies/toolchains, SBOM, source and build provenance, vulnerability review and independent negative/fault security tests in isolated environments. | Exact toolchain, dependency review, findings and approved remediation thresholds; no live probing or bypass of unresolved high-risk findings. |
| SEC-D09 | R | Approve provider-neutral, local-first, mock-only AI architecture; no live model/provider activation, fallback or external disclosure. | Separate provider/model/region, terms, credential, data disclosure, rights and operational approval. Voice cloning remains excluded. |
| SEC-D10 | R | Retain authorized external expenditure at $0; require explicit price/cap, transactional reservation, idempotent dispatch and reconciliation before any future spend. | Separate approved cost cap and funding scope, currency/provider liability, billing reconciliation and emergency-stop evidence. No positive spending authority. |
| SEC-D11 | C | Require scoped, redacted audit and telemetry, attributable events, independent incident investigation and controlled recovery/resume authority. | Named incident owners, actual access/retention policy, notification review, tested recovery and explicit resume authorization. |
| SEC-D12 | H | Keep release and publication authority with existing host mechanisms; require independent evidence and explicit approvals for each scope. No override of mandatory safety gates. | Final evidence, actual review/moderation/authorization contracts, approved exception policy and separate A7 authorization. |

### Security invariants

- No parallel identity provider, broad admin grant, private media exposure, public storage, automatic external disclosure, uncontrolled expenditure or publication bypass.
- Current authorization must be checked at each relevant retrieval and durable commit; historical receipts do not grant access. Revoke subsequent access without claiming recall of already delivered bytes.
- Private generated media, source projects and derived outputs inherit sensitivity. Verification, custody, reviewed copy, moderation, approval and publication are separate states and authorities.
- Unknown result remains unresolved until scoped readback/reconciliation. No fake success, unchecked retries, destructive cleanup or silent historical alteration.
- Legal, privacy, licensing and retention issues must be addressed by the appropriate qualified reviewers; this resolution is an internal governance proposal, not a legal compliance certification.

## 4. Integration resolution — INT-D01 through INT-D08

| ID | Recommended disposition | Proposed Owner direction | Evidence or authority still required |
|---|---|---|---|
| INT-D01 | C | Keep the isolated local package workflow as the default. Select and reconcile an exact host target before integration. Preserve the historical no-PR/no-default-push restriction. | Owner approval of exact repository/commit/environment and delivery method; remote branch/PR or push requires explicit scoped supersession. No target selected here. |
| INT-D02 | R | Reuse existing API, web, identity, role, DB, MEDIA, brand, localization and publisher architecture; use reviewed additive/versioned interfaces and per-file diff register. | Actual current source inventory, dependency/version map, route/permission review, legacy compatibility, actual video attachment compatibility. |
| INT-D03 | C | Require additive migrations, reviewed backfills, isolated rehearsal, exact target ledger reconciliation, backup/restore verification and non-destructive recovery. | Actual host migration number, checksums, schema/ledger signatures, lock/resource measurements, scoped migration/restore approval; no shared database mutation. |
| INT-D04 | R | Require immutable versioned release packages, manifests, dependency/SBOM and provenance records, verified installation and recovery instructions. | Actual built/tested artifact, runtime/toolchain compatibility, distribution channel and independent artifact verification. Do not promote untested rebuilds. |
| INT-D05 | C | Require server-enforced capability flags, initially disabled production functionality, staged cohort controls and emergency stop. | Actual flag schema and grants, approved cohort and activation/disable authority; no flags changed now. |
| INT-D06 | R | Require P0 and A1–A6 evidence, actual native/browser/decoder/custody/attachment checks, existing platform regression, independent acceptance. | Actual scope and reviewers, complete namespaced evidence, no unresolved blockers; current host baseline not yet qualified. |
| INT-D07 | C | Require redacted baseline monitoring, approved thresholds, maintenance window, compatible rollback, incident ownership and explicit resume controls. | Actual approved operational thresholds, named operators, tested recovery, exact deployment context and window. |
| INT-D08 | H | Withhold A7. An A6-ready candidate cannot authorize its own deployment, migration, feature activation, external provider expenditure or publication. | Separate written release authorization identifying exact digest, environment, scope, window and operator; independent provider/spend/publication authorizations. |

## 5. Cross-decision dependencies and stage closures

| Closure | Required decisions/evidence |
|---|---|
| A0 design direction | Ratify this version and preserve all reserved conditions; no runtime acceptance inferred. |
| P0 supervised H1C | Existing isolated package procedure; preserve retry03; verify owned-process stop/restore; exact final receipt and combined native publisher/narration regression against correct ledger. |
| A1–A3 implementation/isolated/native | P0 prerequisite (any earlier isolated preparation separately scoped), source-grounded Group 07B implementation, approved assets and exact authorization boundaries, actual combined evidence. |
| A4 operational | OPS-D01–07 applicable evidence; SEC-D03–05/11 for protected backups/diagnostics; 32 operational gates. |
| A5 security | SEC-D01–12 applicable evidence and policy approvals (actual A7 withheld); 40 security gates. |
| A6 final integration | A4 and A5 closure, INT-D01–07 and applicable OPS/SEC approvals, reconciled target, rollback, 30 integration gates. INT-D08 not needed to prepare a blocked-release candidate. |
| A7 activation | INT-D08, OPS-D08 and SEC-D12 separate exact release authorization; actual operational scope, window, migration and rollback controls. Provider, expenditure and publication permissions are independently required. |

All 227 Group 07B acceptance requirements remain inherited, plus 32 Group 08A, 40 Group 08B and 30 Group 08C = 329 specified gates. P0 is separate. These are requirements, not passed tests. No gate is newly executed by this resolution. A missing prerequisite means BLOCKED or NOT_RUN, not PASS. An optional nonessential exclusion requires explicit scoped approval and cannot be described as implemented. Actual evidence must reference the candidate digest, environment, revision, scope and independent reviewer; material change reopens affected gates. No waiver may convert a failed mandatory safety gate into a pass.

## 6. Reserved authorities — effective hold remains unchanged

| Operation | Present status |
|---|---|
| Isolated architecture preparation and evidence preservation | Permitted within prior scope |
| H1C supervised execution | Pending actual workstation and applicable authorization |
| Live/shared DB migration or restore | NOT AUTHORIZED |
| Remote push, branch or PR for TIDCS | NOT AUTHORIZED by this resolution |
| Shared staging or production deployment | NOT AUTHORIZED |
| Production permission/flag changes | NOT AUTHORIZED |
| External AI activation or transfer | NOT AUTHORIZED |
| Paid requests / additional authorized external spend | $0 |
| Official publication of test or candidate content | BLOCKED |
| Production data retention/purge schedule | NOT APPROVED |
| Final release readiness | NOT ESTABLISHED |

Candidate defaults remain `publicationBlocked=true`, `providerAuthorized=false`, `releaseReady=false`; current candidate `hostAcceptance=false`. These are not substitutes for actual server-side enforcement. No real customer data, credentials or sensitive native evidence belongs in the Drive architecture/governance folder. Preserve historical source, manifests and decisions; use new versioned records for later changes.

## 7. Ratification record and Owner response

**Recommended resolution:** adopt all 28 proposed dispositions as architecture direction, with every evidence condition and hold retained. Recommended distribution: 9 R, 16 C, 3 H. R and C become architecture directions only on explicit approval; H retains withheld actual authority. No policy period, jurisdiction, vendor, role assignment, positive budget, live environment, production migration, publication or signed legal determination is supplied by this draft.

The Owner may approve the package as proposed, approve selected IDs, or return amendments. Suggested response:

> I approve TIDCS-ARCH-OD-02 v1.0 as proposed for architecture direction only, including all conditional requirements and reserved authorities. A7, live publication, shared migrations, remote repository writes and external provider activation or expenditure remain withheld.

If received, record the exact response, actor, timestamp, document version/digest, approved IDs, conditions and any amendments in a separate ratification record. Do not fill a signature, timestamp of approval or approval identity before receiving it. The draft remains unchanged as historical evidence. A later operational approval must identify the relevant decision ID, actual scope, verified evidence, target and approval expiration/review condition.

**Owner disposition:** PENDING  
**Approval reference:** Not issued  
**Approval timestamp:** Not issued  
**Next execution milestone:** P0 — supervised RC3H1-C recovery and final native acceptance; only proceed in the authorized isolated workstation environment. The subsequent software programme remains gated by the acceptance hierarchy.
