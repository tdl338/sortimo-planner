// A29: a bin too tall for the open case says "too tall" (not "fits here"), Place refuses it, guided step 2 leaves it out.
import { expect, test, type Page } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";

/** Library: two 1 x 1 bins of normal height, one H95 and one 100 mm; cases c320 (holding "low"), c330, c120. */
const seed = (page: Page) => page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
  const base = { footprintX: 1, footprintY: 1, height: "H63", zonesX: "1", zonesY: "1", dividerHeight: 100, label: true,
    labelEdge: "back", labelTextFacing: "auto", labelHeight: 10, labelText: "", textSize: 8, magnets: true, scoopFront: false,
    scoopBack: false, scoopLeft: false, scoopRight: false, scoopRadius: 15, stackingLip: false, lipHeight: 2.5 };
  p.library = [["low", "H63"], ["spare", "H63"], ["mid", "H95"], ["huge", 100]].map(([id, height]) =>
    ({ id, name: id, versions: [{ n: 1, spec: { ...base, height }, createdAt: "2026-01-01T00:00:00Z" }] }));
  p.cases = [{ id: "c320", kind: "320", placements: [{ binId: "low", version: 1, x: 0, y: 0, rot: 0 }] },
    { id: "c330", kind: "330", placements: [] }, { id: "c120", kind: "120", placements: [] }];
}));
const placed = (page: Page) => page.evaluate(() => (window as any).sortimo.store.project.cases.map((c: any) => c.placements.length));

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("library chip says too tall on a 320, 330 and 120; Place refuses with the Checks sentence", async ({ page }) => {
  await seed(page);
  const card = (id: string) => page.locator(`#lib-list li.lib-card[data-bin="${id}"]`);
  const chip = (id: string) => card(id).locator(".chip:not(.ver)");
  for (const [kind, mid] of [["320", "too tall"], ["330", "fits here"], ["120", "too tall"]] as const) {
    await page.click(`[data-case="c${kind}"]`);
    await expect(chip("low")).toHaveText("fits here");
    await expect(chip("mid")).toHaveText(mid);
    await expect(chip("huge")).toHaveText("too tall");
    await expect(chip("huge")).toHaveClass(/\bbad\b/);
  }
  await page.click('[data-case="c320"]');
  await card("mid").hover(); // Place shows on hover
  await card("mid").locator("[data-place]").click();
  await expect(page.locator("#place-note")).toHaveText("mid is 95.5 mm tall; the T-BOXX 320 takes 63.5 mm.");
  expect(await placed(page)).toEqual([1, 0, 0]);
});

test("guided step 2 leaves a too-tall bin out of the swap list and the library cards", async ({ page }) => {
  await seed(page);
  await goHash(page, "#guided/layout");
  const g = page.locator("#guided");
  await g.locator('[data-gl-case="c320"]').click();
  await expect(g.locator('li.lib-card[data-bin="spare"]')).toBeVisible();
  await expect(g.locator('li.lib-card[data-bin="mid"]')).toBeHidden();
  await g.locator("g.bin").first().click();
  await expect(g.locator('[data-swap-bin="spare"]')).toBeVisible(); // control: same footprint, normal height
  await expect(g.locator('[data-swap-bin="mid"]')).toHaveCount(0);
  await expect(g.locator('[data-swap-bin="huge"]')).toHaveCount(0);
});

test("dragging a too-tall library card onto the case shows a red 'Too tall' ghost and places nothing", async ({ page, isMobile }) => {
  test.skip(isMobile, "HTML5 drag and drop is a desktop path");
  await seed(page);
  await page.click('[data-case="c320"]');
  const g = (await page.locator("#grid").boundingBox())!, x = g.x + g.width * 0.7, y = g.y + g.height * 0.5;
  await page.evaluate(([x, y]) => {
    const dt = new DataTransfer(), s = document.querySelector('#lib-list li.lib-card[data-bin="huge"]')!, t = document.elementFromPoint(x!, y!)!;
    s.dispatchEvent(new DragEvent("dragstart", { bubbles: true, cancelable: true, dataTransfer: dt }));
    t.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt, clientX: x, clientY: y }));
    Object.assign(window, { __d: { dt, s, t, x, y } });
  }, [x, y]);
  await expect(page.locator("#drop-ghost.blocked")).toContainText("Too tall for this case");
  await page.evaluate(() => { const { dt, s, t, x, y } = (window as any).__d; t.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt, clientX: x, clientY: y })); s.dispatchEvent(new DragEvent("dragend", { bubbles: true, dataTransfer: dt })); });
  await expect(page.locator("#place-note")).toContainText("huge is 100 mm tall");
  expect(await placed(page)).toEqual([1, 0, 0]);
});
