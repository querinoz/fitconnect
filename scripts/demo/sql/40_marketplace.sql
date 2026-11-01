-- DEMO ONLY: marketplace placeholder. Specialists/services/bookings schema is NOT in migrations 001-045
-- (coach_profiles in 002 is legacy uuid-keyed to auth.users). Marketplace DEMO stays app-side simulated until a table contract exists.
do $g$ begin
  if not exists (select 1 from public.data_schema_meta where key='environment' and value='demo') then
    raise exception 'REFUSING: this database is not marked environment=demo (run 00_mark_demo.sql on the DEMO project lksfjzaehmdslsyxkgwo only)';
  end if;
end $g$;
select 'marketplace seed: no canonical table yet' as note;
