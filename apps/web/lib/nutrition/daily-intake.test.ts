import { describe, expect, it } from "vitest";
import { dailyIntake } from "./daily-intake";

const rice = { grams: 100, kcal: 130, proteinG: 2.7, carbohydrateG: 28.2, fatG: 0.3 };

describe("dailyIntake", () => {
  it("scales confirmed entries by grams", () => {
    expect(dailyIntake([{ grams: 200, food: rice }])).toEqual({
      kcal: 260,
      proteinG: 5,
      carbohydrateG: 56,
      fatG: 1,
      entries: 1
    });
  });

  it("skips entries without a known food or grams (no estimates)", () => {
    expect(dailyIntake([{ grams: 0, food: rice }, { grams: 50, food: null }])).toEqual({
      kcal: 0,
      proteinG: 0,
      carbohydrateG: 0,
      fatG: 0,
      entries: 0
    });
    expect(dailyIntake(undefined).entries).toBe(0);
  });
});
