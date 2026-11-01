-- DEMO ONLY: app-aligned badge ids (Android PROFILE_ACHIEVEMENT_IDS) + simple athlete goals.
do $g$ begin
  if not exists (select 1 from public.data_schema_meta where key='environment' and value='demo') then
    raise exception 'REFUSING: not the DEMO database (lksfjzaehmdslsyxkgwo only)';
  end if;
end $g$;

insert into public.badge_definitions (id, name_key, description_key, rarity, xp_reward, criterion, metadata) values
 ('first_session','achievement.first_session','achievement.first_session.desc','common',50,'{"kind":"SESSIONS","threshold":1}','{"demo":true}'),
 ('first_km','achievement.first_km','achievement.first_km.desc','common',50,'{"kind":"DISTANCE_M","threshold":1000}','{"demo":true}'),
 ('daily_runner','achievement.daily_runner','achievement.daily_runner.desc','rare',200,'{"kind":"PERFORMANCE_STREAK_DAYS","threshold":7}','{"demo":true}'),
 ('cardio_initiate','achievement.cardio_initiate','achievement.cardio_initiate.desc','common',100,'{"kind":"CARDIO_SESSIONS","threshold":10}','{"demo":true}'),
 ('first_pr','achievement.first_pr','achievement.first_pr.desc','rare',150,'{"kind":"PERSONAL_RECORD","threshold":1}','{"demo":true}'),
 ('recovery_discipline','achievement.recovery_discipline','achievement.recovery_discipline.desc','rare',150,'{"kind":"READINESS_DAYS","threshold":14}','{"demo":true}'),
 ('sleep_architect','achievement.sleep_architect','achievement.sleep_architect.desc','epic',300,'{"kind":"SLEEP_7H_DAYS","threshold":21}','{"demo":true}'),
 ('multi_sport','achievement.multi_sport','achievement.multi_sport.desc','rare',150,'{"kind":"DISTINCT_SPORTS","threshold":4}','{"demo":true}')
on conflict (id) do nothing;

-- Earned only where the seeded admin history meets the criterion (25 sessions, 5 sports, 17-day streak, 30d readiness).
insert into public.user_badges (user_id, badge_id, earned_at)
select 'afEJEOf9dOU4tIsnwOlvT4BPayj1', b, now() - (i || ' days')::interval
from unnest(array['first_session','first_km','cardio_initiate','multi_sport','daily_runner','recovery_discipline']) with ordinality t(b, i)
on conflict do nothing;
update public.ascend_progress set badges = (select jsonb_agg(badge_id order by earned_at desc) from public.user_badges where user_id = 'afEJEOf9dOU4tIsnwOlvT4BPayj1'), updated_at = now()
where user_id = 'afEJEOf9dOU4tIsnwOlvT4BPayj1';

create table if not exists public.athlete_goals (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  title text not null,
  metric text not null,          -- sessions_week | distance_km_week | readiness_avg
  target numeric not null,
  created_at timestamptz not null default now()
);
alter table public.athlete_goals enable row level security;
do $p$ begin
  if not exists (select 1 from pg_policies where tablename='athlete_goals' and policyname='athlete_goals_select_own') then
    create policy athlete_goals_select_own on public.athlete_goals for select using (user_id = public.firebase_uid());
    create policy athlete_goals_write_own on public.athlete_goals for all using (user_id = public.firebase_uid()) with check (user_id = public.firebase_uid());
  end if;
end $p$;
insert into public.athlete_goals (user_id, title, metric, target)
select 'afEJEOf9dOU4tIsnwOlvT4BPayj1', t, m, v from (values ('Treinar 5x por semana','sessions_week',5),('40 km por semana','distance_km_week',40),('Prontid�o m�dia = 70','readiness_avg',70)) x(t,m,v)
where not exists (select 1 from public.athlete_goals where user_id = 'afEJEOf9dOU4tIsnwOlvT4BPayj1');
