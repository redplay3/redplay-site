-- Position in each array is the card position. NULL means automatic.
create table public.article_recommendations (
  source_key text primary key check (source_key ~ '^[a-f0-9-]{36}$' or source_key in ('samurai','warg','replica')),
  article_ids uuid[] not null default '{}',
  video_ids text[] not null default '{}',
  check (cardinality(article_ids) <= 3 and coalesce(array_ndims(article_ids),1)=1),
  check (cardinality(video_ids) <= 3 and coalesce(array_ndims(video_ids),1)=1),
  check (not coalesce(source_key = any(article_ids::text[]),false))
);
alter table public.article_recommendations enable row level security;
revoke all on public.article_recommendations from anon, authenticated, public;
grant select on public.article_recommendations to anon, authenticated;
grant insert, update on public.article_recommendations to authenticated;
create policy published_sources on public.article_recommendations for select to anon,authenticated
  using (source_key in ('samurai','warg','replica') or exists (
    select 1 from public.articles a where a.id::text=source_key and a.status='published' and a.published_at <= now()
  ));
create policy editor_access on public.article_recommendations for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
