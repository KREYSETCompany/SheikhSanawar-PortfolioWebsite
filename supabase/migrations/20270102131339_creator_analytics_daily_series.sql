CREATE OR REPLACE FUNCTION public.creator_analytics(
  p_owner uuid,
  p_from timestamp with time zone,
  p_to timestamp with time zone,
  p_offset integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SET search_path TO ''
AS $function$
DECLARE
  result jsonb;
BEGIN
  IF p_owner IS NULL OR p_from >= p_to OR p_to - p_from > interval '366 days' OR p_offset < 0 THEN
    RAISE EXCEPTION 'Invalid analytics request';
  END IF;

  WITH owned AS (
    SELECT id, 'post'::text AS type, title, slug, created_at FROM public.blog_posts WHERE author_id = p_owner
    UNION ALL
    SELECT id, 'question'::text, title, slug, created_at FROM public.questions WHERE author_id = p_owner
    UNION ALL
    SELECT a.id, 'answer'::text, left(a.body, 120), q.slug, a.created_at
    FROM public.question_answers a JOIN public.questions q ON q.id = a.question_id
    WHERE a.author_id = p_owner
  ),
  stats AS (
    SELECT o.*,
      (SELECT count(*) FROM public.content_engagement e WHERE e.content_type = o.type AND e.content_id = o.id AND e.event_type = 'view' AND e.created_at >= p_from AND e.created_at < p_to) AS views,
      (SELECT coalesce(sum(e.dwell_seconds), 0) FROM public.content_engagement e WHERE e.content_type = o.type AND e.content_id = o.id AND e.event_type = 'dwell' AND e.created_at >= p_from AND e.created_at < p_to) AS seconds,
      CASE WHEN o.type = 'post' THEN (SELECT count(*) FROM public.post_likes l WHERE l.post_id = o.id AND l.created_at >= p_from AND l.created_at < p_to) ELSE (SELECT count(*) FROM public.content_likes l WHERE l.content_type = o.type AND l.content_id = o.id AND l.created_at >= p_from AND l.created_at < p_to) END AS likes,
      CASE WHEN o.type = 'post' THEN (SELECT count(*) FROM public.post_comments c WHERE c.post_id = o.id AND c.created_at >= p_from AND c.created_at < p_to) ELSE (SELECT count(*) FROM public.content_comments c WHERE c.content_type = o.type AND c.content_id = o.id AND c.created_at >= p_from AND c.created_at < p_to) END AS comments
    FROM owned o
  ),
  sections AS (
    SELECT type, count(*) AS items, sum(views) AS views, sum(seconds) AS seconds, sum(likes) AS likes, sum(comments) AS comments
    FROM stats GROUP BY type
  ),
  daily_events AS (
    SELECT date_trunc('day', e.created_at AT TIME ZONE 'UTC') AS day,
      count(*) FILTER (WHERE e.event_type = 'view')::bigint AS views,
      coalesce(sum(e.dwell_seconds) FILTER (WHERE e.event_type = 'dwell'), 0)::bigint AS seconds,
      0::bigint AS likes, 0::bigint AS comments
    FROM public.content_engagement e JOIN owned o ON o.id = e.content_id AND o.type = e.content_type
    WHERE e.created_at >= p_from AND e.created_at < p_to GROUP BY 1
    UNION ALL
    SELECT date_trunc('day', l.created_at AT TIME ZONE 'UTC'), 0::bigint, 0::bigint, count(*)::bigint, 0::bigint
    FROM public.post_likes l JOIN owned o ON o.id = l.post_id AND o.type = 'post'
    WHERE l.created_at >= p_from AND l.created_at < p_to GROUP BY 1
    UNION ALL
    SELECT date_trunc('day', l.created_at AT TIME ZONE 'UTC'), 0::bigint, 0::bigint, count(*)::bigint, 0::bigint
    FROM public.content_likes l JOIN owned o ON o.id = l.content_id AND o.type = l.content_type
    WHERE l.created_at >= p_from AND l.created_at < p_to GROUP BY 1
    UNION ALL
    SELECT date_trunc('day', c.created_at AT TIME ZONE 'UTC'), 0::bigint, 0::bigint, 0::bigint, count(*)::bigint
    FROM public.post_comments c JOIN owned o ON o.id = c.post_id AND o.type = 'post'
    WHERE c.created_at >= p_from AND c.created_at < p_to GROUP BY 1
    UNION ALL
    SELECT date_trunc('day', c.created_at AT TIME ZONE 'UTC'), 0::bigint, 0::bigint, 0::bigint, count(*)::bigint
    FROM public.content_comments c JOIN owned o ON o.id = c.content_id AND o.type = c.content_type
    WHERE c.created_at >= p_from AND c.created_at < p_to GROUP BY 1
  ),
  daily AS (
    SELECT day, sum(views)::bigint AS views, sum(seconds)::bigint AS seconds, sum(likes)::bigint AS likes, sum(comments)::bigint AS comments
    FROM daily_events GROUP BY day
  )
  SELECT jsonb_build_object(
    'totalItems', (SELECT count(*) FROM stats),
    'totals', (SELECT coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) FROM sections s),
    'items', (SELECT coalesce(jsonb_agg(to_jsonb(p)), '[]'::jsonb) FROM (SELECT * FROM stats ORDER BY created_at DESC, id LIMIT 50 OFFSET p_offset) p),
    'daily', (SELECT coalesce(jsonb_agg(jsonb_build_object('date', to_char(day, 'YYYY-MM-DD'), 'views', views, 'seconds', seconds, 'likes', likes, 'comments', comments) ORDER BY day), '[]'::jsonb) FROM daily)
  ) INTO result;

  RETURN result;
END;
$function$;
