import { test, expect } from "@playwright/test";
import { openDemoAthleteAndCoach, safeCloseContext } from "./helpers/auth";

test.describe("voltline live session @voltline", () => {
  test.describe.configure({ mode: "serial", timeout: 120_000 });

  test("coach live ticks appear on athlete detail tab", async ({ browser }) => {
    const { context, athlete, coach } = await openDemoAthleteAndCoach(browser);
    try {
      await athlete.getByRole("button", { name: "Start" }).click();

      await expect(async () => {
        const txt = await athlete.getByTestId("live-hr").innerText();
        const n = Number.parseInt(txt.trim(), 10);
        expect(Number.isFinite(n) && n > 25).toBe(true);
      }).toPass({ timeout: 30_000 });

      // AthletesListPanel renders a Link with role="button" — prefer link role to avoid
      // mobile dock/rail intercepts that can land on /coach/sessions.
      const openInes = coach
        .getByRole("link", { name: /Open Inês/i })
        .or(coach.getByRole("button", { name: /Open Inês/i }));
      await expect(openInes.first()).toBeVisible({ timeout: 30_000 });
      await openInes.first().scrollIntoViewIfNeeded();
      await expect(async () => {
        if (!/coach\/athletes\/a-ines/.test(coach.url())) {
          await openInes.first().click();
        }
        if (!/coach\/athletes\/a-ines/.test(coach.url())) {
          await coach.goto("/coach/athletes/a-ines", { waitUntil: "domcontentloaded" });
        }
        await expect(coach).toHaveURL(/coach\/athletes\/a-ines/, { timeout: 12_000 });
      }).toPass({ timeout: 60_000 });

      await expect(async () => {
        const txt = await coach.getByTestId("live-hr").innerText();
        const n = Number.parseInt(txt.trim(), 10);
        expect(Number.isFinite(n) && n > 25).toBe(true);
      }).toPass({ timeout: 30_000 });
    } finally {
      await athlete
        .getByRole("button", { name: "End session" })
        .click({ timeout: 5_000 })
        .catch(() => undefined);
      await safeCloseContext(context);
    }
  });
});
