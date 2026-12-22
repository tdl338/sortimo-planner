import { test, expect, type Page, openLabels } from "./base";
import { reloadFresh, goHash } from "./reload";

type Proj = { library: { name: string; versions: { n: number; note?: string }[] }[]; cases: { placements: { version: number }[] }[] };
const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: Proj } } }).sortimo.store.project);

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#workshop");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("one Save… button opens the dialog; a new bin has no version choice; Cancel saves nothing (VR-01)", async ({ page }) => {
  await expect(page.locator("#save-ver, #save-new")).toHaveCount(0);
  await page.fill("#bin-name", "Screws");
  await page.click("#save-open");
  const dlg = page.locator("#save-dialog");
  await expect(dlg).toBeVisible();
  await expect(page.locator("#sv-modes")).toBeHidden();
  await expect(page.locator("#sv-summary")).toContainText("New bin Screws");
  await expect(page.locator("#sv-go")).toHaveText("Save bin");
  await page.click("#sv-cancel");
  await expect(dlg).toBeHidden();
  expect((await project(page)).library).toHaveLength(0);

  await page.click("#save-open");
  await page.fill("#ver-note", "first");
  await page.click("#sv-go");
  await expect(dlg).toBeHidden();
  const p = await project(page);
  expect(p.library.map((b) => [b.versions.at(-1)!.bin.name, b.versions.map((v) => [v.n, v.note ?? null])])).toEqual([["Screws", [[1, "first"]]]]);
  await expect(page.locator("#lib-state")).toHaveText("Same as v1.");
});

test("summary, too-tall warning, new version vN with a note (VR-01)", async ({ page }) => {
  await page.fill("#bin-name", "Screws");
  await page.click("#save-open");
  await page.click("#sv-go");
  await page.click('button[data-tab="planner"]');
  await page.click('[data-add-case="320"]');
  await page.click("[data-place]");
  await page.click('button[data-tab="workshop"]');

  // Nothing changed: no new version to offer, only a separate bin.
  await page.click("#save-open");
  await expect(page.locator("#sv-summary")).toContainText("No changes from v1");
  await expect(page.locator('input[name="svMode"][value="version"]')).toBeDisabled();
  await expect(page.locator('input[name="svMode"][value="new"]')).toBeChecked();
  await page.click("#sv-cancel");

  await page.getByRole("radiogroup", { name: "Height" }).locator("label", { hasText: "Custom" }).click();
  await page.fill('input[name="customHeight"]', "68");
  await page.click("#save-open");
  await expect(page.locator("#sv-summary .sv-ch")).toHaveText(["height 63.5 \u2192 68 mm"]);
  await expect(page.locator("#sv-ver-text")).toHaveText("New version, v2");
  await expect(page.locator("#sv-new-text")).toHaveText('A separate bin, "Screws (2)"');
  await expect(page.locator("#sv-go")).toHaveText("Save v2");
  await expect(page.locator("#sv-warn li")).toHaveCount(2);
  await expect(page.locator("#sv-warn")).toContainText("taller than 63.5 mm");
  await expect(page.locator("#sv-warn")).toContainText("Too tall for 1 placed copy in 320 #1");
  // A separate bin has no placed copies to warn about.
  await page.check('input[name="svMode"][value="new"]');
  await expect(page.locator("#sv-go")).toHaveText("Save new bin");
  await expect(page.locator("#sv-warn li")).toHaveCount(1);
  await page.check('input[name="svMode"][value="version"]');
  await page.fill("#ver-note", "taller");
  await page.click("#sv-go");

  await expect(page.locator("#upd-dialog")).toBeVisible();
  await page.click("#upd-no");
  const p = await project(page);
  expect(p.library).toHaveLength(1);
  expect(p.library[0]!.versions.map((v) => [v.n, v.note ?? null])).toEqual([[1, null], [2, "taller"]]);
  expect(p.cases[0]!.placements.map((q) => q.ref?.version)).toEqual([1]);
});

test("separate bin keeps the original and numbers the name (2) (VR-01)", async ({ page }) => {
  await page.fill("#bin-name", "Screws");
  await page.click("#save-open");
  await page.click("#sv-go");
  await openLabels(page);
  await page.fill('input[name="labelText"]', "M4");
  await page.click("#save-open");
  await page.check('input[name="svMode"][value="new"]');
  await page.click("#sv-go");
  await expect(page.locator("#bin-name")).toHaveValue("Screws (2)");
  let p = await project(page);
  expect(p.library.map((b) => [b.versions.at(-1)!.bin.name, b.versions.length])).toEqual([["Screws", 1], ["Screws (2)", 1]]);

  await openLabels(page);
  await page.fill('input[name="labelText"]', "M5");
  await page.click("#save-open");
  await page.check('input[name="svMode"][value="new"]');
  await expect(page.locator("#sv-new-text")).toHaveText('A separate bin, "Screws (3)"');
  await page.click("#sv-go");
  p = await project(page);
  expect(p.library.map((b) => b.versions.at(-1)!.bin.name)).toEqual(["Screws", "Screws (2)", "Screws (3)"]);
});
