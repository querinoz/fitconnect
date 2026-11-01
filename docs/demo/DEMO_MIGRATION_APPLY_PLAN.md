# DEMO migration apply plan — FitConnect

Target: **DEMO Supabase only** — ref `lksfjzaehmdslsyxkgwo` (eu-west-1).
**Never** apply to production `beuiammeedpovdkmhluw`. Before each call, confirm `project_id == lksfjzaehmdslsyxkgwo`.

## Path
`.env.demo.local` has no `DEMO_SUPABASE_SERVICE_ROLE_KEY` / `DEMO_DATABASE_URL`. The apply path is the parent's
Supabase MCP `apply_migration(project_id="lksfjzaehmdslsyxkgwo", name, query)` with file contents verbatim, one per call, in order.
No service role needed for migrations. (`.mjs` seed runners still require the service-role key; the SQL seeds below do not.)

## Order (apply verbatim, stop on first error)
| # | File | Notes |
|---|------|-------|
| 1 | 001_auth.sql | legacy uuid `profiles` |
| 2 | 002_coaches.sql | |
| 3 | 003_athletes.sql | |
| 4 | 004_sessions.sql | |
| 5 | 005_wearables.sql | |
| 6 | 006_programs.sql | |
| 7 | 007_community.sql | creates community_posts/post_reactions (replaced in 014) |
| 8 | 008_payments.sql | creates transactions/stripe_connect_accounts (replaced in 015) |
| 9 | 009_notifications.sql | |
| 10 | 010_reviews.sql | |
| 11 | 011_workout_sessions_shareable.sql | |
| 12 | 012_firebase_identity.sql | identity_profiles (Firebase UID text ids) |
| 13 | 013_p0_sec.sql | |
| 14 | 014_social_ascend_firebase.sql | ⚠ DESTRUCTIVE: `drop table if exists community_posts, post_reactions cascade` — harmless on empty DEMO |
| 15 | 015_stripe_payments_firebase.sql | ⚠ DESTRUCTIVE: drops transactions, stripe_connect_accounts — harmless on empty DEMO |
| 16 | 016_p1_data_canonical.sql | 🔒 CONTRACT — apply byte-for-byte, no edits, no RLS weakening |
| 17 | 017_strength_workout_engine.sql | |
| 18 | 018_workout_wave2.sql | drops/re-adds a status check constraint (non-destructive) |
| 19 | 019_post_comments.sql | |
| 20 | 020_community_strava_never_social.sql | |
| 21 | 021_social_performance_network.sql | training_spots |
| 22 | 022_unified_identity_capabilities.sql | |
| 23 | 023_capability_constraint_truthfulness.sql | |
| 24 | 024_p0_close_public_exposure.sql | security hardening — keep |
| 25 | 025_social_anon_read_only.sql | |
| 26 | 026_fk_covering_indexes.sql | |
| 27 | 027_lock_down_legacy_workout_sessions.sql | |
| 28 | 028_anon_is_read_only.sql | |
| 29 | 029_force_rls_everywhere.sql | |
| 30 | 030_server_only_grants_match_declaration.sql | |
| 31 | 031_public_read_surface_is_explicit.sql | |
| 32 | 032_anon_is_read_only_includes_truncate.sql | |
| 33 | 033_spots_redact_and_analytics.sql | |
| 34 | 034_secret_spots_never_public.sql | |
| 35 | 035_combat_os.sql | |
| 36 | 036_sport_intelligence_nutrition.sql | |
| 37 | 037_sports_intelligence_spots.sql | |
| 38 | 038_spot_certification_guard.sql | |
| 39 | 039_spots_public_surface_invoker.sql | |
| 40 | 040_athlete_first_identity.sql | |
| 41 | 041_persona_assistant.sql | |
| 42 | 042_portugal_training_spots.sql | ⚠ 669 KB data load (Portugal OSM spots); drops/relaxes training_spots constraints. May exceed MCP payload — if it fails, split by statement or run via `psql` with DEMO_DATABASE_URL. `042_portugal_spots.manifest.json` is NOT SQL — skip. |
| — | (043 absent) | no file numbered 043 in repo — expected gap, nothing to apply |
| 43 | 044_spots_community_and_import.sql | constraint drop/re-add only |
| 44 | 045_spots_public_hide_missing_at_source.sql | |

Nothing is skipped except the `.json` manifest. No migration weakens RLS; 029/032 tighten it.

## After migrations: seeds (DEMO only, via `execute_sql` on lksfjzaehmdslsyxkgwo, only after confirmation)
Files in `scripts/demo/sql/`:
1. `00_mark_demo.sql` — writes `data_schema_meta.environment='demo'`. **The fail-closed marker; run only on DEMO.**
2. `10_profiles_feed.sql` — 5 synthetic profiles (`demo_*`, `@demo.fitconnect.invalid`), 5 posts, comments, reactions
3. `20_training.sql` — 4 exercises, 12 finished strength sessions
4. `30_ascend.sql` — 30 days of simulated readiness (source `demo_simulated`), ascend_progress
5. `40_marketplace.sql` — no-op: no canonical marketplace table exists in 001–045
6. `99_reset_demo.sql` — removes all synthetic rows

Every file after 00 opens with a DO-block that raises unless `environment='demo'` is present, so running it on production aborts before writing.
Seeds are idempotent (`on conflict`). Not executed yet; SQL has not been validated against a live schema.

## Blockers
- Firebase DEMO project not created — Eduardo must create `fitconnect-demo` (Email/Password + Web app) and provide config; demo_* profile ids are not Firebase UIDs, so demo logins require creating Firebase DEMO users and remapping ids.
- Marketplace has no DB schema.
- Media (licensed photos/videos) not sourced.
