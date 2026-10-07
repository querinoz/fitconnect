import {
  PLAN_PRICES_EUR,
  planRecurringInterval,
  type BillingPeriod,
  type SubscriptionPlan
} from "./plans";

function fill(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template
  );
}

export type PlatformPriceTemplates = {
  /** Must include `{amount}`. No hardcoded currency digits. */
  monthly: string;
  /** Must include `{amount}`. No hardcoded currency digits. */
  annual: string;
};

export type PricingHeroCopy = PlatformPriceTemplates & {
  /** Must include `{price}` and no hardcoded currency amount. */
  subtitle: string;
};

/**
 * Marketing prices come from `PLAN_PRICES_EUR` (checkout `unit_amount` when no
 * Stripe price id is configured). Annual amounts use `planRecurringInterval`
 * (`year`), the same interval `createLiveSubscription` bills.
 */
export function planPriceLabel(
  plan: SubscriptionPlan,
  period: BillingPeriod,
  templates: PlatformPriceTemplates
): string {
  const template = period === "annual" ? templates.annual : templates.monthly;
  return fill(template, { amount: PLAN_PRICES_EUR[plan][period] });
}

export function athletePlatformSurfaces(
  period: BillingPeriod,
  copy: PricingHeroCopy
): { hero: string; athletePrice: string; amountEur: number; interval: "month" | "year" } {
  const athletePrice = planPriceLabel("athlete", period, copy);
  return {
    hero: fill(copy.subtitle, { price: athletePrice }),
    athletePrice,
    amountEur: PLAN_PRICES_EUR.athlete[period],
    interval: planRecurringInterval(period)
  };
}
