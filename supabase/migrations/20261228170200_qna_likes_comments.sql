create table if not exists public.content_likes (
 id uuid primary key default gen_random_uuid(),
 content_type text not null check(content_type in ('question','answer')),
 content_id uuid not null,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(content_type,content_id,user_id)
);
alter table public.content_likes enable row level security;
grant select on public.content_likes to anon,authenticated;
grant select,insert,delete on public.content_likes to authenticated;
drop policy if exists "Content likes are readable" on public.content_likes;
drop policy if exists "QnA likes are publicly readable" on public.content_likes;
create policy "QnA likes are publicly readable" on public.content_likes for select to anon,authenticated using(true);
drop policy if exists "Users create own content likes" on public.content_likes;
create policy "Users create own content likes" on public.content_likes for insert to authenticated with check(auth.uid()=user_id);
drop policy if exists "Users remove own content likes" on public.content_likes;
create policy "Users remove own content likes" on public.content_likes for delete to authenticated using(auth.uid()=user_id);

create table if not exists public.content_comments (
 id uuid primary key default gen_random_uuid(),
 content_type text not null check(content_type in ('question','answer')),
 content_id uuid not null,
 user_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(length(trim(body)) between 1 and 2000),
 created_at timestamptz not null default now()
);
create index if not exists content_comments_lookup_idx on public.content_comments(content_type,content_id,created_at);
alter table public.content_comments enable row level security;
grant select on public.content_comments to anon,authenticated;
grant select,insert,delete on public.content_comments to authenticated;
drop policy if exists "Content comments are readable" on public.content_comments;
drop policy if exists "QnA comments are publicly readable" on public.content_comments;
create policy "QnA comments are publicly readable" on public.content_comments for select to anon,authenticated using(true);
drop policy if exists "Users create own content comments" on public.content_comments;
create policy "Users create own content comments" on public.content_comments for insert to authenticated with check(auth.uid()=user_id);
drop policy if exists "Users delete own content comments" on public.content_comments;
create policy "Users delete own content comments" on public.content_comments for delete to authenticated using(auth.uid()=user_id);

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
 coalesce(sum(e.dwell_seconds) filter(where e.event_type='dwell'),0) as dwell_seconds
 from public.content_engagement e cross join cycle c where e.created_at>=c.started_at group by e.content_type,e.content_id
), all_likes as (
 select 'post'::text as content_type,post_id as content_id,count(*) as likes from public.post_likes l cross join cycle c where l.created_at>=c.started_at group by post_id
 union all select content_type,content_id,count(*) from public.content_likes l cross join cycle c where l.created_at>=c.started_at group by content_type,content_id
), all_comments as (
 select 'post'::text as content_type,post_id as content_id,count(*) as comments from public.post_comments p cross join cycle c where p.created_at>=c.started_at group by post_id
 union all select content_type,content_id,count(*) from public.content_comments p cross join cycle c where p.created_at>=c.started_at group by content_type,content_id
)
select b.content_type,b.id,b.slug,b.title,b.author_id,b.created_at,
 coalesce(e.views,0)::bigint as views,coalesce(e.dwell_seconds,0)::bigint as dwell_seconds,
 coalesce(l.likes,0)::bigint as likes,coalesce(cm.comments,0)::bigint as comments,
 (coalesce(e.views,0)*1 + coalesce(e.dwell_seconds,0)*0.05 + coalesce(l.likes,0)*3 + coalesce(cm.comments,0)*2)::numeric as score
from base b left join engagement e on e.content_type=b.content_type and e.content_id=b.id
left join all_likes l on l.content_type=b.content_type and l.content_id=b.id
left join all_comments cm on cm.content_type=b.content_type and cm.content_id=b.id;
grant select on public.hotboard_today to authenticated,anon;
