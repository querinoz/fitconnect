# FitConnect Zenith™ Design System — Canva parity

**Visual SoT:** `design/reference/canva-zenith-reference.jpg`  
**Per-screen crops:** `design/reference/screens/01_FEED.png` … `04_ASCEND.png`  
**Metadata:** `design/reference/reference-metadata.json`  
**Tokens (TS):** `design/tokens/zenith-visual.ts`  
**Tokens (CSS):** `apps/web/app/zenith-canva.css`  
**Figma (editable):** https://www.figma.com/design/ZynrYiAZztfSagbTQZotFA/FitConnect-Zenith-Canva-Parity  

## Principles

1. One composition language across Feed · Map · TRAIN · Ascend · Profile  
2. Voltline (`#C8FF00`) is the only primary CTA hue — never swap to blue  
3. Production never invents metrics — use MISSING / UNAVAILABLE / NOT_CONNECTED  
4. TRAIN FAB is the elevated cradle action (ChevronUp); Map is a first-class tab  

## Navigation (reference)

```text
Feed · Map · [TRAIN FAB / ChevronUp] · Ascend · Profile
```

Web: `/feed` · `/map` · FAB `/train` · Ascend→`/dashboard` · `/profile`  
Android: `FEED` · `MAP` · FAB `ACTIVITY` · `DASHBOARD`(label Ascend) · `PROFILE`

## Surfaces

| Level | Use |
| --- | --- |
| 0 | Floor `#070B14` |
| 1 | Content |
| 2 | Glass card (fill 6%, blur 20, border 10%) |
| 3 | Elevated glass / sheets |
| 4 | Modal |
| 5 | Active Volt / Iris highlight |

## Components

| Component | Location |
| --- | --- |
| ZenithGlass | `apps/web/components/elite-os/zenith-glass.tsx` |
| ZenithButton | `apps/web/components/elite-os/zenith-button.tsx` |
| ZenithMetric | `apps/web/components/elite-os/zenith-metric.tsx` |
| EliteMobileDock | `apps/web/components/shell/elite/elite-mobile-dock.tsx` |
| EosTrainActionFab | Android ChevronUp Volt FAB |
| SportsIntelligenceMap | Web + Android Map tab |

## Pixel loop

```text
reference → implement → screenshot → diff → patch → repeat
```

```bash
node scripts/visual-compare.mjs design/reference/screens/01_FEED.png <impl.png> design/visual-tests/feed
```

Tool: `scripts/visual-compare.mjs` (requires `pngjs`).
