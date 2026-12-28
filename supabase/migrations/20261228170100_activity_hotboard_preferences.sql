create table if not exists public.content_reports (
 id uuid primary key default gen_random_uuid(),
 reporter_id uuid not null references auth.users(id) on delete cascade,
 content_type text not null check(content_type in ('post','question','answer','comment')),
 content_id uuid not null,
 reason text not null check(length(trim(reason)) between 5 and 1000),
 status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
 created_at timestamptz not null default now()
);
alter table public.content_reports enable row level security;
drop policy if exists "Users can create their own reports" on public.content_reports;
create policy "Users can create their own reports" on public.content_reports for insert to authenticated with check(auth.uid()=reporter_id);
drop policy if exists "Users can read their own reports" on public.content_reports;
create policy "Users can read their own reports" on public.content_reports for select to authenticated using(auth.uid()=reporter_id);

create table if not exists public.content_engagement (
 id uuid primary key default gen_random_uuid(),
 content_type text not null check(content_type in ('post','question','answer')),
 content_id uuid not null,
 user_id uuid references auth.users(id) on delete set null,
 event_type text not null check(event_type in ('view','dwell','like','comment')),
 dwell_seconds integer not null default 0 check(dwell_seconds between 0 and 3600),
 created_at timestamptz not null default now()
);
create index if not exists content_engagement_daily_idx on public.content_engagement(created_at,content_type,content_id);
alter table public.content_engagement enable row level security;
drop policy if exists "Users can record engagement" on public.content_engagement;
create policy "Users can record engagement" on public.content_engagement for insert to authenticated with check(user_id=auth.uid());
drop policy if exists "Engagement is publicly readable" on public.content_engagement;
create policy "Engagement is publicly readable" on public.content_engagement for select to authenticated using(true);

create table if not exists public.user_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 palette text not null default 'default',
 animations boolean not null default true,
 background_animations boolean not null default true,
 wallpaper text not null default 'default',
 country text,
 state text,
 city text,
 gender text,
 updated_at timestamptz not null default now()
);
alter table public.user_preferences enable row level security;
grant select,insert,update,delete on public.user_preferences to authenticated;
grant select,insert on public.content_reports to authenticated;
grant select,insert on public.content_engagement to authenticated;
drop policy if exists "Users manage own preferences" on public.user_preferences;
create policy "Users manage own preferences" on public.user_preferences for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);

create or replace view public.hotboard_today as
with cycle as (
 select (case when (now() at time zone 'Asia/Kolkata')::time >= time '20:00'
  then date_trunc('day',now() at time zone 'Asia/Kolkata') + time '20:00'
  else date_trunc('day',now() at time zone 'Asia/Kolkata') - interval '1 day' + time '20:00' end) at time zone 'Asia/Kolkata' as started_at
), base as (
 select 'post'::text as content_type,p.id,p.slug,p.title,p.author_id,p.published_at as created_at from public.blog_posts p where p.status='published'
 union all select 'question',q.id,q.slug,q.title,q.author_id,q.created_at from public.questions q
 union all select 'answer',a.id,q.slug,left(a.body,140),a.author_id,a.created_at from public.question_answers a join public.questions q on q.id=a.question_id
), engagement as (
 select e.content_type,e.content_id,count(*) filter(where e.event_type='view') as views,
 coalesce(sum(e.dwell_seconds) filter(where e.event_type='dwell'),0) as dwell_seconds,
 count(*) filter(where e.event_type='like') as tracked_likes,count(*) filter(where e.event_type='comment') as tracked_comments
 from public.content_engagement e cross join cycle c where e.created_at>=c.started_at group by e.content_type,e.content_id
), likes as (
 select 'post'::text as content_type,post_id as content_id,count(*) as likes from public.post_likes l cross join cycle c where l.created_at>=c.started_at group by post_id
), comments as (
 select 'post'::text as content_type,post_id as content_id,count(*) as comments from public.post_comments p cross join cycle c where p.created_at>=c.started_at group by post_id
)
select b.content_type,b.id,b.slug,b.title,b.author_id,b.created_at,
 coalesce(e.views,0)::bigint as views,coalesce(e.dwell_seconds,0)::bigint as dwell_seconds,
 greatest(coalesce(l.likes,0),coalesce(e.tracked_likes,0))::bigint as likes,
 greatest(coalesce(c.comments,0),coalesce(e.tracked_comments,0))::bigint as comments,
 (coalesce(e.views,0)*1 + coalesce(e.dwell_seconds,0)*0.05 + greatest(coalesce(l.likes,0),coalesce(e.tracked_likes,0))*3 + greatest(coalesce(c.comments,0),coalesce(e.tracked_comments,0))*2)::numeric as score
from base b left join engagement e on e.content_type=b.content_type and e.content_id=b.id
left join likes l on l.content_type=b.content_type and l.content_id=b.id
left join comments c on c.content_type=b.content_type and c.content_id=b.id;
grant select on public.hotboard_today to authenticated, anon;
