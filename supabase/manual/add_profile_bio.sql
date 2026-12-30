-- Apply This Script In The Supabase SQL Editor Before Deploying The Bio UI.
-- The Existing Profiles RLS Policies Already Allow Public Reads And Owner-Only Updates.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '';

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_bio_length_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_bio_length_check
  CHECK (char_length(bio) <= 300);

-- Extend The Existing Account Activity Event Allowlist For Security And Privacy Events.
ALTER TABLE public.account_activity
  DROP CONSTRAINT IF EXISTS account_activity_event_type_check;

ALTER TABLE public.account_activity
  ADD CONSTRAINT account_activity_event_type_check
  CHECK (event_type = ANY (ARRAY[
    'account_created',
    'email_confirmed',
    'phone_confirmed',
    'post_published',
    'post_liked',
    'comment_created',
    'friend_request_sent',
    'friend_request_accepted',
    'session_started',
    'email_change_requested',
    'password_changed',
    'privacy_settings_changed'
  ]));
