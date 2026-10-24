# Zenith design system: reconciliation draft (Phase A, 2026-10-24)

Status: **DRAFT, no code changed.** This compares the 2026-10-24 spec package (`design/reference/zenith-2026-10-24/`: `zenith-design-tokens.json`, `zenith-tokens.css`, `FITCONNECT_ZENITH_IMPLEMENTATION_SPEC.md`, 26-screen mockup) with what the repo ships today (`design/tokens/zenith-visual.ts`, `apps/web/app/globals.css` `--eos-*`, `apps/web/app/zenith-depth.css`, `apps/web/app/zenith-canva.css`, Android `design-ui`) and with owner decisions 1-29 (`OWNER_DECISIONS_2026-10-08.md`). Conflicts are **listed, not resolved**: they need Eduardo's decision.

The spec itself says (line 7) the mockup is a 1536x1024 raster concept sheet; exact pixel values cannot be extracted from it. Its token values are chosen canonical values.

## 1. Token comparison

| Token group | Spec 2026-10-24 | Repo today | Match? |
|---|---|---|---|
| Floor | `#070B14` | `#070B14` | yes |
| Voltline / Iris / Telemetry | `#C8FF00` / `#6C63FF` / `#3CD7FF` (+ hover `#D7FF4A`, pressed `#A9D900`, tints) | same base hues; hover/pressed/tint not all tokenised | partial |
| Surfaces | opaque `surface.0-3` `#090F19 #0D1522 #111A27 #172234`, input `#0A1320` | translucent glass fills `rgba(255,255,255,0.06/0.09)`, border `0.10` | **conflict (C2)** |
| Borders | opaque `#1A293B / #26384D / #3A5069` | white-alpha hairlines | differs |
| Text | `#F4F7FB / #B5C0D0 / #8593A8 / #59667A` | `--eos-on-surface*` scale (values to diff in Phase B) | to diff |
| Status | success `#43D9A3`, warning `#FFC857`, danger `#FF647C` | Connect `#00DDB4` used as success; SOS red `#FF3A5C` (decision 5) | differs |
| Radius | xs 6, sm 8, md 12, lg 16, xl 20, 2xl 24, pill | sm 8, md 12, lg 16, xl 24, card **20**, sheet 24; decision 8 = cards **16** | **conflict (C4)** |
| Spacing | 4-pt scale 0-64 | 4-pt in Tailwind; not tokenised in zenith-visual | compatible |
| Type | display 32/38, h1 28/34, h2 22/28, h3 18/24, body 15/22, bodySm 13/18, label 12/16, caption 11/15; "existing font, else Inter" | Inter everywhere (decision 7, shipped in `app/layout.tsx`) | font OK; scale to diff |
| Shadows | restrained card/elevated, small Voltline halo | neumorphic depth + glow layers (`zenith-depth.css`) | **conflict (C2)** |
| Blur | optional, overlays only, 12-18 px, opaque fallback | `--eos-blur-card/sheet/chrome` applied to cards, sheets and nav (decision 24) | **conflict (C2)** |
| Motion | 80/120/180/240/280/320 ms, `cubic-bezier(0.2,0,0,1)`, press scale 0.98, reduced-motion | motion tokens exist; values to diff | to diff |
| Nav | 68 px bar, central TRAIN 56 px, opaque `#070B14/#090F19` | dock 68, fab 64 (offset -28), frosted pill | **conflict (C1)** |
| Breakpoints | 359 / 599 / 839 / 1099 / 1100+ (max 1200) | Tailwind defaults; bottom bar small screens only (decision 19) | to diff |

## 2. Conflicts needing an owner decision

- **C1 Navigation.**
  - Spec: 5 tabs `Feed · Mapa · TRAIN · Ascend · Perfil` with a central emphasised TRAIN (52-56 px), an opaque bar, and Persona reached contextually (no sixth tab).
  - Decision 28 (shipped `251a65b`): a frosted neumorphic pill `Feed · Treino · Mapa · Perfil · Mais`, Ascend reachable via Mais, Persona as a small floating corner button.
  - These differ in: the tab set (Ascend vs Mais), the centre emphasis, the bar material, and the Persona entry. The spec also warns against "duplicate floating buttons", which collides with the floating Persona.
- **C2 Glass intensity.**
  - Spec: glass is an accent only, opaque surfaces by default, blur only on overlays, restrained shadows, no glow on every card.
  - Decision 24: glassmorphism across the app with motion.
  - Decision 28: frosted bar with neumorphic depth.
  - Decisions 3 and 4: full neon intensity and Voltline as often as Canva.
  - The spec's "restrained Voltline / Iris / Telemetry as category accents only" also conflicts with decisions 3 and 4.
- **C3 Bottom bar origin.** Decision 1 (orb-centre bar from Canva 02) is already superseded by 28. The spec reintroduces a centre element, but as TRAIN, not Persona.
- **C4 Radius.** Spec standard card = 16 and hero/sheet = 20 (2xl = 24 only for large modals). Decision 8 = cards 16 (agrees). The repo has `card: 20` and `xl: 24` in `zenith-visual.ts` (disagrees with both).
- **C5 Fonts.** The spec says to keep the existing font, and Inter is acceptable. Inter has been shipped since decision 7, so this is **no conflict**. Recorded only for completeness. Android/iOS must map to Inter or the platform sans.
- **C6 Ascend charts.** Decision 3 asks for full-neon rings and overrides ADR-011. The spec asks for few charts and progressive disclosure on the overview. These are compatible only if the rings stay few.
- **C7 Language.** Decision 16 = pt-PT default plus all languages. The spec's navigation labels mix PT and EN (`Mapa`, `Perfil`, `TRAIN`, `Ascend`). The shipped bar uses `Treino`, while the spec uses `TRAIN`.
- **C8 Status colours.** The spec success colour `#43D9A3` vs the repo Connect `#00DDB4`, and the spec danger `#FF647C` vs the SOS red `#FF3A5C` (decision 5).

## 2b. Resolutions (owner decision 30, 2026-10-24 15:04 PT) — supersedes the "pending" status above

The Zenith spec and `zenith-design-tokens.json` are now the visual source of truth. The brand palette (Voltline, Iris, Telemetry, Connect) is kept. Single token source: `design/tokens/zenith-visual.ts` (web, mirrored by CSS vars in `app/elite-os.css` / `app/zenith-canva.css`); Android `EliteSurfaceTokens.kt`; iOS `iosApp/FitConnect/Design`.

| Conflict | Resolution |
|---|---|
| C1-C3 nav / glass | **Nav:** Feed · Mapa · **TRAIN** (centre, 52px disc, 56×56 hit, accessible name "Treinar: iniciar ou continuar treino") · Ascend · Perfil. Coach: Painel · Plantel · Sessões (centre) · Mensagens · Perfil. The bar is opaque `#090F19` with a `#1A293B` top divider, a 68px row plus the safe area, and content padding of bar + safe area + 24px. **Glass:** only on overlays/sheets (`rgba(13,21,34,0.88)`, blur 12-18px, opaque fallback `#0D1522`); not on the bar. Glows reduced to the spec `voltlineHalo` (`0 0 18px rgba(200,255,0,0.14)`). The floating Persona button was removed. Persona is reached from the side rail, the full menu (Perfil → "Menu completo") and contextual entries. The former "Mais" sheet = the full menu, opened from Perfil (mobile) or the side rail (desktop). |
| C4 radius | Card **16**, hero/sheet **20**, large modal **24**, xs 6, sm 8, md 12. Web `zenith-visual.ts` card 20→16, `--zenith-radius-card` 20→16; `--eos-radius-card` was already 16. Android `CARD = 16` already. |
| C5 fonts | Inter (no change). |
| C6 Ascend charts | Few rings on the overview (one focus card), details in drill-downs. |
| C7 language | `TRAIN` is a brand label in every language (spec copy). Other labels are localised (pt-PT default). |
| C8 status | General status uses the spec colours: success `#43D9A3`, warning `#FFC857`, danger `#FF647C`. Connect `#00DDB4` stays the brand accent. SOS red `#FF3A5C` stays exclusive to SOS (decision 5). |

## 3. Proposed single source (for Phase B, pending C1-C8)

`design/tokens/zenith-visual.ts` (TS) → generated CSS vars in `globals.css` → Android `design-ui` theme → iOS `Theme.swift`. The spec's `zenith-tokens.css` should be merged into the existing `--eos-*` namespace, not added as a second system.
