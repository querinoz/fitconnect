import { test, expect } from "@playwright/test";
import { openDemoAthleteAndCoach, safeCloseContext } from "./helpers/auth";

test.describe("voltline live session @voltline", () => {
  test.describe.configure({ mode: "serial" });

  test("coach live ticks appear on athlete detail tab", async ({ browser }) => {
    const { context, athlete, coach } = await openDemoAthleteAndCoach(browser);
    try {
      await athlete.getByRole("button", { name: "Start" }).click();

      await expect(async () => {
        const txt = await athlete.getByTestId("live-hr").innerText();
        const n = Number.parseInt(txt.trim(), 10);
        expect(Number.isFinite(n) && n > 25).toBe(true);
      }).toPass({ timeout: 20_000 });

      const openInes = coach.getByRole("button", { name: /Open Inês/i });
      await expect(openInes).toBeVisible({ timeout: 20_000 });
      await openInes.scrollIntoViewIfNeeded();
      await expect(async () => {
        if (!/coach\/athletes\/a-ines/.test(coach.url())) {
          await openInes.click({ noWaitAfter: true });
        }
        await expect(coach).toHaveURL(/coach\/athletes\/a-ines/, { timeout: 8_000 });
      }).toPass({ timeout: 45_000 });

      await expect(async () => {
        const txt = await coach.getByTestId("live-hr").innerText();
        const n = Number.parseInt(txt.trim(), 10);
        expect(Number.isFinite(n) && n > 25).toBe(true);
      }).toPass({ timeout: 20_000 });
    } finally {
      await safeCloseContext(context);
    }
  });
});
