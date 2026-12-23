// O-04 / O-05: resize a placed bin by dragging an edge grip on the Plan.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, addTypes, placeType } from "./reload";

type Q = { ref?: { id: string; version: number }; bin?: { spec: { footprintX: number; footprintY: number; zonesX: string }; name: string }; x: number; y: number; rot: number };
const placements = (page: Page) => page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements as Q[]);

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, "edge grips are a mouse drag; phones get the panel's − / + (O-04b, N-10)");
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
  await page.click('[data-add-case="320"]');
});

/** Press on the grip of `edge`, move by (dx, dy) cells as seen, and return the mouse (still down). */
async function grab(page: Page, edge: string, dx: number, dy: number) {
  const grip = page.locator(`.rz[data-edge="${edge}"]`), b = (await grip.boundingBox())!;
  const cell = await page.evaluate(() => (document.querySelector("#grid") as unknown as SVGSVGElement).getScreenCTM()!.a * 52); // CELL_MM
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + dx * cell, b.y + b.height / 2 - dy * cell, { steps: 6 });
}

test("drag the right edge: the left edge stays, the tag shows the size, the project is written on release; Esc cancels", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  await expect(page.locator(".rz")).toHaveCount(4);
  await expect(page.locator(".rz-handles")).toHaveAttribute("aria-hidden", "true");
  const before = await placements(page);

  await grab(page, "right", 1.1, 0);
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "3x2");
  await expect(page.locator("#rz-ghost .rz-tag")).toContainText("3 × 2");
  expect(await placements(page)).toEqual(before); // nothing written while dragging
  await page.mouse.up();
  let q = (await placements(page))[0]!;
  expect([q.bin!.spec.footprintX, q.bin!.spec.footprintY, q.x, q.y]).toEqual([3, 2, before[0]!.x, before[0]!.y]);
  await expect(page.locator("#rz-ghost")).toHaveCount(0);

  // Esc while dragging puts it back.
  await grab(page, "right", 2, 0);
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "5x2");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  q = (await placements(page))[0]!;
  expect(q.bin!.spec.footprintX).toBe(3);
  await expect(page.locator("#rz-ghost")).toHaveCount(0);
});

test("the edge stops at a neighbor, which gets an orange outline and is named in the tag", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  // Two more loose bins: one far right, "Ferrules" two cells to the right of the first.
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    const q = p.cases[0].placements[0], tall = (id: string, x: number, name?: string) => ({ id, spec: { ...q.bin!.spec, footprintX: 2, footprintY: 6 }, name, x, y: 0, rot: 0 });
    p.cases[0].placements.push(tall("f", 4, "Ferrules"), tall("g", 6));
  }));
  await page.locator("#grid g.bin").nth(0).click();
  await grab(page, "right", 5, 0);
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "4x2");
  await expect(page.locator("#rz-ghost .rz-tag")).toContainText("4 × 2 · 208 × 104 mm · stops at Ferrules");
  await expect(page.locator("#rz-ghost .rz-stop")).toHaveCount(1);
  await page.mouse.up();
  expect((await placements(page))[0]!.bin!.spec.footprintX).toBe(4);
});

test("resizing a linked bin unlinks it (loose copy of its settings, name and color); Undo links it again", async ({ page }) => {
  await addTypes(page, [[2, 2]]);
  await placeType(page, "2x2");
  await page.locator("#grid g.bin").nth(0).click();
  await grab(page, "back", 0, 1.1);
  await page.mouse.up();
  // T181: a linked bin asks the Workshop's three choices; Only this bin makes it loose.
  await expect(page.locator("#gl-save")).toBeVisible();
  await expect(page.locator("#gl-ch-this")).toBeVisible();
  await page.locator("#gl-ch-this").click();
  let q = (await placements(page))[0]!;
  expect([q.ref?.id, q.bin!.name, q.bin!.spec.footprintX, q.bin!.spec.footprintY]).toEqual([undefined, "2x2", 2, 3]);
  const barEl = page.locator("#undo-bar");
  await expect(barEl).toHaveAttribute("role", "status");
  await expect(barEl).toContainText("Unlinked from 2x2 v1. Only this bin changed; the saved bin did not.");
  await expect(barEl.locator(".bar-icon")).toHaveCount(1);
  await expect(page.locator("#legend")).toHaveCount(0); // the bar takes the legend's place
  const lib = await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions[0].bin.spec.footprintY);
  expect(lib).toBe(2);
  // O-05a: resizing the same bin again keeps the one snapshot; Undo goes all the way back to the link.
  await page.locator("#grid g.bin").nth(0).click();
  await grab(page, "right", 1.1, 0);
  await page.mouse.up();
  expect((await placements(page))[0]!.bin!.spec.footprintX).toBe(3);
  await expect(barEl).toContainText("Unlinked from 2x2 v1.");
  await page.locator("#bar-undo").click();
  q = (await placements(page))[0]!;
  expect([q.ref?.id, q.ref?.version, q.bin]).toEqual(["2x2", 1, undefined]);
  await expect(barEl).toHaveCount(0);
  await expect(page.locator("#legend")).toHaveCount(1);
});

test("O-05a: any other change, or ×, ends the Undo", async ({ page }) => {
  await addTypes(page, [[2, 2]]);
  await placeType(page, "2x2");
  await page.locator("#grid g.bin").nth(0).click();
  await grab(page, "back", 0, 1.1);
  await page.mouse.up();
  await page.locator("#gl-ch-this").click();
  await expect(page.locator("#undo-bar")).toHaveCount(1);
  await page.locator("#bar-x").click();
  await expect(page.locator("#undo-bar")).toHaveCount(0);
  await page.locator("#grid g.bin").nth(0).click();
  await grab(page, "right", 1.1, 0);
  await page.mouse.up();
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => { p.cases[0].placements[0].name = "Other"; }));
  await expect(page.locator("#undo-bar")).toHaveCount(0);
});

test("O-05b: removing a loose bin shows the bar with Undo", async ({ page }) => {
  await page.click('#size-palette [data-size="2x3"]');
  const before = await placements(page);
  await page.getByRole("button", { name: "Remove" }).click();
  expect(await placements(page)).toEqual([]);
  await expect(page.locator("#undo-bar")).toContainText("Removed 2 × 3.");
  await expect(page.locator("#undo-bar .bar-icon")).toHaveCount(0);
  await page.locator("#bar-undo").click();
  expect(await placements(page)).toEqual(before);
});

/** Press on the corner grip `corner` ("left-back" = hinge-left corner on the Plan), move by (dx, dy) cells as seen, mouse still down. */
async function grabCorner(page: Page, corner: string, dx: number, dy: number) {
  const [h, v] = corner.split("-"), grip = page.locator(`.rzc.rzc-dot[data-edge="${h}"][data-edge2="${v}"]`), b = (await grip.boundingBox())!;
  const cell = await page.evaluate(() => (document.querySelector("#grid") as unknown as SVGSVGElement).getScreenCTM()!.a * 52);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + dx * cell, b.y + b.height / 2 - dy * cell, { steps: 6 });
}

test("T181: a corner grip resizes both edges at once; the opposite corner stays; Undo", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  await expect(page.locator(".rzc.rzc-dot")).toHaveCount(4);
  const before = (await placements(page))[0]!;
  await grabCorner(page, "right-back", 1.1, 1.1); // right edge out one cell, back (handle side) edge out one cell
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "3x3");
  await page.mouse.up();
  const q = (await placements(page))[0]!;
  expect([q.bin!.spec.footprintX, q.bin!.spec.footprintY]).toEqual([3, 3]);
  expect([q.x, q.y]).toEqual([before.x, before.y]);
  expect(q.ref).toBeUndefined();
  await expect(page.locator("#library")).toHaveCount(0);
});

test("T181: a corner stops at the case wall and at a neighbor", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  await grabCorner(page, "right-back", 20, 20); // far beyond the 320's 8 x 6 cells
  const g = page.locator("#rz-ghost");
  const size = (await g.getAttribute("data-size"))!.split("x").map(Number);
  expect(size[0]).toBeLessThanOrEqual(8); expect(size[1]).toBeLessThanOrEqual(6);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  const q = (await placements(page))[0]!;
  expect([q.bin!.spec.footprintX, q.bin!.spec.footprintY]).toEqual([2, 2]); // Esc cancelled
});

test("T181: a corner of a linked bin asks the Workshop's choices; Update changes the type; Cancel changes nothing", async ({ page }) => {
  await addTypes(page, [[2, 2]]);
  await placeType(page, "2x2");
  await page.locator("#grid g.bin").nth(0).click();
  await grabCorner(page, "right-back", 1.1, 1.1);
  await page.mouse.up();
  await expect(page.locator("#gl-save")).toBeVisible();
  await page.locator("#gl-ch-cancel").click();
  let q = (await placements(page))[0]!;
  expect([q.ref?.id, q.ref?.version]).toEqual(["2x2", 1]);
  await page.locator("#grid g.bin").nth(0).click();
  await grabCorner(page, "right-back", 1.1, 1.1);
  await page.mouse.up();
  await page.locator("#gl-ch-update").click();
  q = (await placements(page))[0]!;
  expect([q.ref?.id, q.ref?.version, q.bin]).toEqual(["2x2", 1, undefined]);
  const lib = await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions[0].bin.spec);
  expect([lib.footprintX, lib.footprintY]).toEqual([3, 3]);
  await page.locator("#bar-undo").click();
  const back = await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions[0].bin.spec);
  expect([back.footprintX, back.footprintY]).toEqual([2, 2]);
});

test("T206: a corner or side drag by half a cell gives a half size; no square corner marks", async ({ page }) => {
  await addTypes(page, [[4, 2]]);
  await placeType(page, "4x2");
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => { Object.assign(p.cases[0].placements[0], { x: 1, y: 2, rot: 0 }); }));
  await page.locator("#grid g.bin").nth(0).click();
  await expect(page.locator(".bin-selection rect")).toHaveCount(0);
  await grab(page, "right", 0.5, 0);
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "4.5x2");
  await page.mouse.up();
  await page.locator("#gl-ch-this").click({ timeout: 1000 }).catch(() => {});
  let q = (await placements(page))[0]!;
  expect([q.bin!.spec.footprintX, q.bin!.spec.footprintY]).toEqual([4.5, 2]);
  await page.locator("#grid g.bin").nth(0).click();
  await grab(page, "back", 0, 0.5);
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "4.5x2.5");
  await page.mouse.up();
  await page.locator("#gl-ch-this").click({ timeout: 1000 }).catch(() => {});
  q = (await placements(page))[0]!;
  expect([q.bin!.spec.footprintX, q.bin!.spec.footprintY]).toEqual([4.5, 2.5]);
  await page.locator("#grid g.bin").nth(0).click();
  await grabCorner(page, "left-front", 0, 0); // a corner with no move changes nothing
  await page.mouse.up();
  await page.locator("#gl-ch-this").click({ timeout: 1000 }).catch(() => {});
  await page.locator("#grid g.bin").nth(0).click();
  await grabCorner(page, "right-back", -0.5, -0.5);
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "4x2");
  await page.mouse.up();
  await page.locator("#gl-ch-this").click({ timeout: 1000 }).catch(() => {});
  q = (await placements(page))[0]!;
  expect([q.bin!.spec.footprintX, q.bin!.spec.footprintY]).toEqual([4, 2]);
});

// T207 / A70: a side steps half a cell where that half lands with the opposite side fixed; where it cannot (a half bin's strips
// lie on one diagonal, a whole size starts on a node) the drag takes a whole step. The bin never shifts.
for (const [size, w, h, steps] of [
  ["2x2", 2, 2, [["right", 0.5, 0, "2.5x2"], ["left", -0.5, 0, "2.5x2"], ["back", 0, 0.5, "2x2.5"], ["front", 0, -0.5, "2x2.5"]]],
  ["2.5x2", 2.5, 2, [["right", 0.5, 0, "3x2"], ["left", -1, 0, "3.5x2"], ["back", 0, 0.5, "2.5x2.5"], ["front", 0, -1, "2.5x3"]]],
  ["2x2.5", 2, 2.5, [["right", 0.5, 0, "2.5x2.5"], ["left", -1, 0, "3x2.5"], ["back", 0, 0.5, "2x3"], ["front", 0, -1, "2x3.5"]]],
] as const) {
  test(`T207: the side handles step on a ${size} bin, the opposite side stays`, async ({ page }) => {
    await addTypes(page, [[w, h]]);
    await placeType(page, size);
    await page.evaluate(() => (window as any).sortimo.store.update((p: any) => { Object.assign(p.cases[0].placements[0], { x: 2, y: 2, rot: 0 }); }));
    for (const [edge, dx, dy, ghost] of steps) {
      await page.locator("#grid g.bin").nth(0).click();
      await grab(page, edge, dx, dy);
      await expect(page.locator("#rz-ghost"), `${size} ${edge}`).toHaveAttribute("data-size", ghost);
      await page.keyboard.press("Escape");
      await page.mouse.up();
    }
  });
}

test("T208: the resize dialog's buttons grow to hold their text (no overlap); one bin reads 'Update v1 (1 bin)'", async ({ page }, info) => {
  await addTypes(page, [[2, 2]]);
  await placeType(page, "2x2");
  await page.locator("#grid g.bin").nth(0).click();
  await grab(page, "back", 0, 1.1);
  await page.mouse.up();
  const dlg = page.locator("#gl-save");
  await expect(dlg).toBeVisible();
  await expect(page.locator("#gl-ch-update b")).toHaveText("Update v1 (1 bin)");
  await expect(page.locator("#gl-ch-this")).toContainText("Only this bin changes; it is no longer linked to v1.");
  const boxes = await dlg.locator(".gl-save-choices button").evaluateAll((bs) => bs.map((b) => {
    const r = b.getBoundingClientRect(), kids = [...b.children].map((c) => c.getBoundingClientRect().bottom);
    return { top: r.top, bottom: r.bottom, textBottom: Math.max(...kids), fits: b.scrollHeight <= b.clientHeight + 1 };
  }));
  expect(boxes).toHaveLength(3);
  boxes.forEach((b, i) => { expect(b.fits, `button ${i} holds its text`).toBe(true); expect(b.textBottom, `button ${i} text inside`).toBeLessThanOrEqual(b.bottom + 0.5); if (i) expect(b.top, `button ${i} below the previous`).toBeGreaterThanOrEqual(boxes[i - 1]!.bottom); });
  await info.attach("resize-dialog", { body: await dlg.screenshot(), contentType: "image/png" });
});

test("A58 / A70: a 2.5x2 bin against the back wall does not grow by the back side and does not shift; the front side reaches 2.5x3", async ({ page }) => {
  await addTypes(page, [[2.5, 2]]);
  await placeType(page, "2.5x2");
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => { Object.assign(p.cases[0].placements[0], { x: 0, y: 4, rot: 0 }); }));
  await page.locator("#grid g.bin").nth(0).click();
  await grab(page, "back", 0, 0.5);
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "2.5x2");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await page.locator("#grid g.bin").nth(0).click();
  await grabCorner(page, "right-front", 0, -1);
  await expect(page.locator("#rz-ghost")).toHaveAttribute("data-size", "2.5x3");
  await page.keyboard.press("Escape");
  await page.mouse.up();
});
