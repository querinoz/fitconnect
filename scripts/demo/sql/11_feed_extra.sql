-- DEMO ONLY (fitconnect-demo / lksfjzaehmdslsyxkgwo). Extra Feed posts so the athlete Feed is never sparse.
-- is_social_eligible is a generated column (do not insert it). Idempotent.
insert into community_posts (id, author_id, post_kind, content, sport, author_name, author_avatar, metric_label, metric_value, created_at, provider_id) values
('d0000000-0000-4000-8000-000000000010','demo_joana','PR','Deadlift 140 kg — finalmente! Obrigada à equipa do box.','strength','Joana Reis (DEMO)','','Deadlift','140 kg', now() - interval '20 minutes','MANUAL'),
('d0000000-0000-4000-8000-000000000011','demo_pedro','Check-in','Corrida de recuperação no Parque Eduardo VII, 8 km a ritmo leve.','running','Pedro Almeida (DEMO)','','Distância','8 km', now() - interval '45 minutes','MANUAL'),
('d0000000-0000-4000-8000-000000000012','demo_sofia','Check-in','Sessão de mobilidade + core antes do trabalho. 25 minutos bem gastos.','functional','Sofia Neves (DEMO)','','Duração','25 min', now() - interval '90 minutes','MANUAL'),
('d0000000-0000-4000-8000-000000000013','demo_rui','PR','Primeiro muscle-up limpo no spot de Belém!','calisthenics','Rui Costa (DEMO)','','Muscle-up','1 rep', now() - interval '2 hours','MANUAL'),
('d0000000-0000-4000-8000-000000000014','demo_tiago','Race','Treino de séries na pista do Jamor: 6×800 m.','running','Tiago Martins (DEMO)','','Séries','6×800 m', now() - interval '5 hours','MANUAL'),
('d0000000-0000-4000-8000-000000000015','FQDW1Rkz3tWs0Z0q4XmLAiSPId33','Check-in','Semana 3 do bloco de força concluída — readiness 82, pronta para o próximo.','strength','Inês Duarte (DEMO)','','Readiness','82', now() - interval '7 hours','MANUAL'),
('d0000000-0000-4000-8000-000000000016','SXhwxPbiIpZc4XZH1yXGLmox6Ll2','Question','Atletas: preferem treino de manhã ou ao fim do dia?','functional','Marta Silva (DEMO coach)','',null,null, now() - interval '9 hours','MANUAL'),
('d0000000-0000-4000-8000-000000000017','demo_ana','Check-in','Receita pós-treino: bowl de aveia, iogurte grego e frutos vermelhos. 32 g proteína.','nutrition','Ana Lopes (DEMO nutrição)','','Proteína','32 g', now() - interval '12 hours','MANUAL')
on conflict (id) do nothing;