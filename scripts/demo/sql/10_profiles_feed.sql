-- DEMO ONLY: synthetic investor profiles + feed. IDs prefixed demo_ (not real Firebase UIDs).
do $g$ begin
  if not exists (select 1 from public.data_schema_meta where key='environment' and value='demo') then
    raise exception 'REFUSING: this database is not marked environment=demo (run 00_mark_demo.sql on the DEMO project lksfjzaehmdslsyxkgwo only)';
  end if;
end $g$;
insert into public.identity_profiles (id, email, display_name, avatar_url, locale, timezone) values
 ('demo_ines','ines@demo.fitconnect.invalid','Inês Duarte (DEMO)',null,'pt-PT','Europe/Lisbon'),
 ('demo_tiago','tiago@demo.fitconnect.invalid','Tiago Martins (DEMO)',null,'pt-PT','Europe/Lisbon'),
 ('demo_marta','marta@demo.fitconnect.invalid','Marta Silva (DEMO coach)',null,'pt-PT','Europe/Lisbon'),
 ('demo_rui','rui@demo.fitconnect.invalid','Rui Costa (DEMO)',null,'pt-PT','Europe/Lisbon'),
 ('demo_ana','ana@demo.fitconnect.invalid','Ana Lopes (DEMO nutrição)',null,'pt-PT','Europe/Lisbon')
on conflict (id) do update set display_name = excluded.display_name, updated_at = now();

insert into public.community_posts (id, author_id, post_kind, content, sport, author_name, metric_label, metric_value, created_at) values
 ('d0000000-0000-4000-8000-000000000001','demo_ines','PR','Novo recorde no agachamento! 💪','strength','Inês Duarte (DEMO)','Back squat','100 kg', now()-interval '2 hours'),
 ('d0000000-0000-4000-8000-000000000002','demo_tiago','Race','Meia maratona de Lisboa concluída.','running','Tiago Martins (DEMO)','21.1 km','1:34:12', now()-interval '1 day'),
 ('d0000000-0000-4000-8000-000000000003','demo_marta','Check-in','Treino funcional ao nascer do sol em Carcavelos.','functional','Marta Silva (DEMO coach)',null,null, now()-interval '3 hours'),
 ('d0000000-0000-4000-8000-000000000004','demo_rui','Question','Alguém recomenda spots de calistenia em Lisboa?','calisthenics','Rui Costa (DEMO)',null,null, now()-interval '6 hours'),
 ('d0000000-0000-4000-8000-000000000005','demo_ana','Before/After','12 semanas de plano nutricional — progresso da equipa.','nutrition','Ana Lopes (DEMO nutrição)','Massa magra','+2.1 kg', now()-interval '2 days')
on conflict (id) do nothing;

insert into public.post_comments (id, post_id, author_id, body) values
 ('d1000000-0000-4000-8000-000000000001','d0000000-0000-4000-8000-000000000001','demo_tiago','Grande marca! 🔥'),
 ('d1000000-0000-4000-8000-000000000002','d0000000-0000-4000-8000-000000000004','demo_marta','Experimenta o parque de Monsanto.'),
 ('d1000000-0000-4000-8000-000000000003','d0000000-0000-4000-8000-000000000002','demo_ines','Parabéns pelo tempo!')
on conflict (id) do nothing;

insert into public.post_reactions (post_id, user_id, emoji) values
 ('d0000000-0000-4000-8000-000000000001','demo_tiago','🔥'),('d0000000-0000-4000-8000-000000000001','demo_marta','💪'),
 ('d0000000-0000-4000-8000-000000000002','demo_ines','👏'),('d0000000-0000-4000-8000-000000000003','demo_rui','🔥')
on conflict do nothing;
