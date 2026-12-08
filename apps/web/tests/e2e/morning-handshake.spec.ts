import { test, expect } from "@playwright/test";
import { openDemoAthleteAndCoach, safeCloseContext } from "./helpers/auth";

test.describe("voltline morning handshake @voltline", () => {
  test.describe.configure({ mode: "serial" });

  test("coach QuickDiff reaches athlete plan banner", async ({ browser }) => {
    const { context, athlete, coach } = await openDemoAthleteAndCoach(browser);
    try {
      const openInes = coach.getByRole("button", { name: /Open Inês/i });
      await expect(openInes).toBeVisible({ timeout: 20_000 });
      await openInes.scrollIntoViewIfNeeded();
      await expect(async () => {
        if (!/coach\/athletes\/a-ines/.test(coach.url())) {
          await openInes.click({ noWaitAfter: true });
        }
        await expect(coach).toHaveURL(/coach\/athletes\/a-ines/, { timeout: 8_000 });
      }).toPass({ timeout: 45_000 });
      const swapBtn = coach.getByRole("button", { name: "Swap to Z2", exact: true });
      await expect(swapBtn).toBeVisible({ timeout: 20_000 });
      await swapBtn.click();

      await expect(athlete.getByRole("button", { name: "Adjust" })).toBeVisible({
        timeout: 12_000
      });
    } finally {
      await safeCloseContext(context);
    }
  });
});
