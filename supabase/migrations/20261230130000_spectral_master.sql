do $migration$
declare f text; proc regprocedure; original text:=$old$'/lineage-2/classes/main/samurai','/lineage-2/classes/main/warg'$old$;
begin
 foreach proc in array array['public.rp_reader_api(text,uuid,uuid,jsonb)'::regprocedure,'public.page_feedback(text,uuid,integer,boolean)'::regprocedure] loop
 f:=pg_get_functiondef(proc);
 if strpos(f,original)=0 then raise exception 'Unexpected reader API version'; end if;
 execute replace(f,original,original||$extra$,'/lineage-2/classes/main/spectral-master'$extra$);
 end loop;
end $migration$;