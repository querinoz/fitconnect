-- 040_athlete_first_identity.sql
-- Athlete-first identity. Additive + policy tightening. Does NOT modify 016.
--
--   Firebase Auth → Firebase UID → identity_profiles → ATHLETE (always)
--     + COACH  ⇔ a coach-granting plan is live in user_subscriptions (server-written by the Stripe webhook)
--     + ADMIN  ⇔ user_roles.role = 'admin' (server-assigned; never client-writable)
--
-- Before this migration any authenticated client could self-grant Coach:
--   user_capabilities_insert_own allowed capability 'coach'
--   user_roles_insert_own / user_roles_update_own allowed role 'coach'
-- Production had 0 rows in user_roles / user_capabilities / user_subscriptions when this was written,
-- so no legitimate paid Coach access is revoked by tightening these policies.
--;;

-- 1) Canonical coach entitlement predicate (mirrors packages/types coachEntitlementLive).
--    SECURITY INVOKER on purpose: under a client JWT it only sees the caller's own subscription
--    (user_subscriptions_select_own), so it cannot be used to probe other users' plans.
create or replace function public.coach_entitlement_live(p_uid text)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.user_subscriptions s
    where s.user_id = p_uid
      and s.plan_id in ('coach', 'team')
      and (
        s.status in ('active', 'trialing')
        or (s.status = 'past_due' and s.grace_period_ends_at is not null and s.grace_period_ends_at > now())
      )
  );
$$;
--;;
comment on function public.coach_entitlement_live(text) is
  'Coach is a paid capability: true only while a coach-granting plan (coach|team) is live. '
  'Single source of truth for coach authorization in RLS; the API mirrors it in lib/identity/access.ts.';
--;;

-- 2) Capabilities: athlete is the only self-serve capability and cannot be removed by the client.
drop policy if exists user_capabilities_insert_own on public.user_capabilities;
--;;
create policy user_capabilities_insert_own
  on public.user_capabilities
  for insert
  with check (
    uid = public.firebase_uid()
    and capability = 'athlete'
  );
--;;
drop policy if exists user_capabilities_delete_own on public.user_capabilities;
--;;
create policy user_capabilities_delete_own
  on public.user_capabilities
  for delete
  using (
    uid = public.firebase_uid()
    and capability <> 'athlete'
  );
--;;
comment on table public.user_capabilities is
  'Capability ledger. ATHLETE is the base identity of every account (auto-granted on profile creation). '
  'Paid capabilities (coach) are written only by the server from the live plan and are NOT an '
  'authorization source on their own: coach access = public.coach_entitlement_live(uid). '
  'Clients may only insert athlete and may never delete it.';
--;;

-- 3) Role mirror (activeMode for legacy clients): athlete always allowed; coach only while entitled;
--    admin never client-writable.
drop policy if exists user_roles_insert_own on public.user_roles;
--;;
create policy user_roles_insert_own
  on public.user_roles
  for insert
  with check (
    uid = public.firebase_uid()
    and (
      role = 'athlete'::public.user_role
      or (role = 'coach'::public.user_role and public.coach_entitlement_live(uid))
    )
  );
--;;
drop policy if exists user_roles_update_own on public.user_roles;
--;;
create policy user_roles_update_own
  on public.user_roles
  for update
  using (uid = public.firebase_uid() and role <> 'admin'::public.user_role)
  with check (
    uid = public.firebase_uid()
    and (
      role = 'athlete'::public.user_role
      or (role = 'coach'::public.user_role and public.coach_entitlement_live(uid))
    )
  );
--;;
drop policy if exists user_roles_delete_own on public.user_roles;
--;;
create policy user_roles_delete_own
  on public.user_roles
  for delete
  using (uid = public.firebase_uid() and role <> 'admin'::public.user_role);
--;;

-- 4) Every identity profile is an athlete: grant on creation + backfill existing rows.
create or replace function public.grant_default_athlete_capability()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_capabilities (uid, capability, source, granted_at)
  values (new.id, 'athlete', 'athlete_default', now())
  on conflict (uid, capability) do nothing;
  return new;
end;
$$;
--;;
revoke all on function public.grant_default_athlete_capability() from public;
--;;
drop trigger if exists identity_profiles_default_athlete on public.identity_profiles;
--;;
create trigger identity_profiles_default_athlete
  after insert on public.identity_profiles
  for each row execute function public.grant_default_athlete_capability();
--;;
insert into public.user_capabilities (uid, capability, source, granted_at)
select p.id, 'athlete', 'athlete_default', now()
from public.identity_profiles p
on conflict (uid, capability) do nothing;
--;;
insert into public.user_roles (uid, role)
select p.id, 'athlete'::public.user_role
from public.identity_profiles p
where not exists (select 1 from public.user_roles r where r.uid = p.id);
--;;

-- 5) Coach ↔ Athlete relationship with explicit athlete consent (persists lib/coach/roster-acl.ts).
create table if not exists public.coach_athlete_links (
  coach_uid text not null references public.identity_profiles(id) on delete cascade,
  athlete_uid text not null references public.identity_profiles(id) on delete cascade,
  status text not null default 'INVITED',
  scopes text[] not null default '{}',
  invited_at timestamptz not null default now(),
  athlete_consent_at timestamptz,
  ended_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (coach_uid, athlete_uid),
  constraint coach_athlete_links_distinct check (coach_uid <> athlete_uid),
  constraint coach_athlete_links_status check (status in ('INVITED', 'ACTIVE', 'DECLINED', 'ENDED')),
  constraint coach_athlete_links_scopes check (
    scopes <@ array['training', 'recovery', 'performance', 'nutrition', 'notes']::text[]
  ),
  constraint coach_athlete_links_active_needs_consent check (
    status <> 'ACTIVE' or athlete_consent_at is not null
  )
);
--;;
create index if not exists coach_athlete_links_athlete_idx on public.coach_athlete_links (athlete_uid);
--;;
alter table public.coach_athlete_links enable row level security;
--;;
alter table public.coach_athlete_links force row level security;
--;;
-- Athlete always sees their links; a coach sees theirs only while the coach plan is live.
drop policy if exists coach_athlete_links_select on public.coach_athlete_links;
--;;
create policy coach_athlete_links_select
  on public.coach_athlete_links
  for select
  using (
    athlete_uid = public.firebase_uid()
    or (coach_uid = public.firebase_uid() and public.coach_entitlement_live(coach_uid))
  );
--;;
-- Only an entitled coach can invite; an invitation carries no consent and no active access.
drop policy if exists coach_athlete_links_coach_invite on public.coach_athlete_links;
--;;
create policy coach_athlete_links_coach_invite
  on public.coach_athlete_links
  for insert
  with check (
    coach_uid = public.firebase_uid()
    and public.coach_entitlement_live(coach_uid)
    and status = 'INVITED'
    and athlete_consent_at is null
  );
--;;
-- The athlete owns consent: accept (ACTIVE + consent + scopes), decline, narrow scopes, end.
drop policy if exists coach_athlete_links_athlete_update on public.coach_athlete_links;
--;;
create policy coach_athlete_links_athlete_update
  on public.coach_athlete_links
  for update
  using (athlete_uid = public.firebase_uid())
  with check (athlete_uid = public.firebase_uid());
--;;
-- A coach may only end a relationship, never activate or widen it.
drop policy if exists coach_athlete_links_coach_end on public.coach_athlete_links;
--;;
create policy coach_athlete_links_coach_end
  on public.coach_athlete_links
  for update
  using (coach_uid = public.firebase_uid())
  with check (coach_uid = public.firebase_uid() and status = 'ENDED');
--;;
-- Parties of a relationship are immutable (no re-pointing a consented link to another coach).
create or replace function public.coach_athlete_links_guard()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.coach_uid <> old.coach_uid or new.athlete_uid <> old.athlete_uid then
    raise exception 'coach_athlete_links parties are immutable';
  end if;
  if new.status = 'ENDED' and old.status <> 'ENDED' then
    new.ended_at := coalesce(new.ended_at, now());
    new.scopes := '{}';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
--;;
drop trigger if exists coach_athlete_links_guard on public.coach_athlete_links;
--;;
create trigger coach_athlete_links_guard
  before update on public.coach_athlete_links
  for each row execute function public.coach_athlete_links_guard();
--;;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    grant select, insert, update on table public.coach_athlete_links to authenticated;
  end if;
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table public.coach_athlete_links from anon;
  end if;
end $$;
--;;
comment on table public.coach_athlete_links is
  'Coach ↔ athlete relationship. Access requires relationship + athlete consent + scope + live coach plan. '
  'Invited by an entitled coach; only the athlete can activate (consent) or widen scopes.';
--;;

-- 6) Single predicate for coach → athlete data access (used by the API and future RLS policies).
create or replace function public.coach_can_access_athlete(p_coach text, p_athlete text, p_scope text)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select public.coach_entitlement_live(p_coach)
     and exists (
       select 1
       from public.coach_athlete_links l
       where l.coach_uid = p_coach
         and l.athlete_uid = p_athlete
         and l.status = 'ACTIVE'
         and l.athlete_consent_at is not null
         and p_scope = any (l.scopes)
     );
$$;
--;;
comment on function public.coach_can_access_athlete(text, text, text) is
  'relationship + consent + scope + live coach entitlement. Coach status alone never grants athlete data.';
