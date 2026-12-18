# MIG-07A–F — repository migration and reconciliation
Predecessor: main at 443387af33f7807af38ceeac498a51153857e060.
Scope: no new P4E runtime, native acceptance, publication or production authority.

## A — records
Import the three preserved Windows/P4D validation records in docs/governance.
Do not reinterpret the historical P0 or local synthetic P4D evidence.

## B — integrity
The immutable P4D governed ZIP contains 766 files; 112 generated dist/ files
are excluded from Git. The repository imported 679 tracked files. The source
baseline manifest enumerates tracked byte hashes and modes (including historic
architecture/governance and migration archive checksums). Only documented
.gitignore, README and package metadata differ from the ZIP; original ZIP
manifests are unchanged. Git checkout byte preservation is explicit via
.gitattributes. The Git-aware verifier requires exact tracked inventory, exact
source bytes, clean worktree relative to the index and no untracked nonignored
files. It is intentionally not a replacement for the strict ZIP validator.
The manifest is versioned review evidence, not an external signature.

## C/D — reproducible CI and validation
The existing lock pins TypeScript 5.9.3. Clean build emits all 112 archived
outputs; 111 are byte-identical, and one declaration
dist/11-production/ai-generation-mock.d.ts has the exact registered compiler
difference (text/plain Uint8Array<ArrayBuffer> instead of ArrayBufferLike).
No JavaScript output differs. Any other output difference blocks the baseline.

Run from a clean checkout with Node 24.16.0 and Python 3.13:
```sh
npm ci
npm run build
node scripts/mig07/verify.mjs --build
node --test scripts/mig07/verify.test.mjs
node --experimental-strip-types --test --test-reporter=spec tests/*.test.mjs
```
The CI workflow installs Pillow and FFmpeg/FFprobe + flite + font dependencies
and renders/verifies all three local fixtures outside the checkout; it runs the
18+22+8 current Python checks and 14 governed custody tests against freshly
generated landscape output. This validates candidate behavior, not a native
host, real product facts, actual speech origin or production storage. Previous
Windows failure remains historical; current close-fix tests are authoritative.

## E/F — governance and baseline
The current status is linked from README and maintained outside historical
archive records. Preserve the exact gate register (227, all unaccepted).
A hosted run must succeed and the PR must be reviewed before treating this
branch as the repository's established baseline. No auto-merge or release.
