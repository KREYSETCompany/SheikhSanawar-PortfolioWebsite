-- Enable Live Updates For Profile Details, Follow Counts, And Account Activity.
-- RLS Policies Restrict Account Activity Events To Their Owner.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'profile_follows') THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.profile_follows';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'profiles') THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'account_activity') THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.account_activity';
  END IF;
END $$;

DROP POLICY IF EXISTS account_activity_read_own_realtime ON public.account_activity;
CREATE POLICY account_activity_read_own_realtime
  ON public.account_activity
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
