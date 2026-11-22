CREATE OR REPLACE FUNCTION public.confirm_owner_badge() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE owner_name text; owner_username text;
BEGIN
IF TG_OP='UPDATE' THEN
IF lower(coalesce(OLD.email,'')) IS DISTINCT FROM lower(coalesce(NEW.email,'')) AND lower(coalesce(OLD.email,'')) IN ('sheikhsanawar20@gmail.com','gamerowlen@gmail.com','kreysettechnologies@gmail.com') THEN DELETE FROM public.user_roles WHERE user_id=NEW.id AND role='verified'; END IF;
END IF;
IF NEW.email_confirmed_at IS NOT NULL THEN
SELECT v.name,v.username INTO owner_name,owner_username FROM (VALUES ('sheikhsanawar20@gmail.com','Sheikh Sanawar','SheikhSanawar'),('gamerowlen@gmail.com','GamerOwlen','GamerOwlen'),('kreysettechnologies@gmail.com','KREYSET','KREYSETCompany')) v(email,name,username) WHERE v.email=lower(NEW.email);
IF owner_username IS NOT NULL THEN
INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'verified') ON CONFLICT DO NOTHING;
UPDATE public.profiles SET username='user_'||replace(id::text,'-','') WHERE lower(username)=lower(owner_username) AND id<>NEW.id;
INSERT INTO public.profiles(id,name,username) VALUES(NEW.id,owner_name,owner_username) ON CONFLICT(id) DO UPDATE SET name=excluded.name,username=excluded.username;
END IF;
END IF;
RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.confirm_owner_badge() FROM PUBLIC, anon, authenticated;