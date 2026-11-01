-- DEMO ONLY. Run once on Supabase project lksfjzaehmdslsyxkgwo after migrations 001-045.
-- Marks the database as DEMO; every other seed file refuses to run without this marker.
-- NEVER run on production (beuiammeedpovdkmhluw).
insert into public.data_schema_meta (key, value, updated_at)
values ('environment', 'demo', now())
on conflict (key) do update set value = excluded.value, updated_at = now();
