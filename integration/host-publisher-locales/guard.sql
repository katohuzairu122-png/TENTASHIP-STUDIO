-- RC3FG.5B: preserve the business/customer locale scope even if a caller bypasses the API.
CREATE FUNCTION public.tidcs_guard_extended_official_locale() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
BEGIN
  IF NEW.content_locale IN ('de','hi','bn','ur','sw','tr','zh','tl') AND NOT EXISTS (
    SELECT 1 FROM public.network_posts p WHERE p.id=NEW.post_id AND p.content_class='official'
  ) THEN
    RAISE EXCEPTION 'Extended locales are restricted to official MEDIA drafts' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER tidcs_extended_official_locale_guard BEFORE INSERT OR UPDATE OF content_locale,post_id ON public.network_post_revisions FOR EACH ROW EXECUTE FUNCTION public.tidcs_guard_extended_official_locale();
