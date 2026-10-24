import { afterEach, describe, expect, it, vi } from "vitest";
import { assertDemoModeOffForProductionBuild, isProductionDeployEnv } from "@/lib/env/demo-production-guard.mjs";
import { isDemoModeEnv } from "@/lib/auth/middleware-auth";
import { isDemoMode } from "@/lib/auth/supabase/client";

describe("demo mode production guard", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("fails a production build with demo on", () => {
    expect(() =>
      assertDemoModeOffForProductionBuild({ VERCEL_ENV: "production", NEXT_PUBLIC_DEMO_MODE: "true" } as unknown as NodeJS.ProcessEnv)
    ).toThrow(/forbidden/);
    expect(() =>
      assertDemoModeOffForProductionBuild({ FITCONNECT_DEPLOY_ENV: "production", NEXT_PUBLIC_DEMO_MODE: "true" } as unknown as NodeJS.ProcessEnv)
    ).toThrow();
  });

  it("allows preview/local demo and production without demo", () => {
    expect(() =>
      assertDemoModeOffForProductionBuild({ VERCEL_ENV: "preview", NEXT_PUBLIC_DEMO_MODE: "true" } as unknown as NodeJS.ProcessEnv)
    ).not.toThrow();
    expect(() =>
      assertDemoModeOffForProductionBuild({ VERCEL_ENV: "production", NEXT_PUBLIC_DEMO_MODE: "false" } as unknown as NodeJS.ProcessEnv)
    ).not.toThrow();
    expect(isProductionDeployEnv({} as unknown as NodeJS.ProcessEnv)).toBe(false);
  });

  it("runtime helpers report demo off in production even if the flag leaks", () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "true");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(isDemoMode()).toBe(false);
    expect(isDemoModeEnv("true")).toBe(false);
  });

  it("runtime helpers keep demo outside production", () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "true");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(isDemoMode()).toBe(true);
    expect(isDemoModeEnv("true")).toBe(true);
  });
});
