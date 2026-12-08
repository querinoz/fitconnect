import { test, expect } from "@playwright/test";
import { athleteIaHrefs } from "@/lib/shell/authenticated-ia";
import { signInDemo } from "./helpers/auth";

const DESTINATIONS = athleteIaHrefs("pt", "athlete");

test("athlete sidebar and full menu (Perfil) list every feature that role can open", async ({ page }) => {
  test.setTimeout(120_000);
  await signInDemo(page, "ines@fitconnect.local", "Athlete");
  const width = page.viewportSize()?.width ?? 0;

  if (width >= 1024) {
    const rail = page.getByTestId("athlete-side-rail");
    await expect(rail).toBeVisible({ timeout: 45_000 });
    const nav = rail.getByRole("navigation", { name: "Athlete destinations" });
    for (const href of DESTINATIONS) {
      await expect(nav.locator(`a[href="${href}"]`)).toHaveCount(1);
    }
    await expect(rail.getByTestId("athlete-ia-persona")).toBeVisible();
    await expect(page.getByTestId("athlete-mais-trigger")).toBeHidden();
    return;
  }

  const dock = page.getByTestId("zenith-bottom-bar");
  await expect(dock).toBeVisible({ timeout: 45_000 });
  await expect(dock).toHaveAttribute("aria-label", "Primary");
  await expect(dock.getByRole("link")).toHaveCount(5);
  await expect(page.getByTestId("athlete-side-rail")).toBeHidden();

  // Decision 30: the full menu (former Mais) opens from Perfil/Profile.
  // signInDemo may pin English while destinations are asserted by href (lang-agnostic).
  await dock.getByRole("link", { name: /Perfil|Profile/i }).click();
  await expect(page).toHaveURL(/\/profile(?:\?|$)/, { timeout: 45_000 });
  const fullMenu = page.getByTestId("profile-full-menu");
  await expect(fullMenu).toBeVisible({ timeout: 45_000 });
  await fullMenu.click();
  const sheet = page.getByTestId("athlete-mais-sheet");
  await expect(sheet).toBeVisible();
  for (const href of DESTINATIONS) {
    await expect(sheet.locator(`a[href="${href}"]`)).toHaveCount(1);
  }
  await expect(dock).toBeVisible();
});
