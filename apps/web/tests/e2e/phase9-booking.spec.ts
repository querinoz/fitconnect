import { test, expect } from "@playwright/test";
import { openDemoAthleteAndCoach, safeCloseContext } from "./helpers/auth";

test.describe("voltline booking @voltline", () => {
  test.describe.configure({ mode: "serial" });

  test("athlete booking notifies coach dashboard", async ({ browser }) => {
    const { context, athlete, coach } = await openDemoAthleteAndCoach(browser);
    try {
      await coach.bringToFront();
      await athlete.bringToFront();
      await athlete.getByRole("button", { name: "Book session" }).click();
      const dialog = athlete.getByRole("dialog");
      await expect(dialog).toBeVisible({ timeout: 15_000 });
      await dialog.getByRole("button", { name: "Confirm booking" }).click();
      await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
      // Memory persistence (LOCAL_DEMO without Supabase) or postgres must accept the booking.
      // Do not invent a success UI when the API returns 503.
      await expect(dialog.getByText("Session booked")).toBeVisible({ timeout: 20_000 });

      await coach.bringToFront();
      await expect(coach.getByText("New booking")).toBeVisible({ timeout: 20_000 });
    } finally {
      await safeCloseContext(context);
    }
  });
});
