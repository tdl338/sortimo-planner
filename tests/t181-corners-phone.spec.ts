// T181: on a phone / coarse pointer each corner grip has a big enough (44 px, capped by the bin) hidden target,
// and a finger drag on it resizes both edges.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, "the coarse-pointer targets are for phones; the mouse grips are in resize.spec.ts");
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
  await page.click('[data-add-case="320"]');
});

const spec = (page: Page) => page.evaluate(() => { const s = (window as any).sortimo.store.project.cases[0].placements[0].bin.spec; return [s.footprintX, s.footprintY]; });

test("phone: corner targets are at least 40 px on a 3 x 3 bin, and a finger drag on one resizes both edges", async ({ page }) => {
  await page.click('#size-palette [data-size="3x3"]');
  const hits = page.locator(".rzc-hit");
  await expect(hits).toHaveCount(4);
  for (let i = 0; i < 4; i++) { const b = (await hits.nth(i).boundingBox())!; expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(40); }
  // A finger drag, as pointer events on the right-back corner target.
  await page.locator('#grid').scrollIntoViewIfNeeded();
  const b = (await page.locator('.rzc-hit[data-edge="right"][data-edge2="back"]').boundingBox())!;
  const cell = await page.evaluate(() => (document.querySelector("#grid") as unknown as SVGSVGElement).getScreenCTM()!.a * 52);
  const x0 = b.x + b.width / 2, y0 = b.y + b.height / 2;
  await page.evaluate(([x, y, c]) => {
    const t = document.elementFromPoint(x, y)!, svg = document.querySelector("#grid")!;
    const fire = (el: Element, type: string, px: number, py: number) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: px, clientY: py, pointerId: 7, pointerType: "touch", isPrimary: true, buttons: 1 }));
    fire(t, "pointerdown", x, y);
    for (let k = 1; k <= 6; k++) fire(svg, "pointermove", x + (c * 1.1 * k) / 6, y - (c * 1.1 * k) / 6);
    fire(svg, "pointerup", x + c * 1.1, y - c * 1.1);
  }, [x0, y0, cell]);
  expect(await spec(page)).toEqual([4, 4]);
});
