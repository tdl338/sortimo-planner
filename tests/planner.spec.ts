import { test, expect, type Page } from "@playwright/test";

type P = { cases: { kind: string; placements: { x: number; y: number; rot: number }[]; lidSpots?: (string | null)[] }[] };
const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: P } } }).sortimo.store.project);

test.beforeEach(async ({ page }) => {
  await page.goto("./#planner");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("place, drag, rotate, overlap check, lid spots", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  await page.click('[data-place]');
  let p = await project(page);
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y])).toEqual([[0, 0], [2, 0]]);
  await expect(page.locator("#layout-issues")).toContainText("No problems");

  // Drag the second bin one cell left onto the first: overlap is flagged.
  const bin = page.locator("#grid g.bin").nth(1);
  const box = (await bin.boundingBox())!;
  const cell = box.width / 2;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - cell * 1.5, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  p = await project(page);
  expect(p.cases[0]!.placements[1]).toMatchObject({ x: 0.5, y: 0 });
  await expect(page.locator("#layout-issues")).toContainText("overlaps");
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(1);

  // Arrow keys move in half cells; R rotates.
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("r");
  p = await project(page);
  expect(p.cases[0]!.placements[1]).toMatchObject({ x: 2, y: 0, rot: 90 });
  await expect(page.locator("#layout-issues")).toContainText("No problems");

  // 120 with a rotated 1 x 1.5 bin in the half column, hooked on the 320 lid.
  await page.click('[data-add-case="120"]');
  await page.fill('#quick-add input[name="x"]', "1");
  await page.fill('#quick-add input[name="y"]', "1.5");
  await page.click("#quick-add button");
  await page.keyboard.press("r");
  await page.locator("#grid").focus();
  await page.keyboard.press("r");
  await page.click(".case-item >> nth=0");
  await page.selectOption('[data-lid="0"]', { label: "120 #1" });
  p = await project(page);
  expect(p.cases[0]!.lidSpots?.[0]).toBeTruthy();
  expect(p.cases[1]!.kind).toBe("120");
  await page.screenshot({ path: "test-results/planner.png", fullPage: true });

  // Survives a reload (autosave).
  await page.waitForTimeout(400);
  await page.reload();
  p = await project(page);
  expect(p.cases).toHaveLength(2);
});

test("320 is landscape 8 x 6 with the handle on the bottom long edge (A15, Q35)", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await expect(page.locator("#board-title")).toContainText("8 x 6 cells");
  await expect(page.locator("#board-title")).toContainText("handle at the bottom");
  const grid = (await page.locator("#grid rect.case").boundingBox())!;
  expect(grid.width).toBeGreaterThan(grid.height);
  expect(grid.width / grid.height).toBeCloseTo(8 / 6, 2);
  const handle = (await page.locator("#grid .handle").boundingBox())!;
  expect(handle.y).toBeGreaterThanOrEqual(grid.y + grid.height - 1); // below the case: the front, bottom long edge
  expect(handle.x + handle.width / 2).toBeCloseTo(grid.x + grid.width / 2, 0); // centered
  expect(handle.width).toBeLessThan(grid.width); // a handle, not the whole edge

  // Four 4 x 3 bins fill it exactly: 8 across, 6 deep.
  await page.fill('#quick-add input[name="x"]', "4");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  for (let i = 0; i < 3; i++) await page.click("[data-place]");
  const p = await project(page);
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y])).toEqual([[0, 0], [4, 0], [0, 3], [4, 3]]);
  await expect(page.locator("#layout-issues")).toContainText("No problems");
  await page.screenshot({ path: "test-results/planner-landscape.png", fullPage: true });

  // A 330 is the same; a 120 has no handle and stays upright 3.5 x 5.
  await page.click('[data-add-case="330"]');
  await expect(page.locator("#board-title")).toContainText("8 x 6 cells");
  await expect(page.locator("#grid .handle")).toHaveCount(1);
  await page.click('[data-add-case="120"]');
  await expect(page.locator("#board-title")).toContainText("3.5 x 5 cells");
  await expect(page.locator("#grid .handle")).toHaveCount(0);
});
