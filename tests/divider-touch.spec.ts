// Lane N (T122) N-10: on a phone the divider bar, the warnings and the Dividers group come right under the drawing.
import { expect, test } from "@playwright/test";
import { goHash } from "./reload";

test("N-10 Workshop phone: divider bar and Dividers group sit right under the drawing", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone only");
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  const across = form.locator('.dv-block[data-axis="x"]');
  await across.getByRole("button", { name: "Across: one space more" }).click();
  await across.getByText("Custom", { exact: true }).click();
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  await expect(svg).toBeVisible();
  const knob = svg.locator('.dv-knob[data-dv-axis="x"][data-dv-k="0"]').first();
  await knob.scrollIntoViewIfNeeded();
  await knob.tap();
  const bar = page.getByTestId("dv-dbar");
  await expect(bar).toBeVisible();
  for (const b of await bar.locator("button").all()) expect(Math.round((await b.boundingBox())!.height)).toBeGreaterThanOrEqual(44);
  const d = (await svg.boundingBox())!, br = (await bar.boundingBox())!, grp = (await across.boundingBox())!;
  expect(br.y).toBeGreaterThanOrEqual(d.y + d.height - 1);
  expect(br.y - (d.y + d.height)).toBeLessThan(80);
  expect(grp.y - (br.y + br.height)).toBeLessThan(300);
});

test("N-10 step 3 phone: divider bar, then the Dividers group, under the drawing; Where it sits after them", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone only");
  await goHash(page, "#guided/cases");
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => {
    p.library = [];
    p.cases = [{ id: "c1", kind: "330", placements: [{ spec: { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 3, zonesX: "1,1" }, name: "Ferrules", x: 0, y: 0, rot: 0 }] }];
  }); s.store.flush(); });
  await goHash(page, "#guided/bins");
  await page.reload();
  const g = page.locator("#guided .step-bins"), across = g.locator('.dv-block[data-axis="x"]');
  await across.getByText("Custom", { exact: true }).click();
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  const knob = svg.locator('.dv-knob[data-dv-axis="x"][data-dv-k="0"]').first();
  await knob.scrollIntoViewIfNeeded();
  await knob.tap();
  const bar = g.getByTestId("dv-dbar");
  await expect(bar).toBeVisible();
  const d = (await svg.boundingBox())!, br = (await bar.boundingBox())!, grp = (await across.boundingBox())!, where = (await g.locator(".gb-where").boundingBox())!;
  expect(br.y).toBeGreaterThan(d.y + d.height);
  expect(br.y - (d.y + d.height)).toBeLessThan(200);
  expect(grp.y).toBeGreaterThan(br.y);
  expect(where.y).toBeGreaterThan(grp.y);
});
