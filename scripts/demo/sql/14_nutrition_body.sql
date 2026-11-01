-- DEMO ONLY: nutrition profile, weight history and today's confirmed food logs for admin DEMO.
-- Food logs are dated current_date: re-run on a new day for Perfil "NUTRIÇÃO" kcal.
do $g$ begin
  if not exists (select 1 from public.data_schema_meta where key='environment' and value='demo') then
    raise exception 'REFUSING: not the DEMO database';
  end if;
end $g$;
insert into public.nutrition_profiles (user_id, goal, diet_pattern, allergies, intolerances, dislikes, religious_restrictions, meal_frequency, country_locale, high_risk_context, declared_medical_context, body_mass_kg, height_cm, activity_level, budget, prep_time_min, share_with_coach, updated_at)
values ('afEJEOf9dOU4tIsnwOlvT4BPayj1','PERFORMANCE',null,'{}','{}','{}','{}',4,'pt-PT',false,false,78,180,'HIGH',null,30,false,now())
on conflict (user_id) do update set goal=excluded.goal, body_mass_kg=excluded.body_mass_kg, height_cm=excluded.height_cm, activity_level=excluded.activity_level, meal_frequency=excluded.meal_frequency, updated_at=now();
insert into public.body_weight_entries (user_id, weight_kg, goal_kg, recorded_at, source)
select 'afEJEOf9dOU4tIsnwOlvT4BPayj1', 79.4 - g*0.1, 76, date_trunc('day', now()) - ((14-g)*2 || ' days')::interval + interval '7 hours', 'demo_simulated'
from generate_series(0,14) g where not exists (select 1 from public.body_weight_entries where user_id='afEJEOf9dOU4tIsnwOlvT4BPayj1');
insert into public.nutrition_food_logs (id, user_id, food_id, food_snapshot, grams, slot, date_iso, confirmed_at, source)
select 'demo-admin-'||current_date||'-'||n, 'afEJEOf9dOU4tIsnwOlvT4BPayj1', f, jsonb_build_object('foodId',f,'name',nm,'grams',100,'kcal',k,'proteinG',p,'carbohydrateG',c,'fatG',ft,'source','DEMO','confidence','DEMO'), gr, sl, current_date, now(), 'user_confirm'
from (values (1,'demo-oats','Aveia',389,17,66,7,80,'breakfast'),(2,'demo-greek-yogurt','Iogurte grego',97,9,4,5,200,'breakfast'),(3,'demo-chicken','Peito de frango',165,31,0,4,180,'lunch'),(4,'demo-rice','Arroz cozido',130,3,28,0,250,'lunch'),(5,'demo-banana','Banana',89,1,23,0,120,'snack')) v(n,f,nm,k,p,c,ft,gr,sl)
on conflict (id) do nothing;