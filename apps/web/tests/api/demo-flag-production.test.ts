import { afterEach, describe, expect, it, vi } from "vitest";

const requireAthleteId = vi.fn();
vi.mock("@/lib/api/require-auth", () => ({
  requireAthleteId: (...a: unknown[]) => requireAthleteId(...a),
  requireCoachId: vi.fn(),
  isAuthFailure: (r: unknown) => typeof r === "object" && r !== null && "response" in r
}));

import { isProductionSecurityMode } from "@/lib/security/runtime";
import { resolveIntegrationAthlete } from "@/lib/integrations/strava/route-auth";

describe("demo flag cannot weaken production", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    requireAthleteId.mockReset();
  });

  it("integration athlete resolution ignores ?athleteId on a production deployment", async () => {
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "true");
    vi.stubEnv("VERCEL_ENV", "production");
    requireAthleteId.mockResolvedValue({ response: new Response("{}", { status: 401 }) });
    const r = await resolveIntegrationAthlete(new Request("http://x/api?athleteId=victim"));
    expect(r).toEqual({ error: "unauthorized", status: 401 });
  });

  it("production security mode stays on for production deployments", () => {
    expect(
      isProductionSecurityMode({ NODE_ENV: "production", VERCEL_ENV: "production", NEXT_PUBLIC_DEMO_MODE: "true" } as unknown as NodeJS.ProcessEnv)
    ).toBe(true);
    expect(
      isProductionSecurityMode({ NODE_ENV: "production", NEXT_PUBLIC_DEMO_MODE: "true" } as unknown as NodeJS.ProcessEnv)
    ).toBe(false);
  });
});
