# RC3FG5DB streamed denial acceptance repair

Owner log: 32 targeted tests and Next build passed, native reviewed import and edited-copy refusal passed, then publisherJourneys line 13 returned HTTP 200 instead of the expected 404. Next App Router may stream a notFound response with HTTP 200 (https://nextjs.org/docs/app/api-reference/file-conventions/not-found). This explains a plausible harness mismatch, not proof of secure denial. Do not accept HTTP 200 alone.

This patch changes only local test scripts. The transport observes the actual existing Hono GET handoff status and a closed error envelope, recording the matching actor and copy identifier without storing content or credentials. Foreign handoff must be 404, unreviewed handoff 403, stale handoff 409. The browser must render no editor, import notice or reviewed content; no new post may be created. A streamed 200 additionally requires explicit not-found evidence and noindex. Other failures still fail. The rest of the publisher and attachment assertions remain intact.

Run scripts/run-rc3fg5db-streamed-denial-fix.sh after extracting this patch into the FG5DB package. The runner rechecks accepted overlay and migration evidence, preserves local environment isolation, and reuses the successful Next build. No source overlay, database migration, provider or deployment changes.

Validation here: 357/357 standalone tests and 37/37 targeted tests passed on Node 22.16.0; actual Next/Hono/PG browser execution on the owner's Node 24 host remains pending. No claim is made that the reported HTTP 200 was a safe denial until the strengthened evidence passes.
