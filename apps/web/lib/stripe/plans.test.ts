import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR,
  PLAN_PRICES_EUR,
  planAmountCents,
  planDisplayName,
  planRecurringInterval,
  resolveStripePriceId
} from "./plans";

const PRICE_ENV_KEYS = [
  "STRIPE_PRICE_ATHLETE_MONTHLY",
  "STRIPE_PRICE_ATHLETE_ANNUAL",
  "STRIPE_PRICE_TEAM_MONTHLY",
  "STRIPE_PRICE_TEAM_ANNUAL",
  "STRIPE_PRICE_COACH_MONTHLY",
  "STRIPE_PRICE_COACH_ANNUAL"
] as const;

const plans = ["athlete", "team", "coach"] as const;
const periods = ["monthly", "annual"] as const;

describe("stripe plans", () => {
  it("keeps monthly plan prices unchanged", () => {
    expect(PLAN_PRICES_EUR.athlete.monthly).toBe(12);
    expect(PLAN_PRICES_EUR.team.monthly).toBe(29);
    expect(PLAN_PRICES_EUR.coach.monthly).toBe(29);
    expect(planAmountCents("athlete", "monthly")).toBe(1200);
    expect(planAmountCents("team", "monthly")).toBe(2900);
    expect(planAmountCents("coach", "monthly")).toBe(2900);
  });

  it("bills annual as 12 × the monthly equivalent, once per year", () => {
    expect(PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR).toEqual({ athlete: 9, team: 24, coach: 24 });
    for (const plan of plans) {
      const equivalent = PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR[plan];
      const yearly = equivalent * 12;
      expect(PLAN_PRICES_EUR[plan].annual, plan).toBe(yearly);
      expect(planAmountCents(plan, "annual"), plan).toBe(yearly * 100);
      expect(planAmountCents(plan, "annual"), plan).not.toBe(PLAN_PRICES_EUR[plan].monthly * 12 * 100);
    }
    expect(planAmountCents("athlete", "annual")).toBe(10800);
    expect(planAmountCents("team", "annual")).toBe(28800);
    expect(planAmountCents("coach", "annual")).toBe(28800);
    expect(planAmountCents("athlete", "annual")).not.toBe(900);
    expect(planAmountCents("team", "annual")).not.toBe(2400);
    expect(planAmountCents("coach", "annual")).not.toBe(2400);
    expect(planRecurringInterval("annual")).toBe("year");
    expect(planRecurringInterval("monthly")).toBe("month");
  });

  it("returns display names", () => {
    expect(planDisplayName("coach")).toContain("Coach");
  });

  it("ignores placeholder price env vars", () => {
    process.env.STRIPE_PRICE_ATHLETE_MONTHLY = "PASTE_PRICE_ID";
    expect(resolveStripePriceId("athlete", "monthly")).toBeNull();
    delete process.env.STRIPE_PRICE_ATHLETE_MONTHLY;
  });

  it("returns null when STRIPE_PRICE_* env ids are unset", () => {
    const saved = PRICE_ENV_KEYS.map((key) => [key, process.env[key]] as const);
    for (const key of PRICE_ENV_KEYS) delete process.env[key];
    try {
      for (const plan of plans) {
        for (const period of periods) {
          expect(resolveStripePriceId(plan, period)).toBeNull();
        }
      }
      process.env.STRIPE_PRICE_ATHLETE_ANNUAL = "   ";
      expect(resolveStripePriceId("athlete", "annual")).toBeNull();
    } finally {
      for (const [key, value] of saved) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  it("production config path leaves those price ids unset", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
    const workflow = readFileSync(join(root, ".github/workflows/vercel-deploy.yml"), "utf8");
    const inject = readFileSync(join(root, "scripts/inject-github-secrets-into-vercel-env.mjs"), "utf8");
    const checkout = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "server.ts"), "utf8");
    for (const key of PRICE_ENV_KEYS) {
      expect(workflow).toContain(`${key}: \${{ secrets.${key} }}`);
      expect(inject).toContain(`"${key}"`);
    }
    expect(inject).toContain("if (!value || isPlaceholderValue(key, value)) continue");
    expect(checkout).toContain("resolveStripePriceId");
    expect(checkout).toContain("Paid checkout is not live");
    expect(checkout).not.toContain("OWNER_DECISION_PENDING");
    const subscribe = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../../app/api/stripe/subscribe/route.ts"),
      "utf8"
    );
    expect(subscribe).toContain("Paid checkout is not live");
    expect(subscribe).not.toContain("OWNER_DECISION_PENDING");
    const saved = PRICE_ENV_KEYS.map((key) => [key, process.env[key]] as const);
    for (const key of PRICE_ENV_KEYS) delete process.env[key];
    try {
      expect(resolveStripePriceId("athlete", "annual")).toBeNull();
      expect(resolveStripePriceId("team", "annual")).toBeNull();
      expect(resolveStripePriceId("coach", "annual")).toBeNull();
    } finally {
      for (const [key, value] of saved) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });
});
