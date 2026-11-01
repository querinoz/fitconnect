import { describe, expect, it } from "vitest";
import { assertEnvIsolation, demoSeedsAllowed, demoSimulatorsAllowed, resolveAppEnv } from "./app-env.mjs";

const PROD = "https://prodref.supabase.co";
describe("APP_ENV isolation", () => {
  it("defaults to development, production on Vercel prod", () => {
    expect(resolveAppEnv({})).toBe("development");
    expect(resolveAppEnv({ VERCEL_ENV: "production" })).toBe("production");
    expect(resolveAppEnv({ FITCONNECT_ENV: "demo" })).toBe("demo");
  });
  it("rejects unknown tiers", () => expect(() => resolveAppEnv({ APP_ENV: "staging" })).toThrow());
  it("production fails closed on any DEMO var", () => {
    expect(() => assertEnvIsolation({ APP_ENV: "production", DEMO_SEED_ENABLED: "1" })).toThrow(/DEMO_SEED_ENABLED/);
    expect(() => assertEnvIsolation({ APP_ENV: "production", NEXT_PUBLIC_DEMO_MODE: "true" })).toThrow();
    expect(() => assertEnvIsolation({ APP_ENV: "production", DEMO_SUPABASE_URL: "https://x.supabase.co" })).toThrow();
    expect(assertEnvIsolation({ APP_ENV: "production" })).toBe("production");
  });
  it("Vercel production deploy cannot run as demo", () => {
    expect(() => assertEnvIsolation({ VERCEL_ENV: "production", APP_ENV: "demo", DEMO_SUPABASE_URL: "https://d.supabase.co" })).toThrow();
  });
  it("demo requires a DEMO url that is not prod", () => {
    expect(() => assertEnvIsolation({ APP_ENV: "demo" })).toThrow(/requires/);
    expect(() => assertEnvIsolation({ APP_ENV: "demo", DEMO_SUPABASE_URL: PROD, FITCONNECT_PROD_SUPABASE_URL: PROD })).toThrow(/production/);
    expect(assertEnvIsolation({ APP_ENV: "demo", DEMO_SUPABASE_URL: "https://demoref.supabase.co", FITCONNECT_PROD_SUPABASE_URL: PROD })).toBe("demo");
  });
  it("seeds/simulators gated", () => {
    expect(demoSeedsAllowed({ APP_ENV: "production", DEMO_SEED_ENABLED: "1" })).toBe(false);
    expect(demoSeedsAllowed({ APP_ENV: "demo", DEMO_SEED_ENABLED: "1" })).toBe(true);
    expect(demoSimulatorsAllowed({ APP_ENV: "production", DEMO_SIMULATORS_ENABLED: "1" })).toBe(false);
  });
});
