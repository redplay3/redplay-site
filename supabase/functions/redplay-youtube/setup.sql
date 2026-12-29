-- Initial installation only. pg_cron, pg_net, pgcrypto and Vault are required.
-- Set redplay_youtube_data_v3 in Vault. The first sync discovers the full channel.
create table public.redplay_video_stats (
 video_id text primary key check(video_id ~ '^[A-Za-z0-9_-]{11}$'),
 views bigint check(views >= 0),
 likes bigint check(likes >= 0),
 likes_checked_at timestamptz,
 title text, published_at timestamptz, duration_seconds integer check(duration_seconds>=0),
 thumbnail_url text, video_kind text check(video_kind in ('videos','shorts','streams')),
 editions text[] not null default '{}', embeddable boolean not null default true, catalog_at timestamptz,
 checked_at timestamptz
);
alter table public.redplay_video_stats enable row level security;
revoke all on public.redplay_video_stats from anon,authenticated,public;
grant select on public.redplay_video_stats to anon,authenticated;
grant select,insert,update on public.redplay_video_stats to service_role;
create policy read_youtube_stats on public.redplay_video_stats for select to anon,authenticated using (views is not null or title is not null);

create table public.redplay_video_sync (
 id boolean primary key default true check(id),
 trigger_key text not null default encode(extensions.gen_random_bytes(32),'hex'),
 last_run timestamptz, result text
);
alter table public.redplay_video_sync enable row level security;
revoke all on public.redplay_video_sync from anon,authenticated,public;
grant select,update on public.redplay_video_sync to service_role;
insert into public.redplay_video_sync(id) values(true);

create schema if not exists redplay_jobs;
revoke all on schema redplay_jobs from public, anon, authenticated;

create or replace function public.redplay_youtube_key() returns text
language sql security invoker set search_path='' as $key$
 select decrypted_secret from vault.decrypted_secrets where name='redplay_youtube_data_v3';
$key$;
revoke all on function public.redplay_youtube_key() from public, anon, authenticated;
grant execute on function public.redplay_youtube_key() to service_role;
notify pgrst,'reload schema';
create or replace function redplay_jobs.refresh_youtube() returns bigint
language sql security invoker set search_path='' as $job$
 select net.http_post(url:='https://vpsocmwsvwyavrmduzth.supabase.co/functions/v1/redplay-youtube',
 headers:=jsonb_build_object('Content-Type','application/json','X-Refresh-Time',t,'X-Refresh-Key', encode(extensions.hmac(t,trigger_key,'sha256'),'hex')),
 body:='{}'::jsonb,timeout_milliseconds:=60000)
 from public.redplay_video_sync cross join (select floor(extract(epoch from now()))::text as t) stamp where id;
$job$;
revoke all on function redplay_jobs.refresh_youtube() from public,anon,authenticated;

-- Deploy redplay-youtube with verify_jwt=false. Only signed requests are accepted.
select cron.schedule('redplay-youtube-views','*/30 * * * *','select redplay_jobs.refresh_youtube()');
