# P3C — Windows SQLite connection lifecycle correction

Owner transcript: all 18 AAC regressions passed; all 18 original custody tests reported WinError 32 during `TemporaryDirectory.cleanup()` when unlinking `registry.sqlite`. The repeated errors are teardown errors, not evidence of 18 independent custody assertions failing. The full Windows custody rehearsal did not run because the test command exited nonzero.

Root cause in inspected original `scripts/p3c-library.py`: `with sqlite3.connect(...) as db` commits/rolls back the transaction but does not close the connection. Initialization omitted explicit close; both test-only database mutation helpers used the same pattern. The regular library transaction method already uses `finally: db.close()` and is unchanged. Python may retain connections past context exit, including reference cycles; Windows can deny removal of the open registry. The correction uses `contextlib.closing` around the transaction context so commit/rollback precedes closure, including exceptions. No changes to schema, quotas, verification, archive, receipt, source, or publication restrictions.

## Corrected entrypoints

- `scripts/p3c-library-close-fix.py`: corrected library/CLI; use in place of the historical original.
- `tests/p3c-library-close-fix-test.py`: all 18 original assertions retained, explicit close in both direct SQLite test helpers, four additional tests (initialization success and fault, transaction rollback/close, registry rename/reopen after archive). Every test retains strong references to all real tracked connections and requires explicit closure before strict temporary-directory cleanup. No GC workaround, ignored cleanup errors, forced process termination or registry deletion.
- `scripts/p3c-rehearse-close-fix.py`: exact original lifecycle with the corrected library import.
- `scripts/verify-p3c-close-fix-package.mjs`: closed package inventory and predecessor manifest integrity.

Historical P3C files remain unchanged for evidence; do not run the old Python custody entrypoints in this candidate. The new tests supersede the old suite rather than counting both. No data migration or schema change is necessary. Use fresh isolated destination directories and the accepted P3A v2 Windows source. Preserve prior failed temporary/output directories and any existing library; do not forcibly remove locked files.

## Verification performed

Linux: 591 inherited Node tests, 18 inherited Python AAC tests, 22 corrected Python custody tests, actual local synthetic MP4 intake/decoder verification, reopen, duplicate intake, exact retrieval, archive and historical retrieval passed. The reference-tracking assertions specifically verify connection close even when Python retains the connection object. Windows file-lock behavior and full Windows custody lifecycle have not been executed in this environment; owner workstation verification remains required. This is local single-user synthetic custody only, not an authorized host/R2 library. No external generation, expenditure, production release, customer data, or publication authorization.
