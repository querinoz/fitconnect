import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { initialDashboardState } from "./seed";
import { selectCoachMetrics, useDashboardStore } from "../dashboard-store";

describe("selectCoachMetrics", () => {
  it("does not leak seed payouts to an unknown coach", () => {
    const metrics = selectCoachMetrics(initialDashboardState, "firebase-coach");
    expect(metrics.revenueMtd).toBe("—");
    expect(metrics.activeAthletes).toBe(0);
    expect(metrics.sessionsWeek).toBe(0);
  });

  it("returns a stable fallback so the store snapshot is cached (no render loop)", () => {
    const a = selectCoachMetrics(initialDashboardState, "coach-without-plan");
    const b = selectCoachMetrics(initialDashboardState, "coach-without-plan");
    expect(a).toBe(b);
    expect(selectCoachMetrics(initialDashboardState, "other-coach")).not.toBe(a);
  });

  it("subscribing with the selector for a coach without metrics does not loop", () => {
    const { result, rerender } = renderHook(() =>
      useDashboardStore((s) => selectCoachMetrics(s, "coach-without-plan"))
    );
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
    expect(first.activeAthletes).toBe(0);
  });
});
