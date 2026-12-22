// O-07 / O-07a / O-07b: a loose bin in the Workshop takes every change at once; its size keeps fitting.
import { test, expect, type Page } from "./base";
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
  await expect(page.locator("#ws-chip .chip.loose")).toHaveText("not linked");
  await expect(page.locator("#ws-place")).toContainText("320 #1 · ");
  await expect(page.locator("#save-open")).toContainText("Save to library…");
  await expect(page.locator("#place-btn")).toBeHidden();
  await expect(page.locator("#ws-undo")).toBeHidden();

  await page.locator('input[name="magnets"]').setChecked(false);
  expect((await q0(page)).bin.spec.magnets).toBe(false); // at once, no Save
  await expect(page.locator("#ws-undo")).toBeVisible();

  // O-07a: X + grows while it fits (hinge-left corner stays, so it grows right, then left past Ferrules is blocked).
  const plusX = page.getByRole("button", { name: "Across (cells) plus" });
  await plusX.click();
  let q = await q0(page);
  expect([q.bin!.spec.footprintX, q.x]).toEqual([2.5, 1.5]);
  await plusX.click(); await plusX.click(); await plusX.click();
  q = await q0(page);
  expect([q.bin!.spec.footprintX, q.x]).toEqual([4, 0]);
  await expect(plusX).toBeDisabled();
  await expect(page.locator("#ws-size-why")).toContainText("No room for 4.5 × 2: Ferrules is next to it.");

  await page.locator("#ws-undo").click();
  q = await q0(page);
  expect([q.bin!.spec.footprintX, q.x, q.bin!.spec.magnets]).toEqual([2, 2, true]);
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
  expect([q.ref?.id, q.bin!.spec.footprintX]).toEqual([undefined, 1]);

  await page.locator("#grid g.bin").nth(0).click();
  await page.getByRole("button", { name: "Edit in Workshop" }).click();
  await page.fill("#bin-name", "Washers");
  await page.locator("#bin-name").press("Tab");
  await page.locator("#save-open").click();
  await expect(page.locator("#sv-link-row")).toBeHidden(); // no identical loose bins
  await page.locator("#sv-go").click();
  q = await q0(page);
  const lib = await page.evaluate(() => (window as any).sortimo.store.project.library.map((b: any) => b.versions.at(-1).bin.name));
  expect([q.ref?.id !== undefined, q.ref?.version, q.bin, lib]).toEqual([true, 1, undefined, ["Washers"]]);
});

test("O-08: Save as type links identical loose bins (ticked), takes a free name, says so in the bar", async ({ page }) => {
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    const D = (window as any).sortimo.DEFAULT_BIN, spec = (x: number, y: number, o = {}) => ({ ...D, footprintX: x, footprintY: y, ...o });
    p.library.push({ id: "t", name: "Ferrules", versions: [{ n: 1, spec: spec(1, 1), createdAt: "2026-01-01T00:00:00Z" }] });
    p.cases[0].placements.push(
      { id: "a", spec: spec(2, 2), name: "Ferrules", x: 0, y: 0, rot: 0 },
      { id: "b", spec: spec(2, 2), x: 2, y: 0, rot: 90 },
      { id: "c", spec: spec(2, 2, { magnets: false }), x: 4, y: 0, rot: 0 });
  }));
  await page.locator("#grid g.bin").nth(0).click();
  await page.getByRole("button", { name: "Edit in Workshop" }).click();
  await page.locator("#save-open").click();
  await expect(page.locator("#sv-title")).toHaveText("Save to library");
  await expect(page.locator("#sv-name")).toHaveValue("Ferrules");
  await expect(page.locator("#sv-name-note")).toHaveText("Ferrules is taken; this bin will be saved as Ferrules (2).");
  await expect(page.locator("#sv-link-text")).toHaveText("Also link 1 identical bin that is not linked"); // c differs (magnets)
  await expect(page.locator("#sv-link")).toBeChecked();
  // O-6: one box per bin, ticked; unticking it unticks the top box, the top box ticks it again
  const one = page.locator("#sv-link-list input[type=checkbox]");
  await expect(one).toHaveCount(1);
  await expect(one).toBeChecked();
  await expect(page.locator("#sv-link-list .sv-link-note")).toHaveText("They look the same after this. Later versions can reach them too.");
  await one.uncheck();
  await expect(page.locator("#sv-link")).not.toBeChecked();
  await page.locator("#sv-link").check();
  await expect(one).toBeChecked();
  await expect(page.locator("#sv-go")).toHaveText("Save to library");
  await page.locator("#sv-go").click();
  const st = await page.evaluate(() => { const p = (window as any).sortimo.store.project; return { lib: p.library.map((b: any) => b.versions.at(-1).bin.name), q: p.cases[0].placements.map((q: any) => [q.id, q.ref?.id ?? "loose", q.rot]) }; });
  expect(st.lib).toEqual(["Ferrules", "Ferrules (2)"]);
  const tid = st.q[0][1];
  expect(st.q).toEqual([["a", tid, 0], ["b", tid, 90], ["c", "loose", 0]]);
  await page.click('button[data-tab="planner"]');
  await expect(page.locator("#undo-bar")).toContainText("Saved Ferrules (2). 2 bins linked.");
});
