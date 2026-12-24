// WS-07 / T187 (A45), T229 (A62), T248 (A65): the Labels view. A side bar or a face in the drawing opens the Add label
// dialog (Edit where a label already is); the one list removes.
import { clickGo, addHolder, expect, openLabels, setEdgeLabel, setZones, SIDE_ROWS, test, type Page, type Locator } from "./base";
import { goHash, reloadFresh } from "./reload";

// Hidden radios and chips: click their label as a person does (a forced check() on the hidden input sometimes misses in Firefox).
async function pick(input: Locator) {
  if (!(await input.isChecked())) await input.locator("xpath=ancestor::label[1]").click();
  await expect(input).toBeChecked();
}

const view = (page: Page) => page.locator("#label-picker");
const band = (page: Page, side: string) => view(page).locator(`.lp-band[data-side="${side}"]`);
const rows = (page: Page) => view(page).locator(".lp-list li[data-entry]");
const cell = (page: Page, key: string) => view(page).locator(`[data-cell="${key}"]`);
const face = (page: Page, key: string) => view(page).locator(`[data-face="${key}"]`);
const row = (page: Page, key: string) => view(page).locator(`.lp-list li[data-entry="${key}"]`);
const dlg = (page: Page) => page.locator("#label-dialog");
const spot = (page: Page, key: string) => dlg(page).locator(`.ld-spot[data-face="${key}"]`);
/** The dialog's main button, then the dialog is gone. */
const go = async (page: Page) => { await clickGo(dlg(page)); await expect(dlg(page)).toBeHidden(); };
const cancel = async (page: Page) => { await dlg(page).locator("#ld-cancel").click(); await expect(dlg(page)).toBeHidden(); };
/** Move the whole-side label: Edit it in the list, click the other side, Save. */
const moveTo = async (page: Page, side: string) => {
  await page.locator(SIDE_ROWS).first().locator("[data-edit-n]").click();
  await dlg(page).locator(`.ld-spot[data-side="${side}"]`).click();
  await go(page);
};
const size = async (page: Page, x: string, y: string) => {
  await page.locator('#bin-form input[name="footprintX"]').fill(x);
  await page.locator('#bin-form input[name="footprintY"]').fill(y);
};
async function open(page: Page) {
  await goHash(page, "#workshop");
  await openLabels(page);
}
async function threeByTwo(page: Page) {
  await open(page);
  await size(page, "3", "2");
  await setZones(page, "1,2,1", "1,1");
}
/** A library bin with the given settings, opened in the Labels view (the way a saved bin or a link brings them). */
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

test("the Labels tab always shows; the card fields are there once and the old label inputs are gone", async ({ page }) => {
  await open(page);
  await expect(page.locator("#ws-view label")).toHaveText(["3D", "Top", "Section", "Labels"]);
  await expect(page.locator("#bin-form legend", { hasText: "Label" })).toHaveCount(0);
  for (const n of ["cardText", "cardTextSize", "cardsInExport"]) await expect(view(page).locator(`[name="${n}"]`)).toHaveCount(1);
  for (const n of ["label", "labelEdge", "labelStyle", "labelText", "textSize", "labelTextFacing", "labelHeight", "cardDepth", "cardThickness"]) await expect(page.locator(`#label-picker [name="${n}"]`)).toHaveCount(0);
  await expect(view(page).locator(".lp-band .lb-short")).toHaveText(["HINGE", "HANDLE", "LEFT", "RIGHT"]);
});

test("the label survives edits elsewhere, and the drawing shows it inside its wall", async ({ page }) => {
  await open(page);
  await setEdgeLabel(page, { text: "M5 bolts" });
  await size(page, "2", "2");
  await pick(page.locator('#bin-form input[name="heightSel"][value="H95"]'));
  await expect(row(page, "back")).toContainText("M5 bolts");
  await expect(view(page).locator('.lp-shelf[data-edge="back"]')).toHaveCount(1);
  await expect(view(page).locator(".lp-shelf-t")).toHaveText("M5 bolts");
});

test("a side bar opens the dialog there; Add puts the label on it, the same side is Edit; Top view follows", async ({ page }) => {
  await open(page);
  await row(page, "back").locator("[data-remove]").click();
  await expect(view(page).locator(".lp-shelf")).toHaveCount(0);
  await band(page, "left").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Add label");
  await expect(dlg(page).locator('.ld-spot[data-side="left"]')).toHaveClass(/chosen/);
  await expect(view(page).locator(".lp-shelf")).toHaveCount(0); // nothing moves before the button
  await go(page);
  await expect(view(page).locator(".lp-shelf")).toHaveAttribute("data-edge", "left");
  await expect(band(page, "left")).toHaveClass(/held/);
  // On the taken side: Edit, and leaving it keeps the label.
  await band(page, "left").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await cancel(page);
  await expect(row(page, "left")).toHaveCount(1);
  await page.locator("#ws-view label", { hasText: "Top" }).click();
  await expect(page.locator(".dv-shelf")).toHaveAttribute("data-edge", "left");
});

test("a card kind that fits no side is hatched with the reason, and Add stays off there", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "1");
  await page.locator(SIDE_ROWS).first().locator("[data-edit-n]").click();
  for (const kind of ["slot", "vslot"]) {
    await dlg(page).locator(`.ld-tile[data-kind="${kind}"]`).click();
    await expect(dlg(page).locator('.ld-spot[data-side="back"]')).toHaveClass(/bad/);
    await expect(dlg(page).locator(".ld-why")).toContainText(/card: [0-9.]+ mm, needs [0-9.]+/);
    await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  }
  await cancel(page);
  await expect(row(page, "back")).toHaveAttribute("data-kind", "shelf");
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("text faces offers only what the side takes, and a move resets a value that no longer fits", async ({ page }) => {
  await open(page);
  const edit = () => page.locator(SIDE_ROWS).first().locator("[data-edit-n]").click();
  const facing = dlg(page).locator('[data-f="labelTextFacing"]');
  await edit();
  await expect(facing.locator("option")).toHaveText(["Auto", "hinge", "handle"]);
  await facing.selectOption("front");
  await go(page);
  await moveTo(page, "left");
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await edit();
  await expect(facing.locator("option")).toHaveText(["Auto", "left", "right"]);
  await expect(facing).toHaveValue("auto");
});

test("moving the label can make a card stop fitting: warning, red row, message, × removes, moving back restores", async ({ page }) => {
  await open(page);
  await setZones(page, "1,1", "2,3");
  await moveTo(page, "left");
  await addHolder(page, "0,1,right");
  await expect(row(page, "0,1,right")).toContainText("20 mm card");
  await page.locator(SIDE_ROWS).first().locator("[data-edit-n]").click();
  await dlg(page).locator('.ld-spot[data-side="back"]').click();
  await expect(dlg(page).locator(".ld-notes")).toContainText("This stops 1 label fitting");
  await go(page);
  await expect(view(page).locator("li.bad[data-entry]")).toContainText("18.1 mm, needs 23");
  await expect.soft(view(page).locator(".lp-moved")).toHaveText("1 label no longer fits: see the list."); // A62 §1: stays
  await expect(page.locator("#issues li.block")).toHaveCount(1);
  await moveTo(page, "left");
  await expect(view(page).locator("li.bad[data-entry]")).toHaveCount(0);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await moveTo(page, "back");
  await view(page).locator("li.bad[data-entry] button[data-remove]").click();
  await expect(rows(page)).toHaveCount(1);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("click a face, then Add; a taken face and Edit open it with its text; only × removes", async ({ page }) => {
  await threeByTwo(page);
  const p = view(page);
  const holders = p.locator('.lp-list li[data-entry*=","]');
  await expect(holders).toHaveCount(0);
  // Row 0 is the handle row: it is drawn below row 1.
  expect((await cell(page, "0,0").boundingBox())!.y).toBeGreaterThan((await cell(page, "0,1").boundingBox())!.y);

  await face(page, "0,0,right").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Add label");
  await expect(dlg(page).locator('.ld-tile[aria-checked="true"]')).toHaveAttribute("data-kind", "vslot");
  await expect(spot(page, "0,0,right")).toHaveClass(/chosen/);
  await expect(holders).toHaveCount(0); // nothing until Add
  await go(page);
  await expect(face(page, "0,0,right")).toHaveAttribute("data-state", "held");
  await expect.soft(row(page, "0,0,right").locator(".lp-where strong")).toHaveText("Left column, handle row · right divider"); // the screen says handle, not front
  await expect(row(page, "0,0,right")).toContainText("30 mm card");

  await row(page, "0,0,right").locator("[data-edit-n]").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await dlg(page).locator('[data-f="text"]').fill("Screws");
  await go(page);
  await expect(row(page, "0,0,right")).toContainText("Screws");
  await face(page, "0,0,right").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await expect(dlg(page).locator('[data-f="text"]')).toHaveValue("Screws");
  await cancel(page);
  await expect(holders).toHaveCount(1);

  await row(page, "0,0,right").locator("button[data-remove]").click();
  await expect(holders).toHaveCount(0);

  // The saved bin carries the label.
  await addHolder(page, "1,0,left");
  await page.locator("#bin-name").fill("Picker");
  await page.click("#save-open");
  await page.click("#sv-go");
  const saved = await page.evaluate(() => (window as any).sortimo.store.project.library.find((b: any) => b.versions.at(-1).bin.name === "Picker").versions[0].bin.spec.labels);
  expect(saved.at(-1)).toMatchObject({ col: 1, row: 0, face: "left", kind: "vslot" });
});

test("saved holders that no longer exist are listed and can be removed", async ({ page }) => {
  await openSaved(page, { footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1", dividerLabels: "1,0,left; 0,1,right; 9,9,left" });
  const p = view(page);
  await expect(p.locator("li.ok[data-entry]")).toHaveCount(3); // the shelf and two cards
  await expect(p.locator("li.bad[data-entry]")).toHaveCount(1);
  await expect(p.locator("li.bad[data-entry]")).toContainText("No such compartment");
  await expect(face(page, "1,0,left")).toHaveAttribute("data-state", "held");
  await expect(face(page, "0,1,right")).toHaveAttribute("data-state", "held");
  await p.locator("li.bad[data-entry] button[data-remove]").click();
  await expect(rows(page)).toHaveCount(3);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("a face a card does not fit is refused in the dialog with the reason; one that takes nothing is hatched", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "2");
  await setZones(page, undefined, "1,1");
  // A shelf fits this face, so the drawing offers it; the card kinds say why they do not.
  await expect(face(page, "0,0,back")).toHaveAttribute("data-state", "free");
  await face(page, "0,0,back").click();
  await expect(dlg(page).locator('.ld-tile[aria-checked="true"]')).toHaveAttribute("data-kind", "shelf");
  await dlg(page).locator('.ld-tile[data-kind="vslot"]').click();
  await expect(spot(page, "0,0,back")).toHaveClass(/bad/);
  await expect(dlg(page).locator(".ld-why")).toContainText("22 mm, needs 23");
  await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  await cancel(page);
  await expect(rows(page)).toHaveCount(1); // the shelf only
});

// An old saved bin: the holder beside a large scoop keeps the 20 mm card it had (a label added in the new list makes the
// generator shrink the scoop instead).
test("an old saved bin keeps the card length it had: 30 mm, else 20 mm", async ({ page }) => {
  await openSaved(page, { footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1", dividerHeight: 50, scoopRight: true, scoopLeft: true, scoopRadius: 30, dividerLabels: "0,0,back; 1,1,front" });
  await expect(row(page, "0,0,back")).toContainText("20 mm card");
  await expect(row(page, "1,1,front")).toContainText("30 mm card");
});

test("card depth and thickness show for a slot, not for a shelf", async ({ page }) => {
  await open(page);
  await setZones(page, "1,1");
  const depth = dlg(page).locator('[data-f="cardDepth"]'), thick = dlg(page).locator('[data-f="cardThickness"]');
  await page.locator(SIDE_ROWS).first().locator("[data-edit-n]").click(); // the shelf has no card
  await expect(depth).toHaveCount(0);
  await cancel(page);
  await expect(page.locator("#card-form")).toBeHidden();
  await face(page, "0,0,right").click();
  await expect(depth).toBeVisible();
  await expect(thick).toBeVisible();
  await depth.fill("7");
  await go(page);
  await face(page, "0,0,right").click();
  await expect(depth).toHaveValue("7");
  await cancel(page);
  await expect(page.locator("#card-form")).toBeVisible();
});

test("phone: no sideways scroll, 44px targets, a tap near a face adds and one in the middle unpicks", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone project only");
  await open(page);
  await size(page, "2", "2");
  await setZones(page, "1,1", "1,1");
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.querySelector("main")!.scrollWidth) <= window.innerWidth)).toBe(true);
  for (const s of ["back", "front", "left", "right"]) {
    const b = (await band(page, s).boundingBox())!;
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  }
  const stage = (await view(page).locator(".lp-stage").boundingBox())!;
  expect(stage.height).toBeLessThanOrEqual((await page.evaluate(() => window.innerHeight)) * 0.55 + 1);
  await cell(page, "0,0").tap();
  const add = (await view(page).locator("[data-add]").first().boundingBox())!;
  expect(add.height).toBeGreaterThanOrEqual(44);
  // Near the right divider of the picked compartment, but off its thin strip.
  const c = (await cell(page, "0,0").boundingBox())!;
  await cell(page, "0,0").tap({ position: { x: c.width - 22, y: c.height / 2 } });
  await expect(view(page).locator('li[data-entry="0,0,right"]')).toHaveCount(1);
  await cell(page, "0,0").tap({ position: { x: c.width / 2, y: c.height / 2 } });
  await expect(cell(page, "0,0")).toHaveAttribute("aria-pressed", "false");
});

// T191: a holder is drawn where the generator puts it, in the Labels view and in Top (0.1 mm).
for (const [name, spec, at] of [
  ["1x1, clamped off the label shelf", { height: 45, zonesX: "1,1", dividerLabels: "0,0,right" }, { key: "0,0,right", axis: "y", mm: -2.125 }],
  ["2x2 outer wall, off the mid-face", { height: 45, footprintX: 2, footprintY: 2, zonesX: "1,1", zonesY: "1,1", stackingLip: true, wallThickness: 2.5, dividerThickness: 2.5, dividerLabels: "1,1,right" }, { key: "1,1,right", axis: "y", mm: 22.75 }],
  ["2x2 grid", { height: 45, footprintX: 2, footprintY: 2, zonesX: "1,1", zonesY: "1,1", label: false, dividerLabels: "0,0,back" }, { key: "0,0,back", axis: "x", mm: -24.875 }],
] as const) {
  test(`holder position matches the render: ${name}`, async ({ page }) => {
    await openSaved(page, spec);
    // Both drawings are in mm with the bin center at 0 and y flipped.
    const center = (l: Locator) => l.evaluate((el, a) => {
      const r = el as SVGRectElement;
      return a === "x" ? r.x.baseVal.value + r.width.baseVal.value / 2 : -(r.y.baseVal.value + r.height.baseVal.value / 2);
    }, at.axis);
    const card = page.locator(`.lp-face[data-face="${at.key}"] ~ rect.lp-card`).first();
    expect(Math.abs((await center(card)) - at.mm)).toBeLessThanOrEqual(0.1);
    await page.getByRole("radiogroup", { name: "Centre view" }).getByText("Top", { exact: true }).click();
    expect(Math.abs((await center(page.locator(`.dv-holder[data-holder="${at.key}"]`))) - at.mm)).toBeLessThanOrEqual(0.1);
  });
}

// T185 (spec section 9, item 11): outer walls take labels.
test("one compartment: four walls, add on one, the shelf's wall is taken, the lip note", async ({ page }) => {
  await open(page);
  const p = view(page);
  await expect(face(page, "0,0,back")).toHaveAttribute("data-state", "held"); // the new bin's whole-side shelf
  await face(page, "0,0,left").click();
  await expect(dlg(page).locator('.ld-tile[aria-checked="true"]')).toHaveAttribute("data-kind", "vslot");
  await expect(dlg(page).locator(".ld-spot[data-face]")).toHaveCount(4);
  await expect(spot(page, "0,0,back")).toHaveClass(/held/);
  await expect(dlg(page).locator(".ld-notes")).not.toContainText("lip");
  await go(page);
  await expect(row(page, "0,0,left").locator(".lp-where strong")).toHaveText("Left wall");
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await page.locator('#bin-form input[name="stackingLip"]').check();
  await row(page, "0,0,left").locator("[data-edit-n]").click();
  await expect(dlg(page).locator(".ld-notes")).toContainText("The lip is cut over the card so it drops in.");
});

test("T276: the Checking line takes no room: nothing below it moves when it comes or goes", async ({ page }) => {
  await open(page);
  const top = () => page.evaluate(() => Math.round(document.querySelector("#pane-holders")!.getBoundingClientRect().top));
  const before = await top();
  // The line the Workshop draws while the generator's answer is on its way (the same markup as showIssues).
  await page.evaluate(() => {
    const li = Object.assign(document.createElement("li"), { className: "checking", textContent: "Checking with the generator…" });
    document.querySelector("#issues")!.append(li);
  });
  await expect(page.locator("#issues li.checking")).toBeVisible();
  expect(await top()).toBe(before);
  await page.evaluate(() => document.querySelector("#issues li.checking")!.remove());
  expect(await top()).toBe(before);
});
