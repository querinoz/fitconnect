import { afterEach, describe, expect, it, vi } from "vitest";
import { bearerMatches, verifyQStashJob } from "@/lib/integrations/strava/route-auth";

describe("timing-safe bearer compare", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("matches only the exact bearer", () => {
    expect(bearerMatches("Bearer s3cret-value", "s3cret-value")).toBe(true);
    expect(bearerMatches("Bearer s3cret-valuX", "s3cret-value")).toBe(false);
    expect(bearerMatches("Bearer s3cret", "s3cret-value")).toBe(false);
    expect(bearerMatches(null, "s3cret-value")).toBe(false);
    expect(bearerMatches("Bearer ", undefined)).toBe(false);
    expect(bearerMatches("Bearer ", "")).toBe(false);
  });
  it("verifyQStashJob uses it and rejects dev secrets", () => {
    vi.stubEnv("INTEGRATION_AUTH_SECRET", "job-secret-123");
    const req = (h?: string) => new Request("https://x.test/j", { headers: h ? { authorization: h } : {} });
    expect(verifyQStashJob(req("Bearer job-secret-123"))).toBe(true);
    expect(verifyQStashJob(req("Bearer job-secret-124"))).toBe(false);
    expect(verifyQStashJob(req())).toBe(false);
    vi.stubEnv("INTEGRATION_AUTH_SECRET", "fitconnect-dev-x");
    expect(verifyQStashJob(req("Bearer fitconnect-dev-x"))).toBe(false);
  });
});
