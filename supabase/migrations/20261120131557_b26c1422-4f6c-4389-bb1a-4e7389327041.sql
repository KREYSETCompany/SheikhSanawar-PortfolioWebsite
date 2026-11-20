CREATE TABLE public.notifications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, actor_id uuid NOT NULL, kind text NOT NULL, post_id uuid, read boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, UPDATE, DELETE ON public.notifications TO authenticated; GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY notif_read ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY notif_update ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY notif_delete ON public.notifications FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE INDEX notifications_user_idx ON public.notifications(user_id, created_at DESC);
CREATE OR REPLACE FUNCTION public.notify_activity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE target uuid; actor uuid; k text; pid uuid;
BEGIN
 IF TG_TABLE_NAME = 'profile_follows' THEN target := NEW.following_id; actor := NEW.follower_id; k := 'follow'; pid := NULL;
 ELSE SELECT author_id INTO target FROM public.blog_posts WHERE id = NEW.post_id; actor := NEW.user_id; pid := NEW.post_id; k := CASE WHEN TG_TABLE_NAME = 'post_likes' THEN 'like' ELSE 'comment' END;
 END IF;
 IF target IS NOT NULL AND target <> actor THEN INSERT INTO public.notifications(user_id, actor_id, kind, post_id) VALUES (target, actor, k, pid); END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER notify_follow AFTER INSERT ON public.profile_follows FOR EACH ROW EXECUTE FUNCTION public.notify_activity();
CREATE TRIGGER notify_like AFTER INSERT ON public.post_likes FOR EACH ROW EXECUTE FUNCTION public.notify_activity();
CREATE TRIGGER notify_comment AFTER INSERT ON public.post_comments FOR EACH ROW EXECUTE FUNCTION public.notify_activity();