# FitConnect™ Brand & Marketing System

**v1.0 · September 2026** · Canonical. Where this conflicts with an older design doc, this wins.
Where it conflicts with `AGENTS.md` architecture rules, **`AGENTS.md` wins**.

## Documents

| File | What it governs |
|---|---|
| [`00_BRAND_BLUEPRINT.md`](00_BRAND_BLUEPRINT.md) | One page: the whole brand + the marketing blueprint |
| [`01_MASTER_BRAND_BOOK.md`](01_MASTER_BRAND_BOOK.md) | Strategy, positioning, architecture, values, taglines, voice, identity, colour, type, photography, motion, sound, Zenith |
| [`02_MARKETING_PLAYBOOK.md`](02_MARKETING_PLAYBOOK.md) | Aha moment, journeys, content, channels, email, push, SEO, paid, loops, referral, creators, partnerships, PR, community, pricing comms, launch, KPIs, experimentation |
| [`03_COPY_LIBRARY.md`](03_COPY_LIBRARY.md) | Approved messaging — boilerplate, taglines, headlines, UX microcopy, Zenith templates, captions, subject lines, banned language |
| [`04_WEBSITE_MESSAGING.md`](04_WEBSITE_MESSAGING.md) | IA, the 13-beat homepage narrative, three hero concepts, page-by-page copy, conversion rules |
| [`05_STORE_PACKAGE.md`](05_STORE_PACKAGE.md) | App Store + Google Play copy, keywords, five-beat screenshot rail, preview video |
| [`06_BRAND_GOVERNANCE.md`](06_BRAND_GOVERNANCE.md) | Sources of truth, approval matrix, the LAW list, five-question gate, quarterly audit, open issues |
| [`07_COMPETITIVE_RESEARCH.md`](07_COMPETITIVE_RESEARCH.md) | WHOOP · Oura · Garmin · Strava · Google Health · Apple · Peloton/Nike · Trainerize — FACT and RECOMMENDATION separated, every fact linked |
| [`pt/00_BLUEPRINT_PT.md`](pt/00_BLUEPRINT_PT.md) | PT-PT blueprint, taglines, website messaging, voice rules |
| [`tokens/light-ink-ramp.ts`](tokens/light-ink-ramp.ts) | Derived light-surface colour ramp (≥4.5:1 on `#E4E1EE`) — not yet merged into `packages/design-tokens` |

## Boards (`boards/`)

2× PNG, built deterministically from the real mark and the real tokens.

`01` logo system · `02` digital touchpoints · `03` colour system · `04` typography · `05` brand architecture ·
`06` competitive whitespace · `07` hero concept A · `09` Zenith · `10` athlete surface · `14` photography direction ·
`16` social system · `17` campaign "Six Devices" · `19` gear & packaging · `20` store listing · `22` blueprint

Sources are HTML in `boards/src/`; re-render with any headless Chromium at `deviceScaleFactor: 2`.

## Open issues carried into the repo

| # | Issue |
|---|---|
| **G-01** | `docs/brand/fitconnect-lockup.svg` ships a *second*, angular mark plus an italic wordmark. Retire it; rebuild the lockup from `fitconnect-mark.svg` + Syne 800. |
| **G-02** | Audit stale logo assets in `apps/web/public/` (`logo.png`, `og-image.svg`, `logo-preview.html`). |
| **G-03** | Merge `tokens/light-ink-ramp.ts` into `packages/design-tokens`. |
| **G-04** | Iris `#6C63FF` measures 4.56:1 on floor — restrict to non-text roles in code, or raise its lightness. |

Full list and owners in `06_BRAND_GOVERNANCE.md` §6.
