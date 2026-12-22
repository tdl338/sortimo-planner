// Lane N (T122) N-02..N-04: the Workshop's divider control (− / + and Equal · Custom per direction) and the flat Top drawing.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

test("Across: + / − save equal ratios; Custom shows Top, + splits the widest space; Equal and back restores it", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  const across = form.locator('.dv-block[data-axis="x"]');
  const zx = form.locator('input[name="zonesX"]');
  await expect(across.getByRole("button", { name: "Across: one space less" })).toBeDisabled();
  await across.getByRole("button", { name: "Across: one space more" }).click();
  await expect(zx).toHaveValue("1,1");
  await expect(page.getByTestId("dv-cap-x")).toHaveText("each 48.3 mm");
  await expect(across.locator(".dv-n")).toHaveText("2");

  // To Custom: nothing saved, the centre shows Top.
  await across.getByText("Custom", { exact: true }).click();
  await expect(zx).toHaveValue("1,1");
  await expect(page.getByRole("radio", { name: "Top" })).toBeChecked();
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  await expect(svg).toBeVisible();
  await expect(svg).toHaveAttribute("data-nx", "2");

  // Worked example: 40,56.5 then + gives 40,27,28.
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await zx.fill("40,56.5");
  await expect(page.getByTestId("dv-cap-x")).toHaveText("40 · 56.5 mm");
  await across.getByRole("button", { name: "Across: one space more" }).click();
  await expect(zx).toHaveValue("40,27,28");
  await expect(page.getByTestId("dv-cap-x")).toHaveText("40 · 27 · 28 mm");
  await expect(svg).toHaveAttribute("data-nx", "3");
  await expect(svg.locator('.dv-space[data-space="0,0"]')).toHaveAttribute("data-size", /^40 × /);

  // To Equal spreads them; back to Custom with the same number restores the last positions.
  await across.getByText("Equal", { exact: true }).click();
  await expect(zx).toHaveValue("1,1,1");
  await across.getByText("Custom", { exact: true }).click();
  await expect(zx).toHaveValue("40,27,28");
});

test("Top draws the label shelf at its edge and a card holder; − takes the holder on the last divider with it", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await form.locator('input[name="zonesX"]').fill("1,1");
  await form.locator('input[name="dividerLabels"]').fill("0,0,right");
  await page.getByRole("radiogroup", { name: "Centre view" }).getByText("Top", { exact: true }).click();
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  await expect(svg.locator('.dv-holder[data-holder="0,0,right"]')).toHaveCount(1);
  await expect(svg.locator(".dv-shelf")).toHaveAttribute("data-edge", "back");
  // The hinge (back) shelf is drawn at the top: its y is above the cells' middle.
  const shelf = await svg.locator(".dv-shelf").boundingBox(), cell = await svg.locator(".dv-cell").first().boundingBox();
  expect(shelf!.y).toBeLessThan(cell!.y + cell!.height / 2);
  await form.locator('.dv-block[data-axis="x"]').getByRole("button", { name: "Across: one space less" }).click();
  await expect(form.locator('input[name="zonesX"]')).toHaveValue("1");
  await expect(form.locator('input[name="dividerLabels"]')).toHaveValue("");
  await expect(svg.locator(".dv-holder")).toHaveCount(0);
  await expect(page.getByTestId("dv-note")).toHaveText("1 card holder went with the divider.");
});

test("N-05: drag a Custom divider: whole mm on the left, snaps to 1/2, Esc puts it back, off the bin removes it", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  const across = form.locator('.dv-block[data-axis="x"]');
  await across.getByRole("button", { name: "Across: one space more" }).click();
  await across.getByText("Custom", { exact: true }).click();
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true));
  const zx = form.locator('input[name="zonesX"]');
  await zx.fill("40,56.5");
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  await expect(svg.locator('.dv-space[data-space="0,0"]')).toHaveAttribute("data-size", /^40 × /);
  // px per mm, from the drawn size and the viewBox.
  const pxmm = async () => svg.evaluate((s) => s.getBoundingClientRect().width / (s as SVGSVGElement).viewBox.baseVal.width);
  const knob = async () => { const k = svg.locator('.dv-knob[data-dv-axis="x"][data-dv-k="0"]').first(); await k.scrollIntoViewIfNeeded(); return (await k.boundingBox())!; };
  const drag = async (dmm: number, dyPx = 0, release: "up" | "esc" = "up") => {
    const b = await knob(), s = await pxmm(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 2, y, { steps: 2 });
    await page.mouse.move(x + dmm * s, y + dyPx, { steps: 6 });
    if (release === "esc") { await page.keyboard.press("Escape"); await page.mouse.up(); } else await page.mouse.up();
  };

  await drag(15.2);
  await expect(zx).toHaveValue("55,41.5");
  await drag(-6.6); // 48.4: within 1.5 mm of 1/2 (48.25), so it snaps there
  await expect(zx).toHaveValue("1,1");
  await zx.fill("40,56.5");
  await drag(12, 0, "esc");
  await expect(zx).toHaveValue("40,56.5");
  await expect(svg.locator(".dv-bubble")).toHaveCount(0);
  // Off the bin, by more than 48px: the bubble says so, and letting go removes it.
  const b = await knob(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  await page.mouse.move(x, y - 90, { steps: 6 });
  await expect(svg.locator(".dv-bubble")).toContainText("Let go to remove");
  await page.mouse.up();
  await expect(zx).toHaveValue("1");
});

test("N-06 / N-06b: click the hinge edge to add an Across divider, then − 1 mm, + 1 mm and Remove in the divider bar", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  const across = form.locator('.dv-block[data-axis="x"]');
  await across.getByText("Custom", { exact: true }).click();
  const zx = form.locator('input[name="zonesX"]');
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  const strip = svg.locator('.dv-add[data-edge="back"]');
  await strip.scrollIntoViewIfNeeded();
  const b = (await strip.boundingBox())!;
  const pxmm = await svg.evaluate((s) => s.getBoundingClientRect().width / (s as SVGSVGElement).viewBox.baseVal.width);
  // 30 mm in from the left wall: the new divider's middle.
  const x = b.x + 30 * pxmm, y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await expect(svg.locator(".dv-addline")).toHaveCount(1);
  await expect(svg.locator(".dv-bubble")).toContainText("29 · 67.5 mm");
  await page.mouse.down(); await page.mouse.up();
  await expect(zx).toHaveValue("29,67.5");
  const bar = page.getByTestId("dv-dbar");
  await expect(bar).toBeVisible();
  await expect(bar).toContainText("Divider 1 of 1 · across");
  await expect(bar).toContainText("29 mm left");
  await bar.getByRole("button", { name: "+ 1 mm" }).click();
  await expect(zx).toHaveValue("30,66.5");
  await bar.getByRole("button", { name: "− 1 mm" }).click();
  await expect(zx).toHaveValue("29,67.5");
  await bar.getByRole("button", { name: "Remove" }).click();
  await expect(zx).toHaveValue("1");
  await expect(bar).toBeHidden();
});

test("N-08: a narrow column is filled and warned about under the drawing; saving is not blocked", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  const across = form.locator('.dv-block[data-axis="x"]');
  await across.getByRole("button", { name: "Across: one space more" }).click();
  await across.getByText("Custom", { exact: true }).click();
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true));
  const sl = form.locator('input[name="scoopLeft"]');
  if ((await sl.count()) && (await sl.isChecked())) await sl.evaluate((i) => (i as HTMLInputElement).click());
  await form.locator('input[name="zonesX"]').fill("14,82.5");
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  await expect(svg.locator('.dv-cell.narrow[data-cell="0,0"]')).toHaveCount(1);
  await expect(page.getByTestId("dv-warn")).toHaveText("Left column is 14 mm wide. A finger needs about 20 mm.");
  await form.locator('input[name="zonesX"]').fill("40,56.5");
  await expect(page.getByTestId("dv-warn")).toBeHidden();
});
