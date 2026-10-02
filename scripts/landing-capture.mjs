#!/usr/bin/env node
/**
 * Landing visual capture — screenshots every chapter of `/` at the requested viewports and
 * records console errors, failed requests and a basic layout check (no horizontal overflow).
 *
 *   node scripts/landing-capture.mjs [baseUrl] [outDir] [--fonts <@fontsource dir>] [--sizes 390x844,1440x900] [--reduced]
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = createRequire(path.join(root, "apps/web/package.json"))("@playwright/test");

const args = process.argv.slice(2);
const flag = (n) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && args[i - 1] !== "--reduced"));
const baseUrl = positional[0] ?? "http://localhost:3001";
const outDir = positional[1] ?? "design/visual-tests/landing";
const fontsDir = flag("--fonts");
const reduced = args.includes("--reduced");
const sizes = (flag("--sizes") ?? "390x844,430x932,1440x900,1920x1080").split(",").map((s) => s.split("x").map(Number));
const SECTIONS = ["top", "sports", "how", "recovery", "train", "map", "nutrition", "intelligence", "ecosystem", "ascend", "coach", "devices", "world", "start"];

function fontCss(dir) {
  const face = (family, file, weight) => {
    const p = path.join(dir, file);
    if (!fs.existsSync(p)) return "";
    return `@font-face{font-family:'${family}';font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(p).toString("base64")}) format('woff2');}`;
  };
  return [
    ...[700, 800].map((w) => face("Harness Syne", `syne/files/syne-latin-${w}-normal.woff2`, w)),
    ...[400, 500, 600, 700].map((w) => face("Harness Jakarta", `plus-jakarta-sans/files/plus-jakarta-sans-latin-${w}-normal.woff2`, w)),
    ...[400, 500].map((w) => face("Harness Mono", `jetbrains-mono/files/jetbrains-mono-latin-${w}-normal.woff2`, w)),
    `html,html[class],body{--font-sans:'Harness Jakarta',system-ui,sans-serif!important;--font-display:'Harness Syne',system-ui,sans-serif!important;--font-mono:'Harness Mono',ui-monospace,monospace!important;}`
  ].join("\n");
}

const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {});
const report = { baseUrl, reduced, harnessFonts: Boolean(fontsDir), viewports: [] };
fs.mkdirSync(outDir, { recursive: true });
for (const [w, h] of sizes) {
  const mobile = w < 768;
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, colorScheme: "dark", reducedMotion: reduced ? "reduce" : "no-preference" });
  await context.addCookies([{ name: "fitconnect.lang", value: process.env.CAPTURE_LANG ?? "en", domain: new URL(baseUrl).hostname, path: "/" }]);
  await context.addInitScript((lang) => { try { localStorage.setItem("fitconnect.lang", lang); } catch {} }, process.env.CAPTURE_LANG ?? "en");
  const page = await context.newPage();
  const errors = [];
  const failed = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 240)); });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 240)}`));
  page.on("requestfailed", (r) => { const u = r.url(); if (!/fonts\.g|openfreemap|posthog|vercel-insights/.test(u)) failed.push(`${r.failure()?.errorText} ${u.slice(0, 160)}`); });
  page.on("response", (r) => { if (r.status() >= 400 && !/fonts\.g/.test(r.url())) failed.push(`${r.status()} ${r.url().slice(0, 160)}`); });
  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 180_000 });
  await page.addStyleTag({ content: `nextjs-portal{display:none!important}\n${fontsDir ? fontCss(path.resolve(fontsDir)) : ""}` });
  await page.evaluate(() => document.fonts?.ready).catch(() => null);
  await page.waitForTimeout(1500);
  const tag = `${w}x${h}${reduced ? "-reduced" : ""}`;
  const shots = [];
  for (const id of SECTIONS) {
    const y = await page.evaluate((sid) => {
      const el = document.getElementById(sid);
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    }, id);
    if (y == null) { shots.push({ id, missing: true }); continue; }
    // walk there in steps so scroll-driven states update like a real visitor
    await page.evaluate(async (target) => {
      const step = 400;
      for (let cur = window.scrollY; Math.abs(cur - target) > step; cur += Math.sign(target - cur) * step) {
        window.scrollTo(0, cur);
        await new Promise((r) => requestAnimationFrame(() => r(null)));
      }
      window.scrollTo(0, target);
    }, Math.max(0, y));
    // Chapters render lazily (content-visibility), so positions settle while walking: land on the element itself.
    await page.evaluate((sid) => document.getElementById(sid)?.scrollIntoView({ block: "start" }), id);
    await page.waitForTimeout(400);
    await page.evaluate((sid) => document.getElementById(sid)?.scrollIntoView({ block: "start" }), id);
    await page.waitForTimeout(2200);
    const file = path.join(outDir, `${tag}-${String(SECTIONS.indexOf(id) + 1).padStart(2, "0")}-${id}.png`);
    await page.screenshot({ path: file });
    // The scene stage should be carrying this chapter's sport (scene-engine.ts).
    const stage = await page.evaluate(() => {
      const s = document.querySelector("[data-zl-stage]");
      return s ? { scene: s.getAttribute("data-scene"), chapter: s.getAttribute("data-chapter") } : null;
    });
    const declared = await page.evaluate((sid) => document.getElementById(sid)?.getAttribute("data-zl-scene") ?? null, id);
    shots.push({ id, file: path.relative(process.cwd(), file), stage, declaredScene: declared });
  }
  const layout = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    h1: document.querySelectorAll("h1").length,
    h2: document.querySelectorAll("main h2").length,
    height: document.documentElement.scrollHeight
  }));
  report.viewports.push({ size: tag, layout, horizontalOverflow: layout.scrollWidth > layout.clientWidth + 1, consoleErrors: errors, failedRequests: [...new Set(failed)], shots });
  await context.close();
}
await browser.close();
fs.writeFileSync(path.join(outDir, `capture${reduced ? "-reduced" : ""}.json`), JSON.stringify(report, null, 2));
for (const v of report.viewports) console.log(v.size, JSON.stringify(v.layout), "overflow:", v.horizontalOverflow, "errors:", v.consoleErrors.length, "failed:", v.failedRequests.length);
