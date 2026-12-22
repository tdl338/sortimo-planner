// T145 (A37): label text must reach the generator and the rendered model. A render with label text has
// more triangles than the same bin without it; the Export STL of a Workshop bin carries the typed text.
import { expect, test, setEdgeLabel, placeFromWorkshop, exportStls } from "./base";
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

test("the label text typed in the Workshop reaches its render and its Export STL", async ({ page }) => {
  test.setTimeout(180_000);
  await goHash(page, "#planner");
  await page.click('[data-add-case="320"]');
  const make = async (text: string, name: string) => {
    await goHash(page, "#workshop");
    await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
    await setEdgeLabel(page, { text });
    await page.locator("#ws-view label", { hasText: "3D" }).click();
    await expect(page.locator("#bin-preview")).toHaveAttribute("data-dim", "0", { timeout: 60_000 });
    await expect(page.locator("#bin-preview")).toHaveAttribute("data-source", "render");
    await placeFromWorkshop(page, name);
  };
  await make("", "Plain");
  await make("WWW", "Lettered");
  const files = await exportStls(page);
  expect(Object.keys(files).sort()).toEqual(["Lettered.stl", "Plain.stl"]);
  expect(facets(files["Lettered.stl"]!)).toBeGreaterThan(facets(files["Plain.stl"]!) + 50);
});
