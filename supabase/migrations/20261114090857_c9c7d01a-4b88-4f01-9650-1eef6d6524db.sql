CREATE TABLE public.gallery_items (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, category text NOT NULL, image_url text NOT NULL, sort_order int NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.gallery_items TO anon, authenticated; GRANT ALL ON public.gallery_items TO service_role;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gallery is public" ON public.gallery_items FOR SELECT TO anon, authenticated USING (true);
CREATE TABLE public.contact_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), category text NOT NULL CHECK (category IN ('WorkWithKREYSET','WorkWithOwlen','Inquiries')), name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100), email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255), message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000), created_at timestamptz NOT NULL DEFAULT now());
GRANT INSERT ON public.contact_messages TO anon, authenticated; GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send a message" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
INSERT INTO public.gallery_items (title, category, image_url, sort_order) VALUES
('Signature Look','Signature','/__l5e/assets-v1/8f643598-b25f-4938-9a0f-177650191f2d/photo-7.jpg',1),
('Red Jacket','Portraits','/__l5e/assets-v1/6c606159-60e6-420a-a33b-9c6824b54e8d/photo-6.jpg',2),
('Black And White','Portraits','/__l5e/assets-v1/5ff80883-c8fe-43d8-b1f7-45611a8502ed/photo-2.jpg',3),
('Warm Tone','Portraits','/__l5e/assets-v1/ca43d7db-9854-4739-9edd-eaf343b1bdf4/photo-1.jpg',4),
('White Polo','Portraits','/__l5e/assets-v1/7743016e-ff49-48aa-9b7a-f14ca6320939/photo-4.jpg',5),
('Everyday','Portraits','/__l5e/assets-v1/a8f248ee-64a5-42d9-be37-73e7405f38d3/photo-8.png',6),
('Childhood In Red','Childhood','/__l5e/assets-v1/ad5ae2b6-b46f-4dc3-9ab5-91da107fc21a/photo-5.jpg',7),
('Childhood Classic','Childhood','/__l5e/assets-v1/243a8fa0-a056-4300-8cb5-b4ed7df591bb/photo-3.jpg',8);