-- Reader data is separate from editorial accounts. No direct Data API table access.
create schema rp_readers;
revoke all on schema rp_readers from public, anon, authenticated;
create table rp_readers.members(
 id uuid primary key default gen_random_uuid(), nick text not null, secret text not null,
 profile jsonb not null default '{}', created timestamptz not null default now()
);
create unique index members_nick on rp_readers.members(lower(nick));
create table rp_readers.sessions(
 digest bytea primary key, member uuid not null references rp_readers.members on delete cascade,
 expires timestamptz not null default now()+interval '30 days'
);
create index sessions_member on rp_readers.sessions(member);
create table rp_readers.comments(
 id uuid primary key default gen_random_uuid(), member uuid references rp_readers.members on delete cascade,
 path text not null, body text not null check(length(body) between 1 and 1200),
 posted timestamptz not null default now(), hidden boolean not null default false
);
create index comments_by_page on rp_readers.comments(path,posted desc);
create index comments_by_member on rp_readers.comments(member,posted desc);
create table rp_readers.hearts(
 comment_id uuid references rp_readers.comments on delete cascade,
 voter uuid, primary key(comment_id,voter)
);
create table rp_readers.ballots(voter uuid primary key, choice integer not null check(choice between 0 and 2));
alter table rp_readers.members enable row level security;
alter table rp_readers.sessions enable row level security;
alter table rp_readers.comments enable row level security;
alter table rp_readers.hearts enable row level security;
alter table rp_readers.ballots enable row level security;

create function public.rp_reader_api(op text, visitor uuid, token uuid, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u rp_readers.members; sid bytea := sha256(convert_to(token::text,'UTF8'));
 k text := payload->>'path'; n text := btrim(payload->>'name'); pass text := payload->>'password';
 cid uuid; result jsonb; new_token uuid; v uuid;
begin
 if visitor is null or payload is null or octet_length(payload::text)>131072 then raise exception 'invalid'; end if;
 select m.* into u from rp_readers.sessions s join rp_readers.members m on s.member=m.id where s.digest=sid and s.expires>now();
 v:=coalesce(u.id,visitor);
 if op='account' then
  if payload->>'mode'='out' then
   delete from rp_readers.sessions where digest=sid;
   return '{}'::jsonb;
  end if;
  if n is null or n !~ '^[a-zA-Z0-9а-яА-ЯёЁіІїЇєЄґҐ_.-]{3,28}$' or pass is null or length(pass) not between 8 and 120 then raise exception 'credentials'; end if;
  if payload->>'mode'='register' and u.id is null then
   insert into rp_readers.members(nick,secret) values(n,extensions.crypt(encode(sha256(convert_to(pass,'UTF8')),'hex'),extensions.gen_salt('bf',11))) returning * into u;
  elsif payload->>'mode'='login' then
   select * into u from rp_readers.members where lower(nick)=lower(n);
   if extensions.crypt(encode(sha256(convert_to(pass,'UTF8')),'hex'),coalesce(u.secret,extensions.gen_salt('bf',11))) is distinct from u.secret or u.id is null then raise exception 'credentials'; end if;
  else raise exception 'invalid'; end if;
  delete from rp_readers.sessions where digest=sid or expires<=now();
  new_token:=gen_random_uuid();
  insert into rp_readers.sessions(digest,member) values(sha256(convert_to(new_token::text,'UTF8')),u.id);
  return jsonb_build_object('session',new_token);
 elsif op='profile' then
  if u.id is null or (payload->>'owner') is distinct from u.id::text or jsonb_typeof(payload->'profile') is distinct from 'object' then raise exception 'owner'; end if;
  update rp_readers.members set profile=payload->'profile' where id=u.id;
  return '{}'::jsonb;
 elsif op='poll' then
  if payload ? 'choice' then
   insert into rp_readers.ballots values(v,(payload->>'choice')::integer) on conflict(voter) do update set choice=excluded.choice;
  end if;
  return (select jsonb_build_object('mine',coalesce(max(choice) filter(where voter=v),-1),'counts',jsonb_build_array(count(*) filter(where choice=0),count(*) filter(where choice=1),count(*) filter(where choice=2))) from rp_readers.ballots);
 elsif op='comments' then
  if not exists(select 1 from public.articles where status='published' and published_at<=now() and k='/lineage-2/'||edition||'/'||category||'/'||slug) then raise exception 'invalid'; end if;
  if payload ? 'body' then
   if u.id is null then raise exception 'login'; end if;
   perform 1 from rp_readers.members where id=u.id for update;
   if exists(select 1 from rp_readers.comments where member=u.id and posted>now()-interval '12 seconds') then raise exception 'slow'; end if;
   insert into rp_readers.comments(member,path,body) values(u.id,k,btrim(payload->>'body'));
  elsif payload ? 'like' then
   select id into strict cid from rp_readers.comments where path=k and not hidden and id=(payload->>'like')::uuid;
   delete from rp_readers.hearts where comment_id=cid and voter=v;
   if not found then insert into rp_readers.hearts values(cid,v) on conflict do nothing; end if;
  end if;
  select coalesce(jsonb_agg(t),'[]') into result from (
   select c.id,m.nick as name,c.body,round(extract(epoch from c.posted)*1000) as time,
    count(h.voter) as likes,count(h.voter) filter(where h.voter=v)>0 as mine
   from rp_readers.comments c join rp_readers.members m on c.member=m.id left join rp_readers.hearts h on h.comment_id=c.id
   where c.path=k and not c.hidden group by c.id,m.nick order by c.posted desc limit 100
  ) t;
  return result;
 elsif op in ('scores','me') then
  select jsonb_object_agg(p.key,public.page_feedback(p.key,visitor,null,false) || jsonb_build_object(
   'week',coalesce((select sum(n) from public.rp_portal_popular where page_key=p.key),0),
   'comments',d.total,'talk',d.recent,'last',coalesce(d.latest,0))) into result
  from (select '/lineage-2/'||edition||'/'||category||'/'||slug as key from public.articles where status='published' and published_at<=now() order by published_at desc limit 250) p
  cross join lateral (select count(*) total,count(*) filter(where posted>now()-interval '7 days') recent,max(extract(epoch from posted)) latest from rp_readers.comments where path=p.key and not hidden) d;
  return jsonb_build_object('ratings',result,'id',v,'name',coalesce(u.nick,''),'profile',case when op='me' then u.profile end);
 end if;
 raise exception 'invalid';
end $$;
revoke all on function public.rp_reader_api(text,uuid,uuid,jsonb) from public;
grant execute on function public.rp_reader_api(text,uuid,uuid,jsonb) to anon,authenticated;
