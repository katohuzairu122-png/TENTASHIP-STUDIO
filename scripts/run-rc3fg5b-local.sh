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
# Only local build environment, no inherited provider keys.
(
 for name in $(compgen -e); do
  case "$name" in PATH|PATHEXT|SYSTEMROOT|SystemRoot|WINDIR|windir|SYSTEMDRIVE|SystemDrive|COMSPEC|ComSpec|TEMP|TMP|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|PROGRAMFILES|ProgramFiles|PROGRAMDATA|HOMEDRIVE|HOMEPATH|MSYSTEM|MSYS|SHELL|USERNAME|TERM|LANG|LC_ALL|PNPM_HOME|PWD|OLDPWD|SHLVL|_) ;; *) unset "$name";; esac
 done
 cd "$PKG"
 node scripts/prepare-rc3fg5b.mjs 'D:/TIDCS-HOST-RC3'
 node scripts/rc3fg5b-db.mjs generate 'D:/TIDCS-HOST-RC3'
 cd "$ROOT"
 pnpm --filter @echo-grid-feedback/api run typecheck
 pnpm --filter @echo-grid-feedback/web run typecheck
 pnpm --filter @echo-grid-feedback/api exec vitest run src/network/official-content.test.ts src/network/network-post.test.ts
 pnpm --filter @echo-grid-feedback/api run db:check
 API_BASE_URL=http://127.0.0.1:1 NEXT_TELEMETRY_DISABLED=1 TIDCS_PROJECTS_WEB_ENABLED=true TIDCS_COPY_REVIEW_WEB_ENABLED=true TIDCS_STUDIO_WEB_ENABLED=true TIDCS_DRAFT_HANDOFF_WEB_ENABLED=true pnpm --filter @echo-grid-feedback/web run build
)
docker start tidcs-rc1-postgres
[ "$(docker port tidcs-rc1-postgres 5432/tcp | tr -d '\r')" = '127.0.0.1:55432' ]
DB=tidcs_rc3fg5b_rehearsal
DB_EXISTS="$(docker exec tidcs-rc1-postgres psql -U tidcs -d postgres -Atc "select 1 from pg_database where datname='tidcs_rc3fg5b_rehearsal'" | tr -d '\r')"
if [ -z "$DB_EXISTS" ]; then docker exec tidcs-rc1-postgres createdb -U tidcs "$DB"; elif [ "$DB_EXISTS" != 1 ]; then echo 'Unexpected database lookup result'; exit 1; fi
export TIDCS_DB_PASSWORD="$(docker exec tidcs-rc1-postgres printenv POSTGRES_PASSWORD | tr -d '\r')"
export TIDCS_ALLOW_RC3FG5B_DB_REHEARSAL=yes
export TIDCS_RC3FG5B_DB_URL="postgresql://tidcs:$(node -p 'encodeURIComponent(process.env.TIDCS_DB_PASSWORD)')@127.0.0.1:55432/$DB"
unset TIDCS_DB_PASSWORD DATABASE_URL NODE_OPTIONS
cd "$PKG"
node scripts/rc3fg5b-db.mjs rehearse 'D:/TIDCS-HOST-RC3'
node scripts/rc3fg5b-host-check.mjs 'D:/TIDCS-HOST-RC3'
# Durable copy review regression on the NEW disposable DB only.
(cd "$ROOT/apps/api"; TIDCS_ALLOW_RC3FG_DB_REHEARSAL=yes TIDCS_RC3FG_DB_URL="$TIDCS_RC3FG5B_DB_URL" pnpm exec vitest run --config vitest.integration.config.ts test/integration/tidcs-copy-review.integration.test.ts)
