import type { Browser, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { AuthUser } from "@/lib/auth";

export const DEMO_ATHLETE: AuthUser = {
  id: "athlete",
  username: "Athlete",
  name: "Inês M.",
  email: "ines@fitconnect.local",
  role: "athlete",
  athleteId: "a-ines"
};

export const DEMO_COACH: AuthUser = {
  id: "coach",
  username: "Coach",
  name: "Tomás Ribeiro",
  email: "tomas@fitconnect.local",
  role: "coach",
  coachId: "t-002"
};

export const DEMO_ADMIN: AuthUser = {
  id: "admin",
  username: "Admin",
  name: "Admin",
  email: "admin@fitconnect.local",
  role: "admin"
};

async function preferEnglish(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("fitconnect.lang", "en");
      // Skip startup splash so the Primary dock is in the DOM under multi-worker load.
      localStorage.setItem("fc-intro-seen", "1");
    } catch {
      /* private mode */
    }
  });
}

async function waitForAuthForm(page: Page) {
  const submit = page.locator('form button[type="submit"]');
  await expect(submit).toBeEnabled({ timeout: 30_000 });
}

/**
 * Real test-account sign-in (never demo mode). Credentials come only from env:
 * FC_E2E_EMAIL / FC_E2E_PASSWORD (athlete/admin) and FC_E2E_COACH_EMAIL / FC_E2E_COACH_PASSWORD.
 * The password is never logged. Tests that need an account skip when the env is missing.
 */
export function e2eAccount(kind: "athlete" | "coach" = "athlete"): { email: string; password: string } | null {
  const email = kind === "coach" ? process.env.FC_E2E_COACH_EMAIL : process.env.FC_E2E_EMAIL;
  const password = kind === "coach" ? process.env.FC_E2E_COACH_PASSWORD : process.env.FC_E2E_PASSWORD;
  return email && password ? { email, password } : null;
}

export async function signInTestAccount(page: Page, kind: "athlete" | "coach" = "athlete") {
  const account = e2eAccount(kind);
  test.skip(!account, `FC_E2E_${kind === "coach" ? "COACH_" : ""}EMAIL/PASSWORD not set; real-account e2e skipped`);
  await preferEnglish(page);
  await page.goto("/signin", { waitUntil: "load" });
  await waitForAuthForm(page);
  await page.locator("#identifier").fill(account!.email);
  await page.locator("#password").fill(account!.password);
  const submit = page.locator('form button[type="submit"]');
  await expect(submit).toBeEnabled();
  await submit.click();
  await page.waitForURL((url) => !url.pathname.startsWith("/signin"), { timeout: 60_000 });
}

/**
 * Prefer real FC_E2E_* credentials when present. Otherwise use the deterministic
 * LOCAL_DEMO tab override (`__FC_DEMO_USER__`) — never invent secrets in source.
 * Admin also needs `fc-demo-session=admin` so server `checkAdminServer` admits the page.
 */
export async function signInDemo(page: Page, identifier: string, _password: string) {
  void _password;
  const kind: "athlete" | "coach" | "admin" = /admin/i.test(identifier)
    ? "admin"
    : /coach/i.test(identifier)
      ? "coach"
      : "athlete";
  if (kind !== "admin" && e2eAccount(kind)) {
    await signInTestAccount(page, kind);
    return;
  }
  const user = kind === "admin" ? DEMO_ADMIN : kind === "coach" ? DEMO_COACH : DEMO_ATHLETE;
  await preferEnglish(page);
  await page.addInitScript((u) => {
    window.__FC_DEMO_USER__ = u;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `fc-demo-session=${encodeURIComponent(u.id)}; Path=/; Max-Age=604800; SameSite=Lax${secure}`;
  }, user);
  await page.context().addCookies([
    {
      name: "fc-demo-session",
      value: encodeURIComponent(user.id),
      url: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3001"
    }
  ]);
  const home =
    kind === "admin" ? "/admin" : kind === "coach" ? "/coach/dashboard" : "/dashboard";
  await page.goto(home, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await softRecoverDemoPage(page);
}

async function softRecoverDemoPage(page: Page) {
  if (page.isClosed()) return;
  const broken = await page.getByText(/couldn't load|couldn’t load|Application error/i).isVisible().catch(() => false);
  if (!broken) return;
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle").catch(() => undefined);
}

/**
 * Close an extra browser context without leaving pages/WebGL/WS that hang worker teardown.
 * Prefer this over bare `context.close()` in dual-tab / long-lived specs.
 */
export async function safeCloseContext(context: import("@playwright/test").BrowserContext) {
  for (const page of context.pages()) {
    try {
      if (!page.isClosed()) {
        await page.goto("about:blank", { waitUntil: "domcontentloaded", timeout: 5_000 }).catch(() => undefined);
        await page.close({ runBeforeUnload: false }).catch(() => undefined);
      }
    } catch {
      /* already closing */
    }
  }
  await Promise.race([
    context.close().catch(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, 8_000))
  ]);
}

/** Same browser context (shared BroadcastChannel) with isolated per-tab demo auth. */
export async function openDemoAthleteAndCoach(browser: Browser) {
  const context = await browser.newContext({
    serviceWorkers: "block"
  });
  const athlete = await context.newPage();
  const coach = await context.newPage();

  await preferEnglish(athlete);
  await preferEnglish(coach);
  // Per-tab demo identity via init script (shared context cookies cannot differ by page).
  await athlete.addInitScript((user) => {
    window.__FC_DEMO_USER__ = user;
  }, DEMO_ATHLETE);
  await coach.addInitScript((user) => {
    window.__FC_DEMO_USER__ = user;
  }, DEMO_COACH);

  // Navigate sequentially — parallel dual-tab compile under workers can close pages.
  await athlete.goto("/dashboard", { waitUntil: "domcontentloaded" });
  await athlete.waitForLoadState("networkidle").catch(() => undefined);
  await softRecoverDemoPage(athlete);

  await coach.goto("/coach/dashboard", { waitUntil: "domcontentloaded" });
  await coach.waitForLoadState("networkidle").catch(() => undefined);
  await softRecoverDemoPage(coach);

  await expect
    .poll(async () => {
      if (athlete.isClosed()) return false;
      await softRecoverDemoPage(athlete);
      return athlete.getByRole("link", { name: "Find a coach" }).first().isVisible().catch(() => false);
    }, { timeout: 45_000 })
    .toBe(true);

  await expect
    .poll(async () => {
      if (coach.isClosed()) return false;
      await softRecoverDemoPage(coach);
      const heading = await coach.getByRole("heading", { name: "Coach Command Center" }).isVisible().catch(() => false);
      const openInes = await coach
        .getByRole("link", { name: /Open Inês/i })
        .or(coach.getByRole("button", { name: /Open Inês/i }))
        .first()
        .isVisible()
        .catch(() => false);
      return heading && openInes;
    }, { timeout: 45_000 })
    .toBe(true);

  return { context, athlete, coach };
}

export async function signUpAthlete(page: Page, email: string) {
  await page.goto("/signup", { waitUntil: "load" });
  const cont = page.getByTestId("signup-next");
  // Goals is step 0. Continue stays disabled until a goal is chosen.
  await expect(cont).toBeDisabled();
  await page.getByRole("button", { name: "Performance" }).click();
  await expect(cont).toBeEnabled();
  await cont.click();
  await expect(page.getByTestId("signup-step-level")).toBeVisible();
  // No simulated "AI profile" step: experience goes straight to the account form.
  await cont.click();
  await expect(page.locator("#name")).toBeVisible();
  await page.locator("#name").fill("E2E Athlete");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill("password123");
  await page.getByRole("checkbox").check();
  const submit = page.locator('form button[type="submit"]');
  await expect(submit).toBeEnabled();
  await submit.click();
  await page.waitForURL(/\/onboarding\/athlete/, { timeout: 30_000 });
}

declare global {
  interface Window {
    __FC_DEMO_USER__?: AuthUser;
    __setDemoUser?: (user: AuthUser | null) => void;
  }
}
