import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

/**
 * Sports map against a LOCAL database (see docs/map/SPOT_IMPORT_RUNBOOK.md). Needs FC_E2E_EMAIL /
 * FC_E2E_PASSWORD; skipped otherwise. Never run against production data with write steps.
 * Captures go to FC_MAP_SHOTS_DIR when set.
 */
const shotsDir = process.env.FC_MAP_SHOTS_DIR;
async function shot(page: Page, name: string) {
  if (!shotsDir) return;
  fs.mkdirSync(shotsDir, { recursive: true });
  await page.screenshot({ path: path.join(shotsDir, `${name}.png`) });
}

async function signIn(page: Page) {
  const email = process.env.FC_E2E_EMAIL;
  const password = process.env.FC_E2E_PASSWORD;
  test.skip(!email || !password, "FC_E2E_EMAIL/PASSWORD not set");
  await page.addInitScript(() => {
    sessionStorage.setItem("fc-intro-seen", "1");
    localStorage.setItem("fitconnect.lang", "pt");
  });
  await page.goto("/signin", { waitUntil: "load" });
  await expect(page.locator('form button[type="submit"]')).toBeEnabled({ timeout: 60_000 });
  await page.locator("#identifier").fill(email!);
  await page.locator("#password").fill(password!);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((u) => !u.pathname.startsWith("/signin"), { timeout: 90_000 });
}

async function openMap(page: Page) {
  const spots = page.waitForResponse((r) => r.url().includes("/api/v1/spots?") && r.ok(), { timeout: 120_000 });
  await page.goto("/map", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("sports-intelligence-map")).toBeVisible({ timeout: 60_000 });
  const res = await spots;
  const body = (await res.json()) as { spots?: unknown[] };
  expect(Array.isArray(body.spots)).toBe(true);
  await page.waitForTimeout(4000);
  return body.spots!.length;
}

async function showList(page: Page) {
  await page.getByRole("button", { name: /filtros|filters/i }).first().click();
  await page.getByRole("button", { name: /^lista$|^list$/i }).first().click();
  await page.getByRole("button", { name: /conclu[íi]do|done/i }).click();
}

test.describe("sports map (local DB)", () => {
  test.setTimeout(300_000);
  test.use({ geolocation: { latitude: 38.7223, longitude: -9.1393 }, permissions: ["geolocation"], locale: "pt-PT" });

  test("desktop: overview, clusters, filters, floating window, reviews, add spot", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await signIn(page);
    const n = await openMap(page);
    expect(n).toBeGreaterThan(0);
    await shot(page, "01-overview");

    await page.mouse.move(720, 450);
    const { scrollByDelta } = await import("./helpers/scroll");
    await scrollByDelta(page, 600);
    await page.waitForTimeout(3500);
    await shot(page, "02-clusters");

    await page.getByRole("button", { name: /filtros|filters/i }).first().click();
    await expect(page.getByTestId("filter-all-sports")).toBeVisible();
    await expect(page.getByTestId("filter-all-sports").locator("button")).toHaveCount(43);
    await page.getByTestId("filter-indoor-outdoor").click();
    await shot(page, "03-filters");
    await page.getByTestId("filter-indoor-all").click();
    await page.getByRole("button", { name: /conclu[íi]do|done/i }).click();

    await showList(page);
    const first = page.getByRole("list", { name: "Spot list" }).locator("button").first();
    await expect(first).toBeVisible({ timeout: 30_000 });
    await first.click();
    const win = page.getByTestId("spot-floating-window");
    await expect(win).toBeVisible();
    await expect(page.getByTestId("spot-webcam")).toBeVisible();
    await page.waitForTimeout(2500);
    await shot(page, "04-floating-window");
    await page.getByTestId("spot-reviews").scrollIntoViewIfNeeded().catch(() => undefined);
    await page.getByTestId("spot-comment").scrollIntoViewIfNeeded();
    await shot(page, "05-reviews");
    await page.getByTestId("spot-window-close").click();
    await expect(win).toBeHidden();

    await page.getByRole("button", { name: /filtros|filters/i }).first().click();
    await page.getByRole("button", { name: /^mapa$|^map$/i }).first().click();
    await page.getByRole("button", { name: /conclu[íi]do|done/i }).click();
    await page.waitForTimeout(1500);
    await page.mouse.click(560, 380);
    const here = page.getByTestId("add-spot-here");
    if (await here.isVisible().catch(() => false)) {
      await shot(page, "06-add-spot-here");
      await here.getByRole("button", { name: /adicionar spot aqui|add spot here/i }).click();
    } else {
      await page.getByTestId("add-spot-open").click();
    }
    await expect(page.getByTestId("add-spot-extra-sports")).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    await shot(page, "07-add-spot-form");
  });

  test("mobile: floating sheet", async ({ page }) => {
    test.setTimeout(420_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await signIn(page);
    await openMap(page);
    await shot(page, "08-mobile-map");
    await showList(page);
    const first = page.getByRole("list", { name: "Spot list" }).locator("button").first();
    if (await first.isVisible().catch(() => false)) {
      await first.click();
      await expect(page.getByTestId("spot-floating-window")).toBeVisible();
      await page.waitForTimeout(2000);
      await shot(page, "09-mobile-floating-sheet");
    }
  });
});
