-- DEMO ONLY: remove synthetic rows (prefix demo_ / d*-uuid). Guarded.
do $g$ begin
  if not exists (select 1 from public.data_schema_meta where key='environment' and value='demo') then
    raise exception 'REFUSING: this database is not marked environment=demo (run 00_mark_demo.sql on the DEMO project lksfjzaehmdslsyxkgwo only)';
  end if;
end $g$;
delete from public.post_reactions where user_id like 'demo\_%';
delete from public.post_comments where author_id like 'demo\_%';
delete from public.community_posts where author_id like 'demo\_%';
delete from public.readiness_snapshots where user_id like 'demo\_%' and source='demo_simulated';
delete from public.ascend_progress where user_id like 'demo\_%';
delete from public.strength_sessions where user_id like 'demo\_%';
delete from public.exercises where id like 'demo\_%';
delete from public.identity_profiles where id like 'demo\_%';
