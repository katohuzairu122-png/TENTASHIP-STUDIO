# RC3H1-C supervised completion

## Owner evidence
- 439/439 automated tests, 181 migrations, native Next build, narration CSP, H1B local speech/capsule, real server save, reload/playback and exact WAV/captions passed.
- retry03 contains one confirmed asset and one each `tidcs.narration_issued`, `tidcs.narration_reserved`, `tidcs.narration_confirmed` audit. No final receipt. Source and `.next` backup retained. Exact interruption cause unproven.

## Execution
Stop other processes serving or editing the isolated host. Use a newly extracted package. First invoke `node scripts/recover-rc3h1c-studio-interruption.mjs 'D:/TIDCS-HOST-RC3' --restore-stopped-isolated-host`. The conservative Windows process guard refuses relevant Node/Next/workerd processes and reports PIDs only. It does not terminate processes. Only known exact source bytes and prior build are restored; observed candidates and previous DB/private directories are retained. Do not manually delete them. Then `bash scripts/run-rc3h1c-studio.sh`. This repeats full focused host acceptance in empty `tidcs_rc3h1c_studio_retry04`; old session/Miniflare process cannot safely be resumed from the previous log alone. No old DB reset. Owner and foreign contexts are isolated and serialized, then owner reopens; actual denial and archive checks are still mandatory.

## Evidence
`TIDCS-RC3H1C-STUDIO-TRACE-<runId>.jsonl` in the host root records durable ordered checkpoint names, timestamps, child PID and port, final worker exit code/signal, and final evidence filename only. No payloads, user IDs or credentials. If interrupted again, retain this file and report its last records and worker exit output; do not immediately rerun. A valid new native receipt requires all ordered stages, exact run ID, zero worker exit, 181 migrations, all 14 PASS checkpoints, cleanup and accepted host integrity. Full combined browser acceptance is intentionally false. No production or publication authorization.

## Limitations
Windows process inventory and native browser execution require host validation; no cause is asserted for the abrupt retry03 exit. Serial contexts are a resource-isolation improvement rather than a proven fix for that interruption. Temporary artifacts from previous runs are intentionally not cleaned by this candidate.
