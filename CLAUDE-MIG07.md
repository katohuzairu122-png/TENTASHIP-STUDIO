# MIG-07 project guide
- Read CLAUDE.md, CLAUDE-P4D.md and CLAUDE-P4D-GOVERNANCE.md as architectural history.
- STUDIO-STATUS.md is the current scope. Preserve every historic manifest and archive.
- Keep compiled dist/, node_modules, credentials, runtime DBs and output bundles out
  of Git. The Git verifier checks the exact registered baseline, tracked bytes and
  declared rebuild difference; revise it only via reviewed migration.
- Run npm ci, npm run build, node scripts/mig07/verify.mjs --build, Node regressions,
  and current Python checks. Historical P3C unfixed tests are not the current suite.
- Record evidence from actual CI separately; local fixtures never grant host or
  production authority. No provider, publication, deployment or formal gate change.
