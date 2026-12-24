// T29 (G-09..G-15): the workshop's controls for scoops, stacking lip, label slot,
// divider labels and the printed label card reach the spec, refused options block
// with a reason, and the label card reaches the generator.
import { clickGo, expect, test, type Locator, answered, openLabels, setZones, addHolder, setEdgeLabel, SIDE_ROWS } from "./base";
import { goHash } from "./reload";

// Hidden radios and chips: click their label as a person does (a forced check() on the hidden input sometimes misses in Firefox).
async function pick(input: Locator) {
  if (!(await input.isChecked())) await input.locator("xpath=ancestor::label[1]").click();
  await expect(input).toBeChecked();
}

test("new workshop controls reach the spec; refused options block with a reason", async ({ page }) => {
  await goHash(page, "#workshop");
  await answered(page); // T236: the preload's LIMITS and the bin's PLAN are in before the first click
  await openLabels(page);
  const form = page.locator(".workshop");

  // Slot-only fields appear only for the slot style (in the label's dialog).
  const dlg = page.locator("#label-dialog");
  await page.locator(SIDE_ROWS).locator("[data-edit-n]").click();
  await expect(dlg.locator('[data-f="labelHeight"]')).toBeVisible();
  await expect(dlg.locator('[data-f="cardDepth"]')).toHaveCount(0);
  await dlg.locator('.ld-tile[data-kind="slot"]').click();
  await expect(dlg.locator('[data-f="cardDepth"]')).toBeVisible();
  await clickGo(dlg);
  await expect(page.locator(SIDE_ROWS)).toHaveAttribute("data-kind", "slot");

  // Scoop radius and lip height are off until a scoop / the lip is on.
  await expect(form.locator('input[name="scoopRadius"]')).toBeHidden();
  await pick(form.locator('input[name="scoopFront"]'));
  await expect(form.locator('input[name="scoopRadius"]')).toBeVisible();
  await expect(form.locator('input[name="lipHeight"]')).toBeHidden();
  await form.locator('input[name="stackingLip"]').check();
  await expect(form.locator('input[name="lipHeight"]')).toBeVisible();

  // Out-of-range values are clamped to the Customizer range, so the render never gets them.
  await form.locator('input[name="scoopRadius"]').fill("99");
  await form.locator('input[name="lipHeight"]').fill("0.2");
  await setZones(page, "1,1");
  await addHolder(page, "1,0,left");
  await page.locator("#bin-name").fill("Ctl");
  await page.click("#save-open");
  await page.click("#sv-go");
  const saved = await page.evaluate(() => {
    const p = (window as any).sortimo.store.project;
    return p.library.find((b: any) => b.versions.at(-1).bin.name === "Ctl").versions[0].bin.spec;
  });
  expect(saved).toMatchObject({ scoopFront: true, scoopRadius: 30, stackingLip: true, lipHeight: 1, labels: [{ face: "back", kind: "slot" }, { col: 1, row: 0, face: "left" }] });
  // Reloaded from the library, the controls show the saved values.
  await expect(form.locator('input[name="scoopFront"]')).toBeChecked();
  await openLabels(page);
  await expect(page.locator(SIDE_ROWS)).toHaveAttribute("data-kind", "slot");
  await expect(page.locator('#label-picker li[data-entry="1,0,left"]')).toHaveCount(1);

  // A holder whose compartment is gone is refused, with the reason; the Labels list removes it.
  await setZones(page, "1");
  await expect(page.locator("#issues li.block")).toContainText("can't be placed");
  await page.locator("#label-picker li.bad button[data-remove]").click();
  await expect(page.locator("#issues li.block")).toHaveCount(0);

  // A slot label on a half-cell edge: no card fits, so the bin is blocked with the reason.
  await form.locator('input[name="footprintX"]').fill("0.5");
  await form.locator('input[name="footprintX"]').dispatchEvent("input");
  await expect(page.locator("#issues li.block")).toContainText("no label card fits the hinge side");
  await expect(page.locator("#bin-form")).toHaveAttribute("data-blocked", "true");
  await setEdgeLabel(page, { style: "shelf" });
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await expect(page.locator("#issues")).toHaveAttribute("data-checking", ""); // the generator has answered
  await expect(page.locator("#bin-form")).toHaveAttribute("data-blocked", "false");
});

test("while the real render runs, the 3D view is dimmed and says it is updating (T180)", async ({ page }) => {
  test.setTimeout(120_000);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const host = page.locator("#bin-preview"), cap = page.locator("#bin-preview-cap");
  await expect(host).toHaveAttribute("data-dim", "0", { timeout: 60_000 }); // the first render is in
  // T168: a render can finish in under a second, too fast to poll, so a watcher set before the edits records it.
  await page.evaluate(() => {
    const seen: string[] = ((window as any).__seen = []);
    new MutationObserver(() => {
      const h = document.getElementById("bin-preview")!;
      if (h.dataset.auto === "rendering") seen.push(`${h.dataset.dim} ${document.getElementById("bin-preview-cap")!.textContent}`);
    }).observe(document.body, { attributes: true, childList: true, characterData: true, subtree: true });
  });
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("6");
  await form.locator('input[name="footprintY"]').fill("4");
  await setZones(page, "1,1,1,1");
  await pick(form.locator('input[name="scoopFront"]'));
  await expect(host).toHaveAttribute("data-dim", "0", { timeout: 90_000 });
  await expect(cap).toHaveText("real render (OpenSCAD)");
  const seen: string[] = await page.evaluate(() => (window as any).__seen);
  expect(seen).toContain("1 last real render · updating…");
});

test("3D view follows the form: the outer-size box or the last render, dimmed, then the real render (WS-01, T180)", async ({ page }) => {
  await goHash(page, "#workshop");
  const host = page.locator("#bin-preview");
  await expect(page.locator("#bin-preview-cap")).toHaveText(/^(outer size only · rendering the bin…|real render \(OpenSCAD\))$/); // K-05 hides the caption; it stays in the page
  await expect(host.locator("canvas")).toBeVisible();
  await expect(host).toHaveAttribute("data-h", "63.5");
  const w0 = Number(await host.getAttribute("data-w"));
  const draws = Number(await host.getAttribute("data-draws"));
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("3");
  await expect(host).not.toHaveAttribute("data-w", String(w0));
  await expect(host).toHaveAttribute("data-dim", "1");
  await pick(form.locator('input[name="heightSel"][value="H95"]'));
  await expect(host).toHaveAttribute("data-h", "95.5");
  expect(Number(await host.getAttribute("data-draws"))).toBeGreaterThan(draws);
  await expect(host).toHaveAttribute("data-source", "render", { timeout: 60_000 });
  await expect(host).toHaveAttribute("data-dim", "0", { timeout: 60_000 });
  await expect(page.locator("#bin-preview-cap")).toHaveText("real render (OpenSCAD)");
});

test("preview toggles between 3D, Top and Section views in the one view segment (WS-03, K-05)", async ({ page }) => {
  await goHash(page, "#workshop");
  const host = page.locator("#bin-preview");
  const group = page.getByRole("radiogroup", { name: "Centre view" });
  await expect(group.getByRole("radio", { name: "3D" })).toBeChecked();
  await expect(host).toHaveAttribute("data-view", "3d");
  const draws = Number(await host.getAttribute("data-draws"));
  await group.getByText("Top", { exact: true }).click();
  // N-04: Top is the flat drawing, not the 3D camera.
  await expect(page.getByTestId("dv-top").locator("svg.dv-top-svg")).toBeVisible();
  await expect(host).toBeHidden();
  await expect(group.getByRole("radio", { name: "Top" })).toBeChecked();
  await group.getByText("Section", { exact: true }).click();
  await expect(host).toHaveAttribute("data-view", "section");
  // The view survives a field change and the canvas stays drawn.
  await page.locator("#bin-form").locator('input[name="footprintX"]').fill("3");
  await expect(host).toHaveAttribute("data-view", "section");
  expect(Number(await host.getAttribute("data-draws"))).toBeGreaterThan(draws);
  await group.getByText("3D", { exact: true }).click();
  await expect(host).toHaveAttribute("data-view", "3d");
  await expect(host.locator("canvas")).toBeVisible();
});
