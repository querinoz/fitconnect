import { describe, expect, it } from "vitest";
import {
  capabilitiesFromPlan,
  resolveActiveMode,
  toUserCapabilities
} from "@fitconnect/types";
import { canAssignAppRole, canGrantCapability, parseAppRole } from "./role-policy";

describe("capabilitiesFromPlan", () => {
  it("maps known plans", () => {
    expect(capabilitiesFromPlan("athlete")).toEqual(["athlete"]);
    // Every plan keeps the athlete base identity.
    expect(capabilitiesFromPlan("coach")).toEqual(["athlete", "coach"]);
    expect(capabilitiesFromPlan("team")).toEqual(["athlete", "coach"]);
  });
});

describe("resolveActiveMode", () => {
  it("prefers owned preference", () => {
    expect(
      resolveActiveMode({
        capabilities: ["athlete", "coach"],
        preferred: "coach"
      })
    ).toBe("coach");
  });

  it("athlete is the default mode; coach only with the coach capability", () => {
    expect(resolveActiveMode({ capabilities: ["athlete"] })).toBe("athlete");
    expect(resolveActiveMode({ capabilities: ["athlete"], preferred: "coach" })).toBe("athlete");
    expect(resolveActiveMode({ capabilities: [] })).toBe("athlete");
  });
});

describe("toUserCapabilities", () => {
  it("flags athlete/coach", () => {
    const u = toUserCapabilities(["athlete", "coach"]);
    expect(u.athlete).toBe(true);
    expect(u.coach).toBe(true);
  });
});

describe("identity role policy (athlete-first)", () => {
  it("only the athlete base identity is client-assignable", () => {
    expect(canAssignAppRole(null, "athlete")).toBe(true);
    expect(canAssignAppRole(undefined, "coach")).toBe(false);
  });

  it("denies admin and unknown roles", () => {
    expect(canAssignAppRole(null, "admin")).toBe(false);
    expect(canAssignAppRole(null, "federation")).toBe(false);
  });

  it("does not allow XOR flip via legacy assign helper", () => {
    expect(canAssignAppRole("athlete", "coach")).toBe(false);
    expect(canAssignAppRole("coach", "admin")).toBe(false);
    expect(canAssignAppRole("athlete", "athlete")).toBe(true);
  });

  it("coach cannot be self-granted (paid capability via plan only)", () => {
    expect(canGrantCapability(["athlete"], "coach")).toBe(false);
    expect(canGrantCapability([], "athlete")).toBe(true);
    expect(canGrantCapability(["athlete"], "athlete")).toBe(false);
  });

  it("parses stored role values", () => {
    expect(parseAppRole("ATHLETE")).toBe("athlete");
    expect(parseAppRole("coach")).toBe("coach");
    expect(parseAppRole("nope")).toBeNull();
  });
});
