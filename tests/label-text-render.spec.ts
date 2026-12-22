// T145 (A37): label text must reach the generator and the rendered model. A render with label text has
// more triangles than the same bin without it; the Workshop's own Render STL sends the typed text.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

const facets = (b: ArrayBuffer | Uint8Array) => {
  const u = b instanceof Uint8Array ? b : new Uint8Array(b);
  if (new TextDecoder().decode(u.subarray(0, 5)) === "solid") return (new TextDecoder().decode(u).match(/facet normal/g) || []).length;
  return new DataView(u.buffer, u.byteOffset).getUint32(80, true);
};

test("label text adds geometry to the rendered bin (generator call)", async ({ page }) => {
  test.setTimeout(180_000);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const r = await page.evaluate(async () => {
    const { client, toDefines, DEFAULT_BIN } = (window as any).sortimo;
    const go = async (labelText: string) => {
      const res = await client.render("sortimo_bin_v1.3.scad", toDefines({ ...DEFAULT_BIN, labelText })).result;
      return { ok: res.ok, stl: Array.from(new Uint8Array(res.stl ?? new ArrayBuffer(0))) };
    };
    return { none: await go(""), text: await go("WWW") };
  });
  expect(r.none.ok && r.text.ok).toBe(true);
  expect(facets(new Uint8Array(r.text.stl))).toBeGreaterThan(facets(new Uint8Array(r.none.stl)) + 50);
});

test("the Workshop's Render STL carries the typed label text", async ({ page }) => {
  test.setTimeout(180_000);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const get = async () => {
    if (await page.isVisible("#ws-adv > summary") && !(await page.locator("#ws-adv").evaluate((d) => (d as HTMLDetailsElement).open))) await page.click("#ws-adv > summary");
    await page.click("#render");
    await expect(page.locator("#download")).toBeVisible({ timeout: 90_000 });
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#download")]);
    const fs = await import("node:fs/promises");
    return facets(await fs.readFile((await dl.path())!));
  };
  await page.fill('input[name="labelText"]', "");
  const none = await get();
  await page.fill('input[name="labelText"]', "WWW");
  const text = await get();
  expect(text).toBeGreaterThan(none + 50);
  await expect(page.locator("#bin-preview")).toHaveAttribute("data-source", "render");
});

test("the Workshop sketch writes the label text on the shelf (T145)", async ({ page }) => {
  await goHash(page, "#workshop");
  const host = page.locator("#bin-preview");
  await expect(host).toHaveAttribute("data-source", "sketch");
  const shot = async () => host.locator("canvas").screenshot();
  await page.fill('input[name="labelText"]', "");
  await expect(host).toHaveAttribute("data-label-text", "");
  const none = await shot();
  await page.fill('input[name="labelText"]', "Tools");
  await expect(host).toHaveAttribute("data-label-text", "Tools");
  await page.waitForTimeout(300);
  const text = await shot();
  await page.screenshot({ path: test.info().outputPath("sketch-label.png") });
  expect(Buffer.compare(none, text)).not.toBe(0);
  // The slot style puts the text on its card, not the shelf.
  await page.locator('select[name="labelStyle"], input[name="labelStyle"][value="slot"]').first().evaluate((el) => {
    if (el instanceof HTMLSelectElement) { el.value = "slot"; el.dispatchEvent(new Event("change", { bubbles: true })); } else (el as HTMLInputElement).click();
  });
  await expect(host).toHaveAttribute("data-label-text", "");
});
