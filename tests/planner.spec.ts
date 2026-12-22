import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, showLibrary } from "./reload";

type P = { cases: { kind: string; placements: { x: number; y: number; rot: number }[]; lidSpots?: (string | null)[] }[] };
const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: P } } }).sortimo.store.project);

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  // The engine badge changes the header height when it finishes loading; wait for it so the grid does not shift under a drag.
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
});

test("place, drag, rotate, overlap check, lid spots", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  await page.click("#quick-add button"); // O-03: each one places a loose 2 x 3
  let p = await project(page);
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y])).toEqual([[0, 0], [2, 0]]);
  await expect(page.locator("#layout-issues")).toContainText("No problems");

  // Drag the second bin about a cell left onto the first: it snaps to the floor nodes (PL-01) while dragging and the
  // overlap shows red, but on release the bin goes back (I-01: a drag never leaves an overlap).
  const bin = page.locator("#grid g.bin").nth(1);
  await bin.scrollIntoViewIfNeeded(); // on a phone the page scrolls down to the place button, leaving the grid above the fold
  const box = (await bin.boundingBox())!;
  const cell = box.width / 2;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - cell * 1.2, box.y + box.height / 2, { steps: 5 });
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(1);
  await page.mouse.up();
  p = await project(page);
  expect(p.cases[0]!.placements[1]).toMatchObject({ x: 2, y: 0 });
  await expect(page.locator("#sel-place")).toHaveText("rows D\u2013F, columns 3\u20134"); // I-04: the plan's own labels (rows from the hinge)
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(0);

  // Arrow keys move one node pitch (a whole cell, PL-01); R rotates.
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("r");
  p = await project(page);
  expect(p.cases[0]!.placements[1]).toMatchObject({ x: 3, y: 0, rot: 90 });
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
  await page.click('#lid .cd-spot[data-spot="0"]'); await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();
  p = await project(page);
  expect(p.cases[0]!.lidSpots?.[0]).toBeTruthy();
  expect(p.cases[1]!.kind).toBe("120");
  await page.screenshot({ path: "test-results/planner.png", fullPage: true });

  // Survives a reload (autosave).
  await page.waitForTimeout(400);
  await reloadFresh(page);
  p = await project(page);
  expect(p.cases).toHaveLength(2);
});

test("320 is landscape 8 x 6 with the handle on the bottom long edge (A15, Q35)", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await expect(page.locator("#board-title")).toContainText("8 × 6 ·") /* L-16: "8 × 6 · H63", no "cells" */;
  await expect(page.locator("#cap-handle")).toHaveText(/handle side/i); // K-21: captions, not title words
  await expect(page.locator("#board-title")).toContainText("H63");
  await expect(page.locator("#fill")).toHaveText(/ of 48 cells filled$/);
  await expect(page.locator("#legend")).toContainText("label bar");
  // The shell is the real 444 x 358 outline; the handle sits inside it, in the bottom (handle side) margin, below the floor well (T42).
  const grid = (await page.locator("#grid rect.case").boundingBox())!;
  expect(grid.width).toBeGreaterThan(grid.height);
  expect(grid.width / grid.height).toBeCloseTo(444 / 358, 2);
  const well = (await page.locator("#grid .cd-well rect").first().boundingBox())!;
  const handle = (await page.locator("#grid .handle").boundingBox())!;
  expect(handle.y).toBeGreaterThanOrEqual(well.y + well.height - 1); // below the well, on the handle side
  expect(handle.y + handle.height).toBeLessThanOrEqual(grid.y + grid.height + 1); // still inside the shell
  expect(handle.x + handle.width / 2).toBeCloseTo(grid.x + grid.width / 2, 0); // centered
  expect(handle.width / grid.width).toBeCloseTo(180 / 444, 2); // a handle, not the whole edge

  // Four 4 x 3 bins fill it exactly: 8 across, 6 deep.
  await page.fill('#quick-add input[name="x"]', "4");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  for (let i = 0; i < 3; i++) await page.click("#quick-add button"); // O-03: each places a loose 4 x 3
  const p = await project(page);
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y])).toEqual([[0, 0], [4, 0], [0, 3], [4, 3]]);
  await expect(page.locator("#layout-issues")).toContainText("No problems");
  await page.screenshot({ path: "test-results/planner-landscape.png", fullPage: true });

  // A 330 is the same; a 120 has no handle and stays upright 3.5 x 5.
  await page.click('[data-add-case="330"]');
  await expect(page.locator("#board-title")).toContainText("8 × 6 ·") /* L-16: "8 × 6 · H63", no "cells" */;
  await expect(page.locator("#grid .handle")).toHaveCount(1);
  await page.click('[data-add-case="120"]');
  await expect(page.locator("#board-title")).toContainText("3.5 × 5 ·") /* L-16 */;
  await expect(page.locator("#grid .handle")).toHaveCount(0);
});

// The next four use set desktop viewports and the mouse: desktop projects only (the phone layout is checked in responsive.spec.ts).
test.describe("case drawing (T42)", () => {
test.skip(({ isMobile }) => !!isMobile, "desktop viewports and mouse");

test("case drawing is in mm: bins sit on the 14 / 23 mm grid origin at 52 mm per cell, with pointer hits in cells (T42)", async ({ page }) => {
  // K-01: the rails take 250 + 364 px, so the full drawing needs the frames' 1440 width.
  await page.setViewportSize({ width: 1440, height: 1150 }); // tall enough to have the whole case on screen for the mouse
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "1");
  await page.click("#quick-add button");
  const svg = page.locator("#grid");
  await expect(svg).toHaveAttribute("viewBox", "0 0 444 358");
  await expect(page.locator("#grid g.bins")).toHaveAttribute("transform", "translate(14 23)");
  // Measure the svg and the first bin in one frame, so a layout change between two calls cannot skew them.
  const m = await page.evaluate(() => {
    const r = (e: Element) => { const q = e.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; };
    return { svg: r(document.querySelector("#grid")!), bin: r(document.querySelector("#grid g.bin rect")!) };
  });
  const ppm = m.svg.w / 444;
  expect(m.svg.w).toBeGreaterThanOrEqual(720); // fluid and wide enough for the ribs at 1440
  expect(ppm).toBeGreaterThanOrEqual(1.6);
  await expect(svg).toHaveAttribute("data-lod", "full");
  // The first 2 x 1 bin is the bottom-left: 14 mm in from the left, 104 mm wide, its bottom edge at 23 + 312 mm (1.5 mm gap each side).
  // Firefox counts the (screen-px) stroke in an SVG box, Chromium does not: allow the selected bin stroke, 3.5 px (about 1.7 mm across).
  const tol = Math.max(2, 3.6 / ppm); // the stroke is in screen px, so in mm it grows as the board narrows (T78)
  const near = (got: number, want: number) => expect(Math.abs(got - want)).toBeLessThan(tol);
  near((m.bin.x - m.svg.x) / ppm, 14 + 0.525); // bin-draw outline: 51.75 mm per cell, 0.4 mm in
  near(m.bin.w / ppm, 2 * 51.75 - 0.8);
  near((m.bin.y + m.bin.h - m.svg.y) / ppm, 23 + 312 - 0.525);
  const b = { x: m.bin.x, y: m.bin.y, width: m.bin.w, height: m.bin.h };
  // Drag it one full cell right (52 mm): the pointer is converted back to cells.
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 52 * ppm, cy, { steps: 4 });
  await page.mouse.up();
  const pr = await project(page);
  expect(pr.cases[0]!.placements[0]).toMatchObject({ x: 1, y: 0 });
});

test("level of detail follows the drawn size: ribs + coordinates, rings only, plain cell lines (T42)", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  const lod = async (w: number) => {
    await page.setViewportSize({ width: w, height: 900 });
    await expect.poll(async () => (await page.locator("#grid").boundingBox())!.width / 444).toBeGreaterThan(0);
    return page.locator("#grid").getAttribute("data-lod");
  };
  await expect.poll(() => lod(1440)).toBe("full"); // the default 1280 x 720 starts at mid (height-limited board, T78; K-01 rails); the redraw follows the resize
  await expect(page.locator("#grid .cd-ribs")).toHaveCount(1);
  await expect(page.locator("#grid .cd-coords text")).toHaveCount(8 + 6);
  await expect.poll(() => lod(700)).toBe("mid"); // stacked column: about 620 px wide = 1.4 px/mm
  await expect(page.locator("#grid .cd-ribs")).toHaveCount(0);
  await expect(page.locator("#grid .cd-rings")).toHaveCount(1);
  await expect(page.locator("#grid .cd-coords")).toHaveCount(0);
  await expect.poll(() => lod(390)).toBe("plain"); // phone: under 0.9 px/mm
  await expect(page.locator("#grid .cd-rings")).toHaveCount(0);
  await expect(page.locator("#grid text")).toHaveCount(0);
  await expect.poll(() => lod(1440)).toBe("full"); // and back
});

test("120 is drawn upright with its half strip on the left, coordinates 1/2,1,2,3 and rows A-E; lid map shows both spots", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 826 }); // the board is as tall as the window allows (T78): a 357 mm 120 needs about 800 px for the full drawing, plus the 26 px footer that is always on screen (T114)
  await page.click('[data-add-case="120"]');
  await expect(page.locator("#grid")).toHaveAttribute("viewBox", "0 0 205 357");
  await expect(page.locator("#grid .cd-half")).toHaveCount(1);
  await expect(page.locator("#grid .cd-coords text")).toHaveText(["½", "1", "2", "3", "A", "B", "C", "D", "E"]);
  await page.click('[data-add-case="320"]');
  await expect(page.locator(".lidmap .cd-spot")).toHaveCount(2);
  await expect(page.locator(".lidmap")).toContainText("Left spot");
  await expect(page.locator(".lidmap .cd-spot.filled")).toHaveCount(0);
});

test("screenshots of a 320 and a 120 at 1920 (T42)", async ({ page }, info) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  for (const kind of ["320", "120"]) {
    await page.click(`[data-add-case="${kind}"]`);
    await page.fill('#quick-add input[name="x"]', kind === "320" ? "3" : "1");
    await page.fill('#quick-add input[name="y"]', kind === "320" ? "2" : "1.5");
    await page.click("#quick-add button");
    await page.waitForTimeout(150);
    const shot = await page.locator("#grid").screenshot({ path: `test-results/case-${kind}-1920.png` });
    await info.attach(`case-${kind}-1920.png`, { body: shot, contentType: "image/png" });
    await page.screenshot({ path: `test-results/planner-${kind}-1920-page.png` });
  }
});

});

test("PL-09 lid map: click an empty spot to pick a 120, click a filled spot to clear it", async ({ page }) => {
  await page.click('[data-add-case="120"]');
  await page.click('[data-add-case="320"]');
  await expect(page.locator("#lid select")).toHaveCount(0);
  await page.click('#lid .cd-spot[data-spot="1"]');
  await expect(page.locator(".lid-pick")).toContainText("Hook on the right spot");
  await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();
  await expect(page.locator("#lid .cd-spot.filled")).toHaveText("120 #1");
  // The same 120 on the other spot moves it.
  await page.click('#lid .cd-spot[data-spot="0"]');
  await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();
  await expect(page.locator('#lid .cd-spot[data-spot="0"]')).toHaveClass(/filled/);
  await expect(page.locator('#lid .cd-spot[data-spot="1"]')).toHaveText("Right spot");
  // Clicking it clears it.
  await page.click('#lid .cd-spot[data-spot="0"]');
  await expect(page.locator("#lid .cd-spot.filled")).toHaveCount(0);
  await expect(page.locator(".lid-pick")).toHaveCount(0);
});

test("PL-03 size palette: a preset makes and places a bin, big sizes are flagged inline, no alert()", async ({ page }) => {
  const dialogs: string[] = [];
  page.on("dialog", (d) => { dialogs.push(d.message()); void d.dismiss(); });
  await page.click('[data-add-case="320"]');
  await expect(page.locator("#size-palette [data-size]")).toHaveCount(10);
  await expect(page.locator('#size-palette [data-size="2x2"]')).toContainText("H63");
  await expect(page.locator("#size-palette .bed-flag")).toHaveText(["1.5 × 5 is 78 × 260 mm: bigger than your print bed"]);
  // I-08: the warning spans the palette, not one chip's column.
  const pw = (await page.locator("#size-palette").boundingBox())!.width, fw = (await page.locator("#size-palette .bed-flags").boundingBox())!.width;
  expect(fw).toBeGreaterThan(pw * 0.9);
  await page.click('#size-palette [data-size="2x2"]');
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  // O-03: a size places a loose bin; the library stays empty.
  expect((await page.evaluate(() => (window as any).sortimo.store.project)).library).toEqual([]);
  await expect(page.locator("#ver-chip.loose")).toBeVisible();
  // Fill the case, then one more 4 x 3 has no room: an inline note, not an alert.
  for (let i = 0; i < 4; i++) await page.click('#size-palette [data-size="4x3"]');
  await expect(page.locator("#place-note")).toContainText("does not fit in the free space of this case");
  expect(dialogs).toEqual([]);
});

test("PL-05 drag a size or a library card onto the case places it where dropped", async ({ page, isMobile }) => {
  // dragTo drives native HTML5 drag and drop with mouse events; a touch device starts one with a long press, which
  // Playwright cannot do. Phones place with the Place buttons and the size chips instead (covered above).
  test.skip(isMobile, "native HTML5 drag and drop cannot be driven by touch emulation");
  await page.click('[data-add-case="320"]');
  const grid = page.locator("#grid");
  const box = (await grid.boundingBox())!;
  // Drop a 2 x 2 near the middle.
  await page.locator('#size-palette [data-size="2x2"]').dragTo(grid, { targetPosition: { x: box.width / 2, y: box.height / 2 } });
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  const pl = await page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements[0]);
  expect(pl.x).toBeGreaterThan(1);
  // Drag a library card in too: it lands on a free spot.
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    p.library.push({ id: "t", name: "Two", versions: [{ n: 1, spec: { ...(window as any).sortimo.DEFAULT_BIN, footprintX: 2, footprintY: 2 }, createdAt: "2026-01-01T00:00:00Z" }] });
  }));
  await showLibrary(page);
  await page.locator("#lib-list li.lib-card").first().dragTo(grid, { targetPosition: { x: box.width * 0.2, y: box.height * 0.5 } });
  await expect(page.locator("#grid g.bin")).toHaveCount(2);
  await expect(page.locator("#drop-ghost")).toHaveCount(0);
});

test("PL-01 landing rule: a 1 x 1 in the 120 never lands in the half column's x 0; an old off-node layout is named", async ({ page }) => {
  await page.click('[data-add-case="120"]');
  await page.click('#size-palette [data-size="1x1"]');
  let p = await project(page);
  expect(p.cases[0]!.placements[0]).toMatchObject({ x: 0.5, y: 0 });
  await page.locator("#grid").focus();
  await page.keyboard.press("ArrowLeft"); // to x -0.5: refused
  p = await project(page);
  expect(p.cases[0]!.placements[0]!.x).toBe(0.5);
  // An old layout: a 1 x 1 at (0.5, 0) in a 320.
  await page.evaluate(() => (window as any).sortimo.store.update((pr: any) => {
    pr.cases.push({ id: "old", kind: "320", placements: [{ ...pr.cases[0].placements[0], id: "old1", x: 0.5, y: 0, rot: 0 }] });
  }));
  await page.click('.case-item >> nth=1');
  await expect(page.locator("#layout-issues")).toContainText("off the floor nodes");
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(1);
});

test("PL-02 a 1.5 bin dropped in the 120's half column turns its half strip to the left and shows 'rotated'", async ({ page, isMobile }) => {
  test.skip(isMobile, "native HTML5 drag and drop cannot be driven by touch emulation");
  await page.click('[data-add-case="120"]');
  const grid = page.locator("#grid"), g = (await grid.boundingBox())!, h = (await page.locator("#grid .cd-half").boundingBox())!;
  await page.locator('#size-palette [data-size="1.5x3"]').dragTo(grid, { targetPosition: { x: h.x - g.x + h.width / 2, y: h.y - g.y + h.height / 2 } });
  const p = await project(page);
  expect(p.cases[0]!.placements[0]).toMatchObject({ x: 0, rot: 180 });
  await expect(page.locator("#grid .rotated-tag")).toHaveCount(1);
  await expect(page.locator("#sel-rotated")).toHaveText("rotated to fit");
  await expect(page.locator("#layout-issues")).toContainText("No problems");
  // The label edge in the library is what the user set.
  expect((p.cases[0]!.placements[0] as unknown as { bin: { spec: { labelEdge: string } } }).bin.spec.labelEdge).toBe("back");
});

test("I-01 releasing a drag on a blocked spot puts the bin back; a drag never leaves an overlap", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await page.click('#size-palette [data-size="4x3"]');
  await page.click('#size-palette [data-size="1x1"]');
  let p = await project(page);
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y])).toEqual([[0, 0], [4, 0]]);
  const big = page.locator("#grid g.bin").nth(0), small = page.locator("#grid g.bin").nth(1);
  await small.scrollIntoViewIfNeeded();
  const bb = (await big.boundingBox())!, sb = (await small.boundingBox())!;
  await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2, { steps: 8 });
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(1); // the red ghost while over the 4 x 3
  await page.mouse.up();
  p = await project(page);
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y])).toEqual([[0, 0], [4, 0]]);
  await expect(page.locator("#layout-issues")).toContainText("No problems");
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(0);
  await expect(page.locator("#place-note")).toContainText("went back");
  // A drop on a free spot still moves it.
  const sb2 = (await small.boundingBox())!;
  await page.mouse.move(sb2.x + sb2.width / 2, sb2.y + sb2.height / 2);
  await page.mouse.down();
  await page.mouse.move(sb2.x + sb2.width / 2 + sb2.width * 1.2, sb2.y + sb2.height / 2, { steps: 5 });
  await page.mouse.up();
  p = await project(page);
  expect(p.cases[0]!.placements[1]).toMatchObject({ x: 5, y: 0 });
  await expect(page.locator("#layout-issues")).toContainText("No problems");
});

test("I-02 a 1.5 bin lands in the 120's half column (x 0, 180°, 'rotated') by Place, arrows and R; Checks flag a half strip on the wrong side", async ({ page }) => {
  await page.click('[data-add-case="120"]');
  const half = (q: object) => expect(q).toMatchObject({ x: 0, rot: 180 });
  // Size chip: lands at x 0 turned 180°, tagged, no problems.
  await page.click('#size-palette [data-size="1.5x3"]');
  let p = await project(page);
  half(p.cases[0]!.placements[0]!);
  await expect(page.locator("#grid .rotated-tag")).toHaveCount(1);
  await expect(page.locator("#layout-issues")).toContainText("No problems");
  // Remove it from the case, then place it again (O-03: a size places a loose bin).
  await page.locator("#del").click();
  await page.click('#size-palette [data-size="1.5x3"]');
  p = await project(page);
  expect(p.cases[0]!.placements).toHaveLength(1);
  half(p.cases[0]!.placements[0]!);
  await expect(page.locator("#grid .rotated-tag")).toHaveCount(1);
  // R flips 180° (not 90°): the strip leaves the column, Checks name it; R again brings it back.
  await page.locator("#grid").focus();
  await page.keyboard.press("r");
  p = await project(page);
  expect(p.cases[0]!.placements[0]!.rot).toBe(0);
  await expect(page.locator("#layout-issues")).toContainText("half strip on the wrong side");
  await expect(page.locator("#grid g.bin.bad")).toHaveCount(1);
  await expect(page.locator("#grid .rotated-tag")).toHaveCount(0);
  await page.keyboard.press("r");
  p = await project(page);
  half(p.cases[0]!.placements[0]!);
  await expect(page.locator("#layout-issues")).toContainText("No problems");
  // An old layout (half strip on the right at x 0.5): ArrowLeft lands it in the half column.
  await page.evaluate(() => (window as any).sortimo.store.update((pr: any) => { Object.assign(pr.cases[0].placements[0], { x: 0.5, y: 0, rot: 0 }); }));
  await expect(page.locator("#layout-issues")).toContainText("half strip on the wrong side");
  await page.locator("#grid g.bin").first().click();
  await page.locator("#grid").focus();
  await page.keyboard.press("ArrowLeft");
  p = await project(page);
  half(p.cases[0]!.placements[0]!);
  await expect(page.locator("#layout-issues")).toContainText("No problems");
  await expect(page.locator("#sel-rotated")).toHaveText("rotated to fit");
});

test("I-02 dragging a half bin in the 120 keeps its strip in the half column", async ({ page }) => {
  await page.click('[data-add-case="120"]');
  await page.click('#size-palette [data-size="1.5x3"]');
  await page.click('#size-palette [data-size="1x1"]');
  let p = await project(page);
  half2(p.cases[0]!.placements[0]!);
  const bin = page.locator("#grid g.bin").nth(0);
  await bin.scrollIntoViewIfNeeded();
  const b = (await bin.boundingBox())!;
  // Drag it to the right and up: the strip may not leave the column; it slides up the column at most.
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 2.5, b.y - b.height * 0.6, { steps: 8 });
  await page.mouse.up();
  p = await project(page);
  half2(p.cases[0]!.placements[0]!);
  await expect(page.locator("#layout-issues")).toContainText("No problems");
});
function half2(q: object) { expect(q).toMatchObject({ x: 0, rot: 180 }); }
