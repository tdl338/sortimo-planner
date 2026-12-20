import { test, expect, type Page } from "@playwright/test";

type Proj = { library: { name: string; versions: { n: number; note?: string; spec: { labelText: string } }[] }[]; cases: { placements: { version: number }[] }[] };
const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: Proj } } }).sortimo.store.project);

test.beforeEach(async ({ page }) => {
  await page.goto("./#workshop");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("save bin, place it twice, save v2, update popup (W-01, W-02)", async ({ page }) => {
  await page.fill('input[name="labelText"]', "M3");
  await page.fill("#bin-name", "Screws");
  await page.click("#save-new");
  await expect(page.locator("#lib-state")).toHaveText("Same as v1.");

  await page.click('button[data-tab="planner"]');
  await page.click('[data-add-case="320"]');
  await page.click("[data-place]");
  await page.click("[data-place]");
  await expect(page.locator("#grid g.bin")).toHaveCount(2);

  // Edit from the planner, change the label, save v2 and keep the old ones placed.
  await page.click("[data-edit]");
  await expect(page.locator("#bin-name")).toHaveValue("Screws");
  await page.fill('input[name="labelText"]', "M4");
  await expect(page.locator("#lib-state")).toHaveText("Changed from v1, not saved.");
  await page.fill("#ver-note", "bigger screws");
  await page.click("#save-ver");
  await expect(page.locator("#upd-text")).toContainText("2 placed bins use an older version of Screws");
  await page.click("#upd-no");
  let p = await project(page);
  expect(p.library[0]!.versions.map((v) => [v.n, v.note ?? null])).toEqual([[1, null], [2, "bigger screws"]]);
  expect(p.cases[0]!.placements.map((q) => q.version)).toEqual([1, 1]);

  // Save v3 and this time update the placed bins.
  await page.fill('input[name="labelText"]', "M5");
  await page.click("#save-ver");
  await page.click("#upd-yes");
  await expect.poll(async () => (await project(page)).cases[0]!.placements.map((q) => q.version)).toEqual([3, 3]);

  // Older version can be opened again.
  await page.selectOption("#ver-pick", "1");
  await expect(page.locator('input[name="labelText"]')).toHaveValue("M3");
  await expect(page.locator("#lib-state")).toHaveText("Showing v1 of 3.");

  // Planner offers per-bin update when a placement is behind.
  await page.click('button[data-tab="planner"]');
  await page.evaluate(() => {
    const s = (window as unknown as { sortimo: { store: { update: (f: (p: Proj) => void) => void } } }).sortimo.store;
    s.update((pr) => { pr.cases[0]!.placements[0]!.version = 1; });
  });
  // PL-08: the outdated copy carries a tag and the header counts it.
  await expect(page.locator("#grid g.bin").first().locator("g.outdated")).toContainText("v1 · v3 available");
  await expect(page.locator("#board-title")).toContainText("1 bin has a newer version");
  await page.locator("#grid g.bin").first().click();
  // PL-07: version chip, history with where each version is used.
  await expect(page.locator("#ver-chip")).toHaveText("v1 · v3 available");
  await page.click("#ver-hist summary");
  await expect(page.locator("#ver-hist li")).toHaveCount(3);
  await expect(page.locator("#ver-hist li.cur")).toContainText("v1");
  await page.click("#upd");
  await expect(page.locator("#grid g.outdated")).toHaveCount(0);
  await expect.poll(async () => (await project(page)).cases[0]!.placements[0]!.version).toBe(3);
});
