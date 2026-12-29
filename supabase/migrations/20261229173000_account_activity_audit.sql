CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.account_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN (
    'account_created',
    'email_confirmed',
    'phone_confirmed',
    'post_published',
    'post_liked',
    'comment_created',
    'friend_request_sent',
    'friend_request_accepted',
    'session_started'
  )),
  event_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  city text,
  state text,
  country text,
  device text,
  operating_system text,
  browser text
);

CREATE INDEX IF NOT EXISTS account_activity_user_created_idx
  ON public.account_activity (user_id, created_at DESC);

ALTER TABLE public.account_activity ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users Can Read Their Own Account Activity" ON public.account_activity;
CREATE POLICY "Users Can Read Their Own Account Activity"
  ON public.account_activity
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

REVOKE ALL ON public.account_activity FROM anon, authenticated;
GRANT SELECT ON public.account_activity TO authenticated;

CREATE OR REPLACE FUNCTION private.write_account_activity(
  p_user_id uuid,
  p_event_type text,
  p_event_data jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO public.account_activity (user_id, event_type, event_data)
  VALUES (p_user_id, p_event_type, COALESCE(p_event_data, '{}'::jsonb));
END;
$$;

CREATE OR REPLACE FUNCTION private.log_auth_account_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM private.write_account_activity(NEW.id, 'account_created', jsonb_build_object('provider', COALESCE(NEW.raw_app_meta_data->>'provider', 'unknown')));
    IF NEW.email_confirmed_at IS NOT NULL THEN
      PERFORM private.write_account_activity(NEW.id, 'email_confirmed', '{}'::jsonb);
    END IF;
    IF NEW.phone_confirmed_at IS NOT NULL THEN
      PERFORM private.write_account_activity(NEW.id, 'phone_confirmed', '{}'::jsonb);
    END IF;
  ELSE
    IF OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL THEN
      PERFORM private.write_account_activity(NEW.id, 'email_confirmed', '{}'::jsonb);
    END IF;
    IF OLD.phone_confirmed_at IS NULL AND NEW.phone_confirmed_at IS NOT NULL THEN
      PERFORM private.write_account_activity(NEW.id, 'phone_confirmed', '{}'::jsonb);
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS account_activity_auth_user_events ON auth.users;
CREATE TRIGGER account_activity_auth_user_events
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.log_auth_account_activity();

CREATE OR REPLACE FUNCTION private.log_content_account_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  actor_id uuid;
  event_name text;
  details jsonb;
BEGIN
  IF TG_TABLE_NAME = 'blog_posts' THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.status <> 'published' THEN RETURN NEW; END IF;
    ELSIF OLD.status = 'published' OR NEW.status <> 'published' THEN
      RETURN NEW;
    END IF;
    actor_id := NEW.author_id;
    event_name := 'post_published';
    details := jsonb_build_object('post_id', NEW.id, 'title', NEW.title);
  ELSIF TG_TABLE_NAME = 'post_likes' THEN
    actor_id := NEW.user_id;
    event_name := 'post_liked';
    details := jsonb_build_object('post_id', NEW.post_id);
  ELSIF TG_TABLE_NAME = 'post_comments' THEN
    actor_id := NEW.user_id;
    event_name := 'comment_created';
    details := jsonb_build_object('post_id', NEW.post_id, 'comment_id', NEW.id);
  ELSIF TG_TABLE_NAME = 'content_likes' THEN
    actor_id := NEW.user_id;
    event_name := 'post_liked';
    details := jsonb_build_object('content_type', NEW.content_type, 'content_id', NEW.content_id);
  ELSIF TG_TABLE_NAME = 'content_comments' THEN
    actor_id := NEW.user_id;
    event_name := 'comment_created';
    details := jsonb_build_object('content_type', NEW.content_type, 'content_id', NEW.content_id, 'comment_id', NEW.id);
  ELSE
    RETURN NEW;
  END IF;

  PERFORM private.write_account_activity(actor_id, event_name, details);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS account_activity_posts_published ON public.blog_posts;
CREATE TRIGGER account_activity_posts_published
  AFTER INSERT OR UPDATE OF status ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION private.log_content_account_activity();

DROP TRIGGER IF EXISTS account_activity_post_likes ON public.post_likes;
CREATE TRIGGER account_activity_post_likes
  AFTER INSERT ON public.post_likes
  FOR EACH ROW EXECUTE FUNCTION private.log_content_account_activity();

DROP TRIGGER IF EXISTS account_activity_post_comments ON public.post_comments;
CREATE TRIGGER account_activity_post_comments
  AFTER INSERT ON public.post_comments
  FOR EACH ROW EXECUTE FUNCTION private.log_content_account_activity();

DROP TRIGGER IF EXISTS account_activity_content_likes ON public.content_likes;
CREATE TRIGGER account_activity_content_likes
  AFTER INSERT ON public.content_likes
  FOR EACH ROW EXECUTE FUNCTION private.log_content_account_activity();

DROP TRIGGER IF EXISTS account_activity_content_comments ON public.content_comments;
CREATE TRIGGER account_activity_content_comments
  AFTER INSERT ON public.content_comments
  FOR EACH ROW EXECUTE FUNCTION private.log_content_account_activity();

CREATE OR REPLACE FUNCTION private.log_friend_request_sent()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.write_account_activity(
    NEW.requester_id,
    'friend_request_sent',
    jsonb_build_object('request_id', NEW.id, 'recipient_id', NEW.addressee_id)
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS account_activity_friend_request_sent ON public.friend_requests;
CREATE TRIGGER account_activity_friend_request_sent
  AFTER INSERT ON public.friend_requests
  FOR EACH ROW EXECUTE FUNCTION private.log_friend_request_sent();

CREATE OR REPLACE FUNCTION private.log_friend_request_accepted()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM 'accepted' AND NEW.status = 'accepted' THEN
    PERFORM private.write_account_activity(
      NEW.addressee_id,
      'friend_request_accepted',
      jsonb_build_object('request_id', NEW.id, 'other_user_id', NEW.requester_id, 'action', 'accepted')
    );
    PERFORM private.write_account_activity(
      NEW.requester_id,
      'friend_request_accepted',
      jsonb_build_object('request_id', NEW.id, 'other_user_id', NEW.addressee_id, 'action', 'accepted_by_recipient')
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS account_activity_friend_request_accepted ON public.friend_requests;
CREATE TRIGGER account_activity_friend_request_accepted
  AFTER UPDATE OF status ON public.friend_requests
  FOR EACH ROW EXECUTE FUNCTION private.log_friend_request_accepted();

REVOKE ALL ON FUNCTION private.write_account_activity(uuid, text, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.log_auth_account_activity() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.log_content_account_activity() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.log_friend_request_sent() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.log_friend_request_accepted() FROM PUBLIC, anon, authenticated;
