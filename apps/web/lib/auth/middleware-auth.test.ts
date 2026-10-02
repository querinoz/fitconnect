import { describe, expect, it } from "vitest";
import {
  isDemoModeEnv,
  isFirebaseConfiguredEnv,
  isSupabaseConfiguredEnv,
  shouldEnforceFirebaseAuth,
  shouldEnforceSupabaseAuth,
  resolveProtectedRouteGate,
  hasValidDemoSessionCookie,
  hasFirebaseSessionCookie,
  isProtectedPath,
} from "./middleware-auth";

describe("middleware auth policy", () => {
  it("treats unset DEMO_MODE as demo off (fail-closed)", () => {
    expect(isDemoModeEnv(undefined)).toBe(false);
  });

  it("enables demo only when explicitly true", () => {
    expect(isDemoModeEnv("true")).toBe(true);
    expect(isDemoModeEnv("false")).toBe(false);
  });

  it("allows demo mode through without Supabase enforcement", () => {
    expect(
      shouldEnforceSupabaseAuth({ demoMode: true, supabaseConfigured: true })
    ).toBe(false);
    expect(
      shouldEnforceSupabaseAuth({ demoMode: true, supabaseConfigured: false })
    ).toBe(false);
  });

  it("enforces Firebase only when demo is off and Firebase web config is present", () => {
    expect(
      shouldEnforceSupabaseAuth({ demoMode: false, supabaseConfigured: true })
    ).toBe(true);
    expect(
      shouldEnforceSupabaseAuth({ demoMode: false, supabaseConfigured: false })
    ).toBe(false);
    expect(
      shouldEnforceFirebaseAuth({ demoMode: false, firebaseConfigured: true })
    ).toBe(true);
    expect(
      shouldEnforceFirebaseAuth({ demoMode: true, firebaseConfigured: true })
    ).toBe(false);
    expect(isFirebaseConfiguredEnv(true)).toBe(true);
    expect(isFirebaseConfiguredEnv(false)).toBe(false);
  });

  it("fail-closes HTML dashboards when Firebase is missing and demo is off", () => {
    expect(resolveProtectedRouteGate({ demoMode: false, firebaseConfigured: false })).toBe(
      "auth_unavailable"
    );
    expect(resolveProtectedRouteGate({ demoMode: false, firebaseConfigured: true })).toBe(
      "require_firebase"
    );
    expect(resolveProtectedRouteGate({ demoMode: true, firebaseConfigured: false })).toBe("open");
  });

  it("detects Supabase env configuration", () => {
    expect(isSupabaseConfiguredEnv("https://x.supabase.co", "anon-key")).toBe(true);
    expect(isSupabaseConfiguredEnv(undefined, "anon-key")).toBe(false);
  });

  it("accepts valid demo session cookies", () => {
    expect(
      hasValidDemoSessionCookie("athlete", (id) => id === "athlete")
    ).toBe(true);
    expect(hasValidDemoSessionCookie("%invalid", () => false)).toBe(false);
  });

  it("protects insights with the rest of the athlete workspace", () => {
    expect(isProtectedPath("/achievements")).toBe(true);
    expect(isProtectedPath("/feed")).toBe(true);
    expect(isProtectedPath("/insights")).toBe(true);
    expect(isProtectedPath("/insights/export")).toBe(true);
    expect(isProtectedPath("/nutrition")).toBe(true);
    expect(isProtectedPath("/nutrition/meals")).toBe(true);
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/map")).toBe(true);
    expect(isProtectedPath("/map/live")).toBe(true);
    expect(isProtectedPath("/train")).toBe(true);
    expect(isProtectedPath("/train/live")).toBe(true);
    expect(isProtectedPath("/recovery")).toBe(true);
    expect(isProtectedPath("/martial-arts")).toBe(true);
    expect(isProtectedPath("/coaches")).toBe(true);
    expect(isProtectedPath("/discover")).toBe(false);
    expect(isProtectedPath("/ios")).toBe(false);
    expect(isProtectedPath("/ios/install")).toBe(false);
    expect(isProtectedPath("/")).toBe(false);
  });
});

describe("Firebase session cookie shape", () => {
  it("accepts three-segment JWT-shaped cookies only", () => {
    expect(hasFirebaseSessionCookie("aaa.bbb.ccc")).toBe(true);
    expect(hasFirebaseSessionCookie("not-a-jwt")).toBe(false);
    expect(hasFirebaseSessionCookie("only.two")).toBe(false);
    expect(hasFirebaseSessionCookie("")).toBe(false);
    expect(hasFirebaseSessionCookie(undefined)).toBe(false);
    expect(hasFirebaseSessionCookie("demo-session")).toBe(false);
  });
});

describe("every signed-in app route is protected on the server", () => {
  it("each app/(app)/<segment> is a protected prefix", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const dir = path.resolve(__dirname, "../../app/(app)");
    const segments = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => `/${e.name}`);
    expect(segments.length).toBeGreaterThan(10);
    expect(segments.filter((s) => !isProtectedPath(s))).toEqual([]);
  });
});
