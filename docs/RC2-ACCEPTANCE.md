# RC2-L — Consolidated local acceptance

Status: accepted for the defined isolated local rehearsal scope, based on Owner terminal evidence. Not production-ready. Publication blocked. This document supersedes earlier pending-status entries in the original RC2 integration and patch notes. Version remains 1.0.0-rc.2 because the application has not changed since the tested overlay; this archive incorporates both corrective patches and the evidence register.

| Gate | Evidence and scope |
| --- | --- |
| RC2-A–H | Owner-reported extracted package, pinned baseline, 37 browser assets, dependency install, typecheck, targeted lint before CSP patch, successful host build and 127 static pages after CSP patch |
| RC2-CSP-01 | Studio-specific CSP override; actual browser exact header assertion passed |
| RC2-EXPORT-01 | Wrapped SVG text assertion corrected; actual SVG and PNG export browser check passed |
| RC2-I | Owner-reported 18/18 synthetic browser checks; one explicit fixture draft write; zero unexpected writes |
| RC2-J | Owner-reported 174/174 original host migrations on fresh local PostgreSQL database; candidate not mounted |
| RC2-K | Owner-reported 147 API + 50 web regression tests in 13 suites, migration drift OK |
| RC2-L | Consolidated corrected package; 160 standalone tests and 53 HTTP resources reexecuted; regenerated 37-asset bundle matches tested host digest |

Owner-reported evidence is transcribed in `evidence/rc2-owner-reported.json`. Local audit output: `evidence/rc2-consolidated-local-audit.txt`. The read-only `scripts/verify-rc2.mjs` checks the successful browser receipt, eight current overlay file hashes, matching database receipt and journal count. It does not rerun tests or query the database, prove authenticity, or verify production state. Actual receipt consistency verification requires the Owner's local files.

## Preserve and advance
Keep D:/TIDCS-HOST-BASELINE, D:/TIDCS-HOST-RC1-DISK-D, D:/TIDCS-HOST-RC2, D:/TIDCS-RC2-CLEAN and the two local rehearsal databases intact. No further installation, rebuild or migration is required to archive the accepted RC2 evidence. If using the new archive, extract to a separate directory. The standalone local origin remains 127.0.0.1:4173; back up projects before switching versions. Do not treat account-namespaced browser storage as a confidentiality boundary.

RC3 priority: integrate the existing TIDCS candidate contracts into authoritative Hono routes and host PostgreSQL schema with server-resolved authorization, revision concurrency, transactional audits and real local tests. Reuse existing MEDIA and GOV-ENG; no new publisher. Remaining gates include server persistence, actual mounted TIDCS migration and upgrade/rollback tests, private assets, provider moderation, approved catalogue and policy evidence, trusted scheduling, remaining eight host publisher languages, natural voice/animation and production security. All remote changes, staging, shared migrations and publishing remain locked under PSC-01.
