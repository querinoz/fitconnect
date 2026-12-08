import { test, expect } from "@playwright/test";
import { openDemoAthleteAndCoach, safeCloseContext } from "./helpers/auth";

test.describe("voltline booking @voltline", () => {
  test.describe.configure({ mode: "serial", timeout: 120_000 });

  test("athlete booking notifies coach dashboard", async ({ browser }) => {
    const { context, athlete, coach } = await openDemoAthleteAndCoach(browser);
    try {
      await coach.bringToFront();
      await athlete.bringToFront();
      await athlete.getByRole("button", { name: "Book session" }).click();
      const dialog = athlete.getByRole("dialog");
      await expect(dialog).toBeVisible({ timeout: 15_000 });
      await dialog.getByRole("button", { name: "Confirm booking" }).click();
      const confirm = dialog.getByRole("button", { name: "Confirm", exact: true });
      await expect(confirm).toBeVisible({ timeout: 15_000 });
      // Wait for booking POST under WebKit/multi-worker load — do not invent success UI.
      await Promise.all([
        athlete
          .waitForResponse(
            (r) =>
              /\/api\/.*?(session|booking)/i.test(r.url()) &&
              r.request().method() === "POST",
            { timeout: 45_000 }
          )
          .catch(() => null),
        confirm.click()
      ]);
      await expect(dialog.getByText("Session booked")).toBeVisible({ timeout: 45_000 });

      await coach.bringToFront();
      await expect(async () => {
        await expect(coach.getByText("New booking")).toBeVisible({ timeout: 5_000 });
      }).toPass({ timeout: 45_000 });
    } finally {
      await safeCloseContext(context);
    }
  });
});
