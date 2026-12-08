import { test, expect } from "@playwright/test";
import { signInDemo } from "./helpers/auth";
import { gotoWithRetry } from "./helpers/request-retry";

test.describe.configure({ timeout: 120_000 });

test("appearance page sets data-theme via Aurora preset", async ({ page }) => {
  await signInDemo(page, "ines@fitconnect.local", "Athlete");

  await gotoWithRetry(page, "/settings/appearance");
  // Native radio is opacity:0 (custom orbit UI). Click the settings label row.
  const aurora = page.locator(".fc-theme-radio-label").filter({ hasText: "Aurora" }).first();
  await expect(aurora).toBeVisible({ timeout: 30_000 });
  await aurora.click({ timeout: 30_000 });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "aurora", { timeout: 15_000 });
});
