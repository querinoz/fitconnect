import { test, expect } from "@playwright/test";
import { safeCloseContext, signInDemo } from "./helpers/auth";

test.describe("voltline celebrations @voltline", () => {
  test.describe.configure({ mode: "serial" });

  test("celebration overlay after ending a live session", async ({ browser }) => {
    const context = await browser.newContext({ serviceWorkers: "block" });
    const athlete = await context.newPage();
    try {
      await signInDemo(athlete, "ines@fitconnect.local", "Athlete");
      await athlete.getByRole("button", { name: "Start" }).click();
      await expect(async () => {
        const txt = await athlete.getByTestId("live-hr").innerText();
        const n = Number.parseInt(txt.trim(), 10);
        expect(Number.isFinite(n) && n > 25).toBe(true);
      }).toPass({ timeout: 20_000 });

      await athlete.getByRole("button", { name: "End session" }).click();
      await expect(athlete.getByTestId("celebration-overlay")).toBeVisible({
        timeout: 15_000
      });
    } finally {
      await athlete
        .getByRole("button", { name: "End session" })
        .click({ timeout: 3_000 })
        .catch(() => undefined);
      await safeCloseContext(context);
    }
  });
});
