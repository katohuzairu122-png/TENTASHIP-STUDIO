# TIDCS v0.4.0 — local production increment

## Scope and evidence

This version extends v0.3.0; no remote repository changes. It is not a staging candidate. The existing editing, export, QR and identity contracts are preserved. The institutional layout uses proposed visual swatches, never approved branding. Uploaded reference photographs are not republished or bundled.

| Block | Local deliverable | Remaining gate |
|---|---|---|
| L03-FIX-01 | Desktop explicit viewport grid; responsive stacked editor; sidebar width sliders and toggles | Verify on owner's desktop/tablet/mobile; screenshot alone does not prove CSS defect fixed |
| L03-FIX-02 | Preview focus mode; fit based on actual padding; zoom to 300% | Browser interaction and image/export fidelity |
| L11A/B | Local raster library, source/rights notes, product collections | Actual approved assets, private R2, moderation, secure processing; no approved status can be granted locally |
| L11C | Existing leaflets/templates with captured page and individual SVG export | Art direction, real imagery, prepress bleed/CMYK/physical proof |
| L11D | Offline creative brief with product, language and referenced assets | No AI provider connected; no image generation claimed |
| L11E | Tentabot storyboard: ordered scenes, narration, duration, captured canvas frame and JSON/SVG export | No animation, voice synthesis, audio/video rendering, or MP4 output |
| L11F | Multi-page captured compositions (12 maximum), reorder, revise through editor, print to PDF of same-size pages | Interactive browser print test and independent pages UX acceptance |
| L11G | Capture up to 24 campaign compositions; JSON media package with SVG outputs and quality reports | Authoritative campaign registry, approval, scheduling and distribution |
| L11H | Structural checks and mandatory publication blockers | No moderation, legal review, approval or accessibility certification |
| L11I | Portable JSON backup including original images, validated recovery and local storage | Browser recovery test with images and cross-device transfer |

## Local state and boundaries

The existing IndexedDB origin and workspace key are retained for upgrade compatibility (v03 record schema with optional `production`). Back up before opening older versions: a v03 save can omit the v04 production field. Use only one active version/tab at a time. Local records have no access control and should contain no personal data, production credentials or confidential imagery. Backup is unencrypted. Exported compositions always retain concept marking; production records cannot publish. Backup import checks type, limits, product/template/locale, geometry, colours, asset references, URL allowlist, raster signatures and decoded dimensions. A corrupt existing local record blocks autosave instead of silently replacing it; restoring a backup or confirming manual save can replace it.

## Browser acceptance checklist (OPEN)

1. Open at 1440×900 and maximize. Studio fills the visible viewport. Resize each sidebar, collapse both, use Preview and Fit, then reopen inspectors; no clipped controls.
2. Test tablet and phone widths. Navigation scrolls, panels remain reachable, the artboard has no accidental horizontal page overflow.
3. Import a self-owned PNG/JPEG/WebP, annotate rights/source in Asset Library, filter by product; use image in hero and brand layers. Do not use real customer data.
4. Capture two leaflet compositions in Publication Studio, edit/reorder/replace one; export each SVG and print both to PDF. Verify page count, sizes, concept notice, QR and image placement. Test mismatched formats are rejected for print.
5. Create two Tentabot storyboard scenes, set durations, narration and visual directions; capture frame, reorder, export JSON and SVG. Verify no claim of rendered video.
6. Capture two campaign formats; export JSON, inspect each embedded SVG and blocked quality report. Download creative brief.
7. Save, reload and verify image library, pages, scenes and campaign records persist. Export backup; restore it in an isolated browser profile after selecting the backup. Reject malformed backups without modifying current data.
8. Verify SVG and PNG export and browser PDF printing of Arabic and English. Check visual fidelity manually. Test QR with an independent scanner on a concept.

Local unit tests do not establish browser acceptance. The managed browser returned ERR_BLOCKED_BY_ADMINISTRATOR for loopback; no interactive claims are made. No repository integration or staging is authorized.
