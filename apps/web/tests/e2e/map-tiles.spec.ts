import { test, expect, type Locator, type Page } from "@playwright/test";
import { signInTestAccount } from "./helpers/auth";
import { assertMapCanvasNotSingleColour, colourStats, rgbFromPng } from "../../lib/maps/canvas-colour";

async function waitForWorkerAndTiles(page: Page) {
  const worker = page.waitForResponse(
    (res) => res.ok() && res.url().includes("/vendor/maplibre/") && res.url().endsWith("maplibre-gl-worker.mjs"),
    { timeout: 30_000 }
  );
  const tile = page.waitForResponse(
    (res) => {
      const url = res.url();
      return res.ok() && url.includes("tiles.openfreemap.org") && !url.includes("/styles/");
    },
    { timeout: 30_000 }
  );
  return { worker, tile };
}

async function expectPaintedCanvas(canvas: Locator) {
  await expect(canvas).toBeVisible();
  let stats = colourStats(rgbFromPng(await canvas.screenshot()));
  await expect
    .poll(
      async () => {
        stats = colourStats(rgbFromPng(await canvas.screenshot()));
        return stats.unique;
      },
      { timeout: 20_000, intervals: [400, 800, 1200] }
    )
    .toBeGreaterThan(1);
  const rgb = rgbFromPng(await canvas.screenshot());
  expect(() => assertMapCanvasNotSingleColour(rgb)).not.toThrow();
  expect(colourStats(rgb).unique).toBeGreaterThan(1);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("fc-intro-seen", "1");
  });
});

test("community map canvas is not a single colour", async ({ page }) => {
  const pending = waitForWorkerAndTiles(page);
  await page.goto("/community", { waitUntil: "domcontentloaded" });
  const { worker, tile } = await pending;
  await worker;
  await tile;
  const canvas = page.locator("[data-testid='fit-connect-map'] canvas.maplibregl-canvas");
  await canvas.scrollIntoViewIfNeeded();
  await expectPaintedCanvas(canvas);
});

test("shell mapa canvas is not a single colour", async ({ page }) => {
  // /map is an authenticated route: sign in with the real env test account (skips when unset).
  await signInTestAccount(page);
  const pending = waitForWorkerAndTiles(page);
  await page.goto("/map", { waitUntil: "domcontentloaded" });
  await expect(page).not.toHaveURL(/\/signin/);
  const { worker, tile } = await pending;
  await worker;
  await tile;
  const canvas = page.locator("[data-testid='sports-intelligence-map'] canvas.maplibregl-canvas");
  await expectPaintedCanvas(canvas);
});
