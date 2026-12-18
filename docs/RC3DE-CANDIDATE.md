# Group 05 — RC3D/E.1 candidate

RC3C.4/5 is locally accepted according to the supplied browser report (`evidence/rc3c45-owner-reported.json`): 19/19 tests, no unexpected write, publication blocked. The corrected gateway and harness remain in the cumulative package. No remote or production release is authorized.

## Implemented
- Read-only catalogue adapter maps the existing ten proposed product identifiers to actual installed schema table names; never treats their presence as a release. Reads only current published/effective GLOBAL legal metadata in supported legal locales (en/fr/es/ar; non-English must be approved) and active community direct-publication bundle metadata. Returns no policy text, private customer data or approval references. The bundle is **not** official MEDIA publishing permission. A missing policy remains absent.
- Candidate campaign intent store: strict command keys; server-derived owner, identifier, clock; exact project/revision/product/locale evidence; catalogue hash; scoped reads; CAS revision; atomic version record; edit, schedule intent and cancel. Provisional 50 campaigns and 100 revisions. A schedule is merely a future UTC interval, not a job. `publicationBlocked:true` and `execution:'none'` are invariant. No publish action.
- SQL candidate temp head/version tables, constraints and rollback rehearsal. The actual accepted RC3C migration hashes and receipt are verified before any database connection. The actual synthetic project from the receipt is read, and only its owner is used by a **synthetic test principal adapter**, never as a production grant. Actual PostgreSQL campaign operations are inside savepoints and an outer rollback. No persistent tables, data modifications, or migration regeneration. The read-only snapshot and test phase are separate; production will require a transaction-bound resolver rechecking current evidence. The test deliberately holds the initial snapshot stable and therefore is not an authoritative live scheduler.

## Open conditions
- Owner-approved product release evidence and policy mapping per product, audience and jurisdiction (schema evidence and GLOBAL versions do not prove availability or policy applicability).
- Actual authenticated Hono and browser integration, server-authority mapping, durable Drizzle migration and PostgreSQL owner/actor/project FK constraints, independent reviewer and release controls; concurrency/author-row locking for quota serialization and append-only database permissions; retention and audit integration.
- Trusted schedule execution, revalidation at dispatch, idempotency, cancellation and official MEDIA handoff. No cron, queue, external service or publication operation has been introduced.

Local verification only: 229 standalone tests, TypeScript build, syntax check. Real PostgreSQL candidate rehearsal must run on owner machine. Keep PSC-01 locked.
