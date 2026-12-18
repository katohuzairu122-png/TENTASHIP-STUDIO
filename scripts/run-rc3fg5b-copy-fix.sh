#!/usr/bin/env bash
# Execute in Git Bash for FG5B. Preserve original env files even on failure.
set -euo pipefail
shopt -s nullglob
ROOT=/d/TIDCS-HOST-RC3
PKG="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
[ -d "$ROOT/apps/web" ]
HOLD="$(mktemp -d /d/TIDCS-RC3FG5B-ENV-HOLD.XXXXXXXX)"
ORIGINALS=(); BACKUPS=()
restore_env(){
 for i in "${!ORIGINALS[@]}"; do
  if [ -e "${ORIGINALS[$i]}" ]; then echo "RESTORE CONFLICT: ${ORIGINALS[$i]}; original backup: ${BACKUPS[$i]}" >&2
  elif mv "${BACKUPS[$i]}" "${ORIGINALS[$i]}"; then echo "RESTORED: ${ORIGINALS[$i]}"
  else echo "Backup preserved: ${BACKUPS[$i]}" >&2; fi
 done
 rmdir "$HOLD" 2>/dev/null || true
}
trap restore_env EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
for DIR in "$ROOT" "$ROOT/apps/api" "$ROOT/apps/web"; do
 for FILE in "$DIR"/.env "$DIR"/.env.* "$DIR"/.dev.vars "$DIR"/.dev.vars.*; do
  case "$FILE" in *example|*sample|*template) continue;; esac
  [ -f "$FILE" ] || continue
  BACKUP="$HOLD/${#ORIGINALS[@]}"; mv "$FILE" "$BACKUP"; ORIGINALS+=("$FILE"); BACKUPS+=("$BACKUP"); echo "ISOLATED: $FILE"
 done
done
# Only the disposable database; do not rebuild or reapply migrations.
(
 for name in $(compgen -e); do
  case "$name" in PATH|PATHEXT|SYSTEMROOT|SystemRoot|WINDIR|windir|SYSTEMDRIVE|SystemDrive|COMSPEC|ComSpec|TEMP|TMP|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|PROGRAMFILES|ProgramFiles|PROGRAMDATA|HOMEDRIVE|HOMEPATH|MSYSTEM|MSYS|SHELL|USERNAME|TERM|LANG|LC_ALL|PNPM_HOME|PWD|OLDPWD|SHLVL|_) ;; *) unset "$name";; esac
 done
 docker start tidcs-rc1-postgres
 [ "$(docker port tidcs-rc1-postgres 5432/tcp | tr -d '\r')" = '127.0.0.1:55432' ]
 export TIDCS_DB_PASSWORD="$(docker exec tidcs-rc1-postgres printenv POSTGRES_PASSWORD | tr -d '\r')"
 export TIDCS_ALLOW_RC3FG5B_DB_REHEARSAL=yes
 export TIDCS_RC3FG5B_DB_URL="postgresql://tidcs:$(node -p 'encodeURIComponent(process.env.TIDCS_DB_PASSWORD)')@127.0.0.1:55432/tidcs_rc3fg5b_rehearsal"
 unset TIDCS_DB_PASSWORD DATABASE_URL NODE_OPTIONS
 cd "$PKG"
 node scripts/fix-rc3fg5b-copy-regression.mjs 'D:/TIDCS-HOST-RC3'
 cd "$ROOT/apps/api"
 export TIDCS_ALLOW_RC3FG_DB_REHEARSAL=yes
 export TIDCS_RC3FG_DB_URL="$TIDCS_RC3FG5B_DB_URL"
 REPORT="$ROOT/TIDCS-RC3FG5B-COPY-REGRESSION-$(node -p 'Date.now()').json"
 pnpm exec vitest run --config vitest.integration.config.ts test/integration/tidcs-copy-review.integration.test.ts --reporter=default --reporter=json --outputFile="$(cygpath -w "$REPORT")"
 node -e 'const a=require("node:assert/strict"),r=JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8"));a.equal(r.numPassedTests,9);a.equal(r.numTotalTests,9);a.equal(r.numFailedTests,0);a.equal(r.numPendingTests,0);console.log("PASS: 9/9 durable copy-review regression tests; no skips")' "$(cygpath -w "$REPORT")"
 echo "Evidence: $(cygpath -w "$REPORT")"
)
