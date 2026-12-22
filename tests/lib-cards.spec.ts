import { test, expect } from "@playwright/test";
import { reloadFresh, goHash, showLibrary, addTypes, placeType } from "./reload";

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("library cards: thumbnail, version, size line, fits chip, search (PL-04)", async ({ page }) => {
  await page.click('[data-add-case="120"]');
  await addTypes(page, [[2, 3], [1, 1]]); // O-03: sizes place loose bins, so add the types
  await placeType(page, "2x3");
  await placeType(page, "1x1");
  // K-04: one right panel at a time. The new bin is selected; the library comes back with the Library button.
  await showLibrary(page);
  const cards = page.locator("#lib-list li.lib-card");
  await expect(cards).toHaveCount(2);
  const first = cards.first();
  await expect(first.locator("svg.thumb")).toHaveCount(1);
  await expect(first.locator(".chip.ver")).toHaveText("v1");
  await expect(first).toContainText("2 × 3 ·");
  await expect(first).toContainText("in 120 #1");
  await expect(cards.nth(1).locator(".chip.fit, .chip.nospot")).toHaveCount(1);

  await page.fill("#lib-search", "1x1");
  await expect(cards.first()).toBeHidden();
  await expect(cards.nth(1)).toBeVisible();
  await page.fill("#lib-search", "");
  await expect(cards.first()).toBeVisible();

  await page.click("#lib-new");
  await expect(page).toHaveURL(/#workshop$/);
});

test("workshop library cards open a bin; New bin resets (WS-04)", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await addTypes(page, [[2, 3]]);
  await page.click('button[data-tab="workshop"]');
  const card = page.locator("#ws-lib-list li.lib-card");
  await expect(card).toHaveCount(1);
  await card.click();
  await expect(card).toHaveClass(/\bon\b/);
  await expect(page.locator('input[name="footprintX"]')).toHaveValue("2");
  await page.click("#ws-new");
  await expect(page.locator("#ws-lib-list li.lib-card.on")).toHaveCount(0);
  await expect(page.locator('input[name="footprintX"]')).toHaveValue("1");
});
