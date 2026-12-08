import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const repoRoot = path.resolve(__dirname, "../..");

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
    actionTimeout: process.env.CI ? 0 : 20_000,
    navigationTimeout: process.env.CI ? 0 : 45_000,
  },
  projects: process.env.CI
    ? [{ name: "mobile-chrome", use: { ...devices["Pixel 7"] } }]
    : [
        { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
        { name: "mobile-safari", use: { ...devices["iPhone 13"] } },
        { name: "desktop-chrome", use: { ...devices["Desktop Chrome"] } }
      ],
  webServer: {
    command: process.env.CI ? "pnpm --filter @fitconnect/web start" : "pnpm dev",
    cwd: repoRoot,
    url: process.env.PLAYWRIGHT_BASE_URL
      ? `${process.env.PLAYWRIGHT_BASE_URL.replace(/\/$/, "")}/api/health`
      : "http://localhost:3001/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
