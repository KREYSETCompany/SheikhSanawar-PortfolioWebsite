create table if not exists public.developer_settings_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.developer_settings_access enable row level security;
revoke all on public.developer_settings_access from anon, authenticated;
grant select on public.developer_settings_access to authenticated;
drop policy if exists "Users can read their own developer access" on public.developer_settings_access;
create policy "Users can read their own developer access"
on public.developer_settings_access for select to authenticated
using ((select auth.uid()) = user_id);

insert into public.developer_settings_access(user_id) values
('a30f2156-5ded-4d60-8604-b2a24f48d57d'),
('4db5b783-fe13-4326-8a31-f86699ad2fa6'),
('055a3556-80c7-4812-992d-bde805ae1e5d'),
('f9ffb7ca-d103-4200-8f56-acc4b72925a3')
on conflict (user_id) do nothing;
