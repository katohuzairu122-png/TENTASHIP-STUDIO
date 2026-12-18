#!/usr/bin/env bash
# P0 combined native publisher and narration rehearsal. Preserve original env files even on failure.
set -euo pipefail
shopt -s nullglob
ROOT=/d/TIDCS-HOST-RC3
PKG="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
[ -d "$ROOT/apps/web" ]
# Fail before database or environment changes when an interrupted native overlay remains.
node "$PKG/scripts/assert-rc3h1c-native-clean.mjs" "D:/TIDCS-HOST-RC3"
(cd "$PKG"; node --input-type=module -e 'import {stoppedWindowsHost} from "./scripts/recover-rc3h1c-studio-interruption.mjs"; import {assertNoCombinedResidue} from "./scripts/p0-combined-policy.mjs"; import {verifyFinished} from "./scripts/rc3h1c-studio-trace.mjs"; stoppedWindowsHost(); await assertNoCombinedResidue("D:/TIDCS-HOST-RC3/apps/api"); console.log("PREDECESSOR VERIFIED:",await verifyFinished("D:/TIDCS-HOST-RC3","bda870fa9f768b65287335c73921dff6"));')
HOLD="$(mktemp -d /d/TIDCS-RC3H1C-ENV-HOLD.XXXXXXXX)"
ORIGINALS=(); BACKUPS=()
restore_env(){
 local original_status=$? restore_failed=0
 for i in "${!ORIGINALS[@]}"; do
  if [ -e "${ORIGINALS[$i]}" ]; then echo "RESTORE CONFLICT: ${ORIGINALS[$i]}; original backup: ${BACKUPS[$i]}" >&2; restore_failed=1
  elif mv "${BACKUPS[$i]}" "${ORIGINALS[$i]}"; then echo "RESTORED: ${ORIGINALS[$i]}"
  else echo "Backup preserved: ${BACKUPS[$i]}" >&2; restore_failed=1; fi
 done
 rmdir "$HOLD" 2>/dev/null || restore_failed=1
 if [ "$restore_failed" -ne 0 ]; then echo "P0 ENV RESTORE BLOCKED" >&2; exit 1; fi
 echo "PASS: P0 environment restored"
 exit "$original_status"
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
 node scripts/verify-rc3h1c-package.mjs
 node --experimental-strip-types --test tests/*.test.mjs
 # Read-only verification of the previously applied host overlay.
 node --input-type=module -e 'import {verifyH1B} from "./scripts/prepare-rc3h1b.mjs"; await verifyH1B("D:/TIDCS-HOST-RC3"); console.log("PASS: verified H1B overlay");'
 node --input-type=module -e 'import {readFile} from "node:fs/promises"; import {verifyNumberedReceipt,receiptFile} from "./scripts/rc3h1c-studio-host-check.mjs"; verifyNumberedReceipt(JSON.parse(await readFile("D:/TIDCS-HOST-RC3/"+receiptFile,"utf8"))); console.log("PASS: prior numbered acceptance receipt");'
 PYTHON_EXE="/d/TIDCS-RC3FG4/TENTASHIP-TIDCS/.venv-portable/Scripts/python.exe"
 [ -f "$PYTHON_EXE" ] || { echo 'Prior accepted local Pillow environment missing; stop before database creation.' >&2; exit 1; }
 "$PYTHON_EXE" -c "import PIL; print('Pillow:', PIL.__version__)"
 export TIDCS_PYTHON="$(cygpath -w "$PYTHON_EXE")"
 docker start tidcs-rc1-postgres
 [ "$(docker port tidcs-rc1-postgres 5432/tcp | tr -d '\r')" = '127.0.0.1:55432' ]
 DB=tidcs_rc3h1c_combined01
 DB_EXISTS="$(docker exec tidcs-rc1-postgres psql -X -v ON_ERROR_STOP=1 -U tidcs -d postgres -Atc "select 1 from pg_database where datname='tidcs_rc3h1c_combined01'" | tr -d '\r')"
 if [ -z "$DB_EXISTS" ]; then
  docker exec tidcs-rc1-postgres createdb -U tidcs "$DB"
 elif [ "$DB_EXISTS" != 1 ]; then
  echo 'Unexpected database lookup result'; exit 1
 fi
 # Independent early read-only check; the host checker repeats this gate before any migration.
 DB_OBJECTS="$(docker exec tidcs-rc1-postgres psql -X -v ON_ERROR_STOP=1 -U tidcs -d "$DB" -Atc "select count(*)::int from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname not like 'pg_%' and n.nspname<>'information_schema'" | tr -d '\r')"
 if [ "$DB_OBJECTS" != 0 ]; then
  echo "STUDIO DATABASE PREFLIGHT BLOCKED: $DB is not empty; preserve it and use a new explicitly gated candidate." >&2
  exit 1
 fi
 echo "PASS: exact isolated Studio database is empty: $DB"
 export TIDCS_DB_PASSWORD="$(docker exec tidcs-rc1-postgres printenv POSTGRES_PASSWORD | tr -d '\r')"
 export TIDCS_ALLOW_P0_COMBINED_REHEARSAL=yes
 export TIDCS_H1C_DB_URL="postgresql://tidcs:$(node -p 'encodeURIComponent(process.env.TIDCS_DB_PASSWORD)')@127.0.0.1:55432/$DB"
 unset TIDCS_DB_PASSWORD DATABASE_URL NODE_OPTIONS
 if node scripts/p0-combined-supervise.mjs 'D:/TIDCS-HOST-RC3'; then
  echo 'PASS: supervised combined P0 runner completed'
 else
  rc=$?; echo "STUDIO SUPERVISOR EXIT: $rc (preserve trace and prior database)" >&2; exit "$rc"
 fi
)
