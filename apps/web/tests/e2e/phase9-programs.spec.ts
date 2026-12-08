import { test, expect } from "@playwright/test";
import { gotoWithRetry } from "./helpers/request-retry";

test("program detail shows enroll CTA", async ({ page }) => {
  await gotoWithRetry(page, "/programs/p-iron-arc");
  await expect(page.getByRole("heading", { name: "The Iron Arc" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Enroll · Stripe test mode/i })
  ).toBeVisible();
});

test("programs index lists signature programs", async ({ page }) => {
  await gotoWithRetry(page, "/programs");
  await expect(page.getByRole("link", { name: /The Iron Arc/i }).first()).toBeVisible();
});
