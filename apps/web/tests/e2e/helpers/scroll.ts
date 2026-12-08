import type { Page } from "@playwright/test";

/**
 * Scroll the page. Mobile WebKit does not support `mouse.wheel`
 * (Playwright NOT_SUPPORTED) — use window.scrollBy there instead.
 */
export async function scrollByDelta(page: Page, deltaY: number) {
  const browserName = page.context().browser()?.browserType().name();
  if (browserName === "webkit") {
    await page.evaluate((y) => window.scrollBy(0, y), deltaY);
    return;
  }
  try {
    await page.mouse.wheel(0, deltaY);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (/mouse\.wheel|not supported/i.test(message)) {
      await page.evaluate((y) => window.scrollBy(0, y), deltaY);
      return;
    }
    throw err;
  }
}

export async function scrollUntilSelector(page: Page, selector: string, maxSteps = 24) {
  for (let i = 0; i < maxSteps; i++) {
    if (await page.locator(selector).isVisible().catch(() => false)) return;
    await scrollByDelta(page, 900);
    await page.waitForTimeout(150);
  }
}
