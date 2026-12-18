-- DESIGN CANDIDATE ONLY. Do not execute. Reconcile existing authoritative schemas and
-- generate with the host Drizzle migration tooling after owner approval. No publication tables.
CREATE TABLE tidcs_preparation_reviews (
 campaign_id text PRIMARY KEY CHECK (length(campaign_id) BETWEEN 1 AND 120),
 revision integer NOT NULL CHECK (revision >= 1),
 record jsonb NOT NULL CHECK (jsonb_typeof(record) = 'object'),
 CHECK ((record ? 'campaignId' AND record->>'campaignId' = campaign_id) IS TRUE),
 CHECK ((record ? 'revision' AND (record->>'revision')::integer = revision) IS TRUE)
);
CREATE TABLE tidcs_preparation_events (
 campaign_id text NOT NULL REFERENCES tidcs_preparation_reviews(campaign_id),
 revision integer NOT NULL CHECK (revision >= 1),
 event jsonb NOT NULL CHECK (jsonb_typeof(event) = 'object'),
 PRIMARY KEY(campaign_id, revision),
 CHECK ((event ? 'campaignId' AND event->>'campaignId' = campaign_id) IS TRUE),
 CHECK ((event ? 'afterRevision' AND (event->>'afterRevision')::integer = revision) IS TRUE)
);
CREATE TABLE tidcs_product_metadata_heads (
 product_id text PRIMARY KEY CHECK (length(product_id) BETWEEN 1 AND 120),
 revision integer NOT NULL CHECK (revision >= 0)
);
CREATE TABLE tidcs_product_metadata_versions (
 product_id text NOT NULL REFERENCES tidcs_product_metadata_heads(product_id),
 revision integer NOT NULL CHECK (revision >= 1),
 record jsonb NOT NULL CHECK (jsonb_typeof(record) = 'object'),
 actor_id text NOT NULL CHECK (length(actor_id) BETWEEN 1 AND 120),
 recorded_at_ms bigint NOT NULL CHECK (recorded_at_ms >= 0),
 PRIMARY KEY(product_id, revision),
 CHECK ((record ? 'id' AND record->>'id' = product_id) IS TRUE),
 CHECK ((record ? 'revision' AND (record->>'revision')::integer = revision) IS TRUE),
 CHECK ((record ? 'claim' AND record->>'claim' = 'unverified') IS TRUE),
 CHECK ((record ? 'releaseEvidenceRef' AND record->>'releaseEvidenceRef' = '') IS TRUE)
);
-- Before any shared DB use: require append-only privileges for event/version tables,
-- host identity FK and retention reconciliation, separate runtime/migration roles,
-- and reconciliation with the existing audit ledger. No destructive rollback by default.
