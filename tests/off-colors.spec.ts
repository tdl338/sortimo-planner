// T163: the Workshop's real render is OFF with part colors. Until the generator colors its parts (T161), the test
// patches the served generator with T154's color() calls: red on the dividers, green on the label shelf.
import { expect, test, type Page } from "@playwright/test";
import { goHash } from "./reload";

async function colorGenerator(page: Page) {
  await page.route("**/scad/lib/sortimo_bin.scad", async (route) => {
    const r = await route.fetch();
    const text = (await r.text())
      .replace("dividers(footprint, zone_ratios, div_top);", "color([1, 0, 0]) dividers(footprint, zone_ratios, div_top);")
      .replace("_nlabel(edge_angle,", "color([0, 1, 0]) _nlabel(edge_angle,");
    await route.fulfill({ response: r, body: text });
  });
}

async function zones(page: Page) {
  const form = page.locator("#bin-form");
  await form.locator('.dv-block[data-axis="x"]').getByRole("button", { name: "Across: one space more" }).click();
  await expect(form.locator('input[name="zonesX"]')).toHaveValue("1,1");
}

test("colored parts: dividers and shelf come out of the OFF as their own parts", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "desktop");
  test.setTimeout(120_000);
  await colorGenerator(page);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  await zones(page);
  const host = page.locator("#bin-preview");
  await expect(host).toHaveAttribute("data-auto", "done", { timeout: 60_000 });
  await expect(host).toHaveAttribute("data-source", "render");
  await expect(host).toHaveAttribute("data-render-parts", "shell divider shelf");
});

test("no part colors in the generator: one tint; Export still writes STL", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "desktop");
  test.setTimeout(120_000);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  await zones(page);
  const host = page.locator("#bin-preview");
  await expect(host).toHaveAttribute("data-auto", "done", { timeout: 60_000 });
  await expect(host).toHaveAttribute("data-source", "render");
  await expect(host).toHaveAttribute("data-render-parts", "");
  // The page's own client (Export, Render STL) still asks for STL by default.
  const head = await page.evaluate(async () => {
    const s = (window as any).sortimo;
    const r = await s.client.render("sortimo_bin_v1.3.scad", s.toDefines ? s.toDefines(s.DEFAULT_BIN) : []).result;
    return { ok: r.ok, off: !!r.off, head: new TextDecoder().decode(r.stl.slice(0, 5)) };
  });
  expect(head).toEqual({ ok: true, off: false, head: "solid" });
});
