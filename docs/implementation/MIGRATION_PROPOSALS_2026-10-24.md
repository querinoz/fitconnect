# Migration proposals — 2026-10-24 (FOR EDUARDO — NOT APPLIED)

Status: proposal only. Nothing was applied to any remote DB. Migration 016 untouched. No local migration file was added.

## 1. Notifications persistence — NO migration needed
- `public.user_notifications` already exists (migration 016): recipient_id text (Firebase UID), type, source_type, source_id, payload jsonb, read_at, created_at, own-row RLS (select/insert/update_own) + index.
- Code change shipped: `lib/db/user-notifications.ts` `*Persisted` functions use this table through Prisma `$queryRaw` (server-side). In-memory fallback is used only outside production; production with no DB → 503 `UNAVAILABLE`.
- To verify before relying on it: confirm in staging that 016 is applied (`select to_regclass('public.user_notifications')`) and that `type='message'` passes any CHECK constraint on `type`.

## 2. Legacy `auth.uid()` RLS policies — needs a decision
Affected: `profiles`, `athlete_profiles` (001/003) and `workout_sessions` (011). The identity is Firebase, so `auth.uid()` is always NULL for app traffic. Effectively these policies deny everything to anon/authenticated, and access works only via the server (service role / Prisma). Comments in 027/030 already mark these tables as deprecated/server-only.

Options (Eduardo to choose):
- A (recommended, strictly tighter): a new migration `043_drop_legacy_auth_uid_policies.sql` that drops these policies, keeps RLS ENABLED with no anon/authenticated policies (deny-by-default) and revokes anon/authenticated grants on those tables. This changes nothing for server access and does not weaken RLS.
- B: replace them with `public.firebase_uid()`-based own-row policies. Use this only if some client needs direct table access, which is not the case today.

Pre-checks before writing/applying: `select * from pg_policies where tablename in ('profiles','athlete_profiles','workout_sessions')` in staging, and a check for client-side Supabase reads of these tables (none found in apps/web).

Draft (option A, NOT committed as a migration file):
```sql
-- 043_drop_legacy_auth_uid_policies.sql (draft; adjust policy names to pg_policies output)
-- drop policy if exists "<name>" on public.profiles;  ... (each auth.uid() policy)
alter table public.profiles enable row level security;
alter table public.athlete_profiles enable row level security;
alter table public.workout_sessions enable row level security;
revoke all on public.profiles, public.athlete_profiles, public.workout_sessions from anon, authenticated;
```
