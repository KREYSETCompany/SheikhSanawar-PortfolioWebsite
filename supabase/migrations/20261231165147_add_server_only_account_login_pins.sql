create table if not exists public.account_login_pins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pin_salt text not null,
  pin_hash text not null,
  failed_attempts integer not null default 0 check (failed_attempts >= 0 and failed_attempts <= 5),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.account_login_pins enable row level security;
revoke all on table public.account_login_pins from anon, authenticated, public;
grant all on table public.account_login_pins to service_role;

comment on table public.account_login_pins is
  'Server-only salted scrypt hashes and lockout state for independent six-digit login PINs.';
