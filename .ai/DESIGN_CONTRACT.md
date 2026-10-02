# DESIGN_CONTRACT

Source chain: Canva (`design/reference/canva-zenith-reference.jpg`, frozen) → Figma `ZynrYiAZztfSagbTQZotFA` → tokens → components → Web → Android/iOS.

Tokens
- Hues: `--eos-floor #070B14`, `--eos-voltline #C8FF00`, `--eos-iris #6C63FF`, `--eos-telemetry #3CD7FF` (+ connect/performance/recovery/alert). Defined once in `packages/design-tokens` / `apps/web/app/elite-os.css`.
- Zenith layer (`apps/web/app/zenith-canva.css`): measurements only (radius card 20 / sheet 24, dock 68, FAB 64–68, blur, text alphas). `--zenith-*` hues are `var(--eos-*)` aliases — never raw hex.
- Tailwind `eos.*` colors support opacity modifiers (`bg-eos-voltline/10`) via color-mix; do not reintroduce `bg-[#hex]` literals.

Canonical components (reuse, never re-create under new names)
`ZenithGlass` · `ZenithButton` / `.zenith-btn-primary` · `ZenithMetric` · `ZenithRing` · `ZenithSectionHeader` · `ZenithSheet` · `ZenithSpotCard` · `ZenithSportSelector` · `FeedStoriesRow` · `FeedNextAction` · `EliteMobileDock` (TRAIN FAB, label inside) · `.zenith-card` · `.zenith-chip`.

Screen anatomy (390×844)
- FEED: avatar + FEED + community/bell → STORIES row → post cards (author, title, media 19:10 with metric overlay, reactions) → YOUR NEXT ACTION.
- MAP: full-bleed map; search capsule + filters button; sport icon row; All/Master/Secret/Beginner/Amateur/Pro row; locate button; bottom sheet with spot card.
- TRAIN: centred TRAIN + options; selected sport + Change sport; TODAY'S WORKOUT; READINESS ring + RECOVERY; PROGRESS this week; BEST SPOT TODAY; catalog below the fold.
- ASCEND: ASCEND / INTELLIGENCE + sparkle; AT A GLANCE 4 rings; AI INSIGHT; NUTRITION ring + macros; ACHIEVEMENTS; CONNECTED DEVICES + 4 vitals.

Photography rule: slots keep geometry (crop, radius, gradient, overlay). Never ship Canva photos to force parity; fixtures are for tests only (`design/visual-tests/fixtures`).
