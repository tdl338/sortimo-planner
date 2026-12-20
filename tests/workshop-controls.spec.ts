// T29 (G-09..G-15): the workshop's controls for scoops, stacking lip, label slot,
// divider labels and the printed label card reach the spec, refused options block
// with a reason, and the label card renders to its own download.
import { expect, test } from "@playwright/test";

test("new workshop controls reach the spec; refused options block with a reason", async ({ page }) => {
  await page.goto("#workshop");
  const form = page.locator("#bin-form");

  // Slot-only fields appear only for the slot style.
  await expect(form.locator('input[name="cardDepth"]')).toBeHidden();
  await form.locator('select[name="labelStyle"]').selectOption("slot");
  await expect(form.locator('input[name="cardDepth"]')).toBeVisible();

  // Scoop radius and lip height are off until a scoop / the lip is on.
  await expect(form.locator('input[name="scoopRadius"]')).toBeDisabled();
  await form.locator('input[name="scoopFront"]').check();
  await expect(form.locator('input[name="scoopRadius"]')).toBeEnabled();
  await expect(form.locator('input[name="lipHeight"]')).toBeDisabled();
  await form.locator('input[name="stackingLip"]').check();
  await expect(form.locator('input[name="lipHeight"]')).toBeEnabled();

  // Out-of-range values are clamped to the Customizer range, so the render never gets them.
  await form.locator('input[name="scoopRadius"]').fill("99");
  await form.locator('input[name="lipHeight"]').fill("0.2");
  const advanced = () => page.locator("#adv-labels").evaluate((d: HTMLDetailsElement) => (d.open = true)); // the code field sits under "Advanced" (WS-07)
  await advanced();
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
  await expect(form.locator('select[name="labelStyle"]')).toHaveValue("slot");
  await expect(form.locator('input[name="scoopFront"]')).toBeChecked();
  await expect(form.locator('input[name="dividerLabels"]')).toHaveValue("0,0,right");

  // A divider label with no divider beside it is refused, with the reason.
  await advanced();
  await form.locator('input[name="dividerLabels"]').fill("0,0,right");
  await expect(page.locator("#issues li.block")).toContainText("can't be placed");
  await form.locator('input[name="dividerLabels"]').fill("");

  // A slot label on a half-cell edge: no card fits, so Render is blocked with the reason.
  await form.locator('input[name="footprintX"]').fill("0.5");
  await form.locator('input[name="footprintX"]').dispatchEvent("input");
  await expect(page.locator("#issues li.block")).toContainText("No label card fits");
  await expect(page.locator("#render")).toBeDisabled();
  await form.locator('select[name="labelStyle"]').selectOption("shelf");
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await expect(page.locator("#render")).toBeEnabled();
});

test("the printed label card renders and downloads on its own", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const card = page.locator("#card-form");
  await card.locator('input[name="cardText"]').fill("M3 nuts");
  await card.locator('select[name="cardLength"]').selectOption("20");
  await page.click("#render-card");
  await expect(page.locator("#card-download")).toBeVisible({ timeout: 90_000 });
  await expect(page.locator("#card-status")).toContainText("Card ready");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#card-download")]);
  expect(dl.suggestedFilename()).toBe("sortimo_card_20mm_M3_nuts.stl");
  const head = (await (await import("node:fs/promises")).readFile((await dl.path())!)).subarray(0, 5).toString();
  expect(head).toBe("solid");
  // The bin result is untouched by a card render.
  await expect(page.locator("#download")).toBeHidden();
});

test("render shows a progress bar and elapsed seconds while it runs", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  // A big bin with scoops takes a few seconds, long enough to see the progress.
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("6");
  await form.locator('input[name="footprintY"]').fill("4");
  await form.locator('input[name="zonesX"]').fill("1,1,1,1");
  await form.locator('input[name="scoopFront"]').check();
  await page.click("#render");
  await expect(page.locator("#progress")).toBeVisible();
  await expect(page.locator("#status")).toContainText(/Queued|Rendering/);
  await expect(page.locator("#download")).toBeVisible({ timeout: 90_000 });
  await expect(page.locator("#progress")).toBeHidden();
});

test("live 3D bin preview redraws on field change, no render, with caption (WS-01)", async ({ page }) => {
  await page.goto("#workshop");
  const host = page.locator("#bin-preview");
  await expect(page.getByText("drawn in the browser, no render")).toBeVisible();
  await expect(host.locator("canvas")).toBeVisible();
  await expect(host).toHaveAttribute("data-h", "63.5");
  const w0 = Number(await host.getAttribute("data-w"));
  const draws = Number(await host.getAttribute("data-draws"));
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("3");
  await expect(host).not.toHaveAttribute("data-w", String(w0));
  await form.locator('input[name="heightSel"][value="H95"]').check({ force: true });
  await expect(host).toHaveAttribute("data-h", "95.5");
  expect(Number(await host.getAttribute("data-draws"))).toBeGreaterThan(draws);
  await expect(host).toHaveAttribute("data-chamfer", "7");
  await expect(page.locator("#result")).toBeHidden(); // nothing was rendered
});

test("live preview also draws dividers, label, scoops and lip (WS-02)", async ({ page }) => {
  await page.goto("#workshop");
  const host = page.locator("#bin-preview");
  const form = page.locator("#bin-form");
  await expect(host).toHaveAttribute("data-dividers", "0");
  await expect(host).toHaveAttribute("data-label", "shelf");
  await expect(host).toHaveAttribute("data-lip", "0");
  await form.locator('input[name="zonesX"]').fill("1,2");
  await form.locator('input[name="zonesY"]').fill("1,1,1");
  await expect(host).toHaveAttribute("data-dividers", "3");
  await form.locator('input[name="scoopFront"]').check();
  await expect(host).toHaveAttribute("data-scoops", "front");
  await form.locator('input[name="stackingLip"]').check();
  await expect(host).not.toHaveAttribute("data-lip", "0");
});

test("preview toggles between 3D, Top and Section views (WS-03)", async ({ page }) => {
  await page.goto("#workshop");
  const host = page.locator("#bin-preview");
  const group = host.getByRole("radiogroup", { name: "Preview view" });
  await expect(group.getByRole("radio", { name: "3D" })).toBeChecked();
  await expect(host).toHaveAttribute("data-view", "3d");
  const draws = Number(await host.getAttribute("data-draws"));
  await group.getByText("Top", { exact: true }).click();
  await expect(host).toHaveAttribute("data-view", "top");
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
