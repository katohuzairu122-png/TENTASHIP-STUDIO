# TIDCS — P4C partial combined validation record

Date: 2026-12-17. Status: PARTIAL LOCAL SYNTHETIC VALIDATION; FORMAL ACCEPTANCE BLOCKED.

## Owner-reported predecessor
P4B terminal reports 626 Node tests passed, 18 AAC tests passed and 22 corrected custody tests passed. Read-only inspection returned PASS_SYNTHETIC_READ_ONLY_PREFLIGHT and BLOCKED_PREPARATION_ONLY; archived asset, stale source and unverified authority remained blocked. This is not native AV acceptance.

## Actual development execution
- Verified P4B ZIP SHA-256 and 719 predecessor manifest entries. All 719 entries retained unchanged.
- P4C package: 727 hashed entries; exact 227 gate IDs and requirement text verified; TypeScript no-emit typecheck passed.
- Actual 626 Node tests passed, 18 AAC tests passed, 22 corrected custody tests passed, 8 new matrix tests passed (674 total). Zero failures or skips in these completed suites.
- First orchestrated run stopped after passing Node tests because the redirected default reporter used TAP rather than the expected spec summary. Corrected runner explicitly selects spec reporter.
- Second run passed package verification, all suites, actual landscape render and independent media readback, confirmed custody, duplicate/retrieval and confirmed preflight. Execution environment interrupted the run at archived preflight. A separate readback then passed archived preflight, exact historical retrieval, registry hash preservation and package verification. No uninterrupted-run final P4C receipt was created. The retained partial output is not accepted as a complete supervised run.
- P0 native receipt remains an owner-host prerequisite; development run used --local-only and did not read the original P0 host receipt.

## Actual local evidence
- Render: 600 frames; 441000 source samples; 960000 playable audio samples; 9.815 seconds elapsed for rendering and verification per renderer receipt; landscape 20-second synthetic fixture.
- Candidate MP4 SHA-256: `b0d5ecb4d1cba05ea970e65fc17be797b6598d31a3cc915a9364f7db54ab6e5a`.
- Asset: `6e0a187741d648158be4f50dc59aa8f2`; archived origin `5c3e645b46fee9130aa7f06f0349ddc6c6c62b97fa3a02eb87b4111ed75b00f2`; confirmed and archived checks used same identity.
- Confirmed inspection `3c4c8d992ec31690e1e8694297f88071cfbe46db4bc48e96f531c2071d178349`; archived inspection `7f7b8bfb691b3938c8c4bb7b541199a25de98ceccc658af8cc019a7faf65ea93`; stale archived inspection `a95403c118c025f4c2aafa1f41eae6a1fb0d79b94eb193a710001b83212b9a4d`.
- Six-scene edit parity and mock uncertain-outcome reconciliation passed as separate domain fixtures. Six-scene edits were not rendered. Synthetic product claim evidence is not the actual rendered caption/narration source. No real institutional output, actual speech, or approved art is implied.

## Formal gate register
| Status | Count |
|---|---:|
| BLOCKED (explicit prerequisite) | 21 |
| REVIEW_REQUIRED (unaccepted; may include other blockers) | 206 |
| PASS | 0 |
| Total | 227 |

The register reproduces all required result text and provides test-family pointers, not independent individual gate certification. No native, production, publication, provider or expenditure authority is granted.

## Package and evidence
- ZIP SHA-256: `5fc2a86e7024f30d24d54914d206c6d78ff3704fc7fd047f449fb79449f27cbd`.
- Gate register SHA-256: `50ea67ae727cf62e620c64a89e02b91d73182cb7faa6fc475abab060488ba422`.
- Scope: local synthetic, no shared DB, no actual AV attachment or host change.
- Next engineering priority: persistent unified source-bound production (editor -> actual host WAV and approved rig -> real 60/120-second renderer), then authenticated AV custody and actual existing MEDIA video adapter, before formal P4C closure.
- Workstation command: `python -B scripts/p4c-acceptance.py --host-root D:/TIDCS-HOST-RC3 --output D:/TIDCS-P4C-LOCAL-EVIDENCE-01` from verified P4C package. Fresh directory only.

### Evidence log SHA-256 (development environment)
- `aac-tests.log`: `a7141c88d0160d37cb20ef9909567feac34ee7d9b9c85054c196b8b839b55bbc` (1393 bytes)
- `archived-independent-readback.json`: `5b595c849ec8bb280a8309ba8905916691b1339b87309b72c6714461fdbc9a81` (4089 bytes)
- `custody-tests.log`: `a0b8bee90db7871297788cc99e1a3a98f4bc636f0ee774fb39c8fd7291813039` (1477 bytes)
- `matrix-tests.log`: `84e2b29617b763b6fbc3844df5ad5b50e26f924c816f963d8d575967c189740f` (566 bytes)
- `node-tests.log`: `19263c8eedad70e4fa5d8ea6a6b5ea069af970882cb265f1d53df3d9516bb203` (64750 bytes)
- `package-before.log`: `8f95debf80f290cf5ab3242c68c070476e15f15ba6fc1b3b8ba9639c5303f6af` (97 bytes)
- `preflight-archived.log`: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` (0 bytes)
- `preflight-confirmed.log`: `a382bf8672700a8b7b51730bf2d4701beb26deaf7a8372816ee014b46f8cbf94` (3355 bytes)
- `render-readback.log`: `a2a882e93f2d1d6a3d27d64ce7edfe15f56b208dcf208156eb5054d41e5a9f87` (647 bytes)
- `render.log`: `0bdafbc2ae4a9e83988751c1b31c36c86fdb88eb9d555f2f36f3a53b1c987f0b` (1738 bytes)

The interrupted archived preflight log is empty; its separate readback JSON is the actual completed evidence. No final consolidated acceptance receipt exists.
