// A60: several projects with one library of saved bins (spec a60-projects.md §7, and Q70-Q72).
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, addTypes, placeType } from "./reload";

/* eslint-disable @typescript-eslint/no-explicit-any */
type W = { sortimo: { store: { update: (f: (p: any) => void) => void } } };

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

/** A case with one linked 2 × 1 bin from the library. */
async function linkedBin(page: Page) {
  await addTypes(page, [[2, 1]]);
  await page.click('[data-add-case="320"]');
  await placeType(page, "2x1");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
}

/** Changes v1 of the saved bin from outside the view under test, as "Update v1" on the Plan does. */
const setHeight = (page: Page, mm: number) => page.evaluate((h) => (window as unknown as W).sortimo.store.update((p) => { p.library[0].versions[0].bin.spec.height = h; }), mm);

test("the Workshop and guided step 3 follow a saved bin changed elsewhere, and keep only what was edited there", async ({ page }) => {
  await linkedBin(page);
  await goHash(page, "./#workshop");
  await page.click('#ws-lib-list li[data-bin="2x1"]');
  await expect(page.locator("#lib-state")).toHaveText("Same as v1.");

  // Nothing edited: the form takes the new height instead of calling its old one a change.
  await goHash(page, "./#planner");
  await setHeight(page, 45);
  await goHash(page, "./#workshop");
  await expect(page.locator("#ws-chip")).toContainText("45 mm");
  await expect(page.locator("#lib-state")).toHaveText("Same as v1.");

  // Guided step 3: an untouched draft follows too, so Next has nothing to ask about.
  await goHash(page, "./#guided/bins");
  await expect(page.locator(".gb-bin figcaption")).toContainText("45 mm");
  await goHash(page, "./#planner");
  await setHeight(page, 50);
  await goHash(page, "./#guided/bins");
  await expect(page.locator(".gb-bin figcaption")).toContainText("50 mm");
  await page.click("#guided-next");
  await expect(page).toHaveURL(/#guided\/export$/);
  await expect(page.locator("#gl-save")).toHaveCount(0);
});
