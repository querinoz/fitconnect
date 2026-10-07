# Annual pricing — owner decision

**Status:** `DECIDED`

Eduardo decided on 2026-10-07 12:18 PT.

## Amounts

Monthly charges stay Athlete €12, Team €29, Coach €29.

Annual is the monthly-equivalent billed once per year, interval `year`:

- Athlete: €9/month equivalent, charged €108/year (10800 cents). Not €9/year.
- Team: €24/month equivalent, charged €288/year (28800 cents). Not €24/year.
- Coach: €24/month equivalent, charged €288/year (28800 cents). Not €24/year.

108 = 12 × 9. 288 = 12 × 24. The yearly total is not 12 × the monthly plan price (that would be €144 and €348).

`PLAN_PRICES_EUR` in `apps/web/lib/stripe/plans.ts` stores those charges. `planAmountCents` is the charge in cents. `planRecurringInterval("annual")` is `year`.

## Checkout is not live

`resolveStripePriceId` returns null when `STRIPE_PRICE_*` is unset, blank, or still contains `PASTE`. Paid checkout stays not live while those env price IDs are unset. This decision does not create or modify a Stripe Price.

Production config path:

1. `.github/workflows/vercel-deploy.yml` maps GitHub secrets `STRIPE_PRICE_ATHLETE_MONTHLY`, `STRIPE_PRICE_ATHLETE_ANNUAL`, `STRIPE_PRICE_TEAM_MONTHLY`, `STRIPE_PRICE_TEAM_ANNUAL`, `STRIPE_PRICE_COACH_MONTHLY`, and `STRIPE_PRICE_COACH_ANNUAL` into the production build.
2. `scripts/inject-github-secrets-into-vercel-env.mjs` writes those optional keys only when they are non-empty and not placeholders.
3. `createLiveSubscription` (`apps/web/lib/stripe/server.ts`) and `POST /api/stripe/subscribe` call that resolver. A null id attaches no Stripe Price. Inline `price_data.unit_amount` uses the decided yearly total when a session is created without a price id.

Production `GET /api/health` on 2026-10-07 reported stripe `not configured`.

Gate `6e24c73b` recorded the earlier figures (€9/year and €24/year). That SHA did not charge €108/year or €288/year. The decision landed later.
