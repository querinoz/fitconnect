-- DEMO ONLY: media column + bundled drawable images/portraits for the athlete Feed (applied 2026-11-01).
-- Values are Android drawable names shipped in the app (design-ui demo_* / fc_* assets), not CDN URLs.
alter table community_posts add column if not exists media_url text;
update community_posts set media_url = v.m, author_avatar = v.a from (values
('d0000000-0000-4000-8000-000000000001','demo_gym_iron','demo_avatar_ines'),
('00000000-0000-4000-8000-000000000001','fc_feed_post_1','demo_avatar_aisha'),
('d0000000-0000-4000-8000-000000000003','demo_coach_track','demo_avatar_elena'),
('00000000-0000-4000-8000-000000000002','demo_run_waterfront','demo_avatar_miguel'),
('d0000000-0000-4000-8000-000000000004','fc_train_multisport','demo_avatar_nuno'),
('d0000000-0000-4000-8000-000000000002','demo_squad_track','demo_avatar_joao'),
('d0000000-0000-4000-8000-000000000005','demo_recovery_night','demo_avatar_maya'),
('d0000000-0000-4000-8000-000000000010','fc_feed_post_2','demo_avatar_sofia'),
('d0000000-0000-4000-8000-000000000011','demo_ride_ridge','demo_avatar_miguel'),
('d0000000-0000-4000-8000-000000000012','demo_motion_watch','demo_avatar_maya'),
('d0000000-0000-4000-8000-000000000013','fc_train_hero','demo_avatar_nuno'),
('d0000000-0000-4000-8000-000000000014','demo_swim_lanes','demo_avatar_joao'),
('d0000000-0000-4000-8000-000000000015','demo_gym_iron','demo_avatar_ines'),
('d0000000-0000-4000-8000-000000000016','demo_coach_track','demo_avatar_elena'),
('d0000000-0000-4000-8000-000000000017','demo_recovery_night','demo_avatar_aisha')
) as v(id,m,a) where community_posts.id = v.id::uuid;