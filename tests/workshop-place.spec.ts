// WS-06: the workshop bar says whether the bin is saved/placed and where it fits,
// and places it into that case.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

test("place bar: save, then place into the case with room", async ({ page }) => {
  await goHash(page, "#planner");
  await page.click('[data-add-case="320"]');
  await page.click('button[data-tab="workshop"]');
  await expect(page.locator("#place-text")).toContainText("Not saved to the library yet");
  await page.locator("#save-open").click();
  await page.locator("#sv-go").click();
  await expect(page.locator("#place-text")).toContainText("Saved to the library · Not placed yet");
  const btn = page.locator("#place-btn");
  await expect(page.locator("#place-text")).toContainText("Fits a free 1 × 1 spot in: 320 #1");
  await expect(btn).toHaveText("Place in 320 #1");
  await expect(btn).toBeEnabled();
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem("sortimo-planner/project-3") ?? "{}").cases?.reduce((n: number, c: any) => n + c.placements.length, 0) ?? 0);
  await btn.click();
  await expect(page).toHaveURL(/#planner/);
  // Autosave flushes 300 ms after the change, so read through a guard: an early read must poll, not throw.
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("sortimo-planner/project-3") ?? "{}").cases?.reduce((n: number, c: any) => n + c.placements.length, 0) ?? 0)).toBe(before + 1);
});
