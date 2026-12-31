create or replace function public.increment_account_login_pin_failures(p_user_id uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.account_login_pins
  set failed_attempts = least(failed_attempts + 1, 5),
      locked_until = case
        when failed_attempts + 1 >= 5 then now() + interval '30 minutes'
        else null
      end
  where user_id = p_user_id;
$$;

revoke all on function public.increment_account_login_pin_failures(uuid) from public, anon, authenticated;
grant execute on function public.increment_account_login_pin_failures(uuid) to service_role;
