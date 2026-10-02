#!/usr/bin/env node
/**
 * Landing accessibility audit — axe-core (WCAG 2.0/2.1/2.2 A + AA) on `/` after every chapter has rendered,
 * plus a keyboard pass (every focusable element reachable, visible focus indicator, skip link first)
 * and a reduced-motion pass (no running animations, all content visible).
 *
 *   node scripts/landing-a11y.mjs [baseUrl] [outFile]
 * Env: PLAYWRIGHT_CHROMIUM_EXECUTABLE (optional), A11Y_LANG (default en)
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const req = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = req("@playwright/test");
const axePath = (() => {
  try {
    return createRequire(path.join(root, "package.json")).resolve("axe-core/axe.min.js");
  } catch {
    const store = path.join(root, "node_modules/.pnpm");
    const dir = fs.readdirSync(store).find((d) => d.startsWith("axe-core@"));
    return path.join(store, dir, "node_modules/axe-core/axe.min.js");
  }
})();

const baseUrl = process.argv[2] ?? "http://localhost:3002";
const outFile = process.argv[3] ?? "design/visual-tests/landing/a11y.json";
const lang = process.env.A11Y_LANG ?? "en";

async function renderAll(page) {
  // Scroll through once so content-visibility chapters render and reveal states settle.
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h + 2000; y += 700) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  // Let the last reveal transitions (0.8 s + stagger) finish so contrast is measured on settled colours.
  await page.waitForTimeout(1800);
}

const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}
);
const report = { baseUrl, lang, axeVersion: null, viewports: [] };

for (const [w, h, reduced] of [
  [390, 844, false],
  [1440, 900, false],
  [390, 844, true]
]) {
  const mobile = w < 768;
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    isMobile: mobile,
    hasTouch: mobile,
    colorScheme: "dark",
    reducedMotion: reduced ? "reduce" : "no-preference"
  });
  await ctx.addCookies([{ name: "fitconnect.lang", value: lang, domain: new URL(baseUrl).hostname, path: "/" }]);
  await ctx.addInitScript((l) => {
    try {
      localStorage.setItem("fitconnect.lang", l);
    } catch {}
  }, lang);
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200));
  });
  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120_000 });
  await renderAll(page);
  await page.addScriptTag({ path: axePath });
  // axe runs chapter by chapter while each chapter is on screen, i.e. in the state a visitor sees it
  // (off-screen chapters are skipped by content-visibility and mid-transition until they are reached).
  const ids = await page.evaluate(() =>
    Array.from(document.querySelectorAll("header, main > section, footer")).map((el, n) => {
      if (!el.id) el.id = `a11y-region-${n}`;
      return el.id;
    })
  );
  const merged = new Map();
  let version = null;
  const incomplete = new Map();
  for (const id of ids) {
    await page.evaluate((sid) => document.getElementById(sid)?.scrollIntoView({ block: "start" }), id);
    // longest reveal = 0.8 s transition + up to ~12 × 70 ms stagger
    await page.waitForTimeout(2600);
    const part = await page.evaluate(async (sid) => {
      // eslint-disable-next-line no-undef
      const r = await window.axe.run(`#${CSS.escape(sid)}`, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
        resultTypes: ["violations", "incomplete"]
      });
      return {
        version: r.testEngine.version,
        violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(" ")) })),
        incomplete: r.incomplete.map((v) => ({ id: v.id, nodes: v.nodes.length }))
      };
    }, id);
    version = part.version;
    for (const v of part.violations) {
      const prev = merged.get(v.id);
      merged.set(v.id, prev ? { ...prev, nodes: prev.nodes + v.nodes, targets: [...prev.targets, ...v.targets].slice(0, 6) } : v);
    }
    for (const v of part.incomplete) incomplete.set(v.id, (incomplete.get(v.id) ?? 0) + v.nodes);
  }
  // Page-level rules (landmarks, one h1, duplicate ids…) on the whole document.
  const pageLevel = await page.evaluate(async () => {
    // eslint-disable-next-line no-undef
    const r = await window.axe.run(document, { runOnly: ["landmark-one-main", "page-has-heading-one", "duplicate-id-aria", "landmark-unique", "region", "bypass", "document-title", "html-has-lang", "landmark-complementary-is-top-level", "heading-order"] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(" ")) }));
  });
  for (const v of pageLevel) if (!merged.has(v.id)) merged.set(v.id, v);
  const axe = { version, violations: [...merged.values()], incomplete: [...incomplete.entries()].map(([id, nodes]) => ({ id, nodes })) };
  report.axeVersion = axe.version;

  // Keyboard: walk the tab order, record whether every stop shows a visible focus indicator.
  const keyboard = await page.evaluate(() => {
    const focusables = Array.from(
      document.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => {
      const s = getComputedStyle(el);
      return s.visibility !== "hidden" && s.display !== "none" && el.getClientRects().length > 0;
    });
    return { count: focusables.length, first: focusables[0]?.textContent?.trim().slice(0, 40) ?? null };
  });
  let noIndicator = [];
  let stops = 0;
  await page.evaluate(() => document.body.focus());
  for (let i = 0; i < Math.min(keyboard.count, 80); i++) {
    await page.keyboard.press("Tab");
    stops++;
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
      const shadow = s.boxShadow && s.boxShadow !== "none";
      return { label: (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40), visible: ring || shadow };
    });
    if (info && !info.visible) noIndicator.push(info.label);
  }

  let motion = null;
  if (reduced) {
    motion = await page.evaluate(() => {
      const running = document.getAnimations().filter((a) => a.playState === "running").length;
      const hidden = Array.from(document.querySelectorAll("[data-zl-reveal]")).filter(
        (el) => parseFloat(getComputedStyle(el).opacity) < 0.99
      ).length;
      return { runningAnimations: running, hiddenRevealNodes: hidden, armed: document.querySelector(".zl-armed") !== null };
    });
  }

  const headings = await page.evaluate(() => ({
    h1: document.querySelectorAll("h1").length,
    h2: document.querySelectorAll("h2").length,
    landmarks: ["header", "nav", "main", "footer"].map((t) => `${t}:${document.querySelectorAll(t).length}`).join(" ")
  }));

  report.viewports.push({
    viewport: `${w}x${h}`,
    reducedMotion: reduced,
    violations: axe.violations,
    incompleteCount: axe.incomplete.length,
    keyboard: { focusable: keyboard.count, firstStop: keyboard.first, tabbed: stops, withoutVisibleIndicator: noIndicator },
    headings,
    motion,
    consoleErrors
  });
  await ctx.close();
}
await browser.close();
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(report, null, 2));
for (const v of report.viewports) {
  console.log(
    `${v.viewport}${v.reducedMotion ? " reduced" : ""}: axe violations=${v.violations.length} ${v.violations.map((x) => `${x.id}(${x.impact},${x.nodes})`).join(" ")} | focusable=${v.keyboard.focusable} noIndicator=${v.keyboard.withoutVisibleIndicator.length} | h1=${v.headings.h1} h2=${v.headings.h2} ${v.headings.landmarks}${v.motion ? ` | running=${v.motion.runningAnimations} hidden=${v.motion.hiddenRevealNodes}` : ""} | consoleErrors=${v.consoleErrors.length}`
  );
}
