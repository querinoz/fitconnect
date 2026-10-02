# How to use this file in Gamma

1. Go to **gamma.app/create** → **Paste in text** → **Presentation**.
2. Paste everything below the `─── PASTE FROM HERE ───` line.
3. Set **Text content** to *Preserve* (not *Generate*) so Gamma does not rewrite the copy — every number here is sourced and must not be paraphrased.
4. Theme: choose a dark theme, then customise:
   - Background `#070B14` · Heading colour `#E4E1EE` · Accent `#C8FF00`
   - Secondary accents `#6C63FF` (iris) and `#3CD7FF` (telemetry)
   - Heading font **Syne** (or Archivo/Anton if unavailable) · Body **Plus Jakarta Sans** · Numbers **JetBrains Mono**
5. Card layout: one idea per card, wide. Turn **off** Gamma's stock-image auto-fill — generic fitness stock photography will undo the positioning. Use the exported board images from `docs/brand/boards/` instead.

> **Warning on AI image generation in Gamma:** if you let it illustrate slides automatically it will produce bright-gym stock imagery, which breaks brand law (`01_MASTER_BRAND_BOOK.md` §12.4). If you want imagery, generate it against the shot specs in board 14.

---
─── PASTE FROM HERE ───

# Train the Signal.
FitConnect — the All-Sports Performance Operating System.
Angel round · €150,000 · Porto, Portugal
50+ sports first-class · 1 place the data lives · 18 months of runway

---

# The whole company is one moment
Someone wakes at 06:40 with a watch on one wrist and a ring on the other. For the first time the two devices are not arguing.

The number is theirs — their own baseline, not a population average. One sentence says what changed. One button changes today's session. They tap it, and the plan moves.

If a feature doesn't make that moment better, earlier or more trustworthy, it doesn't ship.

---

# Athletes aren't short of data. They're short of agreement.
**The watch** knows the load, the pace, the zones — and nothing about last night.
**The ring** knows the sleep and the HRV — and nothing about the session.
**The coach** knows the plan — and sees none of the above until it has already gone wrong.
**Nothing** knows all three. So the decision gets made on feel, by a person holding four screens.

A serious athlete in 2026 generates more evidence than any generation before them and converts less of it into usable direction.

---

# The incumbents can't fix it. Not won't — can't.
| Player | What they own | The structural limit |
|---|---|---|
| WHOOP | Recovery, strain, an obsessive-excellence identity | Their own strap only. No social graph. Hardware-subscription lock-in. |
| Oura | Readiness; "a translation device for your body" | Repositioned to holistic health. No training system, no sport specificity, no coaches. |
| Garmin | Multi-sport hardware depth | Connect+ put AI insight behind €6.99/mo on devices costing four figures. A live trust debt. |
| Strava | The social graph of movement — 180M+ athletes | Closed the ecosystem they built: third parties may show your data only to you, never in an AI model. |
| Google Health | A Gemini coach at consumer scale | General wellness, not sport performance. No coach marketplace. |
| ABC Trainerize | The coach's back office | A B2B tool athletes tolerate. No consumer pull. |

Every one of them is defending a device, a store or a content library. Being the neutral layer would cost them the moat they are valued on.

---

# The product isn't the data. It's the decision.
A number you cannot act on is decoration — and decoration erodes trust in every other number on the screen.

**The chain — every output walks all four:**
- **DATA** — Health Connect core, plus watch, ring, strap, manual entry, coach notes
- **UNDERSTANDING** — normalised against this athlete's baseline; the window is named
- **ADAPTATION** — a real edit to a real session on a real date
- **ACTION** — one tap to accept, one tap to ask why

**North star:** median time-to-first-accepted-adaptation under 48 hours from install.

---

# An operating system, not an app
**SURFACES** — Android · Wear OS · Web PWA · iOS (planned) · Coach console · Club dashboard
**ZENITH** — baseline normalisation · load & readiness · plan adaptation · attribution engine
**DOMAIN** — 50+ sport types · sessions & blocks · zones/TSS/ACWR · roster & programming · feed/clubs/spots · booking & payouts
**DATA CORE** — Health Connect · Garmin · Whoop · Oura · Strava (personal sync only) · manual

A standard, not a silo. Adapters, not integrations. Export free on every tier, forever — the moat is usefulness, not captivity.

---

# Everyone shipped an AI coach. Ours shows its working.
In 2026 an AI layer is table stakes — Oura has Advisor, Google has Gemini, Garmin has Active Intelligence, Strava has Athlete Intelligence. The differentiator is no longer that it reasons. It is whether you can check the reasoning.

- Every statement ships with its **inputs**, its **window** and its **confidence**
- **No diagnosis, ever.** Zenith describes training signals, never names a condition
- **No partner data in any model** — enforced in the pipeline, which is also what keeps us compliant with Strava's terms

---

# Built, not briefed
A Next.js 15 monorepo, an Android app on Jetpack Compose, a Wear OS surface, a 19-model schema, a live Supabase production database, and a design system with its own token pipeline.

The screens are the shipped product, not a mockup commissioned for this deck.

---

# Four claims. All four defensible.
1. **Source-neutral by construction** — built on Health Connect, an open standard we don't own. Every incumbent would have to devalue their own hardware to copy this.
2. **Every sport is first-class** — 50+ sport types with the metrics that matter in that sport. Padel and kitesurf sit at the same size as running.
3. **The people are inside the system** — Strava has the graph without the depth; Trainerize has the coach without the athlete. Nobody has both halves.
4. **Attribution as the product** — in a year when everyone shipped an AI coach, verifiability is the only durable difference.

*Your performance data should work for you, wherever it comes from.*

---

# Why now
- **Nov 2024** — Strava closes the API: third parties may show a user's data only to that user, never in an AI model
- **2025** — Garmin launches Connect+; AI insight moves behind €6.99/month on four-figure devices
- **Oct 2025** — Oura raises $900M at $11B, double its $5.2B mark ten months earlier
- **Feb 2026** — Strava files confidentially for IPO; 180M+ athletes in 185+ countries
- **Mar 2026** — Whoop raises $575M at ~$10.1B
- **May 2026** — Fitbit becomes Google Health, rebuilt around a Gemini coach aimed at general wellness
- **Jun 2026** — Strava tiers its developer program: subscription required, 10-athlete ceiling, intermediary platforms banned

A liquid public comparable is the difference between a category investors like and a category investors can price.

---

# We didn't buy a TAM number. We counted instead.
Analyst TAM figures for "fitness apps" range across an order of magnitude and none survive a diligence question. These are populations somebody actually counted.

- **180M+** Strava athletes across 185+ countries
- **45.6M** wrist-worn devices shipped in Q1 2025 alone, +10.5% YoY
- **5.5M** Oura rings sold since 2015; ~3M in 2025 alone
- **2.5M+** Whoop members as of March 2026

**The beachhead:** the multi-device athlete who already owns two or more sources and already pays for at least one subscription.
**The second market:** the US alone employs 388,400 fitness trainers and instructors (2025), growing 7% to 2035. One coach brings 8–40 athletes — a headcount, not a forecast.

---

# Two subscriptions and a take rate
**Free — permanently useful.** All sports, all devices, feed, basic load, full export forever.
**Plus — €6.99/month.** Zenith adaptation, full history, coach chat, advanced load.
**Coach — €24.99/month** plus **12% take** on sessions booked through the platform.

Consumer fitness subscriptions churn on motivation. A coaching relationship ends when training ends. Anchoring revenue to the coach is the most important structural choice in the model.

**We will never:** sell athlete data · move an existing free feature behind a paywall · ship hardware before the software is the reason people stay.

---

# The model — illustrative, every input visible
| Year | Athletes | ARR |
|---|---|---|
| 2027 | 15,000 | €0.13M |
| 2028 | 60,000 | €0.75M |
| 2029 | 180,000 | €2.80M |
| 2030 | 420,000 | €7.36M |
| 2031 | 850,000 | €16.21M |

**Assumptions:** free→Plus conversion 4.0% → 8.0% · Plus €6.99/mo · 1 coach per 30 registered athletes · 25% → 55% of coaches on the paid tier · Coach €24.99/mo · €260 of bookings per paid coach per month · 12% take. Blended 2031 ARPU per registered athlete: €19.07/yr.

This is an operating model, not a forecast. Change one assumption and every number moves.

---

# Unit economics — the coach is the whole argument
| Path | Cost to acquire | What it brings |
|---|---|---|
| Coach | Founder time | €300/yr subscription plus 8–40 pre-qualified athletes |
| Organic athlete | ~€0 | SEO and teaching content — slow, compounding, cheapest durable channel |
| Paid athlete | Unknown | Not started until time-to-aha is measured and under 48h |

**Honest note:** we have no measured CAC or LTV, because we have no scaled user base. Any number here would be invented. Establishing these two figures is the primary purpose of this round.

Gross margin is software margin — no hardware, no inventory, no instructor payroll. Oura raised $900M and Whoop $575M because they manufacture. We are asking for €150,000 because we do not.

---

# At this stage, the round sets the valuation
FitConnect is pre-revenue. Any DCF would be theatre. What an angel prices is the cost of the next eighteen months and the share that buys.

| Raise | Equity | Post-money | Pre-money |
|---|---|---|---|
| €100,000 | 8% | €1,250,000 | €1,150,000 |
| **€150,000** | **10%** | **€1,500,000** | **€1,350,000** |
| €150,000 | 12% | €1,250,000 | €1,100,000 |
| €200,000 | 15% | €1,333,333 | €1,133,333 |

**What the pre-money buys:** a working multi-platform product, a 19-model schema, a live production database, a complete design system, a brand system, and roughly two years of a single founder's build. Not a deck and an idea.

*This is the arithmetic of a round, not a valuation opinion and not financial advice.*

---

# The comparables are priced at 9–11× revenue
| Company | Latest mark | Revenue | Implied |
|---|---|---|---|
| Oura — Series E, Oct 2025 | $11.0B | ~$1.0B (2025 projected) | 11.0× |
| Whoop — Series G, Mar 2026 | $10.1B | ~$1.1B annualised bookings (estimate) | 9.2× |

**2031 enterprise value at €16.2M ARR — illustrative:**
Conservative 5× → €81M · **Base 8× → €130M** · Bull 11× → €178M

**Read these honestly.** Both are hardware-plus-subscription businesses carrying manufacturing cost we do not; both are private marks, not liquid prices; the Whoop revenue figure is a third-party estimate. The multiple is a reference, never a promise.

On the base case a €150k cheque at €1.5M post holds ~10% before dilution; two further rounds leave roughly 5–6% against a €130M outcome. That is the shape of the bet, and it requires everything on the risk slide to go right.

---

# Go to market — coaches first, they bring the roster
**Phase 1 · Prove** — 500 athletes, 20 coaches in Porto and Lisbon. No paid spend. The only metric that counts is median time-to-first-accepted-adaptation. Target: under 48 hours.
**Phase 2 · Density** — 5,000 athletes, 150 coaches. Clubs and federations in one country. Teaching content on TikTok and SEO.
**Phase 3 · Spend** — paid acquisition unlocks only once time-to-aha and retention are stable. Campaign already built: *Six devices. One answer.*

The demand is already visible in r/Garmin, r/whoop and r/advancedrunning, where people argue about exactly this problem. We participate honestly and never post marketing there — that rule is the channel strategy, not a caveat to it.

---

# Where we actually are: production NO-GO
Most decks at this stage claim a launch. Ours does not, because you would find this in a week of diligence.

**Built and working:** Next.js 15 monorepo with 9 packages and CI · Android on Compose, engineering complete through six design waves · Wear OS surface · 19-model Prisma schema · live Supabase production database · Strava integration as a dedicated package with OAuth, webhooks and token encryption · ~133 unit tests, 10 Playwright E2E specs, ~84% web coverage · complete design-token pipeline and brand system.

**Open and honest:** eight PostgREST-exposed tables had RLS off, including Strava tokens — closed by migration 024, linter errors 8→0; three dependency advisories remain open, two of them unauthenticated RCE in the pinned Next.js version · Stripe still demo-mode, no real money has moved · zero users, and no traction metrics are claimed anywhere in this deck · one founder.

A founder who shows you the security debt on slide 18 is a founder who will show you the churn on the board deck.

---

# Four things could kill this
**1 · Platform dependency.** Sources can change terms under us — Strava already has, twice. *Mitigation:* Health Connect is the core because no single vendor controls it; every source sits behind one adapter interface, so losing one degrades rather than breaks.

**2 · Google decides to care.** They own Health Connect and just rebuilt Fitbit around Gemini. *Mitigation:* they compete for general wellness at consumer scale, and cannot integrate Whoop, Oura and Garmin as peers for competitive reasons. Breadth is the one thing the platform owner structurally will not do.

**3 · Single-founder concentration.** Real key-man risk, and it caps velocity. *Mitigation:* the first line of this budget is a senior contractor; everything is documented to an unusual degree precisely so it is not all in one head.

**4 · The aha may not land in 48 hours.** If the first adaptation isn't convincing, nothing downstream works. *Mitigation:* this is the explicit, measured goal of the round. If we cannot hit it with 500 athletes, the honest answer is to stop, not to raise a seed on a story.

---

# Team
**Eduardo Querino** — DevOps at Bosch Portugal, multiple AWS certifications, completing a DevOps Engineer programme at Tokio School. Based in Porto.

Before tech: fifteen years as a chef. Not a detour on the CV — the reason this product is shaped the way it is. Professional kitchens run on systems under load: mise en place, timing, standards that hold when everything is on fire. FitConnect is a systems product built by someone who ran systems before he wrote them.

**What this round hires:** a senior Android/full-stack contractor for 12 months part-time · an external security review and penetration test · design and content support to run the brand system that already exists.

**What we want beyond money:** an operator angel who has taken a consumer subscription product from zero to its first ten thousand users, or who knows the coaching and club world in Iberia.

---

# The ask — €150,000 for 10%
| Use of funds | € |
|---|---|
| Security & production readiness — close P0-SEC, external pen test, infra hardening | 25,000 |
| Senior Android / full-stack contractor, 12 months part-time | 48,000 |
| Design, content and the coach / creator programme | 18,000 |
| Infrastructure, APIs, store fees, legal, accounting | 22,000 |
| Paid acquisition experiments — only after time-to-aha < 48h | 20,000 |
| Founder stipend | 17,000 |
| **Total** | **150,000** |

**Milestones you get to hold us to:**
- **M1 · Month 3** — Production GO. Security closed, external test passed, Stripe live.
- **M2 · Month 8** — 500 athletes, 20 coaches, and a measured time-to-aha.
- **M3 · Month 13** — Time-to-aha under 48h and first marketplace revenue.
- **M4 · Month 18** — 5,000 athletes, 150 coaches, and a seed round on metrics rather than narrative.

If M2 shows the aha does not land, we will tell you at month eight — not at month eighteen with a bridge request.

---

# Your performance data should work for you — wherever it comes from.
Every incumbent in this category would have to devalue their own moat to say that sentence and mean it. We are starting from it.

**€150,000 · 10% · 18 months**
eduardooquerino@gmail.com · Porto, Portugal

---

# Sources
Every market figure in this deck is sourced. Every projection is labelled illustrative and driven by printed assumptions. No market-size statistic is invented.

- Strava IPO filing and athlete count — press.strava.com, 2 February 2026
- Strava API agreement — press.strava.com, effective 11 November 2024
- Strava developer program changes — communityhub.strava.com, effective June 2026
- Garmin Connect+ pricing and reception — TechRadar, Android Police, Tom's Guide, 2025
- Oura $11B / $900M Series E — CNBC and Fierce Healthcare, 14 October 2025
- Whoop ~$10.1B / $575M Series G and revenue estimate — Sacra, March 2026 (revenue is a third-party estimate)
- Wrist-worn device shipments — IDC, Q1 2025
- US fitness trainers and instructors employment — US Bureau of Labor Statistics, 2025
- Google Health / Fitbit AI coach — blog.google, 2026

Revenue multiples are our own arithmetic on the sourced figures above. The valuation section is a model, not financial advice.
