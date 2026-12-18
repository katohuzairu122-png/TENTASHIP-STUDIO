# TIDCS architecture and layer ledger

## Layer sequence

| Layer | Scope | State in this package | TIDCS coverage |
|---|---|---|---|
| 01 | Institutional identity, localization | Pure TS foundation | 01, 12 |
| 02 | Product taxonomy and availability | Pure TS foundation; proposed labels | 02, 04 |
| 03 | Design tokens and media templates | Template contracts + L03A–F local visual engine; actual tokens and L03G–L pending | 03, 05, 07 |
| 04 | Policy and authority | Permission contracts + unit checks; real RBAC mapping pending | 18 |
| 05 | Campaign and publication lifecycle | Pure transitions; no real persistence or publication | 11, 13 |
| 06 | Managed destinations | Same-origin resolver; no QR generator | 10 |
| 07 | Application use cases | Typed trusted context + transaction boundary | 18 |
| 08 | Data persistence and audit | Pending existing-schema reconciliation, Drizzle adapters | 04, 06, 11 |
| 09 | Hono routes and service integration | Pending server middleware and real MEDIA/GOV-ENG reuse | 11, 13, 16, 17 |
| 10 | Next.js design and console workspaces | Interactive local design studio only; Next.js integration pending | 08, 09, 18 |
| 11 | Assets and production outputs | Pending approved R2, render pipeline, real QR, localized print and video | 06, 07, 12, 14, 15 |
| 12 | Education and protection | Pending authoritative legal and governance content | 16, 17 |
| 13 | Privacy-conscious campaign analytics | Pending attribution, retention and consent decisions | 19 |
| 14 | Release integration | Pending repo tests, staging rehearsal and acceptance | 20 |

## Dependency direction

Brand + catalogue + template contracts → policy → campaign workflow → destination/application ports → adapters → interface. UI cannot grant access. Source of truth for availability is release/entitlement evidence, not marketing copy. Source of truth for policies is the existing legal/governance system. Source of truth for published content remains existing MEDIA services. A campaign is an orchestration record, not another social post store; post-specific editing/archive behavior stays in the authoritative posting service.

## Visual language

Seven mandatory zones: master identity, product name, value promise, hero visual, action, institutional footer, conditions. Proposed formats are DL 99×210 mm, 4:5 social, 9:16 story and video, web banner and A5 guide. These dimensions are design decisions, not measurements of uploaded brochures. Use real product UI or properly licensed original lifestyle visuals; never use mock banking cards. Product families use approved accent tokens after design review, not invented replacements of brand identity. Support RTL and LTR independently; publisher starts with a single saved account language. Print requires bleed, safe margins, verified QR quiet zone, accessible contrast and physical scan testing.

## Release and moderation

The prototype has no draft editing operation or persistent database. It demonstrates state transitions: draft → review → approved → published → archived, with independent review, stale revision rejection and trusted publication evidence. Revisions of published posts must use the existing MEDIA API and enforce the original 24-hour window server-side; the helper in this package is not an enforcement endpoint. Restore, scheduling and multi-channel publication are pending policy decisions/integration. Asset rights, approval, moderation and policy references must be resolved server-side; evidence strings in tests are synthetic only.

## L03 visual engine increment

See [L03-VISUAL-ENGINE.md](L03-VISUAL-ENGINE.md). Layer composition, raster asset validation and DOM preview remain separate from the authoritative campaign state machine. Local composition edits do not change release evidence, asset approval or platform publication status.

## Current v0.4.0 increment

See `L11-MEDIA-PRODUCTION.md` and `PRE-STAGING-COMPLETION.md` for the current status, which supersedes historical entries above where they conflict. The local studio now includes L03G–N and a partial L11 production workbench (asset metadata, captured pages, storyboard, media package, offline brief, QA and backup). L08/09 and actual platform integration remain pending. No new external providers or authoritative services.

## Current v0.5.0 increment

See `L02-L05-PRODUCT-CAMPAIGN.md` for local editable catalogue records, campaign plan revisions, UTC schedule intentions, linkage to existing media outputs, local review checkpoints, change detection and manifest export. The local concept planner does not replace authoritative release and publication services. Existing L08–L09, L12–L14 and privileged integration gates remain open.
