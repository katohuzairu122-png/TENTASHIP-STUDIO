# PSC-01 — pre-staging completion control

v0.6.0 is an isolated increment. Do not mark the programme complete until each applicable gate has evidence and owner acceptance. No PR, branch creation, push, migration or deployment during local design.

| Gate | State |
|---|---|
| G01 architecture | Open: product and governance decisions, approved brand |
| G02 source code | Open: L08–09, L12–14; complete production services |
| G03 visual and functional | Open: browser and institutional design acceptance |
| G04 governance/security | Partial: governance contracts tested; actual permissions, moderation, durable audit and approval integration open |
| G05 data/API adapters | Open: existing schema/service reconciliation |
| G06 testing | Partial: domain tests; browser and host integration pending |
| G07 compatibility | Open: verify latest baseline and actual staging ref |
| G08 owner approval | Open; explicit authorization required |

v0.5.0 local catalogue and campaign planning implemented; authoritative product evidence, durable history, scheduling and publication remain open. v0.6.0 governance contracts and read-only centre implemented; actual authority and approval remain unavailable. Next: v0.7.0 adapter integration; v0.8.0 integrated tests and fixes; v0.9.x release rehearsal/audit; v1.0.0 owner-approved staging candidate. Never promote on version number alone.

v0.7.0 update: G02/G05 partially advanced with executable local persistence and API adapter candidates. G04/G06 remain partial (fake transaction tests, not real database/host). G01/G03/G07/G08 open. L12/L13 and production rendering, scheduling, official asset approval and integration remain open. Next v0.8.0 must address these and integrated acceptance; no release readiness yet.

v0.8.0 update: L12 guide editing/composition/source binding and L13 local production analytics are implemented and integrated into the existing local workspace. L13 trusted aggregate reporting contract is tested but unmounted; no live measurement. L14 integrated structural assessment implemented, not release acceptance. G02/G03/G05/G06 remain partial; G01/G04/G07/G08 open or partial, with browser navigation blocked by administrator policy. No gates closed on version number alone. Actual host integrations, official source approvals, rendered video/provider execution, actual scheduling and live publication/measurement remain outstanding. See `docs/L12-L14-INTEGRATED-FUNCTIONALITY.md`.

v0.9.0: host source revision and brand reconciled read-only; local viewport changes and silent WebM renderer implemented; SQL null check corrected; guarded disposable rehearsal and read-only host preflight included. No host checkout build, real database rehearsal, actual brand approval or interactive browser acceptance. All PSC gates remain open or partial. See `docs/V09-RELEASE-RECONCILIATION.md`.

v0.9.1: 133 local tests passed, HTTP/Host guard checked, actual offline silent and audio-track fixture MP4s rendered. Local engineering corrections delivered. G01–G08 remain open/partial: professional media and brand acceptance, browser interactions, actual host compile, disposable PostgreSQL rehearsal, approved authority and policies, live publication/scheduling and owner staging authorization still outstanding. See `docs/V091-ENGINEERING-AUDIT.md`. NOT RELEASE READY.

v0.9.2: 142 local tests passed; 52 HTTP resources verified. Actual six-second offline English-speech MP4 rendered and inspected. Text-only MEDIA composer handoff and isolated host overlay generator delivered. No host compile, migration rehearsal, browser acceptance, actual publication/scheduling, authoritative asset/policy or owner approval. All gates remain open/partial. NOT RELEASE READY. See docs/V092-FUNCTIONAL-CLOSURE.md.

v0.9.3: existing publisher integration overlay extended with a feature-gated institutional page, guarded import and a separate-copy host rehearsal tool. Current source anchors verified read-only; local tests passed. Actual host build, PostgreSQL rehearsal, interactive browser, authoritative media/product/policy evidence, scheduling and owner approval remain open. NOT RELEASE READY. See docs/V093-HOST-INTEGRATION.md.

v1.0.0-RC1 (limited draft-handoff candidate): owner-reported host build, typechecks, targeted lint, candidate PostgreSQL rehearsal, 12 synthetic browser checks and 197 targeted host tests passed. Package incorporates the three corrections. All G01–G07 remain partial for the full programme; G08 open. See docs/RC1-RELEASE-ASSESSMENT.md for boundaries and remaining gates. No staging authorization or publication readiness.

RC2: full-studio local host overlay and account namespace implemented; 156 tests and 53 standalone HTTP checks passed. Actual RC2 host build, browser and full host database rehearsal pending. G01–G07 partial, G08 open; no production or staging readiness. See docs/RC2-INTEGRATION.md.
