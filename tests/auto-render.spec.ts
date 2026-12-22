// T160: the Workshop renders the real bin by itself when the form rests, in its own worker, with an in-memory cache.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

test("the real render comes without Render STL; Undo shows the cached one at once; Export's queue is not used", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "desktop");
  test.setTimeout(120_000);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  // The page's Export client counts its jobs; the preview must not add any.
  await page.evaluate(() => { const c = (window as any).sortimo.client; (window as any).__jobs = 0; const r = c.render.bind(c); c.render = (...a: any[]) => { (window as any).__jobs++; return r(...a); }; });
  const host = page.locator("#bin-preview");
  await expect(host).toHaveAttribute("data-source", "render", { timeout: 60_000 });
  await expect(host).toHaveAttribute("data-auto", "done");
  await expect(host).toHaveAttribute("data-dim", "0");
  // An edit (T180): the last real render stays, dimmed, then the real render of the new size, not dimmed.
  const fx = page.locator('#bin-form input[name="footprintX"]');
  await fx.fill("2");
  await fx.dispatchEvent("change");
  await expect(host).toHaveAttribute("data-dim", "1");
  await expect(host).toHaveAttribute("data-source", "render");
  await expect(page.locator("#bin-preview-cap")).toContainText(/last real render · updating|real render/);
  await expect(host).toHaveAttribute("data-auto", "done", { timeout: 60_000 });
  await expect(host).toHaveAttribute("data-source", "render");
  await expect(host).toHaveAttribute("data-dim", "0");
  await expect(page.locator("#bin-preview-cap")).toHaveText("real render (OpenSCAD)");
  // Back to 1: in the cache, shown without a new render.
  await fx.fill("1");
  await fx.dispatchEvent("change");
  await expect(host).toHaveAttribute("data-auto", "cached");
  await expect(host).toHaveAttribute("data-source", "render");
  await expect(host).toHaveAttribute("data-dim", "0");
  expect(await page.evaluate(() => (window as any).sortimo.autoCache.size())).toBe(2);
  // A size the form blocks (7 x 7) does not render; the last real render stays, marked stale.
  await page.getByRole("radiogroup", { name: "Centre view" }).getByText("3D", { exact: true }).click();
  await fx.fill("7");
  await page.locator('#bin-form input[name="footprintY"]').fill("7");
  await page.locator('#bin-form input[name="footprintY"]').dispatchEvent("change");
  await expect(host).toHaveAttribute("data-auto", "blocked");
  await expect(host).toHaveAttribute("data-source", "render");
  await expect(host).toHaveAttribute("data-dim", "1");
  await expect(page.locator("#bin-preview-cap")).toContainText("last real render · these settings cannot be made");
  expect(await page.evaluate(() => (window as any).__jobs)).toBe(0);
});

// T180 (Q56 "real only, dimmed"): before the first render the view shows a plain box of the outer size, dimmed; then
// the real render, not dimmed. Runs on phone too (the layout risk named in the task).
test("first view: the outer-size box, dimmed, then the real render", async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as any).__seen = seen;
    new MutationObserver(() => {
      const h = document.getElementById("bin-preview");
      if (!h) return;
      const v = `${h.dataset.source}/${h.dataset.dim}`;
      if (seen.at(-1) !== v) seen.push(v);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-source", "data-dim"] });
  });
  await goHash(page, "#workshop");
  const host = page.locator("#bin-preview");
  await expect(host).toHaveAttribute("data-source", "render", { timeout: 60_000 });
  await expect(host).toHaveAttribute("data-dim", "0");
  const seen: string[] = await page.evaluate(() => (window as any).__seen);
  expect(seen[0]).toBe("box/1");
  expect(seen).not.toContain("box/0");
  expect(seen.at(-1)).toBe("render/0");
  // The box was the default 1 x 1 bin's outer size: 51.75 mm a side, 63.5 mm tall.
  await expect(host).toHaveAttribute("data-w", "51.75");
  await expect(host).toHaveAttribute("data-h", "63.5");
  await expect(page.locator("#bin-preview-cap")).toHaveText("real render (OpenSCAD)");
  // The view and its caption stay on screen and inside the page, with the notice in view below it.
  await expect(host.locator("canvas")).toBeVisible();
  const vw = page.viewportSize()!.width, b = (await host.boundingBox())!;
  expect(b.x).toBeGreaterThanOrEqual(0);
  expect(b.x + b.width).toBeLessThanOrEqual(vw + 1);
});
