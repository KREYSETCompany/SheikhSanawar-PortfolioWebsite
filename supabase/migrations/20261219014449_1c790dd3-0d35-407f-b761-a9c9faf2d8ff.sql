CREATE TABLE public.account_contacts (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  phone text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
CREATE INDEX account_contacts_phone_idx ON public.account_contacts (phone);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.account_contacts TO authenticated;
GRANT ALL ON public.account_contacts TO service_role;
ALTER TABLE public.account_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users Can Manage Their Own Phone Number" ON public.account_contacts
  FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id AND phone ~ '^\+?[0-9]{7,15}$');
CREATE TRIGGER account_contacts_updated BEFORE UPDATE ON public.account_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, text) TO authenticated, service_role;

INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'admin'
FROM auth.users u
WHERE lower(u.email) IN ('sheikhsanawar20@gmail.com', 'gamerowlen@gmail.com', 'kreysettechnologies@gmail.com')
  AND u.email_confirmed_at IS NOT NULL
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.ensure_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  supplied_username text := coalesce(NEW.raw_user_meta_data ->> 'preferred_username', '');
  supplied_name text := left(coalesce(NEW.raw_user_meta_data ->> 'full_name', ''), 100);
  supplied_phone text := coalesce(NEW.raw_user_meta_data ->> 'mobile_number', '');
  generated_username text := 'user_' || replace(NEW.id::text, '-', '');
BEGIN
  INSERT INTO public.profiles (id, name, username)
  VALUES (
    NEW.id,
    supplied_name,
    CASE WHEN supplied_username ~ '^[A-Za-z0-9_]{3,40}$' THEN supplied_username ELSE generated_username END
  )
  ON CONFLICT (id) DO NOTHING;

  IF supplied_phone ~ '^\+?[0-9]{7,15}$' THEN
    INSERT INTO public.account_contacts (user_id, phone)
    VALUES (NEW.id, supplied_phone)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.notify_friend_request_activity() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_chat_message_activity() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_call_activity() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notify_friend_request_activity() TO service_role;
GRANT EXECUTE ON FUNCTION public.notify_chat_message_activity() TO service_role;
GRANT EXECUTE ON FUNCTION public.notify_call_activity() TO service_role;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO service_role;
REVOKE ALL ON FUNCTION public.are_friends_with(uuid, uuid) FROM public, anon;
REVOKE ALL ON FUNCTION public.respond_to_friend_request(uuid, boolean) FROM public, anon;
REVOKE ALL ON FUNCTION public.respond_to_call(uuid, text, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.are_friends_with(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.respond_to_friend_request(uuid, boolean) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.respond_to_call(uuid, text, jsonb) TO authenticated, service_role;