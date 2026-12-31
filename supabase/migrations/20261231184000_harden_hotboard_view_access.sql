-- Keep Hotboard aggregation behind server-side service-role access.
-- The view uses invoker permissions and is not readable by public API roles.
ALTER VIEW public.hotboard_today SET (security_invoker = true);
REVOKE ALL ON TABLE public.hotboard_today FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.hotboard_today TO service_role;

COMMENT ON VIEW public.hotboard_today IS
  'Server-side aggregate for Hotboard rankings. Access is restricted to service_role; never expose raw engagement rows through the public API.';
