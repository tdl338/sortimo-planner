// T124: the vertical card slot in the Workshop: its fields, its minimum height, a real render, and save.
import { expect, test, type Locator, openLabels, setEdgeLabel } from "./base";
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
  const style = (v: string) => form.locator(`input[name="labelStyle"][value="${v}"]`); // hidden: the bin's state
  // The dialog offers the three edge styles; a vertical slot has card fields and no shelf text fields.
  const dlg = page.locator("#label-dialog"), df = (n: string) => dlg.locator(`[data-f="${n}"]`);
  await page.locator("#label-picker [data-edit-edge]").click();
  await expect(dlg.locator('.ld-tile[data-kind="shelf"], .ld-tile[data-kind="slot"], .ld-tile[data-kind="vslot"]')).toHaveCount(3);
  await dlg.locator('.ld-tile[data-kind="vslot"]').click();
  for (const n of ["cardDepth", "cardThickness", "labelHeight"]) await expect(df(n)).toBeVisible();
  for (const n of ["textSize", "labelTextFacing"]) await expect(df(n)).toHaveCount(0);
  await dlg.locator("#ld-cancel").click();
  await expect(style("shelf")).toBeChecked(); // Cancel changed nothing

  await setEdgeLabel(page, { style: "vslot" });
  await expect(style("vslot")).toBeChecked();
  await expect(page.locator("#card-form")).toBeVisible();
  await expect(page.locator("#cards-n")).toHaveText("1 card");
  await expect(page.locator("#cards-list")).toContainText("(label slot)");

  await pick(form.locator('input[name="heightSel"][value="custom"]'));
  await f("customHeight").fill("20");
  await expect(page.locator("#issues li.block")).toContainText("below the minimum 20.9 mm");
  await expect(page.locator("#render")).toBeDisabled();
  await f("customHeight").fill("25");
  await expect(page.locator("#issues li.block")).toHaveCount(0);

  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  await page.locator("#ws-adv > summary").click();
  await page.click("#render");
  await expect(page.locator("#status")).toContainText("Done in", { timeout: 60_000 });
  await expect(page.locator("#log")).toContainText("Label card (back edge): 30 x 8 x 0.5 mm");
  await expect(page.locator("#log")).not.toContainText("WARNING");
  await expect(page.locator("#bin-preview")).toHaveAttribute("data-source", "render");
  await page.screenshot({ path: test.info().outputPath("vslot-render.png") });

  await page.locator("#bin-name").fill("Upright");
  await page.click("#save-open");
  await page.click("#sv-go");
  const saved = () => page.evaluate(() => (window as any).sortimo.store.project.library.find((b: any) => b.versions.at(-1).bin.name === "Upright").versions[0].bin.spec.labelStyle);
  expect(await saved()).toBe("vslot");
  await expect(style("vslot")).toBeChecked();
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
