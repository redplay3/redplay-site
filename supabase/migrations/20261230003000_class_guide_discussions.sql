-- Only the two live class guides have reader threads in addition to articles.
do $migration$
declare
  reader text := pg_get_functiondef('public.rp_reader_api(text,uuid,uuid,jsonb)'::regprocedure);
  feedback text := pg_get_functiondef('public.page_feedback(text,uuid,integer,boolean)'::regprocedure);
  original text := $old$if not exists(select 1 from public.articles where status='published' and published_at<=now() and k='/lineage-2/'||edition||'/'||category||'/'||slug) then raise exception 'invalid'; end if;$old$;
  guards text := $new$if k is null or (k not in ('/lineage-2/classes/main/samurai','/lineage-2/classes/main/warg') and not exists(select 1 from public.articles where status='published' and published_at<=now() and k='/lineage-2/'||edition||'/'||category||'/'||slug)) then raise exception 'invalid'; end if;$new$;
  views text := $old$'views',coalesce(views,0),$old$;
begin
  if strpos(reader,original)=0 or strpos(feedback,views)=0 or strpos(feedback,'''comments''')>0 then
    raise exception 'Unexpected reader API version';
  end if;
  execute replace(reader,original,guards);
  execute replace(feedback,views,views||$extra$
    'comments',case when k in ('/lineage-2/classes/main/samurai','/lineage-2/classes/main/warg')
      then (select count(*) from rp_readers.comments c where c.path=k and not c.hidden) else 0 end,$extra$);
end $migration$;
