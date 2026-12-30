-- Apply This Script In The Supabase SQL Editor Before Deploying The Bio UI.
-- The Existing Profiles RLS Policies Already Allow Public Reads And Owner-Only Updates.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '';

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_bio_length_check
  CHECK (char_length(bio) <= 300);
