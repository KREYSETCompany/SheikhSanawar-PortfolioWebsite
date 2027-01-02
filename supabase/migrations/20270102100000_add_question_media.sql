ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS media jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.questions
  DROP CONSTRAINT IF EXISTS questions_media_array_limit;

ALTER TABLE public.questions
  ADD CONSTRAINT questions_media_array_limit
  CHECK (jsonb_typeof(media) = 'array' AND jsonb_array_length(media) <= 8);
