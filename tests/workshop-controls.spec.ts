// T29 (G-09..G-15): the workshop's controls for scoops, stacking lip, label slot,
// divider labels and the printed label card reach the spec, refused options block
// with a reason, and the label card renders to its own download.
import { expect, test, type Locator } from "@playwright/test";
import { goHash } from "./reload";

// Hidden radios and chips: click their label as a person does (a forced check() on the hidden input sometimes misses in Firefox).
async function pick(input: Locator) {
  if (!(await input.isChecked())) await input.locator("xpath=ancestor::label[1]").click();
  await expect(input).toBeChecked();
}

test("new workshop controls reach the spec; refused options block with a reason", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");

  // Slot-only fields appear only for the slot style.
  await expect(form.locator('input[name="cardDepth"]')).toBeHidden();
  await pick(form.locator('input[name="labelStyle"][value="slot"]'));
  await expect(form.locator('input[name="cardDepth"]')).toBeVisible();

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
  const advanced = () => page.locator("#adv-labels").evaluate((d: HTMLDetailsElement) => (d.open = true)); // the code field sits under "Advanced" (WS-07)
  await advanced();
  await expect(form.locator('input[name="dividerLabels"]')).toBeHidden(); // T146: no dividers, no code field
  await form.locator('input[name="zonesX"]').fill("1,1");
  await form.locator('input[name="dividerLabels"]').fill(" 0,0,right ");
  await page.locator("#bin-name").fill("Ctl");
  await page.click("#save-open");
  await page.click("#sv-go");
  const saved = await page.evaluate(() => {
    const p = (window as any).sortimo.store.project;
    return p.library.find((b: any) => b.name === "Ctl").versions[0].spec;
  });
  expect(saved).toMatchObject({ labelStyle: "slot", scoopFront: true, scoopRadius: 30, stackingLip: true, lipHeight: 1, dividerLabels: "0,0,right" });
  // Reloaded from the library, the controls show the saved values.
  await expect(form.locator('input[name="labelStyle"][value="slot"]')).toBeChecked();
  await expect(form.locator('input[name="scoopFront"]')).toBeChecked();
  await expect(form.locator('input[name="dividerLabels"]')).toHaveValue("0,0,right");

  // A divider label with no divider beside it is refused, with the reason.
  await advanced();
  await form.locator('input[name="zonesX"]').fill("1");
  await form.locator('input[name="dividerLabels"]').fill("0,0,right"); // still shown: a code with no divider can be cleared
  await expect(page.locator("#issues li.block")).toContainText("can't be placed");
  await form.locator('input[name="dividerLabels"]').fill("");

  // A slot label on a half-cell edge: no card fits, so Render is blocked with the reason.
  await form.locator('input[name="footprintX"]').fill("0.5");
  await form.locator('input[name="footprintX"]').dispatchEvent("input");
  await expect(page.locator("#issues li.block")).toContainText("No label card fits");
  await expect(page.locator("#render")).toBeDisabled();
  await pick(form.locator('input[name="labelStyle"][value="shelf"]'));
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await expect(page.locator("#render")).toBeEnabled();
});

test("render shows a progress bar and elapsed seconds while it runs", async ({ page }) => {
  test.setTimeout(120_000);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  // T168: a render can finish in under a second, too fast to poll, so a watcher set before the click records
  // whether the progress bar and the elapsed-seconds status were shown.
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("6");
  await form.locator('input[name="footprintY"]').fill("4");
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true)); // N-03: the ratios are under Advanced
  await form.locator('input[name="zonesX"]').fill("1,1,1,1");
  await pick(form.locator('input[name="scoopFront"]'));
  await page.locator("#ws-adv > summary").click(); // L-07: Render STL sits under Advanced
  await page.evaluate(() => {
    const p = document.getElementById("progress")!, st = document.getElementById("status")!;
    const seen = ((window as any).__seen = { progress: false, status: "" });
    new MutationObserver(() => {
      if (!p.hidden) seen.progress = true;
      if (!p.hidden && /Queued|Rendering/.test(st.textContent ?? "")) seen.status = st.textContent ?? "";
    }).observe(document.body, { attributes: true, childList: true, characterData: true, subtree: true });
  });
  await page.click("#render");
  await expect(page.locator("#download")).toBeVisible({ timeout: 90_000 });
  await expect(page.locator("#progress")).toBeHidden();
  const seen = await page.evaluate(() => (window as any).__seen);
  expect(seen.progress).toBe(true);
  expect(seen.status).toMatch(/^(Queued…|Rendering… (page may pause )?[0-9]+ s)$/);
});

test("live 3D bin preview redraws on field change, no render, with caption (WS-01)", async ({ page }) => {
  await goHash(page, "#workshop");
  const host = page.locator("#bin-preview");
  await expect(page.getByText("drawn in the browser, no render")).toBeAttached(); // K-05 hides the caption; it stays in the page
  await expect(host.locator("canvas")).toBeVisible();
  await expect(host).toHaveAttribute("data-h", "63.5");
  const w0 = Number(await host.getAttribute("data-w"));
  const draws = Number(await host.getAttribute("data-draws"));
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("3");
  await expect(host).not.toHaveAttribute("data-w", String(w0));
  await pick(form.locator('input[name="heightSel"][value="H95"]'));
  await expect(host).toHaveAttribute("data-h", "95.5");
  expect(Number(await host.getAttribute("data-draws"))).toBeGreaterThan(draws);
  await expect(host).toHaveAttribute("data-chamfer", "7");
  await expect(page.locator("#result")).toBeHidden(); // nothing was rendered
});

test("live preview also draws dividers, label, scoops and lip (WS-02)", async ({ page }) => {
  await goHash(page, "#workshop");
  const host = page.locator("#bin-preview");
  const form = page.locator("#bin-form");
  await expect(host).toHaveAttribute("data-dividers", "0");
  await expect(host).toHaveAttribute("data-label", "shelf");
  await expect(host).toHaveAttribute("data-lip", "0");
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true)); // N-03: the ratios are under Advanced
  await form.locator('input[name="zonesX"]').fill("1,2");
  await form.locator('input[name="zonesY"]').fill("1,1,1");
  await expect(host).toHaveAttribute("data-dividers", "3");
  await pick(form.locator('input[name="scoopFront"]'));
  await expect(host).toHaveAttribute("data-scoops", "front");
  await form.locator('input[name="stackingLip"]').check();
  await expect(host).not.toHaveAttribute("data-lip", "0");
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
