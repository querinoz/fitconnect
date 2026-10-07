export type SubscriptionPlan = "athlete" | "team" | "coach";

export type BillingPeriod = "monthly" | "annual";

/**
 * Shown on annual plans as the monthly equivalent.
 * The yearly charge is 12 × this figure, not 12 × the monthly plan price.
 */
export const PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR: Record<SubscriptionPlan, number> = {
  athlete: 9,
  team: 24,
  coach: 24
};

export const PLAN_PRICES_EUR: Record<SubscriptionPlan, Record<BillingPeriod, number>> = {
  athlete: { monthly: 12, annual: PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR.athlete * 12 },
  team: { monthly: 29, annual: PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR.team * 12 },
  coach: { monthly: 29, annual: PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR.coach * 12 }
};

export function planAmountCents(plan: SubscriptionPlan, period: BillingPeriod): number {
  return PLAN_PRICES_EUR[plan][period] * 100;
}

/** Stripe recurring interval for `planAmountCents`. Annual `unit_amount` is the yearly total. */
export function planRecurringInterval(period: BillingPeriod): "month" | "year" {
  return period === "annual" ? "year" : "month";
}

export function planDisplayName(plan: SubscriptionPlan): string {
  switch (plan) {
    case "athlete":
      return "FitConnect Athlete Plus";
    case "team":
      return "FitConnect Team";
    case "coach":
      return "FitConnect Coach Pro";
    default:
      return "FitConnect";
  }
}

export function stripePriceEnvKey(plan: SubscriptionPlan, period: BillingPeriod): string {
  return `STRIPE_PRICE_${plan.toUpperCase()}_${period.toUpperCase()}`;
}

export function resolveStripePriceId(plan: SubscriptionPlan, period: BillingPeriod): string | null {
  const key = stripePriceEnvKey(plan, period);
  const value = process.env[key]?.trim();
  return value && !value.includes("PASTE") ? value : null;
}
