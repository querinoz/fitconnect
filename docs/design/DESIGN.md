# FitConnect design system

Status: Phase 2 gate for the 2026-12-08 remodel. This file records the system that later phases must use. It does not replace `apps/web/app/elite-os.css` or `packages/design-tokens`.

The archived `docs/archive/root/DESIGN.md` is not current. `design-system/design-system/fitconnect-elite-os/MASTER.md` is not current: its orange and Barlow suggestion is rejected.

## Sources

| Concern | Source |
|---|---|
| Color, radius, type scale, motion tokens | `apps/web/app/elite-os.css` (`--eos-*`) |
| Shared tokens | `packages/design-tokens` |
| Owner visual lock | `docs/design/ZENITH_DESIGN_SYSTEM.md` decision 30 |
| Architecture | `AGENTS.md` |
| This gate | Phase 1 inventory in `docs/design/ZENITH_PHASE_01_DEEP_AUDIT.md` |

New UI uses the tokens. Do not add a second palette.

## Palette

| Token | Value | Use |
|---|---|---|
| `--eos-floor` | `#070B14` | App floor |
| `--eos-carbon` | `#111827` | Opaque chrome and glass fallback |
| `--eos-voltline` | `#C8FF00` | Primary action and athlete accent |
| `--eos-iris` | `#6C63FF` | Secondary focus |
| `--eos-telemetry` | `#3CD7FF` | Live data |
| `--eos-connect` | `#00DDB4` | Brand accent, not a fake success score |
| `--eos-alert` | `#FF3A5C` | SOS only |

ui-ux-pro-max orange `#F97316`, green `#22C55E`, and Barlow are rejected for this product.

## Typography

Inter is the product typeface for every role. `apps/web/app/layout.tsx` loads one Inter file, and `--font-sans`, `--font-display`, and `--font-mono` resolve to it. Tabular figures stay on metrics.

`FITCONNECT-OVERRIDE.md` still names Syne, Plus Jakarta Sans, and JetBrains Mono. That line is older than owner decisions 7 and 30. Do not swap fonts during a screen pass. A font change needs its own decision and a visual check.

Display type is for a short title. A status word such as `NOT_CONNECTED` uses a compact label, not a display metric. Long status strings stay inside their row.

## Surfaces

| Level | Where | Rule |
|---|---|---|
| Opaque | Header, phone bar, page floor | Decision 30. No glass on persistent chrome |
| Level 1 glass | Desktop side rail, overlays, sheets | Tint, 1px border, blur, specular hairline, opaque fallback |
| Level 2 | Not shipped | Blur is not refraction |
| Level 3 | Marketing hero only | Not an app dashboard background |

Card radius is 16px. Modal radius is 24px. Spacing is a 4px grid. Desktop content that is a control surface uses `max-w-2xl` on a phone and `lg:max-w-6xl` in a 12-column grid. A social feed stays a narrow editorial column.

## Navigation

Android athlete: four destinations plus the Train FAB. No drawer. No fifth tab.

Web phone: Feed, Map, TRAIN in the centre, Ascend, Profile. Coach: Painel, Plantel, Sessões in the centre, Mensagens, Perfil. The desktop rail lists the existing role destinations and stays hidden below `lg`.

An unmatched route must not inherit the Feed label. The screen title belongs to the page. The header chip names the active destination only when the path matches one.

## States

Every data surface has an explicit state. Do not replace a missing value with a plausible number.

| State | What the UI says |
|---|---|
| Loading | The name of what is loading |
| Empty | Nothing is here yet, plus the real next action |
| Unavailable | The source or API is not configured |
| Not connected | No wearable or health source |
| Missing | The source is connected and this sample is absent |
| Error | The request failed, with retry when a retry exists |
| Estimate | Label the number as an estimate |

Strava rows never appear in a social surface. Health Connect remains the Android data core. Coach billing stays on the server state. A locked coach entitlement is not shown as paid.

## Motion

Tokens already exist: `--eos-duration-micro` 150ms, `--eos-duration-ui` 220ms, `--eos-duration-screen` 400ms, `--eos-ease-out` for settle, `--eos-ease-spring` only for a personal moment. `prefers-reduced-motion` zeroes those durations.

Phase 4 builds the motion library on these tokens. It does not add Three.js, Tweakpane, or postprocessing to the app.

## Components

Reuse `BentoCard`, the elite shell, and the existing buttons. A new control needs a visible focus state, a 44px web hit target, an accessible name, and a real action. Decorative scores, fake heart rate, and fake coach prices are not components.

## What Phase 3 may change

Menus, headers, footers, dialogs, sheets, and the dashboard chrome, using this file. Feature pages already given a desktop grid in Phase 5-early work stay as they are unless a global chrome change requires it.
