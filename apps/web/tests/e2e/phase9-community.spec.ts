import { test, expect } from "@playwright/test";
import { signInDemo } from "./helpers/auth";

/**
 * Release-critical social surface is `/feed` (CommunityFeed filteredIds=null).
 * Marketing `/community` is out of scope for this interaction.
 *
 * The composer stays collapsed until the athlete opens it. This spec opens it,
 * then still requires the share field to be visible.
 *
 * Known debt (TD-06): with Supabase persistence + DEMO_MODE, requireAuth returns
 * demo without accessToken and POST /api/v1/community/posts → 401 token_required.
 * Do not skip this spec.
 */
test("community feed accepts post and reaction", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("fitconnect.lang", "en");
  });
  await signInDemo(page, "ines@fitconnect.local", "Athlete");
  await page.goto("/feed", { waitUntil: "load" });
  const body = `E2E PR check-in ${Date.now()}`;
  await page.getByTestId("feed-story-add").click();
  const textarea = page.getByPlaceholder(/Share a PR/i);
  await expect(textarea).toBeVisible({ timeout: 15_000 });
  await textarea.click();
  await textarea.pressSequentially(body, { delay: 15 });
  const postBtn = page.getByRole("button", { name: "Post to feed" });
  await expect(postBtn).toBeEnabled({ timeout: 15_000 });
  const postResponse = page.waitForResponse(
    (res) => res.url().includes("/api/v1/community/posts") && res.request().method() === "POST",
    { timeout: 20_000 }
  );
  await postBtn.click();
  const posted = await postResponse.catch(() => null);
  expect(posted === null || posted.ok() || posted.status() === 201).toBeTruthy();
  const postArticle = page.getByTestId("feed-post").filter({ hasText: body });
  const postPara = postArticle.locator("p").filter({ hasText: body });
  await expect(postPara).toBeVisible({ timeout: 30_000 });
  // Count lives in aria-label (`React 🔥, N`); the visible glyph is emoji-only.
  const fire = postArticle.getByRole("button", { name: /React 🔥/ });
  await expect(fire).toBeVisible({ timeout: 15_000 });
  const countFromLabel = async () => {
    const label = (await fire.getAttribute("aria-label")) ?? "";
    return Number((label.match(/(\d+)\s*$/) ?? [])[1] ?? "0");
  };
  const beforeCount = await countFromLabel();
  await fire.click();
  await expect.poll(async () => countFromLabel(), { timeout: 15_000 }).toBe(beforeCount + 1);
});
