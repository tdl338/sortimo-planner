// O-07 / O-07a / O-07b: a loose bin in the Workshop takes every change at once; its size keeps fitting.
import { test, expect, type Page } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";

const q0 = (page: Page) => page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements[0]);

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
  await page.click('[data-add-case="320"]');
});

test("Edit in Workshop: changes apply at once, chips say loose and the place, Undo changes puts them back", async ({ page }) => {
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    const spec = (x: number, y: number) => ({ ...(window as any).sortimo.DEFAULT_BIN, footprintX: x, footprintY: y });
    p.cases[0].placements.push({ id: "a", spec: spec(2, 2), name: "Screws", x: 2, y: 2, rot: 0 }, { id: "f", spec: spec(4, 6), name: "Ferrules", x: 4, y: 0, rot: 0 });
  }));
  await page.locator("#grid g.bin").nth(0).click();
  await page.getByRole("button", { name: "Edit in Workshop" }).click();
  await expect(page).toHaveURL(/#workshop$/);
  await expect(page.locator("#bin-name")).toHaveValue("Screws");
  await expect(page.locator("#ws-chip .chip.loose")).toHaveText("loose");
  await expect(page.locator("#ws-place")).toContainText("320 #1 · ");
  await expect(page.locator("#save-open")).toContainText("Save as type…");
  await expect(page.locator("#place-btn")).toBeHidden();
  await expect(page.locator("#ws-undo")).toBeHidden();

  await page.locator('input[name="magnets"]').setChecked(false);
  expect((await q0(page)).spec.magnets).toBe(false); // at once, no Save
  await expect(page.locator("#ws-undo")).toBeVisible();

  // O-07a: X + grows while it fits (hinge-left corner stays, so it grows right, then left past Ferrules is blocked).
  const plusX = page.getByRole("button", { name: "Footprint X (cells) plus" });
  await plusX.click();
  let q = await q0(page);
  expect([q.spec.footprintX, q.x]).toEqual([2.5, 1.5]);
  await plusX.click(); await plusX.click(); await plusX.click();
  q = await q0(page);
  expect([q.spec.footprintX, q.x]).toEqual([4, 0]);
  await expect(plusX).toBeDisabled();
  await expect(page.locator("#ws-size-why")).toContainText("No room for 4.5 × 2: Ferrules is next to it.");

  await page.locator("#ws-undo").click();
  q = await q0(page);
  expect([q.spec.footprintX, q.x, q.spec.magnets]).toEqual([2, 2, true]);
  await expect(page.locator("#ws-undo")).toBeHidden();
});

test("O-07b: a new bin places loose at once; Save as type on a loose bin links it", async ({ page }) => {
  await page.click('button[data-tab="workshop"]');
  const btn = page.locator("#place-btn");
  await expect(btn).toHaveText("Place in 320 #1");
  await expect(btn).toBeEnabled();
  await btn.click();
  await expect(page).toHaveURL(/#planner/);
  let q = await q0(page);
  expect([q.binId, q.spec.footprintX]).toEqual([undefined, 1]);

  await page.locator("#grid g.bin").nth(0).click();
  await page.getByRole("button", { name: "Edit in Workshop" }).click();
  await page.fill("#bin-name", "Washers");
  await page.locator("#bin-name").press("Tab");
  await page.locator("#save-open").click();
  await page.locator("#sv-go").click();
  q = await q0(page);
  const lib = await page.evaluate(() => (window as any).sortimo.store.project.library.map((b: any) => b.name));
  expect([q.binId !== undefined, q.version, q.spec, lib]).toEqual([true, 1, undefined, ["Washers"]]);
});
