DROP POLICY IF EXISTS "blog_storage_public_read" ON storage.objects;
CREATE POLICY "blog_storage_public_read" ON storage.objects FOR SELECT TO anon, authenticated USING (
  bucket_id = 'blog-media' AND (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.avatar_path = objects.name)
    OR EXISTS (
      SELECT 1 FROM public.blog_posts p
      WHERE p.status = 'published' AND p.published_at IS NOT NULL AND p.published_at <= now()
        AND EXISTS (SELECT 1 FROM jsonb_array_elements(p.media) m WHERE m.value ->> 'path' = objects.name)
    )
  )
);

CREATE TABLE public.friend_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  addressee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT friend_requests_no_self CHECK (requester_id <> addressee_id),
  CONSTRAINT friend_requests_pair_unique UNIQUE (requester_id, addressee_id)
);
GRANT SELECT, INSERT, DELETE ON public.friend_requests TO authenticated;
GRANT ALL ON public.friend_requests TO service_role;
ALTER TABLE public.friend_requests ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.are_friends_with(p_first uuid, p_second uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auth.uid() IS NOT NULL
    AND auth.uid() IN (p_first, p_second)
    AND EXISTS (
      SELECT 1 FROM public.friend_requests r
      WHERE r.status = 'accepted'
        AND ((r.requester_id = p_first AND r.addressee_id = p_second)
          OR (r.requester_id = p_second AND r.addressee_id = p_first))
    );
$$;
REVOKE ALL ON FUNCTION public.are_friends_with(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.are_friends_with(uuid, uuid) TO authenticated;
CREATE POLICY "Friend Requests Are Visible To Their Participants" ON public.friend_requests FOR SELECT TO authenticated USING (auth.uid() = requester_id OR auth.uid() = addressee_id);
CREATE POLICY "A User Can Send Their Own Friend Request" ON public.friend_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = requester_id AND NOT public.are_friends_with(requester_id, addressee_id));
CREATE POLICY "A Participant Can Cancel Or Remove A Friend Request" ON public.friend_requests FOR DELETE TO authenticated USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

CREATE TABLE public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content text NOT NULL DEFAULT '',
  attachment_path text,
  attachment_type text CHECK (attachment_type IS NULL OR attachment_type IN ('image', 'video')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chat_message_length CHECK (char_length(content) <= 10000),
  CONSTRAINT chat_message_has_content CHECK (char_length(btrim(content)) > 0 OR attachment_path IS NOT NULL),
  CONSTRAINT chat_message_not_self CHECK (sender_id <> recipient_id)
);
GRANT SELECT, INSERT ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Friends Can Read Their Messages" ON public.chat_messages FOR SELECT TO authenticated USING ((auth.uid() = sender_id OR auth.uid() = recipient_id) AND public.are_friends_with(sender_id, recipient_id));
CREATE POLICY "Friends Can Send Messages And Attachments" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id AND public.are_friends_with(sender_id, recipient_id) AND (attachment_path IS NULL OR split_part(attachment_path, '/', 1) = auth.uid()::text));

CREATE TABLE public.call_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  caller_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  callee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  call_type text NOT NULL CHECK (call_type IN ('voice', 'video')),
  status text NOT NULL DEFAULT 'ringing' CHECK (status IN ('ringing', 'accepted', 'declined', 'ended')),
  offer jsonb NOT NULL,
  answer jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  CONSTRAINT call_session_not_self CHECK (caller_id <> callee_id)
);
GRANT SELECT, INSERT ON public.call_sessions TO authenticated;
GRANT ALL ON public.call_sessions TO service_role;
ALTER TABLE public.call_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Friends Can View Their Calls" ON public.call_sessions FOR SELECT TO authenticated USING ((auth.uid() = caller_id OR auth.uid() = callee_id) AND public.are_friends_with(caller_id, callee_id));
CREATE POLICY "Friends Can Start Calls" ON public.call_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = caller_id AND status = 'ringing' AND public.are_friends_with(caller_id, callee_id));

CREATE TABLE public.call_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id uuid NOT NULL REFERENCES public.call_sessions(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  signal_type text NOT NULL CHECK (signal_type IN ('ice', 'hangup')),
  payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT call_signal_not_self CHECK (sender_id <> recipient_id)
);
GRANT SELECT, INSERT ON public.call_signals TO authenticated;
GRANT ALL ON public.call_signals TO service_role;
ALTER TABLE public.call_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Call Participants Can Read Signals" ON public.call_signals FOR SELECT TO authenticated USING ((auth.uid() = sender_id OR auth.uid() = recipient_id) AND EXISTS (SELECT 1 FROM public.call_sessions c WHERE c.id = call_id AND public.are_friends_with(c.caller_id, c.callee_id)));
CREATE POLICY "Call Participants Can Send Signals" ON public.call_signals FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id AND EXISTS (SELECT 1 FROM public.call_sessions c WHERE c.id = call_id AND ((c.caller_id = sender_id AND c.callee_id = recipient_id) OR (c.callee_id = sender_id AND c.caller_id = recipient_id)) AND c.status IN ('ringing', 'accepted') AND public.are_friends_with(c.caller_id, c.callee_id)));

ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS message text;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS related_user_id uuid;

CREATE INDEX friend_requests_requester_idx ON public.friend_requests (requester_id, status, created_at DESC);
CREATE INDEX friend_requests_addressee_idx ON public.friend_requests (addressee_id, status, created_at DESC);
CREATE INDEX chat_messages_conversation_idx ON public.chat_messages (sender_id, recipient_id, created_at DESC);
CREATE INDEX chat_messages_recipient_idx ON public.chat_messages (recipient_id, sender_id, created_at DESC);
CREATE INDEX call_sessions_caller_idx ON public.call_sessions (caller_id, created_at DESC);
CREATE INDEX call_sessions_callee_idx ON public.call_sessions (callee_id, created_at DESC);
CREATE INDEX call_signals_call_idx ON public.call_signals (call_id, created_at);
CREATE INDEX call_signals_recipient_idx ON public.call_signals (recipient_id, call_id, created_at);
CREATE INDEX notifications_user_created_idx ON public.notifications (user_id, created_at DESC);
CREATE INDEX profiles_avatar_path_idx ON public.profiles (avatar_path) WHERE avatar_path IS NOT NULL;

CREATE OR REPLACE FUNCTION public.are_friends_with(p_first uuid, p_second uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auth.uid() IS NOT NULL
    AND auth.uid() IN (p_first, p_second)
    AND EXISTS (
      SELECT 1 FROM public.friend_requests r
      WHERE r.status = 'accepted'
        AND ((r.requester_id = p_first AND r.addressee_id = p_second)
          OR (r.requester_id = p_second AND r.addressee_id = p_first))
    );
$$;
REVOKE ALL ON FUNCTION public.are_friends_with(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.are_friends_with(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.respond_to_friend_request(p_request_id uuid, p_accept boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE request_row public.friend_requests%ROWTYPE;
BEGIN
  SELECT * INTO request_row FROM public.friend_requests WHERE id = p_request_id FOR UPDATE;
  IF NOT FOUND OR request_row.addressee_id <> auth.uid() OR request_row.status <> 'pending' THEN
    RAISE EXCEPTION 'This Friend Request Is No Longer Available.';
  END IF;
  UPDATE public.friend_requests
    SET status = CASE WHEN p_accept THEN 'accepted' ELSE 'declined' END, updated_at = now()
    WHERE id = p_request_id;
END;
$$;
REVOKE ALL ON FUNCTION public.respond_to_friend_request(uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.respond_to_friend_request(uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.respond_to_call(p_call_id uuid, p_action text, p_answer jsonb DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE call_row public.call_sessions%ROWTYPE;
BEGIN
  SELECT * INTO call_row FROM public.call_sessions WHERE id = p_call_id FOR UPDATE;
  IF NOT FOUND OR NOT (auth.uid() = call_row.caller_id OR auth.uid() = call_row.callee_id) THEN
    RAISE EXCEPTION 'This Call Is No Longer Available.';
  END IF;
  IF p_action = 'accept' AND auth.uid() = call_row.callee_id AND call_row.status = 'ringing' AND p_answer IS NOT NULL THEN
    UPDATE public.call_sessions SET status = 'accepted', answer = p_answer, updated_at = now() WHERE id = p_call_id;
  ELSIF p_action = 'decline' AND auth.uid() = call_row.callee_id AND call_row.status = 'ringing' THEN
    UPDATE public.call_sessions SET status = 'declined', ended_at = now(), updated_at = now() WHERE id = p_call_id;
  ELSIF p_action = 'end' AND call_row.status IN ('ringing', 'accepted') THEN
    UPDATE public.call_sessions SET status = 'ended', ended_at = now(), updated_at = now() WHERE id = p_call_id;
  ELSE
    RAISE EXCEPTION 'This Call Action Is Not Allowed.';
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.respond_to_call(uuid, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.respond_to_call(uuid, text, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.notify_friend_request_activity()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.status = 'pending' THEN
    INSERT INTO public.notifications (user_id, actor_id, kind, message, related_user_id)
      VALUES (NEW.addressee_id, NEW.requester_id, 'friend_request', 'Sent You A Friend Request.', NEW.requester_id);
  ELSIF TG_OP = 'UPDATE' AND OLD.status = 'pending' AND NEW.status = 'accepted' THEN
    INSERT INTO public.notifications (user_id, actor_id, kind, message, related_user_id)
      VALUES (NEW.requester_id, NEW.addressee_id, 'friend_accepted', 'Accepted Your Friend Request.', NEW.addressee_id);
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER friend_request_activity AFTER INSERT OR UPDATE ON public.friend_requests FOR EACH ROW EXECUTE FUNCTION public.notify_friend_request_activity();

CREATE OR REPLACE FUNCTION public.notify_chat_message_activity()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, actor_id, kind, message, related_user_id)
    VALUES (NEW.recipient_id, NEW.sender_id, 'message', CASE WHEN NEW.attachment_type = 'video' THEN 'Sent You A Video.' WHEN NEW.attachment_type = 'image' THEN 'Sent You A Photo.' ELSE 'Sent You A Message.' END, NEW.sender_id);
  RETURN NEW;
END;
$$;
CREATE TRIGGER chat_message_activity AFTER INSERT ON public.chat_messages FOR EACH ROW EXECUTE FUNCTION public.notify_chat_message_activity();

CREATE OR REPLACE FUNCTION public.notify_call_activity()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, actor_id, kind, message, related_user_id)
    VALUES (NEW.callee_id, NEW.caller_id, 'call', CASE WHEN NEW.call_type = 'video' THEN 'Started A Video Call.' ELSE 'Started A Voice Call.' END, NEW.caller_id);
  RETURN NEW;
END;
$$;
CREATE TRIGGER call_activity AFTER INSERT ON public.call_sessions FOR EACH ROW EXECUTE FUNCTION public.notify_call_activity();

CREATE TRIGGER friend_requests_updated_at BEFORE UPDATE ON public.friend_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER chat_messages_updated_at BEFORE UPDATE ON public.chat_messages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER call_sessions_updated_at BEFORE UPDATE ON public.call_sessions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER call_signals_updated_at BEFORE UPDATE ON public.call_signals FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP POLICY IF EXISTS "Friend Media Can Be Uploaded By Its Owner" ON storage.objects;
CREATE POLICY "Friend Media Can Be Uploaded By Its Owner" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'friend-media' AND (storage.foldername(name))[1] = auth.uid()::text);
DROP POLICY IF EXISTS "Friend Media Is Visible To Conversation Participants" ON storage.objects;
CREATE POLICY "Friend Media Is Visible To Conversation Participants" ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'friend-media' AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR EXISTS (
      SELECT 1 FROM public.chat_messages m
      WHERE m.attachment_path = objects.name
        AND (m.sender_id = auth.uid() OR m.recipient_id = auth.uid())
        AND public.are_friends_with(m.sender_id, m.recipient_id)
    )
  )
);
DROP POLICY IF EXISTS "Friend Media Can Be Removed By Its Owner" ON storage.objects;
CREATE POLICY "Friend Media Can Be Removed By Its Owner" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'friend-media' AND (storage.foldername(name))[1] = auth.uid()::text);

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['notifications', 'friend_requests', 'chat_messages', 'call_sessions', 'call_signals'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = table_name) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', table_name);
    END IF;
  END LOOP;
END;
$$;