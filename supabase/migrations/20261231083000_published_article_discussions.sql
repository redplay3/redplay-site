-- Published CMS routes, plus the three standalone guides with public URLs.
-- Keep the reader session check, posting interval and moderation filters intact.
do $migration$
declare
  reader text := pg_get_functiondef('public.rp_reader_api(text,uuid,uuid,jsonb)'::regprocedure);
  feedback text := pg_get_functiondef('public.page_feedback(text,uuid,integer,boolean)'::regprocedure);
  existing text := $old$k not in ('/lineage-2/classes/main/samurai','/lineage-2/classes/main/warg')$old$;
  paths text := $new$('/lineage-2/classes/main/samurai','/lineage-2/classes/main/warg','/lineage-2/main/updates/replica')$new$;
  counters text := $old$'comments',case when k in ('/lineage-2/classes/main/samurai','/lineage-2/classes/main/warg')$old$;
  expanded text := $new$'comments',case when k in $new$ || paths ||
    $new$ or exists(select 1 from public.articles a where a.status='published' and a.published_at<=now()
        and k='/lineage-2/'||a.edition||'/'||a.category||'/'||a.slug)$new$;
begin
  if strpos(reader,existing)=0 or strpos(feedback,counters)=0 then
    raise exception 'Reader API changed; review comment paths first';
  end if;
  execute replace(reader,existing,'k not in '||paths);
  execute replace(feedback,counters,expanded);
end $migration$;
