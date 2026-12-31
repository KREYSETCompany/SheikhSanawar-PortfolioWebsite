-- Engagement rows contain visitor IDs and account-linked activity.
-- All public statistics are served through server-side aggregate functions instead.
DROP POLICY IF EXISTS "Engagement is publicly readable" ON public.content_engagement;
REVOKE SELECT ON TABLE public.content_engagement FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.content_engagement TO service_role;
