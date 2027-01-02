CREATE TABLE public.guest_ai_usage (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), guest_id uuid NOT NULL, kind text NOT NULL CHECK (kind IN ('message','image')), created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.guest_ai_usage TO service_role;
ALTER TABLE public.guest_ai_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY guest_usage_server_only ON public.guest_ai_usage TO service_role USING (true) WITH CHECK (true);
CREATE INDEX guest_ai_usage_window_idx ON public.guest_ai_usage(guest_id,kind,created_at);
CREATE OR REPLACE FUNCTION public.guest_ai_quota(p_guest uuid,p_kind text,p_consume boolean DEFAULT false) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE used integer; cap integer; oldest timestamptz; allowed boolean;
BEGIN
IF p_kind NOT IN ('message','image') THEN RAISE EXCEPTION 'Invalid usage kind'; END IF;
cap := CASE WHEN p_kind='message' THEN 8 ELSE 2 END;
PERFORM pg_advisory_xact_lock(hashtextextended(p_guest::text || ':' || p_kind,0));
DELETE FROM public.guest_ai_usage WHERE guest_id=p_guest AND created_at<=now()-interval '24 hours';
SELECT count(*),min(created_at) INTO used,oldest FROM public.guest_ai_usage WHERE guest_id=p_guest AND kind=p_kind AND created_at>now()-interval '24 hours';
allowed := used<cap;
IF p_consume AND allowed THEN INSERT INTO public.guest_ai_usage(guest_id,kind) VALUES(p_guest,p_kind); used:=used+1; oldest:=coalesce(oldest,now()); END IF;
RETURN jsonb_build_object('allowed',allowed,'remaining',greatest(0,cap-used),'limit',cap,'resetAt',oldest+interval '24 hours');
END; $$;
REVOKE ALL ON FUNCTION public.guest_ai_quota(uuid,text,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.guest_ai_quota(uuid,text,boolean) TO service_role;
REVOKE SELECT ON public.blog_posts,public.questions,public.question_answers,public.post_likes,public.post_comments,public.content_likes,public.content_comments FROM anon;
CREATE OR REPLACE FUNCTION public.creator_analytics(p_from timestamptz,p_to timestamptz,p_offset integer DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE result jsonb;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
IF p_from>=p_to OR p_to-p_from>interval '366 days' OR p_offset<0 THEN RAISE EXCEPTION 'Invalid analytics range'; END IF;
WITH owned AS (
SELECT id,'post'::text AS type,title,slug,created_at FROM public.blog_posts WHERE author_id=auth.uid()
UNION ALL SELECT id,'question',title,slug,created_at FROM public.questions WHERE author_id=auth.uid()
UNION ALL SELECT a.id,'answer',left(a.body,120),q.slug,a.created_at FROM public.question_answers a JOIN public.questions q ON q.id=a.question_id WHERE a.author_id=auth.uid()
), stats AS (
SELECT o.*,
(SELECT count(*) FROM public.content_engagement e WHERE e.content_type=o.type AND e.content_id=o.id AND e.event_type='view' AND e.created_at>=p_from AND e.created_at<p_to) AS views,
(SELECT coalesce(sum(e.dwell_seconds),0) FROM public.content_engagement e WHERE e.content_type=o.type AND e.content_id=o.id AND e.event_type='dwell' AND e.created_at>=p_from AND e.created_at<p_to) AS seconds,
CASE WHEN o.type='post' THEN (SELECT count(*) FROM public.post_likes l WHERE l.post_id=o.id AND l.created_at>=p_from AND l.created_at<p_to) ELSE (SELECT count(*) FROM public.content_likes l WHERE l.content_type=o.type AND l.content_id=o.id AND l.created_at>=p_from AND l.created_at<p_to) END AS likes,
CASE WHEN o.type='post' THEN (SELECT count(*) FROM public.post_comments c WHERE c.post_id=o.id AND c.created_at>=p_from AND c.created_at<p_to) ELSE (SELECT count(*) FROM public.content_comments c WHERE c.content_type=o.type AND c.content_id=o.id AND c.created_at>=p_from AND c.created_at<p_to) END AS comments
FROM owned o
), sections AS (SELECT type,count(*) AS items,sum(views) AS views,sum(seconds) AS seconds,sum(likes) AS likes,sum(comments) AS comments FROM stats GROUP BY type)
SELECT jsonb_build_object('totalItems',(SELECT count(*) FROM stats),'totals',(SELECT coalesce(jsonb_agg(to_jsonb(s)),'[]'::jsonb) FROM sections s),'items',(SELECT coalesce(jsonb_agg(to_jsonb(p)),'[]'::jsonb) FROM (SELECT * FROM stats ORDER BY created_at DESC,id LIMIT 50 OFFSET p_offset) p)) INTO result;
RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.creator_analytics(timestamptz,timestamptz,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.creator_analytics(timestamptz,timestamptz,integer) TO authenticated;
CREATE INDEX IF NOT EXISTS post_likes_content_created_idx ON public.post_likes(post_id,created_at);
CREATE INDEX IF NOT EXISTS post_comments_content_created_idx ON public.post_comments(post_id,created_at);
CREATE INDEX IF NOT EXISTS content_likes_content_created_idx ON public.content_likes(content_type,content_id,created_at);
CREATE INDEX IF NOT EXISTS content_comments_content_created_idx ON public.content_comments(content_type,content_id,created_at);