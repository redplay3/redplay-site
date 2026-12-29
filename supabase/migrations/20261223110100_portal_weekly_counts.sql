do $fix$
declare f text:=pg_get_functiondef('public.rp_reader_api(text,uuid,uuid,jsonb)'::regprocedure);
begin
execute replace(f,'sum(n) from public.rp_portal_popular','sum(w.n) from public.rp_portal_popular w');
end $fix$;
