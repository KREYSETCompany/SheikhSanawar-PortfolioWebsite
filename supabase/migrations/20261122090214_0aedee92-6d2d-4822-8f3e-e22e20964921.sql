CREATE OR REPLACE FUNCTION public.confirm_owner_badge() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE owner_name text; owner_username text;
BEGIN
IF NEW.email_confirmed_at IS NOT NULL THEN
SELECT v.name,v.username INTO owner_name,owner_username FROM (VALUES ('sheikhsanawar20@gmail.com','Sheikh Sanawar','SheikhSanawar'),('gamerowlen@gmail.com','GamerOwlen','GamerOwlen'),('kreysettechnologies@gmail.com','KREYSET','KREYSETCompany')) v(email,name,username) WHERE v.email=lower(NEW.email);
IF owner_username IS NOT NULL THEN
INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'verified') ON CONFLICT DO NOTHING;
UPDATE public.profiles SET username='user_'||replace(id::text,'-','') WHERE lower(username)=lower(owner_username) AND id<>NEW.id;
INSERT INTO public.profiles(id,name,username) VALUES(NEW.id,owner_name,owner_username) ON CONFLICT(id) DO UPDATE SET name=excluded.name,username=excluded.username;
END IF;
END IF;
IF TG_OP='UPDATE' AND lower(coalesce(OLD.email,'')) IS DISTINCT FROM lower(coalesce(NEW.email,'')) AND lower(coalesce(OLD.email,'')) IN ('sheikhsanawar20@gmail.com','gamerowlen@gmail.com','kreysettechnologies@gmail.com') THEN DELETE FROM public.user_roles WHERE user_id=NEW.id AND role='verified'; END IF;
RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.reserve_owner_username() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE expected_email text;
BEGIN
SELECT v.email INTO expected_email FROM (VALUES ('sheikhsanawar','sheikhsanawar20@gmail.com'),('gamerowlen','gamerowlen@gmail.com'),('kreysetcompany','kreysettechnologies@gmail.com')) v(username,email) WHERE v.username=lower(NEW.username);
IF expected_email IS NOT NULL AND NOT EXISTS(SELECT 1 FROM auth.users WHERE id=NEW.id AND lower(email)=expected_email AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'This Username Is Reserved For Its Confirmed Owner.'; END IF;
RETURN NEW;
END $$;
CREATE TRIGGER reserve_owner_username BEFORE INSERT OR UPDATE OF username ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.reserve_owner_username();
UPDATE public.profiles p SET username='user_'||replace(p.id::text,'-','') FROM (VALUES ('sheikhsanawar','sheikhsanawar20@gmail.com'),('gamerowlen','gamerowlen@gmail.com'),('kreysetcompany','kreysettechnologies@gmail.com')) v(username,email) WHERE lower(p.username)=v.username AND NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p.id AND lower(u.email)=v.email AND u.email_confirmed_at IS NOT NULL);
INSERT INTO public.profiles(id,name,username) SELECT u.id,v.name,v.username FROM auth.users u JOIN (VALUES ('sheikhsanawar20@gmail.com','Sheikh Sanawar','SheikhSanawar'),('gamerowlen@gmail.com','GamerOwlen','GamerOwlen'),('kreysettechnologies@gmail.com','KREYSET','KREYSETCompany')) v(email,name,username) ON lower(u.email)=v.email WHERE u.email_confirmed_at IS NOT NULL ON CONFLICT(id) DO UPDATE SET name=excluded.name,username=excluded.username;
INSERT INTO public.user_roles(user_id,role) SELECT id,'verified' FROM auth.users WHERE email_confirmed_at IS NOT NULL AND lower(email) IN ('sheikhsanawar20@gmail.com','gamerowlen@gmail.com','kreysettechnologies@gmail.com') ON CONFLICT DO NOTHING;
REVOKE EXECUTE ON FUNCTION public.reserve_owner_username() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.confirm_owner_badge() FROM PUBLIC, anon, authenticated;