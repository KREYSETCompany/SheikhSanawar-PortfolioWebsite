-- Engagement rows contain visitor IDs and account-linked activity.
-- All public statistics are served through server-side aggregate functions instead.
DROP POLICY IF EXISTS "Engagement is publicly readable" ON public.content_engagement;
REVOKE SELECT ON TABLE public.content_engagement FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.content_engagement TO service_role;

-- Remove an unused temporary session column from the earlier unreleased draft.
DROP INDEX IF EXISTS public.content_engagement_one_view_per_session_idx;
ALTER TABLE public.content_engagement DROP COLUMN IF EXISTS session_id;
CREATE INDEX IF NOT EXISTS content_engagement_content_time_idx
  ON public.content_engagement(content_type, content_id, created_at DESC);
