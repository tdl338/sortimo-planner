import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

// T190 (A48): switching to Assembly from any tab, again and again, always draws the 3D view; each visit gives its
// WebGL context back when the tab is left, so none are lost.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { gl: { made: number; lost: number; gone: number } };
    w.gl = { made: 0, lost: 0, gone: 0 };
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...a: unknown[]) {
      const c = (get as any).call(this, kind, ...a);
      if (c && /webgl/.test(kind) && !(this as any).__counted) {
        (this as any).__counted = true; w.gl.made++;
        this.addEventListener("webglcontextlost", () => { if (this.isConnected) w.gl.lost++; w.gl.gone++; }); // a canvas still on the page went blank
      }
      return c;
    } as typeof get;
  });
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await page.click('[data-add-case="320"]');
  await page.click("#quick-add button");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
});

/** True when the Assembly canvas shows more than its clear color (--view-bg, #f4f9f9): the case and bin are drawn. */
const drawn = async (page: Page) => {
  const canvas = page.locator("#p3-view canvas");
  await expect(canvas).toBeVisible();
  const box = (await canvas.boundingBox())!;
  expect(box.width).toBeGreaterThan(100);
  expect(box.height).toBeGreaterThan(100);
  const png = (await canvas.screenshot()).toString("base64");
  return page.evaluate(async (png) => {
    const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const cv = new OffscreenCanvas(bmp.width, bmp.height), cx = cv.getContext("2d")!;
    cx.drawImage(bmp, 0, 0);
    const d = cx.getImageData(0, 0, bmp.width, bmp.height).data;
    let other = 0;
    for (let i = 0; i < d.length; i += 4 * 7) if (Math.abs(d[i] - 0xf4) + Math.abs(d[i + 1] - 0xf9) + Math.abs(d[i + 2] - 0xf9) > 30) other++;
    return other / (d.length / 28);
  }, png);
};
const tab = (page: Page, id: string) => page.click(`#tabs button[data-tab="${id}"]`);

test("Assembly draws when opened from each tab", async ({ page }) => {
  for (const from of ["planner", "workshop", "export", "preview"]) {
    await tab(page, from);
    await tab(page, "preview");
    await expect.poll(() => drawn(page), { message: `from ${from}`, timeout: 20_000 }).toBeGreaterThan(0.02); // a loaded machine takes seconds to draw the first frame
  }
});

test("switching to Assembly 24 times keeps it drawn and loses no WebGL context", async ({ page }) => {
  test.setTimeout(120_000);
  const tabs = ["planner", "workshop", "export"];
  for (let i = 0; i < 24; i++) {
    await tab(page, tabs[i % 3]);
    await tab(page, "preview");
    await expect(page.locator("#p3-view canvas")).toBeVisible();
  }
  await expect.poll(() => drawn(page)).toBeGreaterThan(0.02);
  const gl = await page.evaluate(() => (window as any).gl);
  expect(gl.made).toBeGreaterThanOrEqual(24);
  expect(gl.lost).toBe(0);
  expect(gl.made - gl.gone).toBeLessThanOrEqual(3); // only the views on hand still hold a context (Assembly, Workshop)
});
