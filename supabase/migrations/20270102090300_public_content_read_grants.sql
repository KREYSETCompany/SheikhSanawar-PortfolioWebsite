-- Public content is readable by anonymous visitors, while RLS continues to
-- restrict blog_posts to published rows. Questions and answers are public.
GRANT SELECT ON TABLE public.blog_posts TO anon;
GRANT SELECT ON TABLE public.questions TO anon;
GRANT SELECT ON TABLE public.question_answers TO anon;
