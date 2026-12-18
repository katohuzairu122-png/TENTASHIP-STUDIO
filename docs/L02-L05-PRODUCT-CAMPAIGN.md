# TIDCS v0.5.0 — L02/L05 product and campaign planning

## Scope and authority boundary
This is an isolated increment of the v0.4.0 workspace. It adds editable local catalogue records and a local campaign planning workflow. It does not alter the existing Tentaship application or the authoritative campaign state machine (`src/05-campaign/lifecycle.ts`). A local review is a planning checkpoint; it is not independent approval, moderation, scheduling or publication. The existing MEDIA, PCC and GOV-ENG systems remain the eventual authoritative integrations.

## Implemented code
- `src/05-campaign/planning.ts`: typed, validated product records, immutable revision updates, bounded planning records, local revision history and review transitions, UTC schedule intentions, output binding, readiness checks, local review invalidation and plan manifest export.
- `src/11-production/production.ts`: planning is part of the existing workspace snapshot, with no competing storage engine.
- `preview/production.mjs`: Product Library editor, Campaign Planning workspace, link to Campaign Centre, local review actions, revision history, JSON export.
- `preview/portable.mjs`: validates new records on recovery, initializes planning for older v03/v04 snapshots. Existing designs, assets, production outputs and notes are preserved. Backups are unencrypted; do not store secrets or personal data in them.

## L02 — catalogue
Ten stable proposed product IDs from the existing taxonomy. The operator can edit description, eligibility, policy and release-evidence references, claimed availability and supported languages. Each save increments the record's revision; older product versions are not stored as independent records. Name, audience and institutional identity remain code-owned. All availability remains unverified regardless of the local claim. The record may be exported for later reconciliation. Local claims must never be mapped directly to `ReleasedProduct`.

## L05 — campaign plan
Create draft against a single existing product. Choose one language, valid audience, objective, conditions, channel(s), UTC start/end and existing captured campaign output IDs. Save each change explicitly. Review requires complete planning fields, product description/eligibility/policy reference, supported proposed language and matching media. Product changes, output replacement/deletion, campaign content changes and linked asset metadata changes invalidate the review fingerprint. The fingerprint is a non-cryptographic local change detector, not evidence of authenticity or approval. Asset bytes themselves are not attested.

State transitions: draft or changes_requested → in_review → reviewed. in_review or reviewed → changes_requested. Any nonarchived state → archived (terminal in this increment). History records a local timestamp, note, action and revision. The plan must be saved before submitting; status and revision conflict checks are domain checks, not distributed concurrency guarantees. No automated scheduling occurs. No campaign plan can publish. A manifest always includes `publicationBlocked: true` and `execution: none`.

## Proposed limits and decisions
100 local plans, 200 history entries per plan, 24 output references, 12 proposed languages, 5 channel types. UTC is the schedule planning time standard; no jurisdictional or local-time scheduling semantics are implemented. No automatic eligibility calculations or customer targeting. No new authoritative product IDs, prices, benefits or policies are approved. The local product revisions do not include a full history; a future durable adapter must supply authoritative revision and audit history.

## Local acceptance checklist
1. Stop any older server; use the same origin to recover prior designs. Export a portable backup before upgrading or downgrading. Header must display 0.5.0.
2. Product Library: choose Loyalty; enter concept description, eligibility and policy reference; select language; save and confirm revision increases. Export catalogue; verify no release authorization.
3. Campaign Centre: capture a matching Loyalty composition in the selected language. Campaign Planning: create draft; fill all fields; select matching output; save. Check invalid/empty inputs fail.
4. Add review note and submit. Record local review with a new note. Verify editing is blocked until Request changes. Change product metadata or replace the linked output; revisit plan and verify stale indicator. Archive and verify terminal status.
5. Save, reload, recover product and plan records. Export plan manifest. Back up and restore locally; check prior designs and production data remain intact.
6. Verify no external network request, execution or publication is possible through local planning UI. Browser testing remains required for user-visible behaviour.

## Later integration (not delivered here)
Resolve release/entitlement state, policy versions, assets, verified destinations and moderation from trusted services. Resolve actor and permissions server-side; independent approval and audit must be enforced in a durable transaction. Use existing post lifecycle for the 24-hour edit window, publishing and archive; use existing scheduling and campaign services where present. Reconcile with current repo and migration journal before L08/L09. No staging or production write is authorized.
