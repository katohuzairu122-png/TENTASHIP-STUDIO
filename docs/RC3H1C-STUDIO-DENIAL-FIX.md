# RC3H1-C native denial response correction — retry06

Status: candidate; actual Windows native acceptance pending. No release or publication authorization.

## Evidence
Retry05 log (17 December 2026) shows the exact foreign actor and requested audio asset binding (`bound:true`), upstream Hono 404, body read, tasks completion and HTTP finish/close within 74 ms. Browser `page.evaluate` still timed out despite the 90-second diagnostic deadline. Host build, private custody/reload, wrong scope, publication denial and prior 181-migration rehearsal passed. No final acceptance receipt was written. Original host source, previous build and environment were reported restored.

## Correction
The native Next gateway waited for `upstream.body.cancel()` before returning a sanitized non-200 response (and before rejecting an unexpected MIME). Cancellation of a cloned/teed stream can remain pending. Initiate cancellation, handle rejection, and return the fail-closed response without awaiting the cleanup promise. This is an evidence-based candidate fix, not proof of the precise Windows/Next.js runtime root cause. The gateway still checks local feature gates, origin, session scope, live author permission and server-owned access token; the upstream still authorizes the actual actor/project/asset. No rejected response bytes are forwarded. Successful audio still uses the same bounded byte reader. No migration SQL, custody logic, Hono authorization, browser denial assertions, deadlines or supervisor acceptance conditions are relaxed.

## Verification
Four new tests execute the candidate handler with synthetic host dependencies, including a stream whose cancellation stays pending, wrong MIME, revoked author and exact successful WAV bytes. Full standalone Node suite: 454 passed, 0 failed in this environment (includes previous 450). This is not a native Windows/Next acceptance run. Exact browser 404 private JSON and actual backend binding remain required, followed by live revocation, stale and archived history, ledger integrity, cleanup, receipt and supervisor verification.

## Rehearsal
Use the newly gated empty local database `tidcs_rc3h1c_studio_retry06` only. Preserve retry05 and older databases. Do not reset any database or force overwrite unknown retained source bytes. Stop only previous owned isolated host processes. See `RC3H1-C-STUDIO-START.txt`. Retain the 90-second diagnostic request deadline and `H1C_FOREIGN_TRANSPORT` output. On failure, preserve trace and prior database; no automatic retry. Production, external provider activation and publication remain blocked.
