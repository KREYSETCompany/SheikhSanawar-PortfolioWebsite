DROP FUNCTION public.creator_analytics(timestamptz,timestamptz,integer);
CREATE FUNCTION public.creator_analytics(p_owner uuid,p_from timestamptz,p_to timestamptz,p_offset integer DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = '' AS $$
DECLARE result jsonb;
BEGIN
IF p_owner IS NULL OR p_from>=p_to OR p_to-p_from>interval '366 days' OR p_offset<0 THEN RAISE EXCEPTION 'Invalid analytics request'; END IF;
WITH owned AS (
SELECT id,'post'::text AS type,title,slug,created_at FROM public.blog_posts WHERE author_id=p_owner
UNION ALL SELECT id,'question',title,slug,created_at FROM public.questions WHERE author_id=p_owner
UNION ALL SELECT a.id,'answer',left(a.body,120),q.slug,a.created_at FROM public.question_answers a JOIN public.questions q ON q.id=a.question_id WHERE a.author_id=p_owner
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
REVOKE ALL ON FUNCTION public.creator_analytics(uuid,timestamptz,timestamptz,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.creator_analytics(uuid,timestamptz,timestamptz,integer) TO service_role;
DROP INDEX IF EXISTS public.content_comments_content_created_idx;