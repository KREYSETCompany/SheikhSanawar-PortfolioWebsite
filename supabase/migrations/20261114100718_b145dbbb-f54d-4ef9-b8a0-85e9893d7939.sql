ALTER TABLE public.gallery_items ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';
UPDATE public.gallery_items SET tags = ARRAY['signature','portrait','chain','showf'] WHERE title = 'Signature Look';
UPDATE public.gallery_items SET tags = ARRAY['portrait','red','jacket'] WHERE title = 'Red Jacket';
UPDATE public.gallery_items SET tags = ARRAY['portrait','black and white'] WHERE title = 'Black And White';
UPDATE public.gallery_items SET tags = ARRAY['portrait','warm'] WHERE title = 'Warm Tone';
UPDATE public.gallery_items SET tags = ARRAY['portrait','white','selfie'] WHERE title = 'White Polo';
UPDATE public.gallery_items SET tags = ARRAY['portrait','everyday'] WHERE title = 'Everyday';
UPDATE public.gallery_items SET tags = ARRAY['childhood','red'] WHERE title = 'Childhood In Red';
UPDATE public.gallery_items SET tags = ARRAY['childhood','black and white'] WHERE title = 'Childhood Classic';

CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{1,120}$'),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  excerpt text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Updates',
  tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','scheduled','published','archived')),
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_posts TO anon, authenticated;
GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published posts are public" ON public.blog_posts FOR SELECT TO anon, authenticated
  USING (status = 'published' AND published_at IS NOT NULL AND published_at <= now());
CREATE INDEX blog_posts_published_idx ON public.blog_posts (published_at DESC) WHERE status = 'published';

CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.blog_posts (slug, title, excerpt, body, category, tags, status, published_at) VALUES
('welcome-to-my-new-website', 'Welcome To My New Website',
 'This Is My Official Portfolio, Built By KREYSET. More Articles Are On The Way, So Check Back Soon.',
 'This Is My Official Portfolio, Built By KREYSET. More Articles Are On The Way, So Check Back Soon.',
 'Updates', ARRAY['website','kreyset'], 'published', '2026-10-01T00:00:00Z');