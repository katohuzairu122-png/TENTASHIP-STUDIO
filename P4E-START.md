# P4E.01–04 — Native MEDIA development candidate

The actual host changes are in Tentaship host draft PR #986, branch `chatgpt/p4e-native-private-av`, pinned host implementation commit `4541f196c99bde9222727e38c8b73f0408eccd80`. The Studio branch is stacked on validated MIG-07 PR #1; merge in dependency order and do not enable the native capability before isolated acceptance.

## Export a previously verified local render

Activate the existing Python environment and run from the Studio repository root:

```bash
python -B scripts/p4e/export-preview.py --source /d/TIDCS-P4D-LOCAL-EVIDENCE-01/render-landscape --output /d/TIDCS-P4E-LANDSCAPE.tidcsav
```

Repeat portrait (120s) and square (60s) with distinct new output names. A bundle includes MP4, plain WebVTT and transcript, precise byte digests, locale/profile/duration and the upstream receipt hash. The exporter independently reads back the complete P4D source, regenerated plan, media timings and sampled visuals/audio, then copies exact checked bytes. This does not grant origin, rights, approval, host acceptance or publish authority. Provide `--font` if the original P4D render used an explicit font.

The private native publisher panel only exists on the actual host when development, author permission, a saved owned draft, and a dedicated isolated private R2 binding are present. Consult `docs/tidcs/P4E-NATIVE-PRIVATE-PREVIEW.md` on the host branch for actual browser rehearsal. No production migration, provider call, activation or publication is included.

## Evidence boundary
The host wire source in `scripts/p4e/host-contract` is a frozen test specimen of the native host implementation plus the host AppError dependency, not an alternate storage authority. The incremental verifier pins the exact MIG-07 manifest, every predecessor source and all 227 formal gates, allowing only this documented workflow extension and additive P4E files. Existing 647 Node regressions, 7 integrity regressions, Python tests and 112 build outputs remain enforced. The hosted component rehearsal uses generated 60/120/60s P4D renders, a local R2 emulator and a real browser. It does not certify the host's actual database/session/browser or production R2. No formal gate is marked accepted by a component pass.

Native host acceptance and production activation remain blocked. Aggregate quota, historical retention, approved rights/voice/character, provider moderation and trusted decode, actual official AV attachment, publication authorization, and signed release evidence still require separate validation and approval.
