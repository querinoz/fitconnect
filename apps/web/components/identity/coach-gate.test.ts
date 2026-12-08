import { describe, expect, it } from "vitest";
import { coachGateApplies, coachGateDecision } from "./coach-gate";

describe("coach gate (server entitlement only)", () => {
  it("denies when identity cannot be read", () => {
    expect(coachGateDecision(null)).toBe("denied");
  });
  it("denies an athlete even if a stale role says coach", () => {
    expect(coachGateDecision({ coach: { entitled: false } })).toBe("denied");
  });
  it("allows a live coach entitlement", () => {
    expect(coachGateDecision({ coach: { entitled: true } })).toBe("allowed");
  });
  it("allows the server admin flag", () => {
    expect(coachGateDecision({ admin: true, coach: { entitled: false } })).toBe("allowed");
  });
  it("does not apply on athlete routes, including achievements", () => {
    expect(coachGateApplies("/achievements")).toBe(false);
    expect(coachGateApplies("/profile/coach")).toBe(false);
    expect(coachGateApplies("/coach")).toBe(true);
    expect(coachGateApplies("/coach/dashboard")).toBe(true);
  });
});
