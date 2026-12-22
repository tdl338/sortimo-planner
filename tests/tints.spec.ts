import { test, expect } from "./base";
import { reloadFresh, goHash, addTypes, placeType } from "./reload";

type Lib = { library: { versions: { bin: { name: string; tint?: string } }[] }[] };
const lib = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as unknown as { sortimo: { store: { project: Lib } } }).sortimo.store.project.library.map((b) => b.versions[b.versions.length - 1]!.bin));

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("rename and tint a bin in the Selected panel; tint shows on plan, card and export row (PL-06)", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await addTypes(page, [[2, 1]]); // O-03: a linked bin's name and color belong to its type
  await placeType(page, "2x1");
  await page.locator("#grid g.bin").first().click();
  const before = (await lib(page))[0]!;
  await page.fill("#sel-name", "Screws");
  await page.press("#sel-name", "Enter");
  await expect.poll(async () => (await lib(page))[0]!.name).toBe("Screws");
  // Renaming keeps the color it had.
  expect((await lib(page))[0]!.tint).toBeTruthy();
  const keep = (await lib(page))[0]!.tint;
  expect(before.tint ?? keep).toBe(keep);

  await page.locator("#grid g.bin").first().click();
  await page.click('#sel [data-tint="purple"]');
  await expect.poll(async () => (await lib(page))[0]!.tint).toBe("purple");
  // Plan body and thumbnail use the purple fill.
  await expect(page.locator('#grid g.bin path[fill="#EEDDF6"]').first()).toBeAttached();
  await expect(page.locator('#lib-list svg.thumb path[fill="#EEDDF6"]').first()).toBeAttached();
  await page.click('button[data-tab="export"]');
  await expect(page.locator("tr[data-row] .swatch").first()).toHaveAttribute("style", /#EEDDF6/i);
});
