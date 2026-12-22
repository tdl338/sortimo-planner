import { test, expect, type Page, openLabels } from "./base";
import { reloadFresh, goHash, showLibrary } from "./reload";

type Proj = { library: { name: string; versions: { n: number; note?: string; spec: { labelText: string } }[] }[]; cases: { placements: { version: number }[] }[] };
const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: Proj } } }).sortimo.store.project);

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#workshop");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("save bin, place it twice, save v2, update popup (W-01, W-02)", async ({ page }) => {
  await openLabels(page);
  await page.fill('input[name="labelText"]', "M3");
  await page.fill("#bin-name", "Screws");
  await page.click("#save-open");
  await page.click("#sv-go");
  await expect(page.locator("#lib-state")).toHaveText("Same as v1.");

  await page.click('button[data-tab="planner"]');
  await page.click('[data-add-case="320"]');
  await page.click("[data-place]");
  await showLibrary(page);
  await page.click("[data-place]");
  await expect(page.locator("#grid g.bin")).toHaveCount(2);

  // Edit from the planner, change the label, save v2 and keep the old ones placed.
  await showLibrary(page);
  await page.click("[data-edit]");
  await expect(page.locator("#bin-name")).toHaveValue("Screws");
  await openLabels(page);
  await page.fill('input[name="labelText"]', "M4");
  await expect(page.locator("#lib-state")).toHaveText("Changed from v1, not saved.");
  await page.click("#save-open");
  await page.fill("#ver-note", "bigger screws");
  await page.click("#sv-go");
  await expect(page.locator("#upd-text")).toContainText("2 placed copies use an older version of Screws");
  await page.click("#upd-no");
  let p = await project(page);
  expect(p.library[0]!.versions.map((v) => [v.n, v.note ?? null])).toEqual([[1, null], [2, "bigger screws"]]);
  expect(p.cases[0]!.placements.map((q) => q.ref?.version)).toEqual([1, 1]);

  // Save v3 and this time update the placed bins.
  await openLabels(page);
  await page.fill('input[name="labelText"]', "M5");
  await page.click("#save-open");
  await page.click("#sv-go");
  await page.click("#upd-yes-all");
  await expect.poll(async () => (await project(page)).cases[0]!.placements.map((q) => q.ref?.version)).toEqual([3, 3]);

  // Older version can be opened again.
  await page.selectOption("#ver-pick", "1");
  await expect(page.locator('input[name="labelText"]')).toHaveValue("M3");
  await expect(page.locator("#lib-state")).toHaveText("Showing v1 of 3.");

  // Planner offers per-bin update when a placement is behind.
  await page.click('button[data-tab="planner"]');
  await page.evaluate(() => {
    const s = (window as unknown as { sortimo: { store: { update: (f: (p: Proj) => void) => void } } }).sortimo.store;
    s.update((pr) => { pr.cases[0]!.placements[0]!.ref!.version = 1; });
  });
  // PL-08: the outdated copy carries a tag and the header counts it.
  // The tag is only drawn where the grid is at least 0.9 px/mm (planner.ts); a phone-width column is below that,
  // so there the header count and the version chip below carry the news.
  const ppm = await page.evaluate(() => {
    const svg = document.querySelector<SVGSVGElement>("#grid")!;
    return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
  });
  if (ppm >= 0.9) {
    const first = page.locator("#grid g.bin").first();
    await expect(first.locator("g.outdated")).toContainText("v1 · v3 available");
    // J-01: light text on the dark pill.
    await expect(first.locator("g.outdated text")).toHaveCSS("fill", "rgb(255, 255, 255)");
    // I-18: a dark tag at the bottom left of the bin, clear of the label band.
    const [tag, hit, band] = await first.evaluate((g) => {
      const box = (el: Element | null) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, b: r.bottom, r: r.right }; };
      return [box(g.querySelector("g.outdated rect")), box(g.querySelector("rect.hit")), box(g.querySelector("rect[clip-path]"))];
    });
    expect(tag!.b).toBeLessThanOrEqual(hit!.b);
    expect(tag!.b).toBeGreaterThan((hit!.y + hit!.b) / 2);
    expect(tag!.r).toBeLessThanOrEqual(hit!.r); // inside the bin: a 1 x 1 gets the short "v1 → v3"
    expect(tag!.x - hit!.x).toBeLessThan(12);
    if (band) expect(tag!.b <= band.y + 0.5 || tag!.y >= band.b - 0.5 || tag!.x >= band.r - 0.5 || tag!.r <= band.x + 0.5).toBe(true);
  } else await expect(page.locator("#grid g.outdated")).toHaveCount(0);
  await expect(page.locator("#board-title")).toContainText("1 bin has a newer version");
  await page.locator("#grid g.bin").first().click();
  // PL-07: version chip, history with where each version is used.
  await expect(page.locator("#ver-chip")).toHaveText("linked · v1 · v3 available"); // O-06a
  // I-18: History is open, with where-used chips.
  await expect(page.locator("#ver-hist")).toHaveAttribute("open", "");
  await expect(page.locator("#ver-hist li")).toHaveCount(3);
  await expect(page.locator("#ver-hist li.cur")).toContainText("v1");
  await expect(page.locator("#ver-hist li.cur .chip.use.this")).toHaveText("this bin");
  await expect(page.locator("#ver-hist li").first().locator(".chip.use")).toHaveText(/^in /);
  await expect(page.locator("#ver-hist li").nth(1).locator(".chip.use")).toHaveCount(0);
  // On a phone the grid redraws once as the bin panel opens; take the picture once it settles.
  await expect(async () => { await page.locator("#grid g.bin").first().screenshot({ path: "test-results/library-outdated-tag.png", timeout: 2000 }); }).toPass({ timeout: 10000 });
  await page.click("#upd");
  await expect(page.locator("#grid g.outdated")).toHaveCount(0);
  await expect.poll(async () => (await project(page)).cases[0]!.placements[0]!.ref?.version).toBe(3);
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
  await expect(copies.nth(0)).toContainText("C, 3\u20134");
  await expect(copies.nth(0).locator(".chip")).toHaveText("too tall here");
  await expect(copies.nth(1)).toContainText("D\u2013E, 6");
  await expect(copies.nth(2)).toContainText("F, 1\u20132");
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
  const versions = async () => (await project(page)).cases.map((c) => c.placements.map((q) => q.ref?.version));
  await expect.poll(versions).toEqual([[1, 1], [2]]);

  // Save v3: the two left on v1 and the one on v2 are all behind; Keep all changes nothing.
  await openLabels(page);
  await page.fill('input[name="labelText"]', "M5");
  await page.click("#save-open");
  await page.click("#sv-go");
  await expect(page.locator(".upd-copy")).toHaveCount(3);
  const shown = await dlg.elementHandle();
  await page.click("#upd-no");
  // The Workshop redraws once the dialog's close event has run, a frame later: typing before that can be lost.
  await page.waitForFunction((d) => !d!.isConnected, shown);
  await expect.poll(versions).toEqual([[1, 1], [2]]);

  // Update all ignores the boxes.
  await openLabels(page);
  await page.fill('input[name="labelText"]', "M6");
  await page.click("#save-open");
  await page.click("#sv-go");
  await page.click("#upd-none");
  await page.click("#upd-yes-all");
  await expect.poll(versions).toEqual([[4, 4], [4]]);
});
