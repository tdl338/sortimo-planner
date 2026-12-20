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
  await page.click("#save-open");
  await page.click("#sv-go");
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
  await page.click("#save-open");
  await page.fill("#ver-note", "bigger screws");
  await page.click("#sv-go");
  await expect(page.locator("#upd-text")).toContainText("2 placed copies use an older version of Screws");
  await page.click("#upd-no");
  let p = await project(page);
  expect(p.library[0]!.versions.map((v) => [v.n, v.note ?? null])).toEqual([[1, null], [2, "bigger screws"]]);
  expect(p.cases[0]!.placements.map((q) => q.version)).toEqual([1, 1]);

  // Save v3 and this time update the placed bins.
  await page.fill('input[name="labelText"]', "M5");
  await page.click("#save-open");
  await page.click("#sv-go");
  await page.click("#upd-yes-all");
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
  // The tag is only drawn where the grid is at least 0.9 px/mm (planner.ts); a phone-width column is below that,
  // so there the header count and the version chip below carry the news.
  const ppm = await page.evaluate(() => {
    const svg = document.querySelector<SVGSVGElement>("#grid")!;
    return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
  });
  if (ppm >= 0.9) await expect(page.locator("#grid g.bin").first().locator("g.outdated")).toContainText("v1 · v3 available");
  else await expect(page.locator("#grid g.outdated")).toHaveCount(0);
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

test("update dialog lists each copy by case with place and fit; only checked copies update (VR-02)", async ({ page }) => {
  await page.fill("#bin-name", "Screws");
  await page.click("#save-open");
  await page.click("#sv-go");
  // Three copies of v1 in two cases: a 320, and a 330 where 95 mm fits.
  await page.evaluate(() => {
    const s = (window as unknown as { sortimo: { store: { project: { library: { id: string }[] }; update: (f: (p: Proj & { library: { id: string }[]; cases: unknown[] }) => void) => void } } }).sortimo.store;
    const id = s.project.library[0]!.id;
    s.update((pr) => {
      pr.cases = [
        { id: "ca", kind: "320", placements: [{ binId: id, version: 1, x: 2, y: 3, rot: 0 }, { binId: id, version: 1, x: 5, y: 1, rot: 90 }] },
        { id: "cb", kind: "330", placements: [{ binId: id, version: 1, x: 0, y: 0, rot: 0 }] },
      ] as never;
    });
  });
  await page.fill('input[name="footprintX"]', "2");
  await page.locator(".seg label", { hasText: "H95" }).click();
  await page.click("#save-open");
  await page.click("#sv-go");

  const dlg = page.locator("#upd-dialog");
  await expect(dlg).toBeVisible();
  await expect(page.locator("#upd-text")).toContainText("3 placed copies use an older version of Screws");
  const copies = page.locator(".upd-copy");
  await expect(copies).toHaveCount(3);
  await expect(page.locator(".upd-case legend")).toHaveText(["320 #1 · T-BOXX 320", "330 #1 · T-BOXX 330"]);
  await expect(copies.nth(0)).toContainText("row 4, cols 3\u20134");
  await expect(copies.nth(0).locator(".chip")).toHaveText("too tall here");
  await expect(copies.nth(1)).toContainText("rows 2\u20133, col 6");
  await expect(copies.nth(2)).toContainText("row 1, cols 1\u20132");
  await expect(copies.nth(2).locator(".chip")).toHaveText("fits \u00b7 max 95.5");

  // Select none / all drive the count and the button.
  await page.click("#upd-none");
  await expect(page.locator("#upd-yes")).toHaveText("Update selected (0)");
  await expect(page.locator("#upd-yes")).toBeDisabled();
  await page.click("#upd-all");
  await expect(page.locator("#upd-yes")).toHaveText("Update selected (3)");

  // Only the 330 copy checked: only it moves to v2.
  await page.click("#upd-none");
  await copies.nth(2).locator("input").check();
  await expect(page.locator("#upd-yes")).toHaveText("Update selected (1)");
  await page.click("#upd-yes");
  await expect(dlg).toBeHidden();
  const versions = async () => (await project(page)).cases.map((c) => c.placements.map((q) => q.version));
  await expect.poll(versions).toEqual([[1, 1], [2]]);

  // Save v3: the two left on v1 and the one on v2 are all behind; Keep all changes nothing.
  await page.fill('input[name="labelText"]', "M5");
  await page.click("#save-open");
  await page.click("#sv-go");
  await expect(page.locator(".upd-copy")).toHaveCount(3);
  await page.click("#upd-no");
  await expect(page.locator("#upd-dialog")).toBeHidden();
  await expect.poll(versions).toEqual([[1, 1], [2]]);

  // Update all ignores the boxes.
  await page.fill('input[name="labelText"]', "M6");
  await page.click("#save-open");
  await page.click("#sv-go");
  await page.click("#upd-none");
  await page.click("#upd-yes-all");
  await expect.poll(versions).toEqual([[4, 4], [4]]);
});
