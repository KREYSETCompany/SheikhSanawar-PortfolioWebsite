ALTER TABLE public.gallery_items ADD COLUMN IF NOT EXISTS caption text;
UPDATE public.gallery_items SET caption = 'A Little Light. A Different Perspective.' WHERE title = 'Signature Look';