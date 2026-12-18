CREATE TEMP TABLE tidcs_campaign_intent_heads (
 id uuid PRIMARY KEY, owner_id uuid NOT NULL, revision integer NOT NULL CHECK (revision BETWEEN 1 AND 100), record jsonb NOT NULL,
 CHECK ((record->>'id'=id::text AND record->>'ownerId'=owner_id::text AND (record->>'revision')::int=revision AND record->>'status' IN ('draft','scheduled_intent','cancelled') AND record->'publicationBlocked'='true'::jsonb AND record->>'execution'='none') IS TRUE),
 CHECK (octet_length(record::text)<=65536)
) ON COMMIT DROP;
CREATE TEMP TABLE tidcs_campaign_intent_versions (
 id uuid NOT NULL REFERENCES tidcs_campaign_intent_heads(id), revision integer NOT NULL CHECK (revision BETWEEN 1 AND 100), record jsonb NOT NULL, actor_id uuid NOT NULL, recorded_at_ms bigint NOT NULL CHECK (recorded_at_ms>=0), PRIMARY KEY(id,revision),
 CHECK ((record->>'id'=id::text AND record->>'ownerId'=actor_id::text AND (record->>'revision')::int=revision AND record->'publicationBlocked'='true'::jsonb AND record->>'execution'='none' AND (record->>'recordedAt')::bigint=recorded_at_ms) IS TRUE),
 CHECK (octet_length(record::text)<=65536)
) ON COMMIT DROP;
