import { describe, expect, it } from "vitest";
import { applyQuickChip, formatDistance, isQuickChipActive, skillLabel } from "./map-filters";

describe("map quick chips (Canva: All · Master · Secret · Beginner · Amateur · Pro)", () => {
  const none = { kind: "ALL", skill: "ALL" } as const;

  it("All is active only when both dimensions are cleared", () => {
    expect(isQuickChipActive("ALL", none)).toBe(true);
    expect(isQuickChipActive("ALL", { kind: "MASTER", skill: "ALL" })).toBe(false);
  });

  it("kind and skill combine; tapping again clears only that dimension", () => {
    let s = applyQuickChip("MASTER", none);
    s = applyQuickChip("BEGINNER", s);
    expect(s).toEqual({ kind: "MASTER", skill: "BEGINNER" });
    expect(isQuickChipActive("MASTER", s)).toBe(true);
    expect(isQuickChipActive("BEGINNER", s)).toBe(true);
    s = applyQuickChip("MASTER", s);
    expect(s).toEqual({ kind: "ALL", skill: "BEGINNER" });
    expect(applyQuickChip("ALL", s)).toEqual(none);
  });

  it("switching kind replaces the previous kind", () => {
    expect(applyQuickChip("SECRET", { kind: "MASTER", skill: "ALL" })).toEqual({ kind: "SECRET", skill: "ALL" });
  });
});

describe("spot formatting", () => {
  it("formats distances honestly", () => {
    expect(formatDistance(null)).toBeNull();
    expect(formatDistance(-5)).toBeNull();
    expect(formatDistance(640)).toBe("640 m");
    expect(formatDistance(18_640)).toBe("18.6 km");
  });

  it("labels skill levels", () => {
    expect(skillLabel("PROFESSIONAL")).toBe("Pro");
    expect(skillLabel("ADVANCED")).toBe("Advanced");
    expect(skillLabel(null)).toBeNull();
  });
});
