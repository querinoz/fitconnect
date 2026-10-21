# Database Inventory

**Audit:** 2026-10-21T09:56:39Z | `cursor/zenith-gitleaks-perms-0445` @ `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8`

## Sources

1. **Supabase SQL migrations:** `41` files under `supabase/migrations/`
2. **CREATE TABLE hints parsed from migrations:** `79` distinct table names (regex; may miss exotic DDL)
3. **Prisma schema models:** 21 models in `prisma/schema.prisma` (parallel/legacy model surface — do not assume 1:1 with Supabase)
4. **Remote Supabase project schema:** **NOT VERIFIED** (no authorized live DB read in this audit)

## Migrations

| # | File |
| --- | --- |
| 1 | supabase/migrations/001_auth.sql |
| 2 | supabase/migrations/002_coaches.sql |
| 3 | supabase/migrations/003_athletes.sql |
| 4 | supabase/migrations/004_sessions.sql |
| 5 | supabase/migrations/005_wearables.sql |
| 6 | supabase/migrations/006_programs.sql |
| 7 | supabase/migrations/007_community.sql |
| 8 | supabase/migrations/008_payments.sql |
| 9 | supabase/migrations/009_notifications.sql |
| 10 | supabase/migrations/010_reviews.sql |
| 11 | supabase/migrations/011_workout_sessions_shareable.sql |
| 12 | supabase/migrations/012_firebase_identity.sql |
| 13 | supabase/migrations/013_p0_sec.sql |
| 14 | supabase/migrations/014_social_ascend_firebase.sql |
| 15 | supabase/migrations/015_stripe_payments_firebase.sql |
| 16 | supabase/migrations/016_p1_data_canonical.sql |
| 17 | supabase/migrations/017_strength_workout_engine.sql |
| 18 | supabase/migrations/018_workout_wave2.sql |
| 19 | supabase/migrations/019_post_comments.sql |
| 20 | supabase/migrations/020_community_strava_never_social.sql |
| 21 | supabase/migrations/021_social_performance_network.sql |
| 22 | supabase/migrations/022_unified_identity_capabilities.sql |
| 23 | supabase/migrations/023_capability_constraint_truthfulness.sql |
| 24 | supabase/migrations/024_p0_close_public_exposure.sql |
| 25 | supabase/migrations/025_social_anon_read_only.sql |
| 26 | supabase/migrations/026_fk_covering_indexes.sql |
| 27 | supabase/migrations/027_lock_down_legacy_workout_sessions.sql |
| 28 | supabase/migrations/028_anon_is_read_only.sql |
| 29 | supabase/migrations/029_force_rls_everywhere.sql |
| 30 | supabase/migrations/030_server_only_grants_match_declaration.sql |
| 31 | supabase/migrations/031_public_read_surface_is_explicit.sql |
| 32 | supabase/migrations/032_anon_is_read_only_includes_truncate.sql |
| 33 | supabase/migrations/033_spots_redact_and_analytics.sql |
| 34 | supabase/migrations/034_secret_spots_never_public.sql |
| 35 | supabase/migrations/035_combat_os.sql |
| 36 | supabase/migrations/036_sport_intelligence_nutrition.sql |
| 37 | supabase/migrations/037_sports_intelligence_spots.sql |
| 38 | supabase/migrations/038_spot_certification_guard.sql |
| 39 | supabase/migrations/039_spots_public_surface_invoker.sql |
| 40 | supabase/migrations/040_athlete_first_identity.sql |
| 41 | supabase/migrations/041_persona_assistant.sql |

## Tables (from CREATE TABLE in migrations)

| Table |
| --- |
| account_deletion_requests |
| activities |
| activity_route_points |
| analytics_events |
| ascend_events |
| ascend_progress |
| athlete_combat_profiles |
| athlete_combat_ranks |
| athlete_profiles |
| athlete_sports_profiles |
| badge_definitions |
| body_weight_entries |
| coach_athlete_links |
| coach_profiles |
| combat_calibrations |
| combat_competitions |
| combat_events |
| combat_measurements |
| combat_rounds |
| combat_sessions |
| community_posts |
| connected_devices |
| data_schema_meta |
| domain_events |
| exercises |
| hrv_readings |
| identity_profiles |
| notifications |
| nutrition_food_logs |
| nutrition_profiles |
| onboarding_state |
| payment_transactions |
| persona_actions |
| persona_audit_events |
| persona_memories |
| persona_memory_events |
| persona_messages |
| persona_permissions |
| persona_preferences |
| persona_profiles |
| persona_sessions |
| persona_tool_calls |
| persona_voice_profiles |
| post_comments |
| post_distribution_jobs |
| post_reactions |
| profiles |
| program_enrollments |
| programs |
| progression_states |
| push_tokens |
| readiness_scores |
| readiness_snapshots |
| reviews |
| routine_exercises |
| sessions |
| sport_training_completions |
| squad_challenges |
| squad_contributions |
| squad_members |
| strength_sessions |
| strength_sets |
| stripe_connect_accounts |
| stripe_processed_events |
| training_plans |
| training_routines |
| training_spot_audit |
| training_spot_reports |
| training_spots |
| transactions |
| user_automation_rules |
| user_badges |
| user_capabilities |
| user_notifications |
| user_preferences |
| user_roles |
| user_subscriptions |
| workout_occurrences |
| workout_sessions |

## Prisma models

User, AthleteProfile, CoachProfile, Program, Session, Message, WearableConnection, BiometricSample, ReadinessSnapshot, TrainingPlan, PlanBlock, Route, Club, StravaConnection, StravaActivity, StravaActivityLap, StravaSegmentEffort, SessionFeedback, PushToken, ProcessedStripeEvent, UserSubscription

## RLS

Approximate `CREATE POLICY` occurrences across migrations: **~135** (rg aggregate). Individual policy semantics not exhaustively tabulated in this document — see each migration. Remote enforcement: not verified.

## Seeds / demo data

`prisma/seed.ts` exists. Treat seed/demo data as non-production. Do not confuse with live user data.
