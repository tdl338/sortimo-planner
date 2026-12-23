// T259 (A72): a half-size bin (0.5 / 1.5 / 2.5 across) moves in half-cell steps on its half axis when dragged in Plan.
// Under the node rule (PL-01) a half-size bin lands its full cells on whole node lines, so as placed it sits on whole
// cells and turned 180° (strip on the other side) on half cells. The drag takes the nearest landing over both turns.
// Real page.mouse drags, so pointer events and the pointer-to-cell conversion are the real ones (desktop projects only).
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

type Pl = { x: number; y: number; rot: number };
type P = { cases: { placements: Pl[] }[] };
const placements = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: P } } }).sortimo.store.project.cases[0]!.placements);

test.skip(({ isMobile }) => !!isMobile, "desktop mouse drags (phone work is on hold)");

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1150 }); // the whole case on screen for the mouse
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
  await page.click('[data-add-case="320"]');
});

/** A library of loose bins by size; placements at [size index, x, y, rot]. */
const setup = (page: Page, sizes: [number, number][], at: [number, number, number, number][]) => page.evaluate(([sizes, at]) => {
  const D = (window as any).sortimo.DEFAULT_BIN; // eslint-disable-line @typescript-eslint/no-explicit-any
  (window as any).sortimo.store.update((pr: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    pr.library = (sizes as [number, number][]).map(([x, y], i) => ({ id: `b${i}`, name: `B${i}`, versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { ...D, footprintX: x, footprintY: y } }] }));
    pr.cases[0].placements = (at as [number, number, number, number][]).map(([i, x, y, rot]) => ({ binId: `b${i}`, version: 1, x, y, rot }));
  });
}, [sizes, at] as const);

/** Pixels per cell of the drawn case (the svg is 444 mm wide in its viewBox; a cell is 52 mm). */
const cellPx = (page: Page) => page.evaluate(() => (document.querySelector("#grid")!.getBoundingClientRect().width / 444) * 52);

/** Real mouse drag of bin n from its center by (dx, dy) cells (dy up = +y, as the plan is drawn), then release. */
async function dragBy(page: Page, n: number, dx: number, dy: number, hold = false) {
  const cell = await cellPx(page), bin = page.locator("#grid g.bin").nth(n);
  const b = (await bin.boundingBox())!, cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 3, cy, { steps: 2 });
  await page.mouse.move(cx + dx * cell, cy - dy * cell, { steps: 8 });
  if (!hold) await page.mouse.up();
}

for (const w of [0.5, 1.5, 2.5]) {
  test(`a ${w} x 2 bin moves in half cells across x (A72)`, async ({ page }) => {
    await setup(page, [[w, 2]], [[0, 2, 2, 0]]);
    await dragBy(page, 0, 0.5, 0);
    expect((await placements(page))[0]).toMatchObject({ x: 2.5, y: 2, rot: 180 }); // half a cell right: the strip flips to the left
    await dragBy(page, 0, 0.5, 0);
    expect((await placements(page))[0]).toMatchObject({ x: 3, y: 2, rot: 0 }); // a whole cell in total: back on a whole cell, as first turned
    await dragBy(page, 0, -1.5, 0);
    expect((await placements(page))[0]).toMatchObject({ x: 1.5, y: 2, rot: 180 });
    await dragBy(page, 0, 0, 1); // the other axis (whole cells) still moves in whole cells and keeps the turn
    expect((await placements(page))[0]).toMatchObject({ x: 1.5, y: 3, rot: 180 });
    await expect(page.locator("#layout-issues")).toContainText("No problems");
  });

  test(`a 2 x ${w} bin moves in half cells across y (A72)`, async ({ page }) => {
    await setup(page, [[2, w]], [[0, 2, 2, 0]]);
    await dragBy(page, 0, 0, 0.5);
    expect((await placements(page))[0]).toMatchObject({ x: 2, y: 2.5, rot: 180 });
    await dragBy(page, 0, 0, 0.5);
    expect((await placements(page))[0]).toMatchObject({ x: 2, y: 3, rot: 0 });
    await dragBy(page, 0, 0, -1.5);
    expect((await placements(page))[0]).toMatchObject({ x: 2, y: 1.5, rot: 180 });
    await dragBy(page, 0, 1, 0);
    expect((await placements(page))[0]).toMatchObject({ x: 3, y: 1.5, rot: 180 });
    await expect(page.locator("#layout-issues")).toContainText("No problems");
  });
}

test("a 1.5 x 1.5 bin moves in half cells on both axes at once (A72)", async ({ page }) => {
  await setup(page, [[1.5, 1.5]], [[0, 2, 2, 0]]);
  await dragBy(page, 0, 0.5, 0.5);
  expect((await placements(page))[0]).toMatchObject({ x: 2.5, y: 2.5, rot: 180 });
});

test("a full-cell bin never flips and a half-size bin still keeps its fit and overlap checks (A72)", async ({ page }) => {
  await setup(page, [[2, 2], [1.5, 2]], [[0, 0, 0, 0], [1, 4, 0, 0]]);
  await dragBy(page, 0, 0, 0.5); // a 2 x 2 has no half step: it stays on whole cells, turn unchanged
  expect((await placements(page))[0]).toMatchObject({ rot: 0 });
  expect(Number.isInteger((await placements(page))[0]!.x) && Number.isInteger((await placements(page))[0]!.y)).toBe(true);

  // Fit: dragged far past the right edge the half bin stops at the last landing inside the 8-wide case (7 + 1 strip flipped: x 6.5).
  await dragBy(page, 1, 3.5, 0);
  expect((await placements(page))[1]).toMatchObject({ x: 6.5, y: 0, rot: 180 });
  await expect(page.locator("#layout-issues")).toContainText("No problems");

  // Overlap: half a cell onto its neighbor shows red while held and goes back on release.
  await setup(page, [[2, 2], [1.5, 2]], [[0, 0, 0, 0], [1, 2.0, 0, 0]]);
  await dragBy(page, 1, -0.5, 0, true);
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(1);
  await page.mouse.up();
  expect((await placements(page))[1]).toMatchObject({ x: 2, y: 0, rot: 0 });
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(0);
});
