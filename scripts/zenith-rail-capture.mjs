#!/usr/bin/env node
/** Capture curved rail at 1440×900. Usage: node scripts/zenith-rail-capture.mjs [out.png] */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = createRequire(path.join(root, "apps/web/package.json"))("@playwright/test");
const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3001";
const out = path.resolve(process.argv[2] ?? path.join(root, "qa/evidence/zenith-rail/rail-waist-before-1440x900.png"));

const DEMO_ATHLETE = {
  id: "athlete",
  username: "Athlete",
  name: "Inês M.",
  email: "ines@fitconnect.local",
  role: "athlete",
  athleteId: "a-ines",
};

fs.mkdirSync(path.dirname(out), { recursive: true });
const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
    : {}
);
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  colorScheme: "dark",
});
await context.addCookies([
  { name: "fc-demo-session", value: encodeURIComponent(DEMO_ATHLETE.id), url: baseUrl },
  { name: "fitconnect.lang", value: "en", domain: new URL(baseUrl).hostname, path: "/" },
]);
await context.addInitScript((user) => {
  window.__FC_DEMO_USER__ = user;
  try {
    localStorage.setItem("fitconnect.lang", "en");
  } catch {}
}, DEMO_ATHLETE);
const page = await context.newPage();
await page.goto(`${baseUrl}/feed`, { waitUntil: "domcontentloaded", timeout: 90_000 });
await page.waitForLoadState("networkidle").catch(() => undefined);
await page.waitForSelector('[data-testid="athlete-side-rail"]', { timeout: 45_000 });
await page.waitForTimeout(600);
await page.screenshot({ path: out, fullPage: false });
await browser.close();
console.log(out);
