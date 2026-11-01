-- DEMO ONLY: synthetic exercises + finished strength sessions.
do $g$ begin
  if not exists (select 1 from public.data_schema_meta where key='environment' and value='demo') then
    raise exception 'REFUSING: this database is not marked environment=demo (run 00_mark_demo.sql on the DEMO project lksfjzaehmdslsyxkgwo only)';
  end if;
end $g$;
insert into public.exercises (id, name, category, primary_muscles, equipment, mode, source) values
 ('demo_back_squat','Back Squat','strength','{quads,glutes}','{barbell}','REPS','builtin'),
 ('demo_bench_press','Bench Press','strength','{chest,triceps}','{barbell}','REPS','builtin'),
 ('demo_pull_up','Pull-up','strength','{lats,biceps}','{bar}','BODYWEIGHT','builtin'),
 ('demo_plank','Plank','core','{core}','{}','TIME','builtin')
on conflict (id) do nothing;

insert into public.strength_sessions (id, user_id, status, started_at, completed_at, duration_ms)
select ('d2000000-0000-4000-8000-0000000000' || lpad(g::text,2,'0'))::uuid, u, 'FINISHED',
       now() - (g || ' days')::interval, now() - (g || ' days')::interval + interval '55 minutes', 3300000
from generate_series(1,12) g, (values ('demo_ines')) v(u)
on conflict (id) do nothing;
-- TODO(next): strength_sets / training_plans once column contracts are confirmed against 017/018.
