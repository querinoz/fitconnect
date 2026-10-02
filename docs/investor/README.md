# Investor folder — index

This is the index of `docs/investor/`. It lists each file, marks the Gamma paste source, and shows which items need an owner decision. It contains no pitch copy and makes no claims of its own.

Before sharing anything, check the release status in [../operations/FINAL_PRODUCT_AUDIT.md](../operations/FINAL_PRODUCT_AUDIT.md). As of 2026-09-25 it is **NOT_READY**, with production **NO-GO**. The public investor page is `/investors` in the web app.

## Measured data

| Metric | Value |
| --- | --- |
| Registered users | NOT YET MEASURED |
| Active users (DAU / WAU / MAU) | NOT YET MEASURED |
| Paying subscribers | NOT YET MEASURED |
| Revenue (MRR / ARR) | NOT YET MEASURED |
| Retention | NOT YET MEASURED |
| Coaches onboarded / marketplace GMV | NOT YET MEASURED |
| Traction | NOT YET MEASURED |
| Valuation | NOT YET MEASURED (no valuation agreed; owner decision H9) |

The canonical record is [../business/TRACTION.md](../business/TRACTION.md). Engineering evidence (code, CI, APK artifacts) is not market traction.

## Gamma deck

| File | What it is |
| --- | --- |
| [GAMMA_PASTE.md](GAMMA_PASTE.md) | **The Gamma paste source.** The top section explains how to import it: paste everything below the `─── PASTE FROM HERE ───` marker, set text to *Preserve*, and use the brand theme and board images. Edit the deck here, not in Gamma. |
| `fitconnect-investor-deck.html` | Self-contained HTML render of the same draft deck (about 530 KB). |
| `model.json` | Inputs and outputs of the deck's illustrative five-year projection and its use-of-funds split. |

**These three files are drafts.** They contain a round size, a valuation argument, a use-of-funds table, milestones and projections. None of this is confirmed. [../business/FINANCIAL_MODEL.md](../business/FINANCIAL_MODEL.md) marks the projections **UNVERIFIED**, and [ONE_PAGER.md](ONE_PAGER.md) says not to cite draft deck figures without founder confirmation. Those figures wait on owner decision **H9** (see below). Also check the deck's status slide against the release audit before every use.

## Documents

| File | What it is | Audience (from the file header) |
| --- | --- | --- |
| [ONE_PAGER.md](ONE_PAGER.md) | One-page summary: problem, solution, product, model, status | PUBLIC once the founder approves |
| [PRODUCT_NARRATIVE.md](PRODUCT_NARRATIVE.md) | The chain from athlete to data, intelligence, action and progression; what is not claimed | PUBLIC / QUALIFIED INVESTOR |
| [FAQ.md](FAQ.md) | Investor FAQ; each answer is marked as evidence, hypothesis or owner decision | QUALIFIED INVESTOR |
| [DEFENSIBILITY.md](DEFENSIBILITY.md) | Sources of defensibility, each marked current, potential or unproven | QUALIFIED INVESTOR |
| [TECHNICAL_DUE_DILIGENCE.md](TECHNICAL_DUE_DILIGENCE.md) | Sanitized stack, non-negotiables, security posture, known limits | CONFIDENTIAL |
| [RISK_REGISTER.md](RISK_REGISTER.md) | Product, technical, security, market, capital and team risks | CONFIDENTIAL |
| [DUE_DILIGENCE_CHECKLIST.md](DUE_DILIGENCE_CHECKLIST.md) | Data-room checklist; corporate, finance and tax rows are HUMAN_INPUT_REQUIRED | CONFIDENTIAL |
| [INVESTOR_MEETING_GUIDE.md](INVESTOR_MEETING_GUIDE.md) | Talk tracks for 30 seconds, 2, 5 and 10 minutes, plus a do-not list | INTERNAL |
| [OUTREACH_SYSTEM.md](OUTREACH_SYSTEM.md) | Outreach templates and status values; the founder approves every send | INTERNAL |
| `INVESTOR_CRM.csv` | Empty CRM template (placeholder rows, no contacts) | INTERNAL |
| [DEMO_SMOKE_CHECKLIST.md](DEMO_SMOKE_CHECKLIST.md) | Route checklist for the public and signed-in demo; every result is PENDING_RUN | INTERNAL |
| [DEMO_VIDEO_SCRIPT.md](DEMO_VIDEO_SCRIPT.md) | 90-second demo video script | PUBLIC (script) |
| [DEMO_VIDEO_SHOT_LIST.md](DEMO_VIDEO_SHOT_LIST.md) | Shot list for the demo video; masters go in `investor-materials/public/` | INTERNAL |

## Owner decisions

Agents cannot make these decisions. The IDs match the blockers in the release audit and in `.ai/HUMAN_DECISIONS_REQUIRED.md`.

| ID | Decision | Files waiting on it |
| --- | --- | --- |
| **H6** | Confirm that the `investors@fitconnect.app` mailbox is monitored and who owns the domain | [ONE_PAGER.md](ONE_PAGER.md) contact line; the `/investors` page CTA; outreach replies |
| **H9** | Fundraising: amount, instrument, valuation, cap table; legal: trademark filing and legal/privacy review | [GAMMA_PASTE.md](GAMMA_PASTE.md), `model.json` and the deck HTML (ask, valuation, use of funds); [../business/CAP_TABLE.md](../business/CAP_TABLE.md); [../business/FUNDING_STRATEGY.md](../business/FUNDING_STRATEGY.md); [../ip/](../ip/); the corporate, finance and legal rows of [DUE_DILIGENCE_CHECKLIST.md](DUE_DILIGENCE_CHECKLIST.md) |

Other owner inputs, not numbered in the audit: team bios and roles, and the target-customer definition (both HUMAN_DECISION_REQUIRED in [ONE_PAGER.md](ONE_PAGER.md)); market size with cited sources (DATA REQUIRED in [../business/MARKET_ANALYSIS.md](../business/MARKET_ANALYSIS.md)).

## Rules before anything leaves the repo

1. Do not state users, revenue, traction or valuation unless a measured source exists. Otherwise write **NOT YET MEASURED**.
2. Check the release status in the audit. Do not describe the product as launched while production is NO-GO.
3. Respect each file's audience and [../investor-readiness/PUBLIC_PRIVATE_BOUNDARY.md](../investor-readiness/PUBLIC_PRIVATE_BOUNDARY.md). Never share secrets, internal prompts or privileged endpoints.
4. The founder approves every outbound message and every shared file.

## Related

- [../business/](../business/): business model, market, traction, financial model, funding strategy, cap table, third-party services
- [../investor-readiness/](../investor-readiness/): current-state audit, release baseline, human decisions, public/private boundary
- [../roadmap/INVESTOR_PRODUCT_ROADMAP.md](../roadmap/INVESTOR_PRODUCT_ROADMAP.md): investor-facing roadmap
- [../ip/](../ip/) and [../legal/](../legal/): IP registers, licences, privacy
- `investor-materials/` (repo root): data-room index and folders for exported materials
- [../README.md](../README.md): full documentation map
