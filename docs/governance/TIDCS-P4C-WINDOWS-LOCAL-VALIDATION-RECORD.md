# TIDCS — P4C Windows local validation record

Date: 2026-12-18 (Kuwait)
Status: **PASS_LOCAL_SYNTHETIC_PARTIAL — FORMAL ACCEPTANCE BLOCKED**

## Scope and evidence

Source: owner-supplied Windows Git Bash terminal transcript, saved as Pasted text(20261218-013459).txt.
Transcript SHA-256: `b42a132beaefff03680341a73381a77e8abfd23ff1f5be3124d52ba4b48d2b16`.
Run ID: `13a5bbe35b754e08a8e8a8d8d78eb938`.
Output directory reported: `D:/TIDCS-P4C-LOCAL-EVIDENCE-01`.
Package manifest SHA-256: `072a4ebb3315f5a6d4055757c292dbeb9674c709e091ae8059e5e2377587fc85`.
Gate register SHA-256: `50ea67ae727cf62e620c64a89e02b91d73182cb7faa6fc475abab060488ba422`.

This record validates the consistency of the supplied transcript, not independently inspected Windows filesystem bytes. It supplements the earlier development-environment partial record, which remains unchanged. The prior incomplete development run is not retroactively accepted; the Windows transcript reports a distinct, fully completed local synthetic chain.

## Completed stages

| Stage | Exit | Reported log SHA-256 |
|---|---:|---|
| package-before | 0 | `8f95debf80f290cf5ab3242c68c070476e15f15ba6fc1b3b8ba9639c5303f6af` |
| p0-readback | 0 | `14456323d158271b1a8232805fced552a44841f10e3c66a01a618e0b48972e09` |
| node-tests | 0 | `6aea82050c748bc197dd05712343e1f59c45cea8be8a9a0c4af6667304e45d8c` |
| aac-tests | 0 | `ca77288a8e92e3603bb0ecd670109ce2b28d690390e42e7cd239b6765c0b1c84` |
| custody-tests | 0 | `4b7a099f5ed0b9c387324605130562ddf147fe3b01ee6395a1673113c1767959` |
| matrix-tests | 0 | `47c7f439ebc8a3bdaacacc5b3519e076c4287a71261ad53e76c9dff4103c5445` |
| render | 0 | `55404e24f6ac644950786617c73111ad583c7ed5632f7d73ad331d52b6d03125` |
| render-readback | 0 | `c8720dc18a38a492c7f5555f484979b27645361dcaf2212a570ce0b6d663dfc2` |
| preflight-confirmed | 0 | `1f7ee45491f879aed735093fda0ef65432f85447b43e25a4b232a1b150179a58` |
| preflight-archived | 0 | `032a64993a2f4944a632c0e07c73a315c5ce19b3cb41975e4e9e6368404e5b80` |
| package-after | 0 | `8f95debf80f290cf5ab3242c68c070476e15f15ba6fc1b3b8ba9639c5303f6af` |

- Package verification: 727 hashed files and the exact 227 formal gate identities and requirement text.
- Prior P0 readback: `TIDCS-P0-COMBINED-EVIDENCE-1797525304183.json`; SHA-256 `768f581aee009cfc472e99174c3913690b7e2bfe02d0c92ff88d5ecc56ccf0df`; scope remains prior native publisher and narration only.
- Tests: 626 Node + 48 Python (18 AAC, 22 custody, 8 matrix) = 674 reported passed, zero failures.
- Render: 1920 × 1080, 30 fps, 600 frames (20 seconds); 441,000 source audio samples and 960,000 playable output samples at 48 kHz. AAC timing and container edit verified by reported diagnostic. This was a synthetic fixture, not actual speech nor the six-scene editor output.
- Render receipt SHA-256: `e8e09201e78c85ba39273d1fc6dfdecae21daba75b59563ca877612d272d165f`.
- Custody: confirmed, duplicate, retrieval and archive checks completed; asset `005234eaa27b4e8eb151a0ee8c0d2174`, archived, 201675 bytes; origin digest `204515cf5f39cd9ee58f70e1f32a0fcaf10f81fd47e197b6d281ab5ecd030cea`.
- Confirmed and archived preflights completed; package-before and package-after reported identical log hashes.

## Formal acceptance

| Gate status | Count |
|---|---:|
| Formally accepted | 0 |
| Review required | 206 |
| Explicitly blocked | 21 |
| Total | 227 |

Publication remains blocked. Host acceptance, full audiovisual acceptance, actual AV attachment, provider authorization and release readiness remain false. External calls and external spend remain zero. The local candidate is not production input or approved for publication.

## Disposition

The P4C Windows local synthetic rehearsal is complete as reported, with no stage failure. Formal P4C acceptance remains open. The next corrective engineering priority is P4D.01: persistent unified source-bound production workspace, connecting the existing editor to authoritative project/source revisions and immutable render inputs, while retaining all fail-closed publication controls. Follow-on work includes approved Tentabot rig, actual narration-driven animation and captioning, general 60–120-second rendering, authorized AV custody, authoritative product evidence, existing MEDIA video attachment integration and native combined acceptance.

No deployment, provider call, production migration, publication, or formal gate promotion is authorized by this record.
