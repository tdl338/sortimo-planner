// T248 (A65): the Add label dialog. Desktop only. Cases 1 to 8 follow spec §8 (numbers in the titles).
import { answered, clickGo, expect, openLabels, setZones, test, type Page } from "./base";
import { goHash, reloadFresh } from "./reload";

const dlg = (p: Page) => p.locator("#label-dialog");
const picker = (p: Page) => p.locator("#label-picker");
const rows = (p: Page) => picker(p).locator(".lp-list li[data-row]");
const row = (p: Page, key: string) => picker(p).locator(`.lp-list li[data-entry="${key}"]`);
const bar = (p: Page, side: string) => dlg(p).locator(`.ld-spot[data-side="${side}"]`);
const face = (p: Page, key: string) => dlg(p).locator(`.ld-spot[data-face="${key}"]`);
const tile = (p: Page, kind: string) => dlg(p).locator(`.ld-tile[data-kind="${kind}"]`);
const text = (p: Page) => dlg(p).locator('[data-f="text"]');
const KINDS = ["shelf", "slot", "vslot", "cullenect"];
const go = async (p: Page) => { await clickGo(dlg(p)); await expect(dlg(p)).toBeHidden(); await answered(p); };
const cancel = async (p: Page) => { await dlg(p).locator("#ld-cancel").click(); await expect(dlg(p)).toBeHidden(); };
const size = async (p: Page, x: string, y: string) => {
  await p.locator('#bin-form input[name="footprintX"]').fill(x);
  await p.locator('#bin-form input[name="footprintY"]').fill(y);
};
/** A new bin starts with the shelf on the hinge wall: take every label off with its ×, as a person does. */
const clear = async (p: Page) => { await answered(p); while (await rows(p).count()) { const n = await rows(p).count(); await rows(p).first().locator("[data-remove]").click(); await expect(rows(p)).toHaveCount(n - 1); } await answered(p); };
async function open(p: Page, x: string, y: string, zx?: string, zy?: string) {
  await goHash(p, "#workshop");
  await openLabels(p);
  await size(p, x, y);
  await setZones(p, zx, zy);
  await clear(p);
}
/** Add one label through the dialog: the place first, then the kind. */
async function add(p: Page, place: string, kind: string, words?: string) {
  await answered(p); // the "Checking" line leaving moves the button under a click (T236)
  await picker(p).locator("#lp-add").click();
  await (place.includes(",") ? face(p, place) : bar(p, place)).click();
  await tile(p, kind).click();
  if (words !== undefined) await text(p).fill(words);
  await go(p);
}
/** A library bin with the given settings, opened in the Labels view (how a saved bin or a link brings them). */
async function openSaved(page: Page, spec: object) {
  await goHash(page, "#workshop");
  await page.evaluate((o) => {
    const s = (window as any).sortimo;
    s.store.update((p: any) => { p.library = [{ id: "b1", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", bin: { name: "Saved", spec: { ...s.DEFAULT_BIN, ...o } } }] }]; });
  }, spec);
  await reloadFresh(page);
  await goHash(page, "#workshop");
  await page.locator('#ws-lib-list li.lib-card[data-bin="b1"]').click();
  await expect(page.locator("#bin-name")).toHaveValue("Saved");
  await openLabels(page);
}
/** The bin on screen, saved as a new library bin: its spec. */
async function savedSpec(page: Page, name: string) {
  await page.locator("#bin-name").fill(name);
  await page.click("#save-open");
  await page.click("#sv-go");
  return page.evaluate((n) => (window as any).sortimo.store.project.library.flatMap((b: any) => b.versions).filter((v: any) => v.bin.name === n).at(-1).bin.spec, name);
}

test("1: Add label offers the four kinds; each goes on a whole side and on a face; nothing changes before the main button", async ({ page }) => {
  await open(page, "3", "3");
  await picker(page).locator("#lp-add").click();
  await expect(dlg(page).locator(".ld-tile")).toHaveCount(4);
  await expect(dlg(page).locator("#ld-go")).toBeDisabled(); // no place chosen yet
  await page.keyboard.press("Escape");
  await expect(dlg(page)).toBeHidden();
  for (const kind of KINDS)
    for (const place of ["left", "0,0,front"]) {
      await picker(page).locator("#lp-add").click();
      await (place === "left" ? bar(page, place) : face(page, place)).click();
      await tile(page, kind).click();
      await expect(dlg(page).locator("#ld-go")).toBeEnabled();
      await expect(rows(page)).toHaveCount(0);
      await cancel(page);
      await expect(rows(page)).toHaveCount(0);
      await add(page, place, kind);
      await expect(row(page, place)).toHaveAttribute("data-kind", kind);
      await expect(row(page, place)).toHaveClass(/ok/);
      await clear(page);
    }
});

test("2: what a click opens: Add label, a free side, a free face, a taken place; a refused place keeps its reason", async ({ page }) => {
  await open(page, "2", "1", "1,1", "1");
  await picker(page).locator("#lp-add").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Add label");
  await expect(dlg(page).locator(".ld-spot.chosen")).toHaveCount(0);
  await cancel(page);
  await picker(page).locator('.lp-band[data-side="back"]').click();
  await expect(bar(page, "back")).toHaveClass(/chosen/);
  await expect(tile(page, "shelf")).toHaveAttribute("aria-checked", "true");
  await go(page);
  await picker(page).locator('.lp-band[data-side="back"]').click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await cancel(page);
  await picker(page).locator('svg [data-face="0,0,left"]').click();
  await expect(face(page, "0,0,left")).toHaveClass(/chosen/);
  await expect(tile(page, "vslot")).toHaveAttribute("aria-checked", "true");
  await go(page);
  await picker(page).locator('svg [data-face="0,0,left"]').click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await cancel(page);
  await row(page, "0,0,left").locator("[data-edit-n]").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await cancel(page);
  // the right side bar is refused once a face on the right wall has a label
  await add(page, "1,0,right", "vslot");
  await picker(page).locator('.lp-band[data-side="right"]').click();
  await expect(bar(page, "right")).toHaveClass(/bad/);
  await expect(bar(page, "right")).toHaveClass(/chosen/);
  await expect(dlg(page).locator(".ld-why")).toContainText("A label is already on this side");
  await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  await tile(page, "slot").click(); // the place stays
  await expect(bar(page, "right")).toHaveClass(/chosen/);
  await expect(dlg(page).locator("#ld-go")).toBeDisabled();
});

test("3: a vertical slot on a divider: the face behind it refuses a shelf and a slot, with the reason", async ({ page }) => {
  await open(page, "2", "1", "1,1", "1");
  await add(page, "0,0,right", "vslot");
  await picker(page).locator("#lp-add").click();
  await face(page, "1,0,left").click();
  for (const kind of ["shelf", "slot"]) {
    await tile(page, kind).click();
    await expect(dlg(page).locator(".ld-why")).toContainText("A vertical slot is behind this divider");
    await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  }
});

test("4: a face label refuses its whole side; a whole-side label shows its faces taken and opens Edit from any", async ({ page }) => {
  await open(page, "2", "2", "1,1", "1,1");
  await add(page, "0,0,left", "vslot");
  await expect(picker(page).locator('.lp-band[data-side="left"]')).toHaveClass(/bad/);
  await clear(page);
  await add(page, "left", "shelf");
  for (const key of ["0,0,left", "0,1,left"]) await expect(picker(page).locator(`svg [data-face="${key}"]`)).toHaveAttribute("data-state", "held");
  await picker(page).locator('svg [data-face="0,1,left"]').click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await expect(bar(page, "left")).toHaveClass(/chosen/);
});

test("5: two shelves with different texts keep their own", async ({ page }) => {
  await open(page, "2", "2");
  await add(page, "back", "shelf", "Bolts");
  await add(page, "front", "shelf", "Nuts");
  await expect(row(page, "back")).toContainText("Bolts");
  await expect(row(page, "front")).toContainText("Nuts");
  const spec = await savedSpec(page, "Two");
  expect(spec.labels.map((l: any) => [l.face, l.text])).toEqual([["back", "Bolts"], ["front", "Nuts"]]);
});

test("6: a place too small is refused and nothing is added", async ({ page }) => {
  await open(page, "0.5", "1");
  await picker(page).locator("#lp-add").click();
  await bar(page, "back").click();
  await tile(page, "slot").click();
  await expect(bar(page, "back")).toHaveClass(/bad/);
  await expect(dlg(page).locator(".ld-why")).toContainText(/Too (narrow|short)/);
  await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  await cancel(page);
  await expect(rows(page)).toHaveCount(0);
});

test("7: an old saved bin shows the same labels and keeps its old fields until a label is edited", async ({ page }) => {
  await openSaved(page, { footprintX: 2, zonesX: "1,1", labelText: "Old", dividerLabels: "0,0,front", holderTexts: [["0,0,front", "Front card"]] });
  await expect(rows(page)).toHaveCount(2);
  await expect(row(page, "back")).toContainText("Old");
  await expect(row(page, "0,0,front")).toContainText("Front card");
  await row(page, "back").locator("[data-edit-n]").click();
  await cancel(page);
  const before = await savedSpec(page, "Untouched");
  expect(before).toMatchObject({ labelText: "Old", dividerLabels: "0,0,front" });
  expect(before.labels).toBeUndefined();
  await row(page, "back").locator("[data-edit-n]").click();
  await text(page).fill("New");
  await go(page);
  const after = await savedSpec(page, "Edited");
  expect(after.labels.map((l: any) => [l.face, l.text])).toEqual([["back", "New"], ["front", "Front card"]]);
  expect(after.dividerLabels).toBe("");
});

test("8: a stale entry from a link is listed, can be edited and removed", async ({ page }) => {
  await openSaved(page, { footprintX: 2, zonesX: "1,1", labels: [{ col: 8, row: 8, face: "left", kind: "vslot" }] });
  const r = row(page, "8,8,left");
  await expect(r).toHaveClass(/bad/);
  await expect(r).toContainText("No such compartment");
  await r.locator("[data-edit-n]").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await page.keyboard.press("Escape");
  await r.locator("[data-remove]").click();
  await expect(rows(page)).toHaveCount(0);
});

test("Edit moves a label with its text; Remove takes it off", async ({ page }) => {
  await open(page, "1", "1", "1", "2,1");
  await add(page, "0,0,front", "vslot", "Front card");
  await row(page, "0,0,front").locator("[data-edit-n]").click();
  await expect(text(page)).toHaveValue("Front card");
  await face(page, "0,0,left").click();
  await go(page);
  await expect(row(page, "0,0,front")).toHaveCount(0);
  await expect(row(page, "0,0,left")).toContainText("Front card");
  await row(page, "0,0,left").locator("[data-edit-n]").click();
  await dlg(page).locator("#ld-remove").click();
  await expect(rows(page)).toHaveCount(0);
});

test("a change to an unrelated field keeps the labels", async ({ page }) => {
  await open(page, "2", "1", "1,1", "1");
  await add(page, "back", "shelf", "Keep");
  await add(page, "0,0,right", "vslot");
  await page.locator('#bin-form input[name="footprintY"]').fill("2");
  await expect(row(page, "back")).toContainText("Keep");
  await expect(row(page, "0,0,right")).toHaveCount(1);
});

test("a label that takes another's corner room warns before Add, and still allows it", async ({ page }) => {
  await open(page, "1", "1", "1", "2,1");
  await add(page, "0,0,left", "vslot");
  await picker(page).locator("#lp-add").click();
  await face(page, "0,0,front").click();
  await tile(page, "vslot").click();
  await expect(dlg(page).locator(".ld-notes")).toContainText("This stops 1 label fitting");
  await go(page);
  await expect(picker(page).locator(".lp-moved")).toContainText("no longer fit");
});
