-- DEMO ONLY: synthetic sleep/HRV/recovery for 30 days. Values are simulated, not from any wearable.
do $g$ begin
  if not exists (select 1 from public.data_schema_meta where key='environment' and value='demo') then
    raise exception 'REFUSING: this database is not marked environment=demo (run 00_mark_demo.sql on the DEMO project lksfjzaehmdslsyxkgwo only)';
  end if;
end $g$;
insert into public.readiness_snapshots (user_id, score, hrv_ms, sleep_hours, sleep_efficiency, strain_score, recovery_status, formula_version, source, captured_at)
select u, s, 55 + (g % 9) * 3, 6.5 + (g % 4) * 0.4, 0.85 + (g % 5) * 0.02, 8 + (g % 6),
       case when s >= 67 then 'green' when s >= 34 then 'amber' else 'red' end,
       'utils-v1', 'demo_simulated', date_trunc('day', now()) - (g || ' days')::interval + interval '7 hours'
from generate_series(0,29) g, (values ('demo_ines'),('demo_tiago')) v(u),
     lateral (select 45 + ((g * 17 + length(u)) % 50) as s) x
where not exists (select 1 from public.readiness_snapshots r where r.user_id = u and r.source = 'demo_simulated'
                  and r.captured_at = date_trunc('day', now()) - (g || ' days')::interval + interval '7 hours');

insert into public.ascend_progress (user_id, total_xp, streak_days, badges) values
 ('demo_ines', 4820, 23, '["first_pr","streak_21"]'), ('demo_tiago', 3150, 9, '["half_marathon"]')
on conflict (user_id) do update set total_xp = excluded.total_xp, streak_days = excluded.streak_days, badges = excluded.badges, updated_at = now();
