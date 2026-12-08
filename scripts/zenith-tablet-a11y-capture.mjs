#!/usr/bin/env node
/**
 * Tablet + a11y spot capture for Zenith glass chrome.
 * Requires a running app on :3001 (reuseExistingServer).
 *
 *   node scripts/zenith-tablet-a11y-capture.mjs [baseUrl] [outDir]
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = createRequire(path.join(root, "apps/web/package.json"))("@playwright/test");

const baseUrl = process.argv[2] ?? "http://localhost:3001";
const outDir = path.resolve(process.argv[3] ?? path.join(root, "qa/evidence/zenith-tablet"));
const viewports = [
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1024x768", width: 1024, height: 768 },
];
const routes = [
  { id: "feed", path: "/feed" },
  { id: "dashboard", path: "/dashboard" },
  { id: "map", path: "/map" },
];

const DEMO_ATHLETE = {
  id: "athlete",
  username: "Athlete",
  name: "Inês M.",
  email: "ines@fitconnect.local",
  role: "athlete",
  athleteId: "a-ines",
};

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
    : {}
);

const report = {
  baseUrl,
  capturedAt: new Date().toISOString(),
  viewports: [],
  a11y: {
    skipLinkPresent: false,
    mainIdPresent: false,
    focusRingCssPresent: false,
    reducedMotionHonored: false,
    undersizedTargets: [],
  },
};

for (const vp of viewports) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  await context.addCookies([
    {
      name: "fc-demo-session",
      value: encodeURIComponent(DEMO_ATHLETE.id),
      url: baseUrl,
    },
    {
      name: "fitconnect.lang",
      value: "en",
      domain: new URL(baseUrl).hostname,
      path: "/",
    },
  ]);
  await context.addInitScript((user) => {
    window.__FC_DEMO_USER__ = user;
    try {
      localStorage.setItem("fitconnect.lang", "en");
    } catch {}
  }, DEMO_ATHLETE);

  const page = await context.newPage();
  const shots = [];

  for (const route of routes) {
    await page.goto(`${baseUrl}${route.path}`, {
      waitUntil: "domcontentloaded",
      timeout: 90_000,
    });
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.waitForTimeout(800);

    const file = `${vp.name}-${route.id}.png`;
    await page.screenshot({
      path: path.join(outDir, file),
      fullPage: false,
    });
    shots.push({ route: route.id, file });

    if (vp.name === "768x1024" && route.id === "dashboard") {
      const checks = await page.evaluate(() => {
        const skip = document.querySelector('a.skip-link, a[href="#main"]');
        const main = document.getElementById("main");
        const cssText = Array.from(document.styleSheets)
          .flatMap((sheet) => {
            try {
              return Array.from(sheet.cssRules || []).map((r) => r.cssText);
            } catch {
              return [];
            }
          })
          .join("\n");
        const focusRing =
          cssText.includes(".eos-surface-plate") &&
          (cssText.includes(":focus-visible") || cssText.includes("focus-visible"));
        const motionAttr = document.documentElement.getAttribute("data-motion");
        const reduced =
          motionAttr === "reduced" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const interactive = Array.from(
          document.querySelectorAll(
            '.eos-surface-plate a, .eos-surface-plate button, .eos-surface-plate [role="button"], [data-zenith-bar] a, [data-zenith-bar] button, nav a, nav button'
          )
        );
        const undersized = interactive
          .map((el) => {
            const r = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden") return null;
            if (r.width === 0 || r.height === 0) return null;
            const tooSmall = r.height < 44 || r.width < 44;
            if (!tooSmall) return null;
            return {
              tag: el.tagName.toLowerCase(),
              label: (el.getAttribute("aria-label") || el.textContent || "")
                .trim()
                .slice(0, 48),
              w: Math.round(r.width),
              h: Math.round(r.height),
            };
          })
          .filter(Boolean)
          .slice(0, 20);

        return {
          skipLinkPresent: Boolean(skip),
          mainIdPresent: Boolean(main),
          focusRingCssPresent: focusRing,
          reducedMotionHonored: reduced,
          undersizedTargets: undersized,
        };
      });
      Object.assign(report.a11y, checks);
    }
  }

  report.viewports.push({ ...vp, shots });
  await context.close();
}

await browser.close();
fs.writeFileSync(path.join(outDir, "a11y-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
