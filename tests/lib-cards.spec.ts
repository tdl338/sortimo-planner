import { test, expect } from "./base";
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
  await expect(first.locator(".lib-sub")).toHaveText(/^2 × 3 · H\d+ · 1 linked$/); // O-06
  await expect(page.locator("#lib-title")).toHaveText("Library · 2 saved bins");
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

test("O-06: empty library text; search hidden; not placed", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await page.click('#size-palette [data-size="2x2"]'); // a loose bin: still no types
  await showLibrary(page);
  await expect(page.locator("#lib-title")).toHaveText("Library");
  await expect(page.locator("#lib-list .lib-empty")).toHaveText("No saved bins yet.Bins on the plan don't need one. To reuse a bin, open it in the Workshop and choose Save to library.");
  await expect(page.locator("#lib-search")).toBeHidden();
  await expect(page.locator(".lib-foot")).toHaveText("Linked bins keep their version. A new version asks which bins move up.");
  await addTypes(page, [[1, 1]]);
  await expect(page.locator("#lib-search")).toBeVisible();
  await expect(page.locator('#lib-list li.lib-card[data-bin="1x1"] .lib-sub')).toHaveText(/· not placed$/);
});

test("O-06a / O-06b: linked chip, type note, link mark on the plan; loose bins have none", async ({ page, isMobile }) => {
  await page.click('[data-add-case="320"]');
  await addTypes(page, [[2, 2]]);
  await placeType(page, "2x2");
  await expect(page.locator("#ver-chip")).toHaveText("linked · v1");
  await expect(page.locator("#sel-type-note")).toHaveText("Changes the saved bin and its 1 linked bin.");
  const marks = isMobile ? 0 : 1; // the mark needs 0.9 px per mm
  await expect(page.locator("#grid g.bin .link-mark")).toHaveCount(marks);
  await page.click('#size-palette [data-size="1x1"]');
  await expect(page.locator("#ver-chip")).toHaveText("not linked");
  await expect(page.locator("#sel-type-note")).toHaveCount(0);
  await expect(page.locator("#grid g.bin .link-mark")).toHaveCount(marks);
});
