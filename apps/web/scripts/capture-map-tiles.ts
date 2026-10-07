/**
 * Capture painted map canvases from a running FitConnect server.
 * Writes PNGs plus a manifest row JSON. Does not start the server.
 *
 *   BASE_URL=http://localhost:3001 \
 *   MAP_TILES_OUT=/path/to/media/map-tiles \
 *   MAP_TILES_BUILD=dev|production \
 *   MAP_TILES_SHA=<commit> \
 *   pnpm exec tsx apps/web/scripts/capture-map-tiles.ts
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { assertMapCanvasPainted, colourStats, rgbFromPng } from "../lib/maps/canvas-colour";

function requiredEnv(name: string, value: string | undefined): string {
  if (!value) throw new Error(`${name} is required`);
  return value;
}

const baseUrl = process.env.BASE_URL ?? "http://localhost:3001";
const outDir = requiredEnv("MAP_TILES_OUT", process.env.MAP_TILES_OUT);
const buildKind = process.env.MAP_TILES_BUILD ?? "dev";
const sha = process.env.MAP_TILES_SHA ?? "unknown";

const shots: Array<{ id: string; route: string; file: string; canvas: string }> = [
  {
    id: `map-tiles-${buildKind}-community`,
    route: "/community",
    file: `${buildKind}-community-map.png`,
    canvas: "[data-testid='fit-connect-map'] canvas.maplibregl-canvas"
  },
  {
    id: `map-tiles-${buildKind}-mapa`,
    route: "/map",
    file: `${buildKind}-mapa.png`,
    canvas: "[data-testid='sports-intelligence-map'] canvas.maplibregl-canvas"
  }
];

fs.mkdirSync(outDir, { recursive: true });

async function main() {
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "en-US",
  deviceScaleFactor: 1
});
const page = await context.newPage();
await page.addInitScript(() => {
  sessionStorage.setItem("fc-intro-seen", "1");
});

const rows: Array<Record<string, string | number>> = [];

for (const shot of shots) {
  const worker = page.waitForResponse(
    (res) => res.ok() && res.url().includes("/vendor/maplibre/") && res.url().endsWith("maplibre-gl-worker.mjs"),
    { timeout: 30_000 }
  );
  const tile = page.waitForResponse(
    (res) => res.ok() && res.url().includes("tiles.openfreemap.org") && !res.url().includes("/styles/"),
    { timeout: 30_000 }
  );
  await page.goto(new URL(shot.route, baseUrl).href, { waitUntil: "domcontentloaded" });
  if (shot.route === "/map" && page.url().includes("/signin")) {
    throw new Error(`${shot.route} redirected to sign-in; shell map was not captured`);
  }
  await worker;
  await tile;
  const canvas = page.locator(shot.canvas);
  await canvas.scrollIntoViewIfNeeded();
  let png = await canvas.screenshot();
  let rgb = rgbFromPng(png);
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    try {
      assertMapCanvasPainted(rgb);
      break;
    } catch {
      await page.waitForTimeout(500);
      png = await canvas.screenshot();
      rgb = rgbFromPng(png);
    }
  }
  assertMapCanvasPainted(rgb);
  const stats = colourStats(rgb);
  const dest = path.join(outDir, shot.file);
  fs.writeFileSync(dest, png);
  const hash = createHash("sha256").update(png).digest("hex");
  const timestamp = new Date().toISOString();
  rows.push({
    file: shot.file,
    sha256: hash,
    platform: "web",
    device: "Playwright Chromium 1440x900 (browser emulation, not a physical device)",
    os: "Linux (host VM); browser is headless Chromium",
    screen: "1440x900",
    route: shot.route,
    language: "en-US",
    state: `tiles painted; ${buildKind} server; ${stats.unique} colours; dominant ${(stats.dominantShare * 100).toFixed(1)}%`,
    commit: sha,
    timestamp,
    testId: shot.id,
    result: "pass",
    uniqueColours: stats.unique,
    dominantShare: Number(stats.dominantShare.toFixed(4))
  });
  console.log(`${shot.file} ${hash} colours=${stats.unique} dominant=${stats.dominantShare.toFixed(4)}`);
}

await browser.close();
const sidecar = path.join(outDir, `${buildKind}-rows.json`);
fs.writeFileSync(sidecar, JSON.stringify(rows, null, 2));
console.log(`wrote ${sidecar}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
