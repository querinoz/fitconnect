# Annual pricing — owner decision

**Status:** `OWNER_DECISION_PENDING`

Eduardo has not decided. Annual plans must not go live unannounced.

## Evidence

Do not change these figures to “fix” them.

- Athlete annual is €9/year against €12/month.
- Team and Coach annual is €24/year against €29/month.
- An annual plan therefore costs less than one month.
- The old card said “€9/month, billed €108/year”.
- The Stripe sandbox (the only account) has no matching prices, only unrelated $15 test prices.
- Stripe price ID values are not in the repo. Paid plans need `STRIPE_PRICE_*` env IDs, which are not set.

## Checkout is not live

`resolveStripePriceId` (`apps/web/lib/stripe/plans.ts`) returns null when those env IDs are unset or blank, and when the value still contains `PASTE`.

Production config path:

1. `.github/workflows/vercel-deploy.yml` maps GitHub secrets `STRIPE_PRICE_ATHLETE_MONTHLY`, `STRIPE_PRICE_ATHLETE_ANNUAL`, `STRIPE_PRICE_TEAM_MONTHLY`, `STRIPE_PRICE_TEAM_ANNUAL`, `STRIPE_PRICE_COACH_MONTHLY`, and `STRIPE_PRICE_COACH_ANNUAL` into the production build.
2. `scripts/inject-github-secrets-into-vercel-env.mjs` writes those optional keys only when they are non-empty and not placeholders.
3. `createLiveSubscription` (`apps/web/lib/stripe/server.ts`) and `POST /api/stripe/subscribe` call that resolver. A null id attaches no Stripe Price.

Production `GET /api/health` on 2026-10-07 reported stripe `not configured`, so paid checkout is not live. Setting `STRIPE_PRICE_*` would turn catalog billing on. That waits for Eduardo. Do not add a new price. Do not change `PLAN_PRICES_EUR` or checkout amounts.

Gate `6e24c73b` stays untouched.
