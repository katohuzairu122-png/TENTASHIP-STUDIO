# TIDCS v0.3.0 — L03G–N local implementation

Scope: isolated concept studio. No repository writes, production data, public publishing, external asset requests, or staging deployment. Preserve v0.2.0 domain contracts; the new design family generator, storage, QR preview and export modules are independent.

| Block | Implementation | Validation |
|---|---|---|
| L03G | Eight template families; ten products × six media formats × eight families (480 combinations). Original concept vector motifs, editable text and local hero imagery. | Geometry unit tests; visual acceptance pending |
| L03H | 12 proposed language choices, English/Arabic starter copy, RTL for Arabic and Urdu. Other languages require manually entered translations; not the verified production locale catalogue. | Direction and mirrored geometry tests; native review pending |
| L03I | IndexedDB stores all compositions, current selection and imported image blobs; autosave after edits, explicit Save. | Code implemented; browser reload/asset recovery acceptance pending |
| L03J | Self-contained SVG, PNG (300-DPI-equivalent dimensions for physical formats), browser Print / Save as PDF. Export includes permanent unapproved concept banner. | Output size tests; browser export fidelity pending |
| L03K | Full available desktop height and scrollable panels; stacked mobile layout and fit controls. | Interactive desktop/mobile acceptance pending |
| L03L | Automated domain checks, HTTP smoke, QR decoding, manual acceptance script. | Browser navigation blocked by managed Chromium; not complete |
| L03M | Scannable local QR, generated offline, restricted to candidate HTTPS paths on echo-grid.uk, no redirects or query strings. | Unit tests and independent QR decoder pass; route ownership/release checks pending |
| L03N | Four provisional palette presets and local reference logo import, never official approval. | Palette validation pass; real master tokens pending |

## Usage and boundaries

Run `node preview/server.mjs` from this folder; open http://127.0.0.1:4173. Stop older preview processes first. Header explicitly displays v0.3.0. No install needed for the shipped preview. Source builds require TypeScript, via `npm install` and `npm test`.

Use Save before closing or switching browser profiles. Draft data is origin/profile-specific (host + port); private mode, storage cleanup, quota or multiple tabs may affect retention. Only committed control changes are saved; undo history is session-only. Do not store sensitive customer data. No portable project backup/import or multi-tab conflict resolution yet. v0.2.0 in-memory designs cannot be recovered from this package.

Export SVG and PNG is designed to embed imported image blobs, preserve visible layer order and mark the output as local concept. Browser font availability, text wrapping, gradients and image fidelity need visual comparison. The PDF control opens the browser print dialog for Save as PDF, using the composition's physical size (or pixel-to-mm conversion); it is not a dedicated prepress/CMYK/bleed generator. PNG output is sized for 300 pixels per inch for physical formats; embedded DPI metadata is not guaranteed. Video formats export a static frame only.

QR preview does not grant publication approval. The candidate host is a local configuration assumption from the prior platform URL; actual domain and approved service routes must be verified before staging. Actual publishing still requires release evidence, authenticated moderation and authorization. Logo imports and palette choices are unverified concept assets.

## Browser acceptance checklist (pending)

1. Load v0.3.0 and verify full-height canvas at 1440×900 and mobile 390×844. Switch products, formats and all eight families; inspect clipping.
2. Change a headline, move a layer, upload a reference image, save and refresh; confirm design and image recovery, switch away and back.
3. Select Arabic, inspect text direction and mirrored layout; select Urdu and manually enter copy. Check native-language copy and fonts.
4. Generate QR for a candidate URL; scan it without treating destination as approved. Reject off-domain inputs. Verify removing the code updates the composition.
5. Export SVG and PNG; open both independently and compare layer positions, image placement, wrapping, and required concept banner. Test PDF with Save as PDF and inspect page dimensions. Do not publish any export.
6. Close/reopen browser after Save, verify persistence. Test failed storage/error notices; verify no live platform calls.

No final visual acceptance or staging readiness claim until completed.
