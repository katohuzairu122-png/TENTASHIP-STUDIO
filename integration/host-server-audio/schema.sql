-- UNNUMBERED candidate for an isolated RC3H1-C rehearsal only; never apply to shared DB.
CREATE TABLE tidcs_narration_assets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 actor_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 project_id uuid NOT NULL REFERENCES tidcs_projects(id) ON DELETE RESTRICT,
 project_revision integer,
 state text NOT NULL DEFAULT 'issued',
 origin jsonb,
 origin_digest text,
 byte_size integer,
 created_at timestamptz NOT NULL DEFAULT now(),
 confirmed_at timestamptz,
 archived_at timestamptz,
 CONSTRAINT tidcs_narration_revision_fk FOREIGN KEY(project_id,project_revision) REFERENCES tidcs_project_revisions(project_id,revision) ON DELETE RESTRICT,
 CONSTRAINT tidcs_narration_state_check CHECK (state IN ('issued','reserved','confirmed','archived')),
 CONSTRAINT tidcs_narration_origin_check CHECK ((state='issued' AND project_revision IS NULL AND origin IS NULL AND origin_digest IS NULL AND byte_size IS NULL) OR (state<>'issued' AND project_revision IS NOT NULL AND project_revision BETWEEN 1 AND 100 AND origin IS NOT NULL AND jsonb_typeof(origin)='object' AND octet_length(origin::text)<=262144 AND origin_digest IS NOT NULL AND origin_digest ~ '^[a-f0-9]{64}$' AND (origin->>'originDigest'=origin_digest) IS TRUE AND byte_size IS NOT NULL AND byte_size BETWEEN 44 AND 5357536)),
 CONSTRAINT tidcs_narration_confirmation_check CHECK ((state IN ('confirmed','archived'))=(confirmed_at IS NOT NULL)),
 CONSTRAINT tidcs_narration_archive_check CHECK ((state='archived')=(archived_at IS NOT NULL))
);
CREATE INDEX tidcs_narration_actor_idx ON tidcs_narration_assets(actor_id,created_at);
CREATE INDEX tidcs_narration_project_idx ON tidcs_narration_assets(project_id,created_at);
CREATE FUNCTION tidcs_narration_asset_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' OR TG_OP='TRUNCATE' THEN RAISE EXCEPTION 'Narration custody is append-retained'; END IF;
 IF TG_OP='INSERT' THEN
  IF NEW.state<>'issued' THEN RAISE EXCEPTION 'Narration must begin with an intent'; END IF;
  PERFORM 1 FROM tidcs_projects WHERE id=NEW.project_id AND owner_id=NEW.actor_id FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Narration owner mismatch'; END IF;
  RETURN NEW;
 END IF;
 IF ROW(OLD.id,OLD.actor_id,OLD.project_id,OLD.created_at) IS DISTINCT FROM ROW(NEW.id,NEW.actor_id,NEW.project_id,NEW.created_at) THEN RAISE EXCEPTION 'Narration identity immutable'; END IF;
 IF OLD.state<>'issued' AND ROW(OLD.project_revision,OLD.origin,OLD.origin_digest,OLD.byte_size) IS DISTINCT FROM ROW(NEW.project_revision,NEW.origin,NEW.origin_digest,NEW.byte_size) THEN RAISE EXCEPTION 'Narration origin immutable'; END IF;
 IF NOT ((OLD.state='issued' AND NEW.state='reserved') OR (OLD.state='reserved' AND NEW.state='confirmed') OR (OLD.state='confirmed' AND NEW.state='archived')) THEN RAISE EXCEPTION 'Invalid narration transition'; END IF;
 IF OLD.confirmed_at IS NOT NULL AND OLD.confirmed_at IS DISTINCT FROM NEW.confirmed_at THEN RAISE EXCEPTION 'Confirmation time immutable'; END IF;
 IF NEW.state IN ('reserved','confirmed') THEN
  PERFORM 1 FROM tidcs_projects WHERE id=NEW.project_id AND owner_id=NEW.actor_id AND current_revision=NEW.project_revision FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Narration revision mismatch'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER tidcs_narration_asset_guard_trg BEFORE INSERT OR UPDATE OR DELETE ON tidcs_narration_assets FOR EACH ROW EXECUTE FUNCTION tidcs_narration_asset_guard();
ALTER TABLE tidcs_narration_assets ENABLE ALWAYS TRIGGER tidcs_narration_asset_guard_trg;
CREATE TRIGGER tidcs_narration_no_truncate BEFORE TRUNCATE ON tidcs_narration_assets FOR EACH STATEMENT EXECUTE FUNCTION tidcs_narration_asset_guard();
ALTER TABLE tidcs_narration_assets ENABLE ALWAYS TRIGGER tidcs_narration_no_truncate;
