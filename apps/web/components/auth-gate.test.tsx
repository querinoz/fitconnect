import { describe, expect, it } from "vitest";
import { demoAutoLoginApplies } from "./auth-gate";

describe("demoAutoLoginApplies (LOCAL_DEMO deep links)", () => {
  it("applies to athlete app paths so first visits are not bounced to /signin", () => {
    expect(demoAutoLoginApplies("/feed", null)).toBe(true);
    expect(demoAutoLoginApplies("/map", null)).toBe(true);
    expect(demoAutoLoginApplies("/train", null)).toBe(true);
  });

  it("applies to coach paths and explicit ?demo= params", () => {
    expect(demoAutoLoginApplies("/coach/dashboard", null)).toBe(true);
    expect(demoAutoLoginApplies("/pricing", "athlete")).toBe(true);
  });

  it("does not apply to public marketing paths without a demo param", () => {
    expect(demoAutoLoginApplies("/", null)).toBe(false);
    expect(demoAutoLoginApplies("/investors", null)).toBe(false);
  });
});
