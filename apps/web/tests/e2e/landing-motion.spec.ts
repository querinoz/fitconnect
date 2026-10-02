import { test, expect } from "@playwright/test";
import { signInDemo } from "./helpers/auth";

async function scrollUntilSelector(page: import("@playwright/test").Page, selector: string) {
  for (let i = 0; i < 24; i++) {
    if (await page.locator(selector).isVisible().catch(() => false)) return;
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(150);
  }
}

test.describe("Landing motion @elite-os", () => {
  test("should_show_elite_os_hero_with_full_motion_preference", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("fitconnect:motion", "full");
      document.documentElement.dataset.motion = "full";
    });
    await page.goto("/");
    const hero = page.locator("#top");
    await expect(hero.getByRole("heading", { level: 1 })).toBeVisible({
      timeout: 15_000
    });
    await expect(hero.locator('a[href="/signup"]')).toBeVisible();
  });

  test("should_show_hero_when_os_reduced_motion_emulated", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.removeItem("fitconnect:motion");
    });
    await page.goto("/");
    await expect(page.locator("#top").getByRole("heading", { level: 1 })).toBeVisible({
      timeout: 15_000
    });
    const duration = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--motion-duration").trim()
    );
    expect(duration === "0ms" || duration === "").toBeTruthy();
  });

  test("should_enable_motion_when_user_overrides_os_reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("fitconnect:motion", "full"));
    await page.goto("/");
    const motion = await page.evaluate(() => document.documentElement.dataset.motion);
    expect(motion).toBe("full");
  });

  test("should_disable_motion_when_user_overrides_os_full", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => localStorage.setItem("fitconnect:motion", "reduced"));
    await page.goto("/");
    const motion = await page.evaluate(() => document.documentElement.dataset.motion);
    expect(motion).toBe("reduced");
  });

  test("should_persist_motion_preference_after_navigation", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("fitconnect:motion", "reduced"));
    await page.goto("/");
    await page.goto("/profile");
    await page.goto("/");
    const stored = await page.evaluate(() => localStorage.getItem("fitconnect:motion"));
    expect(stored).toBe("reduced");
  });

  test("should_reflect_app_toggle_on_dataset_motion", async ({ page }) => {
    await signInDemo(page, "ines@fitconnect.local", "Athlete");
    await page.goto("/settings/appearance");
    const toggle = page.getByRole("checkbox", { name: /reduce motion|reduzir movimento/i });
    await expect(toggle).toBeVisible({ timeout: 20_000 });
    await toggle.check();
    const motion = await page.evaluate(() => document.documentElement.dataset.motion);
    expect(motion).toBe("reduced");
  });
});

test.describe("Zenith landing chapters", () => {
  test("should_render_every_chapter_and_the_final_cta", async ({ page }) => {
    await page.goto("/");
    for (const id of ["sports", "how", "recovery", "train", "map", "nutrition", "intelligence", "ecosystem", "ascend", "coach", "devices", "world", "start"]) {
      await scrollUntilSelector(page, `#${id}`);
      await expect(page.locator(`#${id}`)).toBeVisible({ timeout: 20_000 });
    }
    await expect(page.locator("#start").locator('a[href="/signup"]')).toBeVisible();
    await expect(page.locator("main h1")).toHaveCount(1);
  });

  test("should_switch_showcase_screens_with_the_keyboard", async ({ page }) => {
    await page.goto("/");
    await scrollUntilSelector(page, "#devices");
    const selected = page.locator('#devices [role="tab"][aria-selected="true"]');
    const before = (await selected.textContent()) ?? "";
    await selected.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator('#devices [role="tab"][aria-selected="true"]')).not.toHaveText(before);
  });

  test("should_keep_content_visible_with_reduced_motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await scrollUntilSelector(page, "#coach");
    const opacity = await page.locator("#coach li").first().evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(opacity)).toBe(1);
  });
});

test.describe("Scene stage — one athlete, many sports", () => {
  test("should_hand_over_the_stage_to_each_chapter_sport_while_scrolling", async ({ page }) => {
    await page.goto("/");
    const stage = page.locator("[data-zl-stage]");
    await expect(stage).toHaveAttribute("data-scene", "run");
    for (const [id, scene] of [
      ["how", "football"],
      ["recovery", "swim"],
      ["train", "tennis"],
      ["nutrition", "lift"],
      ["intelligence", "mtb"],
      ["ascend", "bjj"],
      ["start", "summit"]
    ] as const) {
      await scrollUntilSelector(page, `#${id}`);
      await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: "center" }));
      await expect(stage, id).toHaveAttribute("data-scene", scene, { timeout: 8_000 });
    }
  });

  test("should_serve_the_cookie_language_from_the_server_without_a_client_swap", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "fitconnect.lang", value: "de", url: baseURL ?? "http://localhost:3001" }]);
    const res = await page.request.get("/", { headers: { cookie: "fitconnect.lang=de" } });
    expect(await res.text()).toContain("Jedes Signal.");
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Jedes Signal.");
    expect(await page.evaluate(() => document.documentElement.lang)).toBe("de");
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("should_not_request_any_video_without_a_cleared_licence", async ({ page }) => {
    const media: string[] = [];
    page.on("request", (r) => {
      if (/\.(mp4|webm|mov)(\?|$)/.test(r.url())) media.push(r.url());
    });
    await page.goto("/");
    for (const id of ["how", "map", "world", "start"]) await scrollUntilSelector(page, `#${id}`);
    await expect(page.locator("video")).toHaveCount(0);
    expect(media).toEqual([]);
  });
});
