-- Public, privacy-minimal content analytics and complete daily Hotboard scoring.
ALTER TABLE public.content_engagement
  ADD COLUMN IF NOT EXISTS session_id uuid;

CREATE UNIQUE INDEX IF NOT EXISTS content_engagement_one_view_per_session_idx
  ON public.content_engagement(session_id, content_type, content_id)
  WHERE event_type = 'view' AND session_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS content_engagement_content_time_idx
  ON public.content_engagement(content_type, content_id, created_at DESC);

-- New analytics writes are performed by a server-only function using the service role.
DROP POLICY IF EXISTS "Users can record engagement" ON public.content_engagement;
REVOKE INSERT ON public.content_engagement FROM anon, authenticated;

CREATE OR REPLACE VIEW public.hotboard_today AS
WITH cycle AS (
  SELECT (
    CASE
      WHEN (now() AT TIME ZONE 'Asia/Kolkata')::time >= time '20:00'
        THEN date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + time '20:00'
      ELSE date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') - interval '1 day' + time '20:00'
    END
  ) AT TIME ZONE 'Asia/Kolkata' AS started_at
),
base AS (
  SELECT 'post'::text AS content_type, p.id, p.slug, p.title, p.author_id, p.published_at AS created_at
  FROM public.blog_posts p
  WHERE p.status = 'published' AND p.published_at IS NOT NULL AND p.published_at <= now()
  UNION ALL
  SELECT 'question'::text, q.id, q.slug, q.title, q.author_id, q.created_at
  FROM public.questions q
  UNION ALL
  SELECT 'answer'::text, a.id, q.slug, left(a.body, 140), a.author_id, a.created_at
  FROM public.question_answers a JOIN public.questions q ON q.id = a.question_id
),
engagement AS (
  SELECT e.content_type, e.content_id,
    count(*) FILTER (WHERE e.event_type = 'view') AS views,
    coalesce(sum(e.dwell_seconds) FILTER (WHERE e.event_type = 'dwell'), 0) AS dwell_seconds
  FROM public.content_engagement e CROSS JOIN cycle c
  WHERE e.created_at >= c.started_at
  GROUP BY e.content_type, e.content_id
),
all_likes AS (
  SELECT 'post'::text AS content_type, l.post_id AS content_id, count(*) AS likes
  FROM public.post_likes l CROSS JOIN cycle c
  WHERE l.created_at >= c.started_at
  GROUP BY l.post_id
  UNION ALL
  SELECT l.content_type, l.content_id, count(*) AS likes
  FROM public.content_likes l CROSS JOIN cycle c
  WHERE l.created_at >= c.started_at
  GROUP BY l.content_type, l.content_id
),
all_comments AS (
  SELECT 'post'::text AS content_type, c.post_id AS content_id, count(*) AS comments
  FROM public.post_comments c CROSS JOIN cycle cy
  WHERE c.created_at >= cy.started_at
  GROUP BY c.post_id
  UNION ALL
  SELECT c.content_type, c.content_id, count(*) AS comments
  FROM public.content_comments c CROSS JOIN cycle cy
  WHERE c.created_at >= cy.started_at
  GROUP BY c.content_type, c.content_id
)
SELECT b.content_type, b.id, b.slug, b.title, b.author_id, b.created_at,
  coalesce(e.views, 0)::bigint AS views,
  coalesce(e.dwell_seconds, 0)::bigint AS dwell_seconds,
  coalesce(l.likes, 0)::bigint AS likes,
  coalesce(cm.comments, 0)::bigint AS comments,
  (coalesce(e.views, 0)::numeric
    + coalesce(e.dwell_seconds, 0)::numeric * 0.05
    + coalesce(l.likes, 0)::numeric * 3
    + coalesce(cm.comments, 0)::numeric * 2) AS score
FROM base b
LEFT JOIN engagement e ON e.content_type = b.content_type AND e.content_id = b.id
LEFT JOIN all_likes l ON l.content_type = b.content_type AND l.content_id = b.id
LEFT JOIN all_comments cm ON cm.content_type = b.content_type AND cm.content_id = b.id;

GRANT SELECT ON public.hotboard_today TO anon, authenticated;
