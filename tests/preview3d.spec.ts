import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#planner");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("3D tab: empty state, then a 320 with bins and a 120 on its lid", async ({ page }) => {
  await page.goto("./#preview");
  await expect(page.locator("#p3-note")).toContainText("No cases yet");

  await page.goto("./#planner");
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  await page.click("[data-place]");
  await page.click('[data-add-case="120"]');
  await page.click('[data-add-case="320"]'); // not selected; the lid holder is preferred
  // Back to the first 320 to set its lid spot.
  await page.locator("[data-case]").first().click();
  await page.selectOption('[data-lid="1"]', { label: "120 #1" });

  await page.goto("./#preview");
  await expect(page.locator("#p3-note")).toHaveText("320 #1: 2 bins, 1 T-BOXX 120 on the lid.");
  const canvas = page.locator("#p3-view canvas");
  await expect(canvas).toBeVisible();
  // case shell + lid + one 120 on the lid
  await expect(page.locator(".preview3d")).toHaveAttribute("data-meshes", "3");
  await page.screenshot({ path: "test-results/preview3d.png" });

  await page.selectOption("#p3-case", { label: "120 #1" });
  await expect(page.locator("#p3-note")).toHaveText("120 #1: 0 bins.");
});
