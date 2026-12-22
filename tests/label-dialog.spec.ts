// T229 (A62): the Add label dialog. Desktop only. Cases follow spec §9 (numbers in the titles).
import { expect, openLabels, setZones, test, type Page } from "./base";
import { goHash } from "./reload";

const dlg = (p: Page) => p.locator("#label-dialog");
const picker = (p: Page) => p.locator("#label-picker");
const size = async (p: Page, x: string, y: string) => {
  await p.locator('#bin-form input[name="footprintX"]').fill(x);
  await p.locator('#bin-form input[name="footprintY"]').fill(y);
};
const open = async (p: Page) => { await goHash(p, "#workshop"); await openLabels(p); };
/** What the bin holds now: the hidden fields read() fills. */
const edge = (p: Page) => p.evaluate(() => {
  const f = (n: string) => document.querySelector<HTMLInputElement>(`input[name="${n}"]`)!;
  return { on: f("label").checked, side: document.querySelector<HTMLInputElement>('input[name="labelEdge"]:checked')?.value, style: document.querySelector<HTMLInputElement>('input[name="labelStyle"]:checked')?.value, text: f("labelText").value };
});
/** A new bin starts with the shelf label on the hinge wall: take it off with its ×, as a person does. */
const noLabel = async (p: Page) => { const x = picker(p).locator("[data-remove-edge]"); if (await x.count()) await x.click(); await expect(x).toHaveCount(0); };
const rows = (p: Page) => picker(p).locator(".lp-list li[data-row]");

test("1: Add label offers five types; the bin changes only on the main button; Cancel and Esc change nothing", async ({ page }) => {
  await open(page);
  await size(page, "2", "2");
  await setZones(page, "1,1");
  await noLabel(page);
  await picker(page).locator("#lp-add").click();
  await expect(dlg(page)).toBeVisible();
  await expect(dlg(page).locator(".ld-tile")).toHaveCount(5);
  await expect(dlg(page).locator("#ld-go")).toBeDisabled(); // no place chosen yet
  await dlg(page).locator('.ld-tile[data-kind="slot"]').click();
  await dlg(page).locator('.ld-spot[data-side="left"]').click();
  await dlg(page).locator('[data-f="text"]').fill("Bolts");
  expect((await edge(page)).on).toBe(false); // nothing applied yet
  await dlg(page).locator("#ld-cancel").click();
  await expect(dlg(page)).toBeHidden();
  expect(await edge(page)).toMatchObject({ on: false });
  await expect(rows(page)).toHaveCount(0);
  // Esc
  await picker(page).locator("#lp-add").click();
  await dlg(page).locator('.ld-spot[data-side="front"]').click();
  await page.keyboard.press("Escape");
  await expect(dlg(page)).toBeHidden();
  expect((await edge(page)).on).toBe(false);
  // Add
  await picker(page).locator("#lp-add").click();
  await dlg(page).locator('.ld-tile[data-kind="slot"]').click();
  await dlg(page).locator('.ld-spot[data-side="left"]').click();
  await dlg(page).locator('[data-f="text"]').fill("Bolts");
  await dlg(page).locator("#ld-go").click();
  await expect(dlg(page)).toBeHidden();
  expect(await edge(page)).toEqual({ on: true, side: "left", style: "slot", text: "Bolts" });
  await expect(rows(page)).toHaveCount(1);
  // A side band, Cancel, then another edit elsewhere: the label has not moved.
  await picker(page).locator('.lp-band[data-side="right"]').click();
  await expect(dlg(page)).toBeVisible();
  await dlg(page).locator("#ld-cancel").click();
  await page.locator('#bin-form input[name="footprintX"]').fill("3");
  expect(await edge(page)).toMatchObject({ on: true, side: "left", style: "slot" });
});

test("1b: each holder type adds a holder", async ({ page }) => {
  await open(page);
  await size(page, "2", "1");
  await setZones(page, "1,1", "1");
  await noLabel(page);
  await picker(page).locator("#lp-add").click();
  await dlg(page).locator('.ld-tile[data-kind="wall"]').click();
  await dlg(page).locator(".ld-spot.free").first().click();
  await dlg(page).locator('[data-f="text"]').fill("Outer");
  await dlg(page).locator("#ld-go").click();
  await expect(picker(page).locator("li[data-entry]")).toHaveCount(1);
  await picker(page).locator("#lp-add").click();
  await expect(dlg(page).locator('.ld-tile[data-kind="divider"]')).toBeEnabled();
  await dlg(page).locator('.ld-tile[data-kind="divider"]').click();
  await dlg(page).locator(".ld-spot.free").first().click();
  await dlg(page).locator("#ld-go").click();
  await expect(picker(page).locator("li[data-entry]")).toHaveCount(2);
});

test("2: a side band and a face open the dialog with that place; a held face and a row's Edit open Edit", async ({ page }) => {
  await open(page);
  await size(page, "2", "1");
  await setZones(page, "1,1", "1");
  await noLabel(page);
  await picker(page).locator('.lp-band[data-side="back"]').click();
  await expect(dlg(page)).toBeVisible();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Add label");
  await expect(dlg(page).locator('.ld-spot[data-side="back"]')).toHaveClass(/chosen/);
  await expect(dlg(page).locator("#ld-go")).toBeEnabled();
  await dlg(page).locator("#ld-go").click();
  await expect(rows(page)).toHaveCount(1);
  // the same band again is Edit
  await picker(page).locator('.lp-band[data-side="back"]').click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await page.keyboard.press("Escape");
  // a free face
  await picker(page).locator('svg [data-face="0,0,left"]').click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Add label");
  await expect(dlg(page).locator('.ld-spot[data-face="0,0,left"]')).toHaveClass(/chosen/);
  await dlg(page).locator("#ld-go").click();
  // a held face is Edit; the row's Edit too
  await picker(page).locator('svg [data-face="0,0,left"]').click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await page.keyboard.press("Escape");
  await picker(page).locator('li[data-entry="0,0,left"] [data-edit]').click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await expect(dlg(page).locator(".ld-tile.on")).toHaveAttribute("data-kind", "wall");
});

test("3: 0.5 x 1: the slot styles show why no side fits and Add stays disabled", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "1");
  await picker(page).locator("#lp-add").click();
  await dlg(page).locator('.ld-tile[data-kind="slot"]').click().catch(() => undefined);
  const slot = dlg(page).locator('.ld-tile[data-kind="slot"]');
  if (await slot.isEnabled()) {
    for (const side of ["back", "front"]) await expect(dlg(page).locator(`.ld-spot[data-side="${side}"]`)).toHaveClass(/bad/);
    await dlg(page).locator('.ld-spot[data-side="back"]').click();
    await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  } else await expect(slot).toContainText(/short|mm|no/i);
});

test("5: one compartment: Divider holder is off with its reason, a wall holder can be added", async ({ page }) => {
  await open(page);
  await size(page, "1", "1");
  await setZones(page, "1", "1");
  await noLabel(page);
  await picker(page).locator("#lp-add").click();
  await expect(dlg(page).locator('.ld-tile[data-kind="divider"]')).toBeDisabled();
  await expect(dlg(page).locator('.ld-tile[data-kind="divider"]')).toContainText("No dividers yet");
  await dlg(page).locator('.ld-tile[data-kind="wall"]').click();
  await dlg(page).locator(".ld-spot.free").first().click();
  await dlg(page).locator("#ld-go").click();
  await expect(picker(page).locator("li[data-entry]")).toHaveCount(1);
});

test("7: editing a holder moves it and its text with it; Remove clears both", async ({ page }) => {
  await open(page);
  await size(page, "1", "1");
  await setZones(page, "1", "2,1");
  await noLabel(page);
  const { addHolder } = await import("./base");
  await addHolder(page, "0,0,front", "Front card");
  await picker(page).locator('li[data-entry="0,0,front"] [data-edit]').click();
  await expect(dlg(page).locator('[data-f="text"]')).toHaveValue("Front card");
  await dlg(page).locator('.ld-spot[data-face="0,0,left"]').click();
  await dlg(page).locator("#ld-go").click();
  await expect(picker(page).locator('li[data-entry="0,0,front"]')).toHaveCount(0);
  await expect(picker(page).locator('li[data-entry="0,0,left"]')).toContainText("Front card");
  await picker(page).locator('li[data-entry="0,0,left"] [data-edit]').click();
  await dlg(page).locator("#ld-remove").click();
  await expect(picker(page).locator("li[data-entry]")).toHaveCount(0);
});

test("10: a change to an unrelated field keeps the label and holders", async ({ page }) => {
  await open(page);
  await size(page, "2", "1");
  await setZones(page, "1,1", "1");
  const { addHolder, setEdgeLabel } = await import("./base");
  await setEdgeLabel(page, { style: "shelf", side: "back", text: "Keep" });
  await addHolder(page, "0,0,right");
  await page.locator('#bin-form input[name="wallThickness"]').fill("1.6").catch(() => undefined);
  await page.locator('#bin-form input[name="footprintY"]').fill("2");
  expect(await edge(page)).toMatchObject({ on: true, side: "back", text: "Keep" });
  await expect(picker(page).locator('li[data-entry="0,0,right"]')).toHaveCount(1);
});

test("4: a second edge label place moves the one label, and says so first", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "1");
  await picker(page).locator("#lp-add").click();
  await dlg(page).locator('.ld-tile[data-kind="slot"]').click();
  await dlg(page).locator('.ld-spot[data-side="left"]').click();
  await expect(dlg(page).locator(".ld-notes li").first()).toContainText("This bin has one edge label");
  await dlg(page).locator("#ld-go").click();
  expect(await edge(page)).toMatchObject({ on: true, side: "left", style: "slot" });
  await expect(picker(page).locator('li[data-row="edge"]')).toHaveCount(1);
});

test("6: a holder that takes another holder's corner room warns before Add (and still allows it)", async ({ page }) => {
  await open(page);
  await size(page, "1", "1");
  await setZones(page, "1", "2,1");
  await noLabel(page);
  const { addHolder } = await import("./base");
  await addHolder(page, "0,0,left");
  await picker(page).locator("#lp-add").click();
  await dlg(page).locator('.ld-tile[data-kind="wall"]').click();
  const spot = dlg(page).locator('.ld-spot[data-face="0,0,front"]');
  await expect(spot).toHaveCount(1);
  {
    await spot.click();
    await expect(dlg(page).locator(".ld-notes")).toContainText("This stops 1 holder fitting");
    await expect(dlg(page).locator("#ld-go")).toBeEnabled();
  }
});

test("8: a holder whose place is gone stays in the list, red, and can be edited or removed", async ({ page }) => {
  await open(page);
  await size(page, "2", "2");
  await setZones(page, "1", "1,1");
  await noLabel(page);
  const { addHolder } = await import("./base");
  await addHolder(page, "0,1,left");
  await setZones(page, "1", "1");
  const row = picker(page).locator('li[data-entry="0,1,left"]');
  await expect(row).toHaveClass(/bad/);
  await row.locator("[data-edit]").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await page.keyboard.press("Escape");
  await row.locator("[data-remove]").click();
  await expect(picker(page).locator("li[data-entry]")).toHaveCount(0);
});

test("moving the label keeps its text, resets a text face that no longer fits, and is named Change label", async ({ page }) => {
  const { setEdgeLabel } = await import("./base");
  await open(page);
  await size(page, "2", "2");
  await setEdgeLabel(page, { style: "shelf", side: "back", text: "M5 bolts", facing: "front" });
  // a side band: Add is now Change; the text is there
  await picker(page).locator('.lp-band[data-side="left"]').click();
  await expect(dlg(page).locator("#ld-go")).toHaveText("Change label");
  await expect(dlg(page).locator('[data-f="text"]')).toHaveValue("M5 bolts");
  await dlg(page).locator("#ld-go").click();
  expect(await edge(page)).toMatchObject({ on: true, side: "left", text: "M5 bolts" });
  await expect(page.locator('select[name="labelTextFacing"]')).toHaveValue("auto"); // "front" cannot face the left side
  // off with ×, then on again: the text is offered for next time
  await picker(page).locator("[data-remove-edge]").click();
  await picker(page).locator("#lp-add").click();
  await expect(dlg(page).locator('[data-f="text"]')).toHaveValue("M5 bolts");
  await page.keyboard.press("Escape");
});

test("a move that stops a holder fitting says so in the page", async ({ page }) => {
  const { addHolder } = await import("./base");
  await open(page);
  await size(page, "1", "1");
  await setZones(page, "1", "2,1");
  await noLabel(page);
  await addHolder(page, "0,0,left");
  await picker(page).locator("#lp-add").click();
  await dlg(page).locator('.ld-tile[data-kind="wall"]').click();
  const spot = dlg(page).locator('.ld-spot[data-face="0,0,front"]');
  await expect(spot).toHaveCount(1);
  {
    await spot.click();
    await dlg(page).locator("#ld-go").click();
    await expect(picker(page).locator(".lp-moved")).toContainText("no longer fit");
  }
});
