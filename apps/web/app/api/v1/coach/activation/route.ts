import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { billingConfigured, hasEntitlement } from "@/lib/identity/access";
import {
  PLAN_PRICES_EUR,
  planDisplayName,
  planRecurringInterval,
  resolveStripePriceId,
  type BillingPeriod
} from "@/lib/stripe/plans";
import { createLiveSubscription, getStripe } from "@/lib/stripe/server";
import { enforceRateLimit } from "@/lib/security/rate-limit";

type PlanView = {
  id: "coach";
  name: string;
  available: boolean;
  period: BillingPeriod;
  /** What checkout will actually charge; null when unknown (never a guessed number). */
  priceDisplay: string | null;
};

async function coachPlanView(period: BillingPeriod): Promise<PlanView> {
  const available = billingConfigured();
  const name = planDisplayName("coach");
  if (!available) return { id: "coach", name, available, period, priceDisplay: null };

  const priceId = resolveStripePriceId("coach", period);
  if (!priceId) {
    // Checkout falls back to inline price_data (PLAN_PRICES_EUR, interval month|year) — display
    // exactly what will be charged.
    const eur = PLAN_PRICES_EUR.coach[period];
    return {
      id: "coach",
      name,
      available,
      period,
      priceDisplay: `€${eur} / ${planRecurringInterval(period)}`
    };
  }
  try {
    const price = await getStripe().prices.retrieve(priceId);
    const amount = typeof price.unit_amount === "number" ? price.unit_amount / 100 : null;
    const interval = price.recurring?.interval ?? "month";
    const currency = (price.currency ?? "eur").toUpperCase();
    return {
      id: "coach",
      name,
      available,
      period,
      priceDisplay: amount != null ? `${amount.toFixed(2)} ${currency} / ${interval}` : null
    };
  } catch {
    return { id: "coach", name, available, period, priceDisplay: null };
  }
}

function parsePeriod(value: unknown): BillingPeriod {
  return value === "annual" ? "annual" : "monthly";
}

/**
 * Coach activation (PROFILE → BECOME A COACH → PLAN → PAYMENT → ACTIVATION).
 * State comes from the server entitlement (live coach plan). No fake subscriptions:
 * without billing the answer is NOT_CONFIGURED; activation happens only via the Stripe webhook.
 */
export async function GET(request: Request) {
  const limited = await enforceRateLimit(request, "identity");
  if (limited) return limited;
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  const url = new URL(request.url);
  const plan = await coachPlanView(parsePeriod(url.searchParams.get("period")));
  return NextResponse.json({
    state: auth.access.coach.state,
    entitled: auth.access.coach.entitled,
    billing: auth.access.coach.billing,
    plan,
    demo: auth.demo
  });
}

export async function POST(request: Request) {
  const limited = await enforceRateLimit(request, "identity");
  if (limited) return limited;
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  const body = (await request.json().catch(() => ({}))) as { action?: string; period?: string };
  if (body.action !== "checkout") {
    return NextResponse.json({ error: "unsupported_action" }, { status: 400 });
  }
  if (hasEntitlement(auth.access, "coach")) {
    return NextResponse.json({ error: "coach_already_active", state: auth.access.coach.state }, { status: 409 });
  }
  if (auth.demo || !billingConfigured()) {
    return NextResponse.json(
      { error: "billing_not_configured", state: auth.access.coach.state },
      { status: 503 }
    );
  }
  try {
    const sub = await createLiveSubscription(request, {
      userId: auth.user.id,
      email: auth.user.email ?? "",
      plan: "coach",
      period: parsePeriod(body.period),
      successPath: "/profile/coach",
      cancelPath: "/profile/coach"
    });
    return NextResponse.json({ url: sub.url, state: "CHECKOUT_REQUIRED" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "checkout_failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
