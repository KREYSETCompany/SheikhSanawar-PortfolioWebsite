ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General',
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';

CREATE INDEX IF NOT EXISTS questions_category_created_idx
  ON public.questions (category, created_at DESC);
CREATE INDEX IF NOT EXISTS questions_tags_gin_idx
  ON public.questions USING gin (tags);
CREATE INDEX IF NOT EXISTS blog_posts_category_published_idx
  ON public.blog_posts (category, published_at DESC)
  WHERE status = 'published';
CREATE INDEX IF NOT EXISTS blog_posts_tags_gin_idx
  ON public.blog_posts USING gin (tags);

COMMENT ON COLUMN public.questions.category IS 'Creator-selected discovery category for public questions.';
COMMENT ON COLUMN public.questions.tags IS 'Creator-selected descriptive tags for public question discovery.';
