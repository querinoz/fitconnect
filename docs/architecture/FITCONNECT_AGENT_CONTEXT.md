# FitConnect Agent Context — Zenith Experience Engine

Agents MUST read this before UI / AI / MCP changes.

## Product identity

- **Product:** FitConnect™
- **Language:** Zenith (Floor `#070B14` · Voltline `#C8FF00` · Iris `#6C63FF` · Telemetry `#3CD7FF`)
- **Nav (locked):** Feed → Ascend → TRAIN → Dashboard → Profile
- **Auth:** ONE LOGIN · ONE ACCOUNT · ONE SESSION · Athlete ↔ Coach without logout · no persona picker on sign-in

## Hierarchy

| Layer | Role |
|-------|------|
| FitConnect | Product implementation |
| Zenith | Identity / tokens / motion intent |
| Motion (`MOTION_TOKENS` + `lib/motion/*`) | Behavior engine |
| 21st.dev | Catalog intelligence (copy into repo, adapt) |
| Componentry | Optional interaction ideas — **not** a runtime dependency |
| MCP gateway (`apps/web/lib/mcp`) | Least-privilege tools, honest telemetry |
| Manus | Optional external ops agent — **not** runtime |

## Data honesty

Never invent HRV, sleep, readiness, recovery, HR, load, GPS, or device links.

Legitimate states: `loading` · `ready` · `empty` · `missing` · `unavailable` · `not_connected` · `error`

MCP aliases mirror the same vocabulary (`MISSING` / `UNAVAILABLE` / `NOT_CONNECTED`).

## 21st usage

1. Prefer existing FitConnect / Elite OS components.
2. Search 21st (MCP `search` when `TWENTY_FIRST_API_KEY` is set; else catalog markdown).
3. Retrieve only when justified; code lands **in-repo** and is adapted to Zenith.
4. No black-box showcase. Wire state + data + a11y + reduced motion + responsive.
5. Android / Wear / iOS: 21st is **design intelligence only** — reimplement in Compose / SwiftUI.

## Motion

- Web interactions: Motion (`motion/react`) + Zenith presets.
- Landing specials: existing GSAP / Lenis only where already justified.
- No second motion system. Convert hardcoded durations/easings to tokens.

## Security

No service-role, Strava secrets, or API keys in client bundles. MCP write tools require auth. Strava never social.

## Verification

`pnpm typecheck` · `pnpm lint` · `pnpm --filter @fitconnect/web test` · build · smoke · E2E · Lighthouse as applicable.
Never mark PASS without executable evidence. Use NOT VERIFIED for environment limits.
