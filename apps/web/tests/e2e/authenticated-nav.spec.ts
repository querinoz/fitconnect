import { test, expect } from "@playwright/test";
import { athleteIaHrefs } from "@/lib/shell/authenticated-ia";
import { signInDemo } from "./helpers/auth";

const DESTINATIONS = athleteIaHrefs("pt", "athlete");

test("athlete sidebar and Mais sheet list every feature that role can open", async ({ page }) => {
  test.setTimeout(120_000);
  await signInDemo(page, "ines@fitconnect.local", "Athlete");
  const width = page.viewportSize()?.width ?? 0;

  if (width >= 1024) {
    const rail = page.getByTestId("athlete-side-rail");
    await expect(rail).toBeVisible();
    const nav = rail.getByRole("navigation", { name: "Athlete destinations" });
    for (const href of DESTINATIONS) {
      await expect(nav.locator(`a[href="${href}"]`)).toHaveCount(1);
    }
    await expect(rail.getByTestId("athlete-ia-persona")).toBeVisible();
    await expect(page.getByTestId("athlete-mais-trigger")).toBeHidden();
    return;
  }

  const dock = page.getByRole("navigation", { name: "Primary" });
  await expect(dock).toBeVisible();
  await expect(dock.getByRole("link")).toHaveCount(5);
  await expect(page.getByTestId("athlete-side-rail")).toBeHidden();

  await page.getByTestId("athlete-mais-trigger").click();
  const sheet = page.getByTestId("athlete-mais-sheet");
  await expect(sheet).toBeVisible();
  for (const href of DESTINATIONS) {
    await expect(sheet.locator(`a[href="${href}"]`)).toHaveCount(1);
  }
  await expect(dock).toBeVisible();
});
