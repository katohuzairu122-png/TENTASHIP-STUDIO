#!/usr/bin/env bash
# Execute in Git Bash for H1B native narration and combined acceptance. Preserve original env files even on failure.
set -euo pipefail
shopt -s nullglob
ROOT=/d/TIDCS-HOST-RC3
PKG="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
[ -d "$ROOT/apps/web" ]
HOLD="$(mktemp -d /d/TIDCS-RC3H1B-ENV-HOLD.XXXXXXXX)"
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
 export TIDCS_H1_ENGINE="${1:-windows-sapi}"
 node --experimental-strip-types --test tests/*.test.mjs
 if [ ! -f "$ROOT/TIDCS-RC3H1B-OVERLAY.json" ]; then node scripts/rc3h1-local-check.mjs 'D:/TIDCS-HOST-RC3' "$TIDCS_H1_ENGINE"; fi
 node scripts/prepare-rc3h1b.mjs 'D:/TIDCS-HOST-RC3'
 # Native publisher and Studio source changed. Rebuild with local-only draft controls.
 (cd "$ROOT"; pnpm --filter @echo-grid-feedback/web run typecheck; API_BASE_URL=http://127.0.0.1:1 NEXT_TELEMETRY_DISABLED=1 TIDCS_PROJECTS_WEB_ENABLED=true TIDCS_COPY_REVIEW_WEB_ENABLED=true TIDCS_FULL_PUBLISHER_WEB_ENABLED=true TIDCS_NARRATION_WEB_ENABLED=true TIDCS_ATTACHMENTS_WEB_ENABLED=true TIDCS_STUDIO_WEB_ENABLED=true TIDCS_DRAFT_HANDOFF_WEB_ENABLED=true pnpm --filter @echo-grid-feedback/web run build)
 # Existing API source and migrations unchanged; use only accepted local database.
 [ -f "$ROOT/apps/web/.next/BUILD_ID" ]
 docker start tidcs-rc1-postgres
 [ "$(docker port tidcs-rc1-postgres 5432/tcp | tr -d '\r')" = '127.0.0.1:55432' ]
 DB=tidcs_rc3fg5c2_rehearsal
 [ "$(docker exec tidcs-rc1-postgres psql -U tidcs -d postgres -Atc "select 1 from pg_database where datname='tidcs_rc3fg5c2_rehearsal'" | tr -d '\r')" = 1 ]
 export TIDCS_DB_PASSWORD="$(docker exec tidcs-rc1-postgres printenv POSTGRES_PASSWORD | tr -d '\r')"
 export TIDCS_ALLOW_RC3FG5C2_DB_REHEARSAL=yes
 export TIDCS_RC3FG5C2_DB_URL="postgresql://tidcs:$(node -p 'encodeURIComponent(process.env.TIDCS_DB_PASSWORD)')@127.0.0.1:55432/$DB"
 unset TIDCS_DB_PASSWORD DATABASE_URL NODE_OPTIONS
 PYTHON_EXE="/d/TIDCS-RC3FG4/TENTASHIP-TIDCS/.venv-portable/Scripts/python.exe"
 [ -f "$PYTHON_EXE" ]
 "$PYTHON_EXE" -c "import PIL; print('Pillow:', PIL.__version__)"
 export TIDCS_PYTHON="$(cygpath -w "$PYTHON_EXE")"
 node scripts/rc3h1b-host-check.mjs 'D:/TIDCS-HOST-RC3'
)
