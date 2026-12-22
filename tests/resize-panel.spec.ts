// O-04b: the Selected panel's − / + for Across and Front to back, the keyboard way to resize.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

const first = (page: Page) => page.evaluate(() => { const q = (window as any).sortimo.store.project.cases[0].placements[0]; return [q.bin!.spec.footprintX, q.bin!.spec.footprintY, q.x, q.y]; });

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
  await page.click('[data-add-case="320"]');
});

test("− / + step the size; + grows right first, else left; off with the reason when a neighbor is next to it", async ({ page }) => {
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    const spec = (x: number, y: number) => ({ ...(window as any).sortimo.DEFAULT_BIN, footprintX: x, footprintY: y });
    p.cases[0].placements.push({ id: "a", spec: spec(2, 2), name: "Screws", x: 2, y: 2, rot: 0 }, { id: "f", spec: spec(4, 6), name: "Ferrules", x: 4, y: 0, rot: 0 });
  }));
  await page.locator("#grid g.bin").nth(0).click();
  await expect(page.locator("#sz-x")).toHaveText("2");
  const plusX = page.getByRole("button", { name: "Across: bigger" });
  await plusX.click(); // right is blocked by Ferrules: grows left
  expect(await first(page)).toEqual([3, 2, 1, 2]);
  await expect(page.locator("#sz-x")).toHaveText("3");
  await plusX.click();
  expect(await first(page)).toEqual([4, 2, 0, 2]);
  await expect(plusX).toBeDisabled();
  await expect(page.locator("#sz-why-x")).toHaveText("No room across: Ferrules is next to it.");
  await page.getByRole("button", { name: "Front to back: bigger" }).click(); // toward the handle first
  expect(await first(page)).toEqual([4, 3, 0, 1]);
  await page.getByRole("button", { name: "Across: smaller" }).click();
  expect(await first(page)).toEqual([3, 3, 0, 1]);
});
