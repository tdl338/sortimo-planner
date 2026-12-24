// T128 (A27, GH #1): a bin dropped on a half space trims to fit. The node landing rule (PL-01) stays: a whole
// bin can't sit on the 120's half column or on a 0.5 gap beside a half strip, so it lands as a 0.5 copy.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, showLibrary } from "./reload";

type Pl = { ref?: { id: string; version: number }; bin?: { spec: { footprintX: number; footprintY: number }; name: string }; x: number; y: number; rot: number };
type P = { library: { id: string; versions: { bin: { spec: { footprintX: number; footprintY: number } } }[] }[]; cases: { kind: string; placements: Pl[] }[] };
const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: P } } }).sortimo.store.project);
const sizeOf = (p: P, q: Pl) => { const s = q.bin?.spec ?? p.library.find((b) => b.id === q.ref?.id)!.versions.at(-1)!.bin.spec; return `${s.footprintX}x${s.footprintY}`; };

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, "native HTML5 drag and drop cannot be driven by touch emulation");
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
});

/**
 * HTML5 drag from `src` to the page point (x, y), held there so the ghost can be checked; `drop` lets go.
 * Synthetic DragEvents with a real DataTransfer: page.mouse drives HTML5 drag in Chromium but not in WebKit.
 */
async function dragHold(page: Page, src: string, x: number, y: number) {
  await page.evaluate(([src, x, y]) => {
    const dt = new DataTransfer(), s = document.querySelector(src as string)!;
    s.dispatchEvent(new DragEvent("dragstart", { bubbles: true, cancelable: true, dataTransfer: dt }));
    const t = document.elementFromPoint(x as number, y as number)!;
    t.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt, clientX: x as number, clientY: y as number }));
    Object.assign(window, { __drag: { dt, s, x, y } });
  }, [src, x, y] as const);
}
const drop = (page: Page) => page.evaluate(() => {
  const { dt, s, x, y } = (window as any).__drag, t = document.elementFromPoint(x, y)!;
  t.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt, clientX: x, clientY: y }));
  s.dispatchEvent(new DragEvent("dragend", { bubbles: true, cancelable: true, dataTransfer: dt }));
});

test("a 1 x 1 dropped on the 120's half column lands as 0.5 x 1 at x 0; the ghost shows the trim first", async ({ page }) => {
  await page.click('[data-add-case="120"]');
  const h = (await page.locator("#grid .cd-half").boundingBox())!;
  await dragHold(page, '#size-palette [data-size="1x1"]', h.x + h.width / 2, h.y + h.height / 2);
  await expect(page.locator("#drop-ghost.trim")).toHaveAttribute("data-size", "0.5x1");
  await expect(page.locator("#drop-ghost")).toContainText("Trims to 0.5 × 1");
  // T278: the rings come from the generator's PLAN once it answers: a 0.5 x 1 has one ring column and two rows
  await expect(page.locator("#drop-ghost.trim rect[fill=none]")).toHaveCount(2, { timeout: 30_000 });
  await drop(page);
  const p = await project(page), q = p.cases[0]!.placements[0]!;
  expect([sizeOf(p, q), q.x]).toEqual(["0.5x1", 0]);
  await expect(page.locator("#layout-issues")).toContainText("No problems");

  // A library card dropped there too: a loose bin with the type's name, with Undo; the type stays as it was.
  await page.evaluate(() => (window as any).sortimo.store.update((pr: any) => { pr.cases[0].placements = []; pr.library = [{ id: "w", name: "WAGO", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { ...(window as any).sortimo.DEFAULT_BIN, footprintX: 1, footprintY: 1 } }] }]; }));
  await showLibrary(page);
  const h2 = (await page.locator("#grid .cd-half").boundingBox())!;
  await dragHold(page, '#lib-list li.lib-card[data-bin="w"]', h2.x + h2.width / 2, h2.y + h2.height * 0.3);
  await expect(page.locator("#drop-ghost.trim")).toHaveAttribute("data-size", "0.5x1");
  await drop(page);
  await expect(page.locator("#place-note")).toContainText("Trimmed to 0.5 × 1 to fill the half space: this WAGO is no longer linked; the saved bin did not change.");
  let p2 = await project(page);
  expect(p2.library.map((b) => `${b.versions.at(-1)!.bin.name} ${b.versions.at(-1)!.bin.spec.footprintX}x${b.versions.at(-1)!.bin.spec.footprintY}`)).toEqual(["WAGO 1x1"]);
  expect(p2.cases[0]!.placements.map((q) => [q.ref?.id, q.bin?.name, q.x])).toEqual([[undefined, "WAGO", 0]]);
  await page.locator("#trim-undo").click();
  await expect(page.locator("#place-note")).toHaveText("Trim undone.");
  p2 = await project(page);
  expect([p2.library.length, p2.cases[0]!.placements.length]).toEqual([1, 0]);
});

test("GH #1: a 1 x 1 dropped on the 0.5 gap beside a 1.5 bin in a 320 lands as 0.5 x 1, flush", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await page.evaluate(() => (window as any).sortimo.store.update((pr: any) => {
    const D = (window as any).sortimo.DEFAULT_BIN, v = (x: number, y: number) => [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { ...D, footprintX: x, footprintY: y } }];
    pr.library = [{ id: "a", name: "Half", versions: v(1.5, 1) }, { id: "b", name: "One", versions: v(1, 1) }];
    pr.cases[0].placements = [{ binId: "a", version: 1, x: 0, y: 0, rot: 0 }, { binId: "b", version: 1, x: 2, y: 0, rot: 0 }];
  }));
  const a = (await page.locator("#grid g.bin").nth(0).boundingBox())!, b = (await page.locator("#grid g.bin").nth(1).boundingBox())!;
  await dragHold(page, '#size-palette [data-size="1x1"]', (a.x + a.width + b.x) / 2, a.y + a.height / 2);
  await expect(page.locator("#drop-ghost.trim")).toHaveAttribute("data-size", "0.5x1");
  await drop(page);
  const p = await project(page), q = p.cases[0]!.placements[2]!;
  expect([sizeOf(p, q), q.x, q.y]).toEqual(["0.5x1", 1.5, 0]);
  await expect(page.locator("#layout-issues")).toContainText("No problems");
});

test("dragging a placed 1 x 1 onto the 120's half column trims it to a separate copy; Undo puts it back", async ({ page }) => {
  await page.click('[data-add-case="120"]');
  await page.click('#size-palette [data-size="1x1"]'); // lands at x 0.5 (PL-01)
  const bin = page.locator("#grid g.bin").first(), bb = (await bin.boundingBox())!, h = (await page.locator("#grid .cd-half").boundingBox())!;
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2, bb.y + bb.height / 2, { steps: 8 });
  await expect(page.locator("#drop-ghost.trim")).toHaveAttribute("data-size", "0.5x1");
  await page.mouse.up();
  await expect(page.locator("#place-note")).toContainText("Trimmed to 0.5 × 1");
  let p = await project(page);
  const q = p.cases[0]!.placements[0]!;
  expect([sizeOf(p, q), q.x, p.library.length]).toEqual(["0.5x1", 0, 0]); // O-03: loose before and after
  await page.locator("#trim-undo").click();
  p = await project(page);
  expect([sizeOf(p, p.cases[0]!.placements[0]!), p.cases[0]!.placements[0]!.x, p.library.length]).toEqual(["1x1", 0.5, 0]);
});

test("a trimmed 0.5 x 1 bin renders an STL in the app", async ({ page }) => {
  test.setTimeout(150_000);
  await page.click('[data-add-case="120"]');
  const h = (await page.locator("#grid .cd-half").boundingBox())!;
  await dragHold(page, '#size-palette [data-size="1x1"]', h.x + h.width / 2, h.y + h.height / 2);
  await drop(page);
  // O-03: the trimmed bin is loose (no Edit until O-06), so render its own spec with the app's engine.
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const r = await page.evaluate(async () => {
    const { client, toDefines, store } = (window as any).sortimo;
    const spec = store.project.cases[0].placements[0].bin.spec;
    const res = await client.render("sortimo_bin_v1.3.scad", toDefines(spec)).result;
    return { x: spec.footprintX, bytes: res.stl.byteLength };
  });
  expect(r.x).toBe(0.5);
  expect(r.bytes).toBeGreaterThan(10_000);
});
