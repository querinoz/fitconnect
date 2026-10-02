# FitConnect™ — Brand Governance

**Version 1.0 · September 2026 · How the system stays a system**

---

## 1. Sources of truth

| Domain | Source of truth | Never edit instead |
|---|---|---|
| Colour | `packages/design-tokens/index.ts` **and** `apps/web/app/elite-os.css` (both together) | A hex in a component |
| Type | `packages/design-tokens/typography.ts` | A font-size in a component |
| Motion | `packages/design-tokens/motion.ts` | A duration in a component |
| Chart roles | `packages/design-tokens/semantic.ts` | A colour in a chart config |
| Mark | `docs/brand/fitconnect-mark.svg` | Any PNG in `public/` |
| Strategy & voice | `docs/brand/01_MASTER_BRAND_BOOK.md` | A slide in a deck |
| Approved copy | `docs/brand/03_COPY_LIBRARY.md` | A doc in someone's drive |
| Architecture rules | `AGENTS.md` | This book |

**Rule zero: a colour that is not a token does not exist.** The same applies to type sizes, durations and easings.

---

## 2. Approval matrix

| Change | Approver | Evidence required |
|---|---|---|
| Purpose, vision, mission, promise, positioning | Founder | Written rationale |
| Tagline (primary) | Founder | Locale check across 6 languages |
| Brand architecture (new descriptor / sub-brand) | Founder | Retirement plan for an existing one |
| Core colour hue | Founder + design | Contrast recomputation for every affected token |
| Mark | Founder | Evidence the current mark cannot support the need |
| Type family | Design | Localisation length test at 1.35× |
| New surface (channel, page type, asset format) | Brand | Passes the five-question gate (§4) |
| Approved copy addition | Brand | Voice test (§6.3 of the brand book) |
| Campaign creative | Brand | Claim check (§16.1 of the brand book) |
| Motion easing outside tokens | Design | Named reason; `snap` requires founder sign-off |

---

## 3. The LAW list — breaking these is a defect

Filed like any other defect, with the same severity process.

**Identity**
1. One Voltline object per screen.
2. Voltline never renders as a graphic on a light surface (measured 1.09:1 on paper).
3. Iris `#6C63FF` never used for text below 16 px, for disabled states, or above surface `#151B2D`.
4. Clear space = X (Voltline crossbar height) on all four sides of the mark.
5. Glow dropped below 48 px.
6. One Syne display, one hero number, one Voltline element per screen.
7. Never italic. Never a non-token colour. Never a second mark.

**Voice**
8. SIGNAL → INTERPRETATION → ACTION. Never metric → metric → metric.
9. No competitor named in any public channel, ever.
10. No banned phrase from `03_COPY_LIBRARY.md` §12.
11. No health outcome claim, no medical claim, no fabricated statistic, no fake testimonial or endorsement.

**Zenith**
12. Every output carries inputs, window and confidence.
13. No diagnosis, no implied medical finding, no illness language.
14. No personality, no avatar, no greeting, no emoji.
15. No partner-restricted data in any model. Enforced in the pipeline.

**Motion**
16. Motion means state changed. Nothing moves while the user is reading.
17. `snap` easing is forbidden on anything representing a number.
18. `prefers-reduced-motion` sets duration to 0, not "shorter".

**Marketing**
19. A push fires because data changed, never because a day passed. Global cap 3/day, 10/week.
20. Never move an existing free feature behind a paywall.
21. Export is free on every tier, forever.
22. Reddit: participate, never post marketing.
23. Never announce a partnership before it ships.

---

## 4. The five-question gate

Every new surface, campaign and major feature announcement passes all five, in writing:

1. **Is it differentiated?** Could a competitor have shipped this copy unchanged?
2. **Is it credible?** Can every claim be measured, cited or labelled as a goal?
3. **Is it scalable?** Does it work at 10× the volume without a person hand-crafting each instance?
4. **Is it premium?** Is it shorter, quieter and more confident than the category average?
5. **Would this still make sense in five years?**

Plus two FitConnect-specific:

6. **Does it work for ALL sports**, or does it quietly assume running?
7. **Does it communicate Zenith correctly** — a layer, attributed, not a character?

A "no" on any question blocks the ship. Not a discussion — a block.

---

## 5. Quarterly brand audit

Run every quarter, results recorded in `docs/brand/audits/YYYY-Qn.md`.

**Identity**
- [ ] Every shipped surface uses only token colours (grep for hex literals outside token files)
- [ ] No component uses a non-token font size or duration
- [ ] One Voltline object per screen holds across all shipped screens
- [ ] Contrast recomputed for every token pair in use; Iris usage audited specifically
- [ ] Only one mark exists in the repo; no stale logo variants in `public/`

**Voice**
- [ ] No banned phrase in any shipped string (grep the i18n dictionaries in all 6 locales)
- [ ] No competitor name in any public string or asset
- [ ] Every physiological content surface carries the disclaimer line
- [ ] Every Zenith string carries attribution

**Marketing**
- [ ] Every live claim traces to a measurement, a citation or a stated goal
- [ ] Push volume within cap; no schedule-triggered pushes
- [ ] Competitive research facts re-verified (they decay fast)
- [ ] Every published statistic still sourced and still true

**Localisation**
- [ ] Every display lockup survives 1.35× string length
- [ ] No literal translation of a tagline; each locale reviewed in-language
- [ ] PT-PT and PT-BR strings genuinely separate

---

## 6. Open issues — carried until closed

| # | Issue | Owner | Action |
|---|---|---|---|
| **G-01** | `docs/brand/fitconnect-lockup.svg` ships a second, angular mark and an italic wordmark. Two marks is not a system. | Design | Retire the file; rebuild the lockup from `fitconnect-mark.svg` + Syne 800 wordmark |
| **G-02** | Stale logo assets in `apps/web/public/` (`logo.png`, `og-image.svg`, `logo-preview.html`) may not match the canonical mark | Design | Audit and regenerate from the SVG |
| **G-03** | Light-mode ink ramp derived in this cycle is not yet in the token files | Eng | Add `LIGHT_INK_TOKENS` to `packages/design-tokens` |
| **G-04** | Iris at 4.56:1 is the weakest link in the palette | Design | Either raise its lightness or formally restrict it to non-text roles in code |
| **G-05** | `CLAUDE.md` still contains a HISTORICAL section whose PASS language contradicts current status | Eng | Already flagged in that file; keep flagged until removed |

---

## 7. Versioning

- This document set is versioned as a whole: `v1.0`, `v1.1`, …
- §1–§5 of the Master Brand Book require founder sign-off to change; everything else requires brand review.
- Every change is recorded in `docs/brand/CHANGELOG.md` with the reason, not just the diff.
- The book is reviewed quarterly whether or not anything has changed. A book nobody reads is a book nobody follows.

---

*FitConnect™ Brand Governance v1.0 — September 2026*
