import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const repoRoot = path.resolve(__dirname, "../..");

// Bound worker process stop wait. Default Playwright is 5m; a hung Chromium previously
// force-killed after green suites and flipped process exit to 1 via hasWorkerErrors.
// Bound stop wait. Too low force-kills healthy Chromium mid-close (exit 1);
// too high hides real hangs. 120s covers dual-tab live teardown without 5m stalls.
if (!process.env.PWTEST_CHILD_PROCESS_TIMEOUT) {
  process.env.PWTEST_CHILD_PROCESS_TIMEOUT = "120000";
}

export default defineConfig({
  testDir: "./tests/e2e",
  // Local full-suite load against one Next server: give navigation-heavy specs more room.
  timeout: process.env.CI ? 60_000 : 90_000,
  expect: { timeout: process.env.CI ? 10_000 : 15_000 },
  fullyParallel: true,
  // Cap local workers — 4 workers hammering reuseExistingServer :3001 causes page-closed /
  // ERR_ABORTED flakes that pass under --workers=1. CI stays at 2.
  workers: process.env.CI ? 2 : 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3001",
    locale: "en-US",
    extraHTTPHeaders: { "Accept-Language": "en-US" },
    trace: "on-first-retry",
    // Local workers=2 against one Next server: give actions/nav more room under compile load.
    actionTimeout: process.env.CI ? 0 : 30_000,
    navigationTimeout: process.env.CI ? 0 : 60_000,
    // Serwist / firebase SW can keep Chromium alive after tests and force-kill
    // workers (exit 1 with 0 failed tests). Do NOT --disable-gpu: MapLibre needs it.
    serviceWorkers: "block"
  },
  projects: process.env.CI
    ? [{ name: "mobile-chrome", use: { ...devices["Pixel 7"] } }]
    : [
        { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
        { name: "mobile-safari", use: { ...devices["iPhone 13"] } },
        { name: "desktop-chrome", use: { ...devices["Desktop Chrome"] } }
      ],
  webServer: {
    // Always target the web package — root `pnpm dev` may be turbo and exit early on EADDRINUSE.
    command: process.env.CI
      ? "pnpm --filter @fitconnect/web start"
      : "pnpm --filter @fitconnect/web dev",
    cwd: repoRoot,
    url: process.env.PLAYWRIGHT_BASE_URL
      ? `${process.env.PLAYWRIGHT_BASE_URL.replace(/\/$/, "")}/api/health`
      : "http://localhost:3001/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
