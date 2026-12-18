CREATE FUNCTION tidcs_attachment_origin_guard() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
 IF TG_OP <> 'INSERT' THEN RAISE EXCEPTION 'TIDCS attachment origin is immutable'; END IF;
 PERFORM 1 FROM network_official_media_jobs j
 JOIN network_official_media m ON m.id=j.input_id
 JOIN network_post_revisions r ON r.id=j.revision_id
 JOIN network_posts n ON n.id=r.post_id
 JOIN tidcs_projects p ON p.id=NEW.project_id
 JOIN tidcs_project_revisions pr ON pr.project_id=p.id AND pr.revision=NEW.project_revision
 JOIN tidcs_private_assets a ON a.id=NEW.asset_id
 WHERE j.id=NEW.job_id AND j.state='VALIDATING' AND j.cancelled_at IS NULL
 AND m.revision_id=NEW.official_revision_id AND r.id=NEW.official_revision_id
 AND m.author_user_id=NEW.actor_id AND r.created_by=NEW.actor_id AND n.author_user_id=NEW.actor_id
 AND n.content_class='official' AND n.state IN ('unpublished','published') AND r.status='draft'
 AND r.content_digest=NEW.official_content_digest AND m.content_digest=NEW.official_content_digest
 AND m.checksum=NEW.prepared_sha256 AND m.content_type=NEW.content_type
 AND p.owner_id=NEW.actor_id AND p.current_revision=NEW.project_revision
 AND a.actor_id=NEW.actor_id AND a.project_id=NEW.project_id AND a.state='quarantined'
 AND a.sha256=NEW.source_sha256 AND a.byte_size=NEW.source_byte_size AND a.content_type=NEW.content_type
 FOR SHARE OF j,m,r,n,p,pr,a;
 IF NOT FOUND THEN RAISE EXCEPTION 'TIDCS attachment origin does not match current reservation'; END IF;
 RETURN NEW;
END
$fn$;
--> statement-breakpoint
CREATE TRIGGER tidcs_attachment_origin_guard_trg BEFORE INSERT OR UPDATE OR DELETE ON tidcs_attachment_origins FOR EACH ROW EXECUTE FUNCTION tidcs_attachment_origin_guard();
--> statement-breakpoint
ALTER TABLE tidcs_attachment_origins ENABLE ALWAYS TRIGGER tidcs_attachment_origin_guard_trg;
--> statement-breakpoint
CREATE TRIGGER tidcs_attachment_origin_no_truncate BEFORE TRUNCATE ON tidcs_attachment_origins FOR EACH STATEMENT EXECUTE FUNCTION network_truncate_denied();
--> statement-breakpoint
ALTER TABLE tidcs_attachment_origins ENABLE ALWAYS TRIGGER tidcs_attachment_origin_no_truncate;
