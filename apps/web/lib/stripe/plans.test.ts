import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { planAmountCents, planDisplayName, planRecurringInterval, resolveStripePriceId } from "./plans";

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
  it("maps athlete monthly to 1200 cents", () => {
    expect(planAmountCents("athlete", "monthly")).toBe(1200);
  });

  it("maps athlete annual to 900 cents per year", () => {
    expect(planAmountCents("athlete", "annual")).toBe(900);
    expect(planRecurringInterval("annual")).toBe("year");
    expect(planRecurringInterval("monthly")).toBe("month");
  });

  it("maps team annual to 2400 cents", () => {
    expect(planAmountCents("team", "annual")).toBe(2400);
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
    expect(checkout).toContain("OWNER_DECISION_PENDING");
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
