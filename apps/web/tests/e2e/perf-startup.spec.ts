import { expect, test } from "@playwright/test";

test.describe("startup splash", () => {
  test("shows the intro on the first browser visit and skips it for a returning browser", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("fitconnect:motion", "full");
    });
    await page.goto("/signin");
    await page.evaluate(() => localStorage.removeItem("fc-intro-seen"));
    await page.reload();
    await expect(page.locator(".fc-intro-splash")).toBeVisible({ timeout: 30_000 });
    await expect.poll(async () => page.evaluate(() => localStorage.getItem("fc-intro-seen"))).toBe("1");

    await page.reload();
    await expect(page.locator(".fc-intro-splash")).toHaveCount(0);
    await expect(page.locator("#identifier")).toBeVisible();
  });

  test("skips the intro for an installed display mode", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem("fc-intro-seen");
      localStorage.setItem("fitconnect:motion", "full");
      const original = window.matchMedia.bind(window);
      window.matchMedia = (query: string) => {
        if (query.includes("display-mode")) {
          return {
            matches: query.includes("standalone"),
            media: query,
            onchange: null,
            addListener() {},
            removeListener() {},
            addEventListener() {},
            removeEventListener() {},
            dispatchEvent() {
              return false;
            }
          } as MediaQueryList;
        }
        return original(query);
      };
    });
    await page.goto("/signin");
    await expect(page.locator(".fc-intro-splash")).toHaveCount(0);
    await expect(page.locator("#identifier")).toBeVisible();
  });

  test("does not play the intro on the landing", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem("fc-intro-seen");
      localStorage.setItem("fitconnect:motion", "full");
    });
    await page.goto("/");
    await expect(page.locator(".fc-intro-splash")).toHaveCount(0);
    await expect(page.locator("#top").getByRole("heading", { level: 1 })).toBeVisible();
  });
});
