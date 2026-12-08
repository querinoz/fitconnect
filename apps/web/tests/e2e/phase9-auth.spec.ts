import { test, expect } from "@playwright/test";
import { signInDemo, signUpAthlete } from "./helpers/auth";

test("athlete sign-in reaches dashboard", async ({ page }) => {
  await signInDemo(page, "Athlete", "Athlete");
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(
    page.getByRole("heading", { name: /Athlete OS|Peak Readiness/i })
  ).toBeVisible();
  // ONE LOGIN: no Athlete/Coach chooser on the auth surface after session.
  await page.goto("/signin");
  await expect(page.getByText(/Como Athlete|Como Coach|Role select|Persona/i)).toHaveCount(0);
});

test("signup starts athlete onboarding wizard", async ({ page }) => {
  const email = `e2e-${Date.now()}@fitconnect.local`;
  await signUpAthlete(page, email);
  await expect(page.getByRole("heading", { name: "What do you train?" })).toBeVisible();
  const running = page.getByRole("button", { name: "Running" });
  await running.click();
  await expect(running).toHaveClass(/brand-500|bg-brand/);
  const cont = page.getByRole("button", { name: "Continue" });
  await expect(cont).toBeEnabled({ timeout: 15_000 });
  await cont.scrollIntoViewIfNeeded();
  // WebKit can leave the control mid-paint; force keeps the assertion on the next heading.
  await cont.click({ force: true });
  await expect(page.getByRole("heading", { name: "Your 90-day goal" })).toBeVisible({ timeout: 20_000 });
});

test("coach sign-in reaches coach dashboard", async ({ page }) => {
  await signInDemo(page, "Coach", "Coach");
  await expect(page).toHaveURL(/\/coach\/dashboard/);
});
