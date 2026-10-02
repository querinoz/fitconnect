# Identity & Access — canonical contract

Status: **CANONICAL** · applies to Web, Android, iOS, WearOS, backend, database, AI/MCP, analytics, tests.
Supersedes any document that describes choosing "Athlete or Coach" during sign-up, login or onboarding.

## 1. The rule

```text
EVERY USER STARTS AS AN ATHLETE.
COACH IS A PAID CAPABILITY.
ADMIN IS A PRIVILEGED SYSTEM ROLE.
ONE LOGIN.
NO ATHLETE/COACH CHOICE AT SIGN-UP, LOGIN OR ONBOARDING.
```

```text
Firebase Auth → Firebase UID → identity_profiles → ATHLETE (always)
                                                    ├─ Normal athlete
                                                    └─ + COACH while a coach-granting plan is live
                                                         ├─ Coach dashboard (students, monitoring, statistics, payments)
                                                         └─ Authorized athlete data only (relationship + consent + scope)
ADMIN = user_roles.role = 'admin' (server-assigned; never client-writable)
```

A Coach is still an Athlete (`capabilities = ["athlete", "coach"]`). The Athlete experience never changes when Coach is added or removed.

## 2. Authentication (frozen)

- Firebase Auth is the only identity provider. Firebase UID = `identity_profiles.id` = `public.firebase_uid()` in RLS.
- Migration `016` is frozen. Structural changes go in later migrations (`040_athlete_first_identity.sql`).
- There is no Supabase Auth identity, no second login and no admin backdoor. The test admin signs in through Firebase like everyone else.

## 3. Identity

| Concept | Source of truth | Client-writable? |
| --- | --- | --- |
| Athlete (base identity) | Every `identity_profiles` row. Trigger `identity_profiles_default_athlete` grants `user_capabilities('athlete')`; `POST /api/v1/identity/profile` re-affirms it | Only `athlete` may be inserted; it can never be deleted |
| Coach | `public.coach_entitlement_live(uid)`: a `coach` or `team` plan in `user_subscriptions` that is `active`, `trialing`, or `past_due` within its grace period | **No.** `user_subscriptions` is written only by the Stripe webhook (service role) |
| Admin | `user_roles.role = 'admin'` | **No** (RLS denies inserting/updating admin) |
| Active mode (UI context) | `user_preferences.payload.activeMode`, mirrored to `user_roles` for legacy clients | `athlete` always; `coach` only while entitled (RLS + API) |

`user_capabilities` rows are a ledger, **not** an authorization source for Coach. Only the entitlement is.

## 4. Entitlement resolver (one abstraction)

| Layer | File | API |
| --- | --- | --- |
| Shared contract | `packages/types/src/identity.ts` | `effectiveCapabilities`, `coachEntitlementLive`, `coachAccessFrom`, `resolveActiveMode`, `CoachState` |
| Server | `apps/web/lib/identity/access.ts` | `resolveAccess(uid, token)`, `composeAccess(...)`, `hasEntitlement(access, "athlete" \| "coach" \| "admin")` |
| API gate | `apps/web/lib/api/require-auth.ts` | `requireAuth` returns `access`; `requireCoachCapability` / `requireCoachId` check `hasEntitlement(access, "coach")` |
| Database | `supabase/migrations/040_athlete_first_identity.sql` | `coach_entitlement_live(uid)`, `coach_can_access_athlete(coach, athlete, scope)` |

Rules:

- No screen or endpoint decides Coach access from `role === "coach"`, local storage, a client boolean, or the route alone. Server endpoints call `hasEntitlement`.
- Clients (Web `ActiveExperienceSwitcher`, Android `Session`/`HttpIdentityRemote`, iOS `IdentityModes`) show Coach only when `GET /api/v1/identity/me` returns `coach.entitled = true` (equivalently, `capabilities` contains `"coach"`). If the answer is missing, the account is treated as Athlete only.

## 5. Coach lifecycle (`CoachState`)

| State | Meaning |
| --- | --- |
| `NOT_COACH` | Billing is configured; the user has never bought Coach |
| `NOT_CONFIGURED` | Billing is not configured in this environment; Coach cannot be activated here (no fake plan) |
| `CHECKOUT_REQUIRED` | A checkout session was created; waiting for payment |
| `PAYMENT_PENDING` | Coach plan is `past_due` and outside its grace period; no Coach access |
| `COACH_ACTIVE` | Live coach plan; Coach access granted |
| `COACH_CANCELLED` | Coach plan cancelled; Athlete only |
| `COACH_EXPIRED` | Coach plan ended in any other non-live state; Athlete only |

Access is re-evaluated on every request. Once the plan stops being live, coach endpoints return `403 coach_capability_required`. `GET /identity/me` resets a stale coach preference back to athlete, and RLS stops showing coach link rows. Clients refresh `/identity/me` on launch, on foreground (Android), after a mode switch, and on `/profile/coach` after returning from checkout.

## 6. User flows

```text
OPEN FITCONNECT → SIGN UP / LOGIN → AUTHENTICATED → ATHLETE PROFILE RESOLVED
  → ATHLETE ONBOARDING (sport · goals · preferences) → FITCONNECT (Feed · Map · TRAIN · Ascend · Profile)

PROFILE → BECOME A COACH (/profile/coach) → WHY COACH → FEATURES → PLAN → PAYMENT (Stripe Checkout)
  → webhook activates → COACH ACTIVE → Coach onboarding (/onboarding/coach) → COACH DASHBOARD
```

- The sign-up wizard steps are `Goals → Experience → AI profile → Account`. There is no role step.
- `/onboarding/coach` redirects to `/profile/coach` unless the Coach entitlement is live.
- A non-Coach sees **Become a Coach**. The Athlete/Coach mode switch appears only once Coach is active.
- WearOS/watchOS stay athlete-first: training, readiness, recovery, quick actions and sync. There are no Coach surfaces on the watch.

Language: "You start as an Athlete." · "Want to coach others?" · "Become a Coach." Never: "Choose Athlete or Coach", "Sign up as Coach".

## 7. API contract

| Endpoint | Who | Notes |
| --- | --- | --- |
| `GET /api/v1/identity/me` | any authenticated | `role` (activeMode mirror or `admin`), `capabilities` (always includes `athlete`), `activeMode`, `admin`, `coach {state, entitled, planId, billing}`, `entitlements` |
| `POST/GET /api/v1/identity/profile` | any authenticated | Bootstrap; re-affirms athlete; same identity fields as `/me` |
| `PUT /api/v1/identity/role` | legacy | Only `athlete` is accepted. `coach` → `402 coach_requires_subscription` |
| `PUT /api/v1/identity/active-mode` | any authenticated | `coach` → `403 coach_entitlement_required` unless entitled |
| `PUT /api/v1/identity/onboarding` | any authenticated | Athlete onboarding only; a client-sent `role` is ignored |
| `GET/POST /api/v1/coach/activation` | any authenticated | Plan + state. `POST {action:"checkout"}` → Stripe URL, `503 billing_not_configured`, or `409 coach_already_active` |
| `/api/v1/coach/*`, `/api/v1/coaches/*`, coach mutations in `/sessions/[id]`, `/messages`, `/notifications` | Coach entitlement (or admin) | `requireCoachCapability` / `requireCoachId` / `hasEntitlement` |
| `POST /api/v1/coach/roster` `invite` | entitled coach | Creates an `INVITED` link; grants nothing |
| `POST /api/v1/coach/roster` `consent` | athlete | Activates the link with explicit scopes |
| `POST /api/v1/coach/roster` `revoke` | either party | `as: "athlete"` (default) or `as: "coach"` (entitlement required) |
| Admin tooling (`/admin/*` server components + `lib/admin` loaders) | `user_roles.role = 'admin'` | `checkAdminServer()` verifies the Firebase ID token and the server admin role in the layout **and** again in every privileged loader before any Postgres read. `?role=admin`, cookie shape and client stores are never accepted |
| `/coach/*` (web UI) | Coach entitlement (or admin) | `CoachGate` renders only after `/identity/me` confirms `coach.entitled` (or `admin`); otherwise → `/profile/coach`. UX only — the APIs above re-check |
| `POST /api/v1/notifications` to another user | entitled coach + consented link (or admin) | Coach fan-out requires `coachCanAccessAthlete` (relationship + consent + scope) |

## 8. Coach ↔ student relationship & privacy

`public.coach_athlete_links` (040) persists the model in `lib/coach/roster-acl.ts` through `lib/coach/roster-repository.ts`:

- `INVITED` (only an entitled coach can create this) → `ACTIVE` (only the athlete can set this: consent plus scopes) → `DECLINED` / `ENDED` (either party). The two parties of a link cannot be changed.
- Scopes: `training · recovery · performance · nutrition · notes`.
- A coach may see an athlete's data only when all four hold: **relationship + athlete consent + scope + live coach entitlement**. This is `coach_can_access_athlete(coach, athlete, scope)` in SQL and `coachCanAccessAthlete` plus the API entitlement gate in TypeScript.
- Coach status alone never exposes health, wearable, location or social data. The athlete-owned tables keep owner-only RLS, and coach reads go through the server after the checks above.

## 9. RLS evidence

`node scripts/db-migration-chain-check.mjs` (PGlite) replays `001 → 040` and asserts:

- A new profile gets the athlete capability automatically.
- A client cannot self-grant coach, delete its athlete capability, set role coach without a live plan, set itself admin, or forge its subscription.
- A live plan gives `coach_entitlement_live = true`; a cancelled plan gives `false`. The predicate cannot be used to probe another user's plan.
- An entitled coach can switch the role mirror to coach; an expired coach cannot.
- Only an entitled coach can invite, and an invitation grants nothing. A coach cannot activate or widen a link; athlete consent activates it with exactly the chosen scopes.
- A coach cannot see an unrelated athlete. An athlete cannot see another athlete's links.
- An expired coach loses protected coach resources. Ending a link stops access and clears its scopes.
- Link parties are immutable, and migration `016` is byte-identical.

Web unit and contract tests: `apps/web/tests/identity/athlete-first.test.ts` (negative source scan plus the auth matrix), `apps/web/tests/identity/coach-authorization.test.ts` (coach → athlete needs plan + link + consent), `lib/admin/require-admin.test.ts` (server admin gate), `components/identity/coach-gate.test.ts`, `components/identity/active-experience-switcher.test.tsx`, `lib/api/require-auth.prod.test.ts` (legacy `user_roles` 'coach' without a plan → 403; expired plan → 403) and `lib/identity/role-policy.test.ts`.

## 10. AI / MCP

AI context distinguishes ATHLETE, COACH and ADMIN contexts, but **a role never equals access**. `/api/v1/mcp` passes the entitlement-derived `access.capabilities` to the gateway, and `hasCapability` no longer accepts the UX role/activeMode as a capability (`lib/mcp/gateway.test.ts`: a `coach` UX role without the capability gets `403`). Every current MCP tool is scoped to the caller's own uid. MCP tools that read athlete data must apply the same checks as the API: identity, then resource authorization, then (for another athlete's data) `coach_can_access_athlete`. An agent can never bypass database permissions.

## 11. Analytics

Events: `athlete_signup`, `coach_upgrade_started`, `coach_plan_viewed`, `coach_subscription_started`, `coach_activated`. No sign-up event carries a role choice.

## 12. Test admin & account cleanup (test environments only)

- Exactly one test admin, `admin@admin.com`. The password is injected only through the `TEST_ADMIN_PASSWORD` secret. It is never written in code, git, `.env.example` or documentation.
- `scripts/identity/test-admin-bootstrap.mjs` and `scripts/identity/test-account-cleanup.mjs` refuse to run unless both hold:
  - `FITCONNECT_ENV` is one of `development | test | staging | local`.
  - The Firebase project id is on the explicit test allowlist (`FITCONNECT_TEST_FIREBASE_PROJECTS`).
- Cleanup is dry-run by default, writes a backup/export first, keeps only the test admin, and reports orphans.
- Production accounts are never created or deleted automatically.
