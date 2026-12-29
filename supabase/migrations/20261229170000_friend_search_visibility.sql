ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS discoverable_by_email boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS discoverable_by_phone boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS profiles_email_discovery_idx
  ON public.profiles (id)
  WHERE discoverable_by_email = true;

CREATE INDEX IF NOT EXISTS profiles_phone_discovery_idx
  ON public.profiles (id)
  WHERE discoverable_by_phone = true;

COMMENT ON COLUMN public.profiles.discoverable_by_email IS
  'Whether the account owner permits friend discovery by exact email address. The email itself is never returned by search.';
COMMENT ON COLUMN public.profiles.discoverable_by_phone IS
  'Whether the account owner permits friend discovery by exact phone number. The phone itself is never returned by search.';
