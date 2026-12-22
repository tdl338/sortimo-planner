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
  // An edit: the sketch at once, then the real render of the new size.
  const fx = page.locator('#bin-form input[name="footprintX"]');
  await fx.fill("2");
  await fx.dispatchEvent("change");
  await expect(host).toHaveAttribute("data-source", "sketch");
  await expect(host).toHaveAttribute("data-auto", "done", { timeout: 60_000 });
  await expect(host).toHaveAttribute("data-source", "render");
  // Back to 1: in the cache, shown without a new render.
  await fx.fill("1");
  await fx.dispatchEvent("change");
  await expect(host).toHaveAttribute("data-auto", "cached");
  await expect(host).toHaveAttribute("data-source", "render");
  expect(await page.evaluate(() => (window as any).sortimo.autoCache.size())).toBe(2);
  // A size the form blocks (7 x 7) does not render; the last real render stays, marked stale.
  await page.getByRole("radiogroup", { name: "Centre view" }).getByText("3D", { exact: true }).click();
  await fx.fill("7");
  await page.locator('#bin-form input[name="footprintY"]').fill("7");
  await page.locator('#bin-form input[name="footprintY"]').dispatchEvent("change");
  await expect(host).toHaveAttribute("data-auto", "blocked");
  await expect(host).toHaveAttribute("data-source", "render");
  await expect(page.locator("#bin-preview-cap")).toContainText("last real render");
  expect(await page.evaluate(() => (window as any).__jobs)).toBe(0);
});
