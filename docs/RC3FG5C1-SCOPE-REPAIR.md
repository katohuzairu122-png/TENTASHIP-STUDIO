# FG5C.1 local fixture scope repair

The original synthetic fixture computed the composition digest from the source JSON file after inserting it into a JSONB column. The bridge computes the digest from the persisted composition. JSONB can reorder object properties; the established digest uses JSON.stringify and is order-sensitive. This is the identified source mismatch consistent with STALE_OR_DENIED_SCOPE in the first valid registration.

The corrected fixture hashes INSERT RETURNING composition and independently checks a SELECT read-back. An explicit wrong-composition-digest rejection remains required. Host code, overlay hashes, migration ledger, scope checks and moderation controls are unchanged.

Run scripts/run-rc3fg5c1-scope-fix.sh in Git Bash from the existing extracted package. It uses only the accepted local database, verified host overlay, rollback transaction and ephemeral R2. No migration or deployment. Two fixture tests exercise reordered object properties and missing/ambiguous saved values. The actual host result is pending.
