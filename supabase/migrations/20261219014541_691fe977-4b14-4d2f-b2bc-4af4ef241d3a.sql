REVOKE ALL ON FUNCTION public.has_role(uuid, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, text) TO service_role;