// O-09 / O-10: saving a changed linked bin offers a new version, updating vN in place, or only this bin.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

const st = (page: Page) => page.evaluate(() => { const p = (window as any).sortimo.store.project; return { versions: p.library[0].versions.map((v: any) => [v.n, v.bin.spec.magnets, v.bin.spec.footprintX]), q: p.cases[0].placements.map((q: any) => [q.id, q.ref?.id ? `v${q.ref?.version}` : "loose", q.x]) }; });

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
  await page.click('[data-add-case="320"]');
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    p.library.push({ id: "t", name: "Ferrules", versions: [{ n: 1, spec: { ...(window as any).sortimo.DEFAULT_BIN, footprintX: 2, footprintY: 2 }, createdAt: "2026-01-01T00:00:00Z" }] });
    p.cases[0].placements.push(...[0, 2, 4].map((x, i) => ({ id: `q${i}`, binId: "t", version: 1, x, y: 0, rot: 0 })));
  }));
});

async function editAndSave(page: Page) {
  await page.locator("#grid g.bin").nth(1).click();
  await page.locator("#edit").click();
  await expect(page).toHaveURL(/#workshop$/);
  await page.locator('input[name="magnets"]').setChecked(false);
  await page.locator("#save-open").click();
}

test("three cards when opened from the Plan; Only this bin makes it loose and leaves the type", async ({ page }) => {
  await editAndSave(page);
  await expect(page.locator("#sv-ver-text")).toHaveText("New version, v2");
  await expect(page.locator("#sv-upd-text")).toHaveText("Update v1 for all 3 bins");
  await expect(page.locator("#sv-this-card")).toBeVisible();
  await expect(page.locator("#sv-new-card")).toBeHidden();
  // T208: the Workshop's cards hold their text and do not overlap each other
  const cards = await page.locator(".sv-card:visible").evaluateAll((cs) => cs.map((c) => { const r = c.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, fits: c.scrollHeight <= c.clientHeight + 1 }; }));
  cards.forEach((c, i) => { expect(c.fits).toBe(true); if (i) expect(c.top).toBeGreaterThanOrEqual(cards[i - 1]!.bottom - 0.5); });
  await page.locator('#sv-this-card input').check();
  await expect(page.locator("#sv-go")).toHaveText("Save this bin");
  await page.locator("#sv-go").click();
  expect(await st(page)).toEqual({ versions: [[1, true, 2]], q: [["q0", "v1", 0], ["q1", "loose", 2], ["q2", "v1", 4]] });
  await expect(page.locator("#ws-chip .chip.loose")).toHaveText("not linked");
});

test("Update v1 overwrites it in place for every bin on v1", async ({ page }) => {
  await editAndSave(page);
  await page.locator('#sv-upd-card input').check();
  await expect(page.locator("#sv-go")).toHaveText("Update v1");
  await page.locator("#sv-go").click();
  expect(await st(page)).toEqual({ versions: [[1, false, 2]], q: [["q0", "v1", 0], ["q1", "v1", 2], ["q2", "v1", 4]] });
});

test("New version moves this bin to v2; the update dialog lists the others", async ({ page }) => {
  await editAndSave(page);
  await page.locator("#sv-go").click();
  await expect(page.locator("#upd-dialog")).toBeVisible();
  await expect(page.locator("#upd-list input[type=checkbox]")).toHaveCount(2);
  await page.locator("#upd-no").click();
  expect(await st(page)).toEqual({ versions: [[1, true, 2], [2, false, 2]], q: [["q0", "v1", 0], ["q1", "v2", 2], ["q2", "v1", 4]] });
});

test("opened from a library card: the third choice is a separate type", async ({ page }) => {
  await page.click('button[data-tab="workshop"]');
  await page.locator('#ws-lib-list li.lib-card[data-bin="t"]').click();
  await page.locator('input[name="magnets"]').setChecked(false);
  await page.locator("#save-open").click();
  await expect(page.locator("#sv-this-card")).toBeHidden();
  await expect(page.locator("#sv-new-card")).toBeVisible();
  await expect(page.locator("#sv-new-text")).toHaveText('A separate bin, "Ferrules (2)"');
});

test("O-7: Update stays on when a bin on v1 has no room for the new size; that bin becomes loose, Undo puts it back", async ({ page }) => {
  await page.locator("#grid g.bin").nth(1).click();
  await page.locator("#edit").click();
  await page.getByRole("button", { name: "Across (cells) plus" }).click();
  await page.getByRole("button", { name: "Across (cells) plus" }).click(); // 0.5 steps: 3 wide; three 3-wide bins next to each other do not fit 8
  await page.locator("#save-open").click();
  await expect(page.locator("#sv-upd-sub")).toContainText("no room for 3 × 2 and are no longer linked");
  await expect(page.locator("#sv-upd-sub")).toContainText("no longer linked: 320 #1, ");
  await expect(page.locator("#sv-upd-card input")).toBeEnabled();
  const snap = () => page.evaluate(() => { const { edited, ...p } = (window as any).sortimo.store.project; return JSON.stringify(p); });
  const before = await snap();
  await page.locator("#sv-upd-card input").check();
  await page.locator("#sv-go").click();
  const st = await page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements.map((q: any) => q.bin ? "loose" : "linked"));
  expect(st).toContain("loose");
  expect(st).toContain("linked");
  await page.click('button[data-tab="planner"]');
  await expect(page.locator("#undo-bar")).toContainText("no longer linked");
  await page.locator("#bar-undo").click();
  expect(await snap()).toBe(before);
});

test("O-10: in the update dialog a bin with no room for the new size is unticked and off", async ({ page }) => {
  // Fillers: rows 3-5 full, x 6-7 rows 0-1, and the cell above q2. Only q2 cannot grow to 2 × 3.
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    const D = (window as any).sortimo.DEFAULT_BIN;
    p.cases[0].placements.push(
      { id: "f1", spec: { ...D, footprintX: 8, footprintY: 3 }, x: 0, y: 3, rot: 0 },
      { id: "f2", spec: { ...D, footprintX: 2, footprintY: 2 }, x: 6, y: 0, rot: 0 },
      { id: "f3", spec: { ...D, footprintX: 1, footprintY: 1 }, x: 4, y: 2, rot: 0 });
  }));
  await page.locator("#grid g.bin").nth(1).click();
  await page.locator("#edit").click();
  await expect(page).toHaveURL(/#workshop$/);
  const yPlus = page.getByRole("button", { name: "Front to back (cells) plus" });
  await yPlus.click();
  await yPlus.click();
  await page.locator("#save-open").click();
  await page.locator("#sv-go").click(); // New version: this bin moves to v2 and grows in place
  const dlg = page.locator("#upd-dialog");
  await expect(dlg).toBeVisible();
  const boxes = dlg.locator("#upd-list input[type=checkbox]");
  await expect(boxes).toHaveCount(2);
  await expect(boxes.nth(0)).toBeChecked();
  await expect(boxes.nth(1)).not.toBeChecked();
  await expect(boxes.nth(1)).toBeDisabled();
  await expect(dlg.locator(".chip.room")).toHaveText(["no room for 2 × 3"]);
  await page.locator("#upd-yes").click();
  await expect.poll(() => page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements.slice(0, 3).map((q: any) => [q.id, q.ref?.version, q.x, q.y])))
    .toEqual([["q0", 2, 0, 0], ["q1", 2, 2, 0], ["q2", 1, 4, 0]]);
});
