#!/usr/bin/env node
/**
 * Live-app capture for Zenith Canva parity (390×844, DPR 1).
 *
 * Usage:
 *   node scripts/visual-capture.mjs [baseUrl] [outDir] [--fonts <dir>] [--only FEED,MAP]
 *
 * Defaults: baseUrl=http://localhost:3001  outDir=design/visual-tests/live
 * Env: PLAYWRIGHT_CHROMIUM_EXECUTABLE — use a preinstalled Chromium instead of Playwright's pinned build.
 *
 * Captures the REAL running app (never the HTML scaffolds in design/screens/html).
 * Evidence level is printed into <outDir>/capture.json so a DEMO_MODE render is never
 * mistaken for an authenticated production capture.
 *
 * --fixtures <dir>: fill data slots from design/visual-tests/fixtures (posts, spots, readiness) via
 * request interception, so STRUCTURE can be compared with realistic content. Evidence is then
 * labelled "+VISUAL_TEST_FIXTURES" — never production evidence.
 *
 * --fonts <dir>: harness-only fallback for sandboxes that cannot reach fonts.googleapis.com.
 * Points next/font CSS variables at local @fontsource files (Syne / Plus Jakarta Sans /
 * JetBrains Mono — the same families app/layout.tsx loads). Product code is untouched.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const require = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = require("@playwright/test");

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return null;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const fontsDir = flag("--fonts");
// Official evidence is 390x844. `--height 916` reproduces the Canva mockup's effective aspect
// (its screen shows ~916 CSS px at 390 wide — see design/visual-tests/regions.json screenRects)
// so the pixel gate compares like with like. Report both; never swap one for the other silently.
const viewportHeight = Number(flag("--height") ?? 844);
const fixturesDir = flag("--fixtures");
const only = flag("--only");
const baseUrl = (args[0] ?? "http://localhost:3001").replace(/\/$/, "");
const outDir = path.resolve(root, args[1] ?? "design/visual-tests/live");

export const SCREENS = [
  { id: "01_FEED", route: "/feed", ready: '[data-zenith-screen="feed"], main' },
  { id: "02_MAP", route: "/map", ready: '[data-zenith-screen="map"], main' },
  { id: "03_TRAIN", route: "/train", ready: '[data-zenith-screen="train"], main' },
  { id: "04_ASCEND", route: "/dashboard", ready: '[data-zenith-screen="ascend"], main' }
];

function loadFixtures(dir) {
  const abs = path.resolve(root, dir);
  const media = (name) => {
    const file = path.join(abs, "media", name);
    return fs.existsSync(file) ? `data:image/png;base64,${fs.readFileSync(file).toString("base64")}` : "";
  };
  const read = (name) => {
    const file = path.join(abs, name);
    if (!fs.existsSync(file)) return null;
    return fs.readFileSync(file, "utf8").replace(/fixture:\/\/([\w.-]+)/g, (_, n) => media(n));
  };
  return [
    { pattern: /\/api\/v1\/community\/posts(\?|$)/, body: read("community-posts.json") },
    { pattern: /\/api\/v1\/spots(\?|$)/, body: read("spots.json") },
    { pattern: /\/api\/v1\/readiness(\?|$)/, body: read("readiness.json") }
  ].filter((f) => f.body);
}

function fontCss(dir) {
  const face = (family, file, weight) => {
    const p = path.join(dir, file);
    if (!fs.existsSync(p)) return "";
    const b64 = fs.readFileSync(p).toString("base64");
    return `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2');}`;
  };
  return [
    face("Harness Syne", "syne/files/syne-latin-600-normal.woff2", 600),
    face("Harness Syne", "syne/files/syne-latin-700-normal.woff2", 700),
    face("Harness Syne", "syne/files/syne-latin-800-normal.woff2", 800),
    ...[400, 500, 600, 700].map((w) =>
      face("Harness Jakarta", `plus-jakarta-sans/files/plus-jakarta-sans-latin-${w}-normal.woff2`, w)
    ),
    ...[400, 500, 700].map((w) =>
      face("Harness Mono", `jetbrains-mono/files/jetbrains-mono-latin-${w}-normal.woff2`, w)
    ),
    `html,html[class],body{--font-sans:'Harness Jakarta',system-ui,sans-serif!important;--font-display:'Harness Syne',system-ui,sans-serif!important;--font-mono:'Harness Mono',ui-monospace,monospace!important;}`
  ].join("\n");
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const context = await browser.newContext({
    viewport: { width: 390, height: viewportHeight },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce"
  });
  // Reference copy is English; pin the locale cookie the middleware reads.
  const host = new URL(baseUrl).hostname;
  await context.addCookies([{ name: "fitconnect.lang", value: process.env.CAPTURE_LANG ?? "en", domain: host, path: "/" }]);
  await context.addInitScript((lang) => {
    try {
      window.localStorage.setItem("fitconnect.lang", lang);
    } catch {
      /* storage blocked */
    }
  }, process.env.CAPTURE_LANG ?? "en");
  // Next.js dev-only overlay badge is not product UI.
  const devChromeCss = "nextjs-portal{display:none!important}";
  const css = [devChromeCss, fontsDir ? fontCss(path.resolve(fontsDir)) : ""].join("\n");
  const fixtures = fixturesDir ? loadFixtures(fixturesDir) : [];
  if (fixtures.length) {
    await context.route("**/api/v1/**", (route) => {
      const req = route.request();
      const hit = req.method() === "GET" && fixtures.find((f) => f.pattern.test(new URL(req.url()).pathname + (new URL(req.url()).search ? "?" : "")));
      if (!hit) return route.fallback();
      return route.fulfill({ status: 200, contentType: "application/json", body: hit.body });
    });
  }
  const results = [];
  const wanted = only ? new Set(only.split(",").map((s) => s.trim().toUpperCase())) : null;

  for (const screen of SCREENS) {
    if (wanted && ![...wanted].some((w) => screen.id.includes(w))) continue;
    const page = await context.newPage();
    const consoleErrors = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text().slice(0, 300));
    });
    page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${String(e).slice(0, 300)}`));
    const resp = await page.goto(baseUrl + screen.route, { waitUntil: "load", timeout: 240_000 });
    await page.addStyleTag({ content: css });
    await page.waitForSelector(screen.ready, { timeout: 60_000 }).catch(() => null);
    await page.waitForLoadState("networkidle", { timeout: 20_000 }).catch(() => null);
    await page.evaluate(() => document.fonts?.ready).catch(() => null);
    await page.waitForTimeout(1200);
    const file = path.join(outDir, `${screen.id}.png`);
    await page.screenshot({ path: file, fullPage: false });
    const finalUrl = page.url();
    results.push({
      id: screen.id,
      route: screen.route,
      finalUrl,
      status: resp?.status() ?? null,
      redirectedToSignin: /\/signin/.test(finalUrl),
      consoleErrors
    });
    console.log(`${screen.id} ${resp?.status()} ${finalUrl} errors=${consoleErrors.length}`);
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(
    path.join(outDir, "capture.json"),
    JSON.stringify(
      {
        baseUrl,
        viewport: `390x${viewportHeight}@1x`,
        evidenceLevel: `${process.env.CAPTURE_EVIDENCE_LEVEL ?? "UNSPECIFIED"}${fixtures.length ? "+VISUAL_TEST_FIXTURES" : ""}`,
        harnessFonts: Boolean(fontsDir),
        capturedAt: new Date().toISOString(),
        results
      },
      null,
      2
    )
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
