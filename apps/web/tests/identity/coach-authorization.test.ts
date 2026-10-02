/**
 * Coach authorization matrix (docs/architecture/IDENTITY_AND_ACCESS.md §Authorization):
 * coach access to an athlete = live coach plan + relationship + athlete consent + scope.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { testAccess } from "@/lib/identity/test-access";
import { __resetCoachRosterAcl, upsertCoachAthleteLink } from "@/lib/coach/roster-acl";

type Persona = { uid: string; coach?: boolean; admin?: boolean };
let current: Persona = { uid: "athlete-a" };

vi.mock("@/lib/api/require-auth", async (orig) => {
  const actual = await orig<typeof import("@/lib/api/require-auth")>();
  return {
    ...actual,
    requireAuth: vi.fn(async () => {
      const access = testAccess({ uid: current.uid, coach: current.coach, admin: current.admin });
      return {
        ok: true as const,
        user: { id: current.uid, role: access.admin ? "admin" : access.activeMode, email: `${current.uid}@t.dev` },
        supabaseUserId: current.uid,
        accessToken: "t",
        demo: false,
        capabilities: access.capabilities,
        activeMode: access.activeMode,
        access
      };
    })
  };
});

import { POST as notify } from "@/app/api/v1/notifications/route";

function send(userId: string) {
  return notify(
    new Request("http://localhost/api/v1/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Plan update", body: "New block", userId })
    })
  );
}

describe("coach → athlete notifications", () => {
  beforeEach(() => __resetCoachRosterAcl());

  it("athlete cannot notify another user", async () => {
    current = { uid: "athlete-a" };
    expect((await send("athlete-b")).status).toBe(403);
  });

  it("entitled coach cannot notify an unrelated athlete", async () => {
    current = { uid: "coach-1", coach: true };
    expect((await send("athlete-b")).status).toBe(403);
  });

  it("an invitation without consent grants nothing", async () => {
    current = { uid: "coach-1", coach: true };
    upsertCoachAthleteLink({
      coachId: "coach-1",
      athleteId: "athlete-b",
      scopes: ["training"],
      active: false,
      revokedAt: null,
      athleteConsentAt: null
    });
    expect((await send("athlete-b")).status).toBe(403);
  });

  it("entitled coach with a consented link can notify that athlete", async () => {
    current = { uid: "coach-1", coach: true };
    upsertCoachAthleteLink({
      coachId: "coach-1",
      athleteId: "athlete-b",
      scopes: ["training"],
      active: true,
      revokedAt: null,
      athleteConsentAt: new Date().toISOString()
    });
    expect((await send("athlete-b")).status).toBe(201);
  });

  it("an expired coach loses the relationship access", async () => {
    current = { uid: "coach-1", coach: false };
    upsertCoachAthleteLink({
      coachId: "coach-1",
      athleteId: "athlete-b",
      scopes: ["training"],
      active: true,
      revokedAt: null,
      athleteConsentAt: new Date().toISOString()
    });
    expect((await send("athlete-b")).status).toBe(403);
  });

  it("anyone can notify themselves", async () => {
    current = { uid: "athlete-a" };
    expect((await send("athlete-a")).status).toBe(201);
  });
});
