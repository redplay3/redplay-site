-- Views reuse the existing daily deduplication and all historical article counts.
create table public.page_votes (
  page_key text not null,
  voter uuid not null,
  vote smallint not null check (vote in (-1,1)),
  primary key (page_key, voter)
);
alter table public.page_votes enable row level security;
revoke all on table public.page_votes from public, anon, authenticated;

-- A null choice reads the state; zero clears an existing vote.
create function public.page_feedback(p_page_key text, p_voter uuid, p_choice integer default null,
  p_view boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  k text := case when p_page_key = '/' then '/lineage-2/home' else p_page_key end;
  views bigint;
begin
  if k is null or length(k) > 220 or k !~ '^/lineage-2/[a-z0-9-]+(/[a-z0-9-]+){0,2}$'
      or p_voter is null or p_choice not in (-1,0,1) then
    raise exception 'Invalid page feedback';
  end if;
  if p_view and p_choice is null then
    views := public.register_article_view(k);
  else
    select view_count into views from public.article_views where page_key=k;
  end if;
  if p_choice = 0 then
    delete from public.page_votes where page_key=k and voter=p_voter;
  elsif p_choice is not null then
    insert into public.page_votes as v (page_key,voter,vote) values(k,p_voter,p_choice)
    on conflict(page_key,voter) do update set vote=excluded.vote where v.vote<>excluded.vote;
  end if;
  return (select jsonb_build_object(
    'views',coalesce(views,0),
    'likes',count(*) filter(where vote=1),
    'dislikes',count(*) filter(where vote=-1),
    'mine',coalesce(max(vote) filter(where voter=p_voter),0)
  ) from public.page_votes where page_key=k);
end;
$$;
revoke all on function public.page_feedback(text,uuid,integer,boolean) from public;
grant execute on function public.page_feedback(text,uuid,integer,boolean) to anon, authenticated;
