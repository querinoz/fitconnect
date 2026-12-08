import { test, expect } from "@playwright/test";
import { gotoWithRetry } from "./helpers/request-retry";

test("TRAIN is a first-class athlete destination", async ({ page }) => {
  const response = await gotoWithRetry(page, "/train");
  expect(response).not.toBeNull();
  expect(response!.status()).toBeLessThan(500);
  await expect(page).toHaveURL(/\/(train|signin)/);
});

test("Martial Arts OS is a first-class athlete destination", async ({ page }) => {
  const response = await gotoWithRetry(page, "/martial-arts");
  expect(response).not.toBeNull();
  expect(response!.status()).toBeLessThan(500);
  await expect(page).toHaveURL(/\/(martial-arts|signin)/);
});

test("Ascend and coach directory do not 500", async ({ page }) => {
  const ascend = await gotoWithRetry(page, "/achievements");
  expect(ascend).not.toBeNull();
  expect(ascend!.status()).toBeLessThan(500);
  await page.waitForURL(/\/(achievements|signin)/);
  await page.waitForLoadState("networkidle").catch(() => undefined);

  const coaches = await gotoWithRetry(page, "/coaches");
  expect(coaches).not.toBeNull();
  expect(coaches!.status()).toBeLessThan(500);
  await page.waitForURL(/\/(coaches|signin)/);
});
