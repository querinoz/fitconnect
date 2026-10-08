// Loads the unpacked dev build in Chromium (Playwright, --load-extension) and screenshots
// the popup and options page. Usage: node scripts/screenshot-extension.mjs <outDir> [--signin]
// Playwright is resolved from apps/web (already a devDependency there).
import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(join(here, "..", "web", "package.json"));
const { chromium } = require("@playwright/test");

const outDir = process.argv[2] ?? join(here, "screenshots");
mkdirSync(outDir, { recursive: true });
const extPath = join(here, "dist-dev");
const userDataDir = mkdtempSync(join(tmpdir(), "fc-ext-"));

const ctx = await chromium.launchPersistentContext(userDataDir, {
  channel: "chromium",
  headless: true,
  locale: "pt-PT",
  colorScheme: "dark",
  deviceScaleFactor: 2,
  args: [`--disable-extensions-except=${extPath}`, `--load-extension=${extPath}`]
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent("serviceworker", { timeout: 20000 });
const extId = new URL(sw.url()).host;
console.log(`extension loaded: id=${extId}`);
const manifest = JSON.parse(readFileSync(join(extPath, "manifest.json"), "utf8"));
console.log(`manifest: ${manifest.name} v${manifest.version}, host_permissions=${manifest.host_permissions.join(",")}`);

const results = [];
async function setSettings(page, patch) {
  await page.evaluate(async (p) => {
    const cur = (await chrome.storage.sync.get("fc-settings"))["fc-settings"] ?? {};
    await chrome.storage.sync.set({ "fc-settings": { ...cur, ...p } });
  }, patch);
}

async function shotPopup(name, lang) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 368, height: 760 });
  page.on("console", (m) => m.type() === "error" && console.log(`[popup console] ${m.text()}`));
  page.on("pageerror", (e) => console.log(`[popup error] ${e.message}`));
  await page.goto(`chrome-extension://${extId}/popup.html`);
  await setSettings(page, { lang, environment: "development" });
  await page.reload();
  await page.waitForFunction(() => document.getElementById("workout-title")?.textContent?.trim() && !document.querySelector("#workout-title .skeleton"), null, { timeout: 45000 });
  await page.waitForTimeout(1200);
  const state = await page.evaluate(() => ({
    signedOut: !document.getElementById("signed-out")?.classList.contains("hidden"),
    offline: !document.getElementById("offline")?.classList.contains("hidden"),
    title: document.getElementById("workout-title")?.textContent,
    unread: document.getElementById("unread-count")?.textContent
  }));
  const file = join(outDir, `${name}.png`);
  await page.locator("main.popup").screenshot({ path: file });
  results.push({ file, state });
  console.log(`${name}: ${JSON.stringify(state)}`);
  await page.close();
}

async function shotOptions(name, lang) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 760, height: 900 });
  await page.goto(`chrome-extension://${extId}/options.html`);
  await setSettings(page, { lang, environment: "development" });
  await page.reload();
  await page.waitForTimeout(800);
  const file = join(outDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  results.push({ file });
  console.log(`${name}: ok`);
  await page.close();
}

const prefix = process.argv.includes("--signin") ? "signed-in" : "signed-out";
await shotPopup(`ext-popup-pt-${prefix}`, "pt-PT");
await shotPopup(`ext-popup-en-${prefix}`, "en");
await shotPopup(`ext-popup-es-${prefix}`, "es");
await shotOptions("ext-options-pt", "pt-PT");
await ctx.close();
console.log(JSON.stringify(results));
