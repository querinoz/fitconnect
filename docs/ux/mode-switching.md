# Mode switching UX

Canonical rules: [IDENTITY_AND_ACCESS.md](../architecture/IDENTITY_AND_ACCESS.md). Every account is an Athlete; Coach is a paid capability.

Profile → **ACTIVE EXPERIENCE**

- Athlete without the Coach entitlement: no switch at all — a **Become a Coach** entry (→ `/profile/coach`: why Coach · features · plan · payment · activation).
- Athlete + Coach (live coach plan): two cards, **Athlete** / **Coach**. Athlete is always available.
- Coach expired or cancelled: the Coach card disappears and a stale Coach preference falls back to Athlete on the server.
- Transition: persist → invalidate mode shell → remount OS. **No logout.**
- a11y: announces “Coach mode selected”.
- Offline: allow the switch only if the entitlement is already cached; never invent Coach access.
- Never at sign-up, login or onboarding.

Components: `ActiveExperienceSwitcher` (web `components/identity`, Android `design-ui/identity`).
