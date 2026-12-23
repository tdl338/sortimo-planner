// T157: Lane O frame leftovers (O-4, O-5, O-8, O-11) and the T122 residuals (frames n-7, n-8).
import { expect, test, type Page } from "./base";
import { goHash, reloadFresh } from "./reload";

const seed = (page: Page, cases: unknown[], library: unknown[] = []) => page.evaluate(([cs, lib]) => {
  const s = (window as any).sortimo;
  const fix = (x: any) => JSON.parse(JSON.stringify(x), (_k, v) => (v === "$BIN" ? { ...s.DEFAULT_BIN } : v));
  s.store.update((p: any) => { p.library = fix(lib); p.cases = fix(cs).map((c: any) => ({ ...c, placements: c.placements.map((q: any) => (q.spec ? { ...q, spec: { ...s.DEFAULT_BIN, ...q.spec } } : q)) })); });
  s.store.flush();
}, [cases, library] as const);

test("O-5: the Workshop has no Case select and no Edit bed link; the size line still names the print bed", async ({ page }) => {
  await goHash(page, "#workshop");
  await expect(page.locator('#bin-form select[name="caseKind"]')).toHaveCount(0);
  await expect(page.locator("#ws-bed-edit")).toHaveCount(0);
  await expect(page.locator("#size-mm")).toContainText("fits print bed 256 × 256");
});

test("O-4: a linked bin's size steppers say a new size makes it loose; a loose bin's don't", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "desktop panel");
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await page.click('[data-add-case="320"]');
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => {
    p.library = [{ id: "t1", name: "WAGO", versions: [{ n: 1, spec: { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 2 }, createdAt: "2026-01-01" }] }];
    p.cases[0].placements = [{ id: "a", binId: "t1", version: 1, x: 0, y: 0, rot: 0 }, { id: "b", spec: { ...s.DEFAULT_BIN }, x: 4, y: 4, rot: 0 }];
  }); });
  await page.locator("#grid g.bin").nth(0).click();
  await expect(page.locator("#sz-loose")).toHaveText("A new size unlinks this bin from its saved bin.");
  await page.locator("#grid g.bin").nth(1).click();
  await expect(page.locator("#sel-size")).toBeVisible();
  await expect(page.locator("#sz-loose")).toHaveCount(0);
});

test("O-8: step 2 shows the whole size grid; sizes with no free spot are greyed, not hidden", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await seed(page, [{ id: "c1", kind: "120", placements: [{ id: "a", spec: { footprintX: 3, footprintY: 3 }, x: 0, y: 0, rot: 0 }] }]);
  await goHash(page, "#guided/layout");
  await reloadFresh(page);
  const pal = page.locator("#size-palette");
  const all = pal.locator("button[data-size]");
  const grey = pal.locator("li.nospot button[data-size]");
  await expect(all.first()).toBeVisible();
  expect(await grey.count()).toBeGreaterThan(0);
  await expect(grey.first()).toBeVisible();
  await expect(grey.first()).toHaveAttribute("title", /No free/);
  expect(Number(await grey.first().evaluate((b) => getComputedStyle(b).opacity))).toBeLessThan(0.6);
});

test("O-11 phone: the plan comes before the case list", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone only");
  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  const grid = (await page.locator("#grid").boundingBox())!, cases = (await page.locator(".planner-cols > .cases").boundingBox())!;
  expect(grid.y).toBeLessThan(cases.y);
  expect(grid.y).toBeLessThan(844);
});

test("n-7 phone: the Workshop's place/Advanced footer comes after the settings, not between drawing and Dividers", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone only");
  await goHash(page, "#workshop");
  const foot = (await page.locator(".ws-foot").boundingBox())!, form = (await page.locator("#bin-form").boundingBox())!;
  const pane = (await page.locator(".ws-pane:not([hidden])").first().boundingBox())!;
  expect(foot.y).toBeGreaterThanOrEqual(form.y + form.height - 1);
  expect(form.y).toBeGreaterThan(pane.y);
});

test("n-8 phone: the divider bar reads '− 1 mm'", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone only");
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  const across = form.locator('.dv-block[data-axis="x"]');
  await across.getByRole("button", { name: "Across: one divider more" }).click();
  await across.getByText("Custom", { exact: true }).click();
  const svg = page.getByTestId("dv-top").locator("svg.dv-top-svg");
  const knob = svg.locator('.dv-knob[data-dv-axis="x"][data-dv-k="0"]').first();
  await knob.scrollIntoViewIfNeeded();
  await knob.tap();
  const bar = page.getByTestId("dv-dbar");
  await expect(bar.locator('[data-dvbar="-1"]')).toHaveText("− 1 mm");
  await expect(bar.locator('[data-dvbar="1"]')).toHaveText("+ 1 mm");
});

test("O-8: the step 2 panel has Across / Front to back − / + that resize the bin", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await seed(page, [{ id: "c1", kind: "320", placements: [{ id: "a", spec: { footprintX: 1, footprintY: 1 }, name: "Spare parts", x: 0, y: 0, rot: 0 }] }]);
  await goHash(page, "#guided/layout");
  await reloadFresh(page);
  await page.locator("#grid g.bin").first().click();
  const panel = page.locator("#gl-edit");
  await expect(panel.locator("#gl-sz-x")).toHaveText("1");
  await expect(panel.getByRole("button", { name: "Across: smaller" })).toBeDisabled();
  await panel.getByRole("button", { name: "Across: bigger" }).click();
  await expect(panel.locator("#gl-sz-x")).toHaveText("2");
  await panel.getByRole("button", { name: "Front to back: bigger" }).click();
  await expect(panel.locator("#gl-sz-y")).toHaveText("2");
  expect(await page.evaluate(() => { const q = (window as any).sortimo.store.project.cases[0].placements[0]; return [q.bin!.spec.footprintX, q.bin!.spec.footprintY]; })).toEqual([2, 2]);
});
