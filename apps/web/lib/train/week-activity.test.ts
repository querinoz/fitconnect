import { describe, expect, it } from "vitest";
import { startOfIsoWeek, weekActivity } from "./week-activity";

describe("weekActivity", () => {
  // Thursday 24 Sep 2026, 18:00 local
  const now = new Date(2026, 8, 24, 18, 0, 0);

  it("starts the week on Monday", () => {
    const s = startOfIsoWeek(now);
    expect(s.getDay()).toBe(1);
    expect(s.getDate()).toBe(21);
  });

  it("buckets only this week's real sessions", () => {
    const at = (d: number, h = 9) => new Date(2026, 8, d, h).getTime();
    const res = weekActivity([at(21), at(21, 19), at(23), at(24), at(20) /* last Sunday */, at(28) /* next Mon */, null], now);
    expect(res.days).toEqual([2, 0, 1, 1, 0, 0, 0]);
    expect(res.total).toBe(4);
    expect(res.todayIndex).toBe(3);
  });

  it("is empty without history (no padding)", () => {
    expect(weekActivity([], now)).toEqual({ days: [0, 0, 0, 0, 0, 0, 0], total: 0, todayIndex: 3 });
  });
});
