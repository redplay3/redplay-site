-- Preserve ballots for the previous video poll.
create table rp_readers.improvement_votes (
  voter uuid primary key,
  choice smallint not null check (choice between 0 and 2)
);
alter table rp_readers.improvement_votes enable row level security;
revoke all on rp_readers.improvement_votes from public, anon, authenticated;
create function public.rp_improvement_poll(visitor uuid, token uuid, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v uuid;
begin
 if visitor is null or payload->>'id' is distinct from 'improve-v1' then raise exception 'invalid'; end if;
 select member into v from rp_readers.sessions where digest=sha256(convert_to(token::text,'UTF8')) and expires>now();
 v:=coalesce(v,visitor);
 if payload ? 'choice' then
   if jsonb_typeof(payload->'choice') <> 'number' or payload->>'choice' not in ('0','1','2') then raise exception 'invalid'; end if;
   insert into rp_readers.improvement_votes values(v,(payload->>'choice')::smallint)
   on conflict(voter) do update set choice=excluded.choice;
 end if;
 return (select jsonb_build_object('mine',coalesce(max(choice) filter(where voter=v),-1),'counts',jsonb_build_array(count(*) filter(where choice=0),count(*) filter(where choice=1),count(*) filter(where choice=2))) from rp_readers.improvement_votes);
end $$;
revoke all on function public.rp_improvement_poll(uuid,uuid,jsonb) from public;
grant execute on function public.rp_improvement_poll(uuid,uuid,jsonb) to anon, authenticated;
