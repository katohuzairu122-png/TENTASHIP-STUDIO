# RC3FG5D-A — rehearsal router assembly repair

Owner-reported result: strict copy-review path and German review/handoff passed. The subsequent selection route mount failed at host-check line 36 because Hono SmartRouter builds its matcher on the first request and rejects subsequent route additions.

The rehearsal now assembles all four previously intended route modules before any requests. The previous strict-path repair remains intact. No host source or manifest changes, database migrations, external calls, or new build required. The runner retains exact host, environment isolation, ledger, source overlay, local database and publication-hold guards. Synthetic rows committed during earlier attempts remain in the disposable rehearsal database; this run creates fresh fixtures.

Local package validation: 16 targeted Node tests (13 previous + 3 new lifecycle/source tests), script syntax, ZIP integrity. Lifecycle tests use a locked-matcher model; actual Hono, Next and browser acceptance remain to be verified by running the supplied shell script on the local host. No release acceptance is inferred.
