import { describe, expect, it } from "vitest";
import { selectFirebaseProjectId, selectSupabaseConfig } from "./data-plane.mjs";
import { assertEnvIsolation, isDedicatedDemoHosting } from "./app-env.mjs";
import { createSupabaseAdminClient, isSupabasePersistenceConfigured } from "../db/supabase-admin";

const PROD = "https://prodref.supabase.co";
const DEMO = "https://demoref.supabase.co";
const K = "x".repeat(40);
const prodVars = { NEXT_PUBLIC_SUPABASE_URL: PROD, NEXT_PUBLIC_SUPABASE_ANON_KEY: "prod-anon", SUPABASE_SERVICE_ROLE_KEY: "prod-svc" };

describe("Supabase data-plane selection", () => {
  it("production uses existing vars", () => {
    expect(selectSupabaseConfig({ APP_ENV: "production", ...prodVars })).toEqual({ tier: "production", url: PROD, anonKey: "prod-anon", serviceRoleKey: "prod-svc" });
  });
  it("demo uses DEMO_* only", () => {
    const c = selectSupabaseConfig({ APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, DEMO_SUPABASE_ANON_KEY: "d-anon", DEMO_SUPABASE_SERVICE_ROLE_KEY: "d-svc", ...prodVars });
    expect(c).toEqual({ tier: "demo", url: DEMO, anonKey: "d-anon", serviceRoleKey: "d-svc" });
  });
  it("demo never falls back to production keys", () => {
    const c = selectSupabaseConfig({ APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, ...prodVars });
    expect(c.anonKey).toBeNull();
    expect(c.serviceRoleKey).toBeNull();
    expect(createSupabaseAdminClient({ APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, ...prodVars })).toBeNull();
  });
  it("persistence check follows the tier", () => {
    expect(isSupabasePersistenceConfigured({ APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, DEMO_SUPABASE_ANON_KEY: K, DEMO_SUPABASE_SERVICE_ROLE_KEY: K })).toBe(true);
    expect(isSupabasePersistenceConfigured({ APP_ENV: "demo", NEXT_PUBLIC_SUPABASE_URL: PROD, NEXT_PUBLIC_SUPABASE_ANON_KEY: K, SUPABASE_SERVICE_ROLE_KEY: K })).toBe(false);
  });
  it("firebase project id by tier", () => {
    expect(selectFirebaseProjectId({ APP_ENV: "demo", DEMO_FIREBASE_PROJECT_ID: "fc-demo", NEXT_PUBLIC_FIREBASE_PROJECT_ID: "fc-prod" })).toBe("fc-demo");
    expect(selectFirebaseProjectId({ APP_ENV: "production", NEXT_PUBLIC_FIREBASE_PROJECT_ID: "fc-prod" })).toBe("fc-prod");
  });
});

describe("Vercel hosting role", () => {
  const demoBase = { VERCEL_ENV: "production", APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, FITCONNECT_PROD_SUPABASE_URL: PROD };
  it("dedicated DEMO project may use Vercel Production slot when marked", () => {
    expect(assertEnvIsolation({ ...demoBase, FITCONNECT_HOSTING_ROLE: "demo" })).toBe("demo");
    expect(assertEnvIsolation({ ...demoBase, DEMO_ALLOW_VERCEL_PRODUCTION: "1" })).toBe("demo");
  });
  it("refuses unmarked, missing prod reference, or same host", () => {
    expect(() => assertEnvIsolation(demoBase)).toThrow();
    expect(() => assertEnvIsolation({ ...demoBase, FITCONNECT_PROD_SUPABASE_URL: undefined, FITCONNECT_HOSTING_ROLE: "demo" })).toThrow();
    expect(isDedicatedDemoHosting({ ...demoBase, DEMO_SUPABASE_URL: PROD, FITCONNECT_HOSTING_ROLE: "demo" })).toBe(false);
  });
  it("production FitConnect project refuses demo markers", () => {
    expect(() => assertEnvIsolation({ VERCEL_ENV: "production", FITCONNECT_HOSTING_ROLE: "demo" })).toThrow(/FITCONNECT_HOSTING_ROLE/);
    expect(() => assertEnvIsolation({ VERCEL_ENV: "production", DEMO_ALLOW_VERCEL_PRODUCTION: "1" })).toThrow();
    expect(assertEnvIsolation({ VERCEL_ENV: "production", ...prodVars })).toBe("production");
  });
  it("demo refuses mixed public Supabase/Firebase config", () => {
    expect(() => assertEnvIsolation({ APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, NEXT_PUBLIC_SUPABASE_URL: PROD })).toThrow(/mixing/);
    expect(() => assertEnvIsolation({ APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, DEMO_FIREBASE_PROJECT_ID: "fc-demo", NEXT_PUBLIC_FIREBASE_PROJECT_ID: "fc-prod" })).toThrow();
    expect(() => assertEnvIsolation({ APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, DEMO_FIREBASE_PROJECT_ID: "fc", FITCONNECT_PROD_FIREBASE_PROJECT_ID: "fc" })).toThrow();
    expect(assertEnvIsolation({ APP_ENV: "demo", DEMO_SUPABASE_URL: DEMO, NEXT_PUBLIC_SUPABASE_URL: DEMO, DEMO_FIREBASE_PROJECT_ID: "fc-demo", NEXT_PUBLIC_FIREBASE_PROJECT_ID: "fc-demo" })).toBe("demo");
  });
});