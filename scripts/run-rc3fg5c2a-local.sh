#!/usr/bin/env bash
# Execute in Git Bash for FG5C.2A durable provenance rehearsal. Preserve original env files even on failure.
set -euo pipefail
shopt -s nullglob
ROOT=/d/TIDCS-HOST-RC3
PKG="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
[ -d "$ROOT/apps/web" ]
HOLD="$(mktemp -d /d/TIDCS-RC3FG5C2A-ENV-HOLD.XXXXXXXX)"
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
# Exact local host and NEW disposable database only. Inherited credentials are removed.
(
 for name in $(compgen -e); do
  case "$name" in PATH|PATHEXT|SYSTEMROOT|SystemRoot|WINDIR|windir|SYSTEMDRIVE|SystemDrive|COMSPEC|ComSpec|TEMP|TMP|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|PROGRAMFILES|ProgramFiles|PROGRAMDATA|HOMEDRIVE|HOMEPATH|MSYSTEM|MSYS|SHELL|USERNAME|TERM|LANG|LC_ALL|PNPM_HOME|PWD|OLDPWD|SHLVL|_) ;; *) unset "$name";; esac
 done
 cd "$PKG"
 node --experimental-strip-types --test tests/rc3fg5c2a.test.mjs
 node scripts/prepare-rc3fg5c2.mjs 'D:/TIDCS-HOST-RC3'
 node scripts/rc3fg5c2-db.mjs generate 'D:/TIDCS-HOST-RC3'
 (cd "$ROOT"; pnpm --filter @echo-grid-feedback/api run typecheck; pnpm --filter @echo-grid-feedback/api exec vitest run src/network/official-media-processing.test.ts src/network/official-content.test.ts src/network/network-post.test.ts; pnpm --filter @echo-grid-feedback/api run db:check)
 docker start tidcs-rc1-postgres
 [ "$(docker port tidcs-rc1-postgres 5432/tcp | tr -d '\r')" = '127.0.0.1:55432' ]
 DB=tidcs_rc3fg5c2_rehearsal
 DB_EXISTS="$(docker exec tidcs-rc1-postgres psql -U tidcs -d postgres -Atc "select 1 from pg_database where datname='tidcs_rc3fg5c2_rehearsal'" | tr -d '\r')"
 if [ -z "$DB_EXISTS" ]; then docker exec tidcs-rc1-postgres createdb -U tidcs "$DB"; elif [ "$DB_EXISTS" != 1 ]; then echo 'Unexpected database lookup result'; exit 1; fi
 export TIDCS_DB_PASSWORD="$(docker exec tidcs-rc1-postgres printenv POSTGRES_PASSWORD | tr -d '\r')"
 export TIDCS_ALLOW_RC3FG5C2_DB_REHEARSAL=yes
 export TIDCS_RC3FG5C2_DB_URL="postgresql://tidcs:$(node -p 'encodeURIComponent(process.env.TIDCS_DB_PASSWORD)')@127.0.0.1:55432/$DB"
 unset TIDCS_DB_PASSWORD DATABASE_URL NODE_OPTIONS
 PYTHON_EXE="/d/TIDCS-RC3FG4/TENTASHIP-TIDCS/.venv-portable/Scripts/python.exe"
 [ -f "$PYTHON_EXE" ]
 "$PYTHON_EXE" -c "import PIL; print('Pillow:', PIL.__version__)"
 export TIDCS_PYTHON="$(cygpath -w "$PYTHON_EXE")"
 node scripts/rc3fg5c2-db.mjs rehearse 'D:/TIDCS-HOST-RC3'
 node scripts/rc3fg5c2-host-check.mjs 'D:/TIDCS-HOST-RC3'
)
