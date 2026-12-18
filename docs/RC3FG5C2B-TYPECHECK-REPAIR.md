# RC3FG5C2B compiler compatibility repair

Local host validation stopped at TypeScript compilation after all eight targeted tests passed and the overlay had been applied. Two files require repair:

- `attachment-api-contract.ts`: explicitly supply `ignoreBOM:false` to satisfy the installed Cloudflare Workers type while retaining the decoder's default BOM handling and fatal UTF-8 validation.
- `attachment-api.routes.ts`: explicitly parameterize the existing generic database helper with the union of the awaited return types of cancel, retry and recover. This preserves every operation's distinct response schema without introducing `any` or weakening authorization.

The repair checks all five original source hashes from the failed host overlay, the exact predecessor manifest hash, and the local host directory. It updates only the two repaired files and their manifest hashes, then re-runs the original full overlay verification, including prior acceptance and migration integrity. It restores the original files and manifest if verification fails. Re-running an already repaired overlay is allowed only after full verification.

Run `bash scripts/run-rc3fg5c2b-typecheck-fix.sh` from the existing FG5C2B package directory after extracting the repair ZIP. No new migration or database creation is performed. The original isolated runner resumes full host compilation, existing MEDIA regression checks, drift checks and the authenticated persistent-storage rehearsal.

Local preparation checks: eight targeted tests passed again; isolated strict TypeScript reproduction of both compiler contracts passed; Node and Bash syntax checks passed. Full host TypeScript compilation and authenticated operational acceptance remain pending. No publication or provider activation is authorized.
