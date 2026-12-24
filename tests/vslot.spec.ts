// T124: the vertical card slot in the Workshop: its fields, its minimum height, a real render, and save.
import { expect, test, type Locator, openLabels, setEdgeLabel, SIDE_ROWS } from "./base";
import { goHash, reloadFresh } from "./reload";

async function pick(input: Locator) {
  if (!(await input.isChecked())) await input.locator("xpath=ancestor::label[1]").click();
  await expect(input).toBeChecked();
}

test("vertical slot: fields, minimum height, render and save", async ({ page }) => {
  test.setTimeout(150_000);
  await goHash(page, "#workshop");
  await openLabels(page);
  const form = page.locator(".workshop");
  const f = (n: string) => form.locator(`[name="${n}"]`);
  const side = page.locator(SIDE_ROWS); // the whole-side label's row
  // The dialog offers the three edge styles; a vertical slot has card fields and no shelf text fields.
  const dlg = page.locator("#label-dialog"), df = (n: string) => dlg.locator(`[data-f="${n}"]`);
  await side.locator("[data-edit-n]").click();
  await expect(dlg.locator('.ld-tile[data-kind="shelf"], .ld-tile[data-kind="slot"], .ld-tile[data-kind="vslot"]')).toHaveCount(3);
  await dlg.locator('.ld-tile[data-kind="vslot"]').click();
  for (const n of ["cardDepth", "cardThickness"]) await expect(df(n)).toBeVisible();
  for (const n of ["textSize", "labelTextFacing", "labelHeight"]) await expect(df(n)).toHaveCount(0); // A65 §4
  await dlg.locator("#ld-cancel").click();
  await expect(side).toHaveAttribute("data-kind", "shelf"); // Cancel changed nothing

  await setEdgeLabel(page, { style: "vslot" });
  await expect(side).toHaveAttribute("data-kind", "vslot");
  await expect(page.locator("#card-form")).toBeVisible();
  await expect(page.locator("#cards-n")).toHaveText("1 card");
  await expect(page.locator("#cards-list")).toContainText("(label slot)");

  await pick(form.locator('input[name="heightSel"][value="custom"]'));
  await f("customHeight").fill("20");
  await expect(page.locator("#issues li.block")).toContainText("below the minimum 20.9 mm");
  await expect(page.locator("#bin-form")).toHaveAttribute("data-blocked", "true");
  await f("customHeight").fill("25");
  await expect(page.locator("#issues li.block")).toHaveCount(0);

  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  await page.locator("#ws-view label", { hasText: "3D" }).click(); // T180: the real render comes by itself in the 3D view
  await expect(page.locator("#bin-preview")).toHaveAttribute("data-dim", "0", { timeout: 60_000 });
  await expect(page.locator("#bin-preview")).toHaveAttribute("data-source", "render");
  await expect(page.locator("#bin-preview-cap")).toHaveText("real render (OpenSCAD)");
  await page.screenshot({ path: test.info().outputPath("vslot-render.png") });

  await page.locator("#bin-name").fill("Upright");
  await page.click("#save-open");
  await page.click("#sv-go");
  const saved = () => page.evaluate(() => (window as any).sortimo.store.project.library.find((b: any) => b.versions.at(-1).bin.name === "Upright").versions[0].bin.spec.labels?.[0]?.kind);
  expect(await saved()).toBe("vslot");
  // The generator's own lines for the saved bin: the card it makes, and no warning.
  const logs: string[] = await page.evaluate(async () => {
    const { client, toDefines, store } = (window as any).sortimo;
    const spec = store.project.library.find((b: any) => b.versions.at(-1).bin.name === "Upright").versions[0].bin.spec;
    return (await client.render("sortimo_bin_v1.3.scad", toDefines(spec)).result).logs;
  });
  expect(logs.join("\n")).toContain("Label card back,vslot: 30 x 8 x 0.5 mm");
  expect(logs.filter((l) => /WARNING/.test(l))).toEqual([]);
  await expect(side).toHaveAttribute("data-kind", "vslot");
  await reloadFresh(page);
  await expect.poll(saved).toBe("vslot");
});

test("vertical slot: the heaviest bin renders in the worker", async ({ page }) => {
  test.setTimeout(180_000);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const r = await page.evaluate(async () => {
    const { client, toDefines, DEFAULT_BIN } = (window as any).sortimo;
    const spec = { ...DEFAULT_BIN, footprintX: 8, footprintY: 6, height: "H95", zonesX: "1,1,1,1,1,1,1,1", zonesY: "1,1,1,1,1,1",
      labelText: "Huge", labelStyle: "vslot", scoopFront: true, scoopBack: true, scoopLeft: true, scoopRight: true, stackingLip: true };
    const res = await client.render("sortimo_bin_v1.3.scad", toDefines(spec)).result;
    return { ok: res.ok, code: res.exitCode, bytes: res.stl?.byteLength ?? 0, onPage: client.onPage };
  });
  expect(r.ok, `exit ${r.code}`).toBe(true);
  expect(r.bytes).toBeGreaterThan(1000);
  expect(r.onPage).toBe(false);
});
