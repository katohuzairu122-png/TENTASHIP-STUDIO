# L03 visual engine — local development increment 0.2.0

## Implemented scope

| Block | Implemented in this package | Boundary |
|---|---|---|
| L03A | Three-panel responsive studio, toolbar, concept status, resource library, inspector | Next.js/PCC integration not performed |
| L03B | Local master-logo reference and five editable concept palette tokens | No institutional approval or real token/asset registry adapter |
| L03C | Fixed working artboard with format ratio, fit/zoom, solid/gradient background and editable layer renderer | DOM renderer only; not a print or video renderer |
| L03D | Select, drag, numeric position/size, stacking, visibility, locks, custom layers, undo/redo | In-memory state, max 40 layers; mandatory layers cannot be deleted but may be hidden for concept review |
| L03E | Three system font stacks, text content, font size, weight, alignment, color and opacity | No font embedding, text overflow preflight or multilingual composition engine |
| L03F | Local raster import, reference logo, image library, fit and focal position, image removal | No production storage, moderation, antivirus, external services or background removal |

## Data model and design decisions

`src/03-design/composition.ts` owns the pure composition model and layer updates. The geometry is stored in percentages of a 1080-unit-wide artboard, with height calculated from the selected format. Layers are ordered bottom-to-top. All edits produce a new composition; the browser keeps bounded undo and redo history for each product/format pair. Existing draft compositions are preserved when switching between them during the session. The browser draws using the DOM and CSS; original abstract geometric artwork is supplied as editable hero placeholders. These motifs, the five provisional palette families and starter copy are concept studies, not approved media or product release evidence. The same catalogue and format contracts from 0.1.0 remain in use. Logo reference is local to a composition; a new composition inherits the current reference, while previously edited compositions keep their own values.

`src/03-design/assets.ts` checks file signatures, file size (8 MiB) and decoded dimensions (32 million pixels). The library has a 24-image cap. SVG and HTML imports are not supported. Local images use object URLs and are not sent to any server. Checks are a local convenience only and must not substitute for trusted server-side validation, moderation, rights checks or malware scanning. No asset gets an approved status from the browser.

## Remaining layers

L03G–L03L: reviewed professional template collection, authoritative brand tokens, localized/RTL composition, persistent local projects and recovery, true export with print preflight and verified QR integration, expanded responsive/accessibility acceptance. L08–L14: real data/API integration, media production, education, analytics and staging acceptance. No staging or production action is authorized. No AI imagery, third-party bank graphics or official logo is bundled. No QR, save, publish or export control is presented as functional in this increment.

## Manual browser acceptance

1. Start `node preview/server.mjs` and open the local URL. Confirm the initial Loyalty artboard, 10 products and 6 formats. Switch product/format and return; verify edits are retained during the session.
2. Select headline, change text/size/font/colour; drag it, change numeric geometry; undo and redo. Lock it and confirm controls are disabled; unlock, hide and show. Add a custom shape, change stacking, delete it.
3. Load your approved logo as a local reference, verify appearance and remove it. Select Hero visual, import a PNG/JPEG/WebP, change fit and focal positions. Try an unsupported file and verify it is rejected.
4. Change base and blend colors, switch solid/gradient, adjust angle and zoom. Confirm the product stays unverified and no publication occurs.
5. Repeat at narrow width. Confirm no horizontal page overflow; use scrollable artboard and collapsible panels. Close/reload only after review: unsaved session edits disappear.

## Evidence

TypeScript build and 27 unit tests (16 baseline + 11 new) pass. Local server HTTP smoke checks pass. Browser navigation in the test environment is blocked by managed Chromium policy (`ERR_BLOCKED_BY_ADMINISTRATOR`); interactive browser acceptance is not verified. Use the manual steps above on the owner's machine. No GitHub, remote branch, migration or staging changes.
