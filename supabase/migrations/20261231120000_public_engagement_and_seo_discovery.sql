alter table public.content_engagement
  add column if not exists visitor_id uuid not null default gen_random_uuid();

create unique index if not exists content_engagement_session_event_uidx
  on public.content_engagement(content_type, content_id, visitor_id, event_type);

create index if not exists content_engagement_content_event_idx
  on public.content_engagement(content_type, content_id, event_type, created_at desc);
