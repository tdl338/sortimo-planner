// WS-07 / T187 (A45), T229 (A62): the Labels view. A side name or a face in the drawing opens the Add label dialog
// (Edit where a label already is); the one list removes. The old label inputs stay, hidden, as the bin's state.
import { addHolder, expect, openLabels, setEdgeLabel, setZones, test, type Page, type Locator } from "./base";
import { goHash, reloadFresh } from "./reload";

// Hidden radios and chips: click their label as a person does (a forced check() on the hidden input sometimes misses in Firefox).
async function pick(input: Locator) {
  if (!(await input.isChecked())) await input.locator("xpath=ancestor::label[1]").click();
  await expect(input).toBeChecked();
}

const view = (page: Page) => page.locator("#label-picker");
const band = (page: Page, side: string) => view(page).locator(`.lp-band[data-side="${side}"]`);
const radio = (page: Page, side: string) => view(page).locator(`input[name="labelEdge"][value="${side}"]`);
const rows = (page: Page) => view(page).locator(".lp-list li[data-entry]");
const cell = (page: Page, key: string) => view(page).locator(`[data-cell="${key}"]`);
const face = (page: Page, key: string) => view(page).locator(`[data-face="${key}"]`);
const row = (page: Page, key: string) => view(page).locator(`.lp-list li[data-entry="${key}"]`);
const dlg = (page: Page) => page.locator("#label-dialog");
const spot = (page: Page, key: string) => dlg(page).locator(`.ld-spot[data-face="${key}"]`);
/** The dialog's main button, then the dialog is gone. */
const go = async (page: Page) => { await dlg(page).locator("#ld-go").click(); await expect(dlg(page)).toBeHidden(); };
const cancel = async (page: Page) => { await dlg(page).locator("#ld-cancel").click(); await expect(dlg(page)).toBeHidden(); };
/** Click a side name and take what the dialog offers for it. */
const moveTo = async (page: Page, side: string) => { await band(page, side).click(); await go(page); };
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

test("the Labels tab always shows; the label and card fields are there once and nowhere else", async ({ page }) => {
  await open(page);
  await expect(page.locator("#ws-view label")).toHaveText(["3D", "Top", "Section", "Labels"]);
  await expect(page.locator("#bin-form legend", { hasText: "Label" })).toHaveCount(0);
  for (const n of ["label", "labelText", "textSize", "labelTextFacing", "labelHeight", "cardDepth", "cardThickness", "cardText", "cardTextSize", "cardsInExport"]) {
    await expect(page.locator(`[name="${n}"]`)).toHaveCount(1);
    await expect(view(page).locator(`[name="${n}"]`)).toHaveCount(1);
  }
  await expect(page.locator('[name="labelStyle"]')).toHaveCount(3);
  await expect(page.locator('[name="labelEdge"]')).toHaveCount(4);
  await expect(view(page).locator(".lp-edge")).toHaveText(["HINGE", "HANDLE", "LEFT", "RIGHT"]);
});

test("the label survives edits elsewhere, and the drawing shows it inside its wall", async ({ page }) => {
  await open(page);
  await setEdgeLabel(page, { text: "M5 bolts" });
  await size(page, "2", "2");
  await pick(page.locator('#bin-form input[name="heightSel"][value="H95"]'));
  await expect(view(page).locator('input[name="label"]')).toBeChecked();
  await expect(radio(page, "back")).toBeChecked();
  await expect(view(page).locator('input[name="labelText"]')).toHaveValue("M5 bolts");
  await expect(view(page).locator('.lp-shelf[data-edge="back"]')).toHaveCount(1);
  await expect(view(page).locator(".lp-shelf-t")).toHaveText("M5 bolts");
});

test("a side name opens the dialog there; Add puts the label on it, the same side is Edit; Top view follows", async ({ page }) => {
  await open(page);
  await view(page).locator("[data-remove-edge]").click();
  await expect(view(page).locator(".lp-shelf")).toHaveCount(0);
  await band(page, "left").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Add label");
  await expect(dlg(page).locator('.ld-spot[data-side="left"]')).toHaveClass(/chosen/);
  await expect(view(page).locator(".lp-shelf")).toHaveCount(0); // nothing moves before the button
  await go(page);
  await expect(view(page).locator('input[name="label"]')).toBeChecked();
  await expect(radio(page, "left")).toBeChecked();
  await expect(view(page).locator(".lp-shelf")).toHaveAttribute("data-edge", "left");
  // On the current side: Edit, and leaving it keeps the label on.
  await band(page, "left").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await cancel(page);
  await expect(view(page).locator('input[name="label"]')).toBeChecked();
  await page.locator("#ws-view label", { hasText: "Top" }).click();
  await expect(page.locator(".dv-shelf")).toHaveAttribute("data-edge", "left");
});

test("a side no card fits is hatched with the reason, and Add stays off there", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "1");
  await setEdgeLabel(page, { style: "slot", side: "left" });
  for (const s of ["back", "front"]) await expect(band(page, s)).toHaveClass(/nofit/);
  await expect(band(page, "left")).not.toHaveClass(/nofit/);
  await expect(view(page).locator(".lp-why")).toContainText("No label card fits the hinge edge: it leaves 6 mm and the shortest card is 20 mm.");
  await expect(view(page).locator(".lp-why")).toContainText("No label card fits the handle edge");
  await band(page, "back").click({ force: true }); // aria-disabled: a person can still click it
  await expect(dlg(page).locator('.ld-spot[data-side="back"]')).toHaveClass(/bad/);
  await expect(dlg(page).locator(".ld-why")).toHaveText("Too short for a card: 6 mm, needs 20");
  await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  await cancel(page);
  await expect(radio(page, "left")).toBeChecked();
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("a style that can't fit the side can't be saved, with the reason as a line", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "1");
  await view(page).locator("[data-edit-edge]").click();
  for (const [kind, mm] of [["slot", 6], ["vslot", 7]] as const) {
    await dlg(page).locator(`.ld-tile[data-kind="${kind}"]`).click();
    await expect(dlg(page).locator(".ld-why")).toHaveText(`Too short for a card: ${mm} mm, needs 20`);
    await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  }
  await cancel(page);
  await expect(view(page).locator('input[name="labelStyle"][value="shelf"]')).toBeChecked();
});

test("moving the label resets text faces that no longer fit", async ({ page }) => {
  await open(page);
  const facing = view(page).locator('select[name="labelTextFacing"]'); // hidden: the bin's state
  await view(page).locator("[data-edit-edge]").click();
  await expect(dlg(page).locator('[data-f="labelTextFacing"] option')).toHaveText(["Auto", "hinge", "handle"]);
  await cancel(page);
  await setEdgeLabel(page, { facing: "front" });
  await expect(facing).toHaveValue("front");
  await moveTo(page, "left");
  await expect(radio(page, "left")).toBeChecked();
  await expect.soft(facing).toHaveValue("auto"); // A62 §4: a side change that makes the value invalid sets auto
  await expect.soft(page.locator("#issues li.block")).toHaveCount(0);
  await view(page).locator("[data-edit-edge]").click();
  await expect(dlg(page).locator('[data-f="labelTextFacing"] option')).toHaveText(["Auto", "left", "right"]);
});

test("moving the label can make a holder stop fitting: warning, red row, message, × removes, moving back restores", async ({ page }) => {
  await open(page);
  await setZones(page, "1,1", "2,3");
  await moveTo(page, "left");
  await addHolder(page, "0,1,right");
  await expect(row(page, "0,1,right")).toContainText("20 mm card");
  await band(page, "back").click();
  await expect(dlg(page).locator(".ld-notes")).toContainText("This stops 1 holder fitting");
  await go(page);
  await expect(view(page).locator("li.bad")).toContainText("Too narrow: 18.1 mm clear, needs 23");
  await expect.soft(view(page).locator(".lp-moved")).toHaveText("1 holder no longer fits: see the list."); // A62 §1: stays
  await expect(page.locator("#issues li.block")).toContainText("Holder at Left column, hinge row, right divider can't be placed");
  await expect(page.locator("#issues li.block")).not.toContainText("Divider label");
  await moveTo(page, "left");
  await expect(view(page).locator("li.ok[data-entry]")).toHaveCount(1);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await moveTo(page, "back");
  await view(page).locator("li.bad button[data-remove]").click();
  await expect(rows(page)).toHaveCount(0);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("click a face, then Add: a holder; a held face and Edit open it with its text; only × removes", async ({ page }) => {
  await threeByTwo(page);
  const p = view(page);
  await expect(rows(page)).toHaveCount(0);
  // Row 0 is the handle row: it is drawn below row 1.
  expect((await cell(page, "0,0").boundingBox())!.y).toBeGreaterThan((await cell(page, "0,1").boundingBox())!.y);

  await face(page, "0,0,right").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Add label");
  await expect(dlg(page).locator(".ld-tile.on")).toHaveAttribute("data-kind", "divider");
  await expect(spot(page, "0,0,right")).toHaveClass(/chosen/);
  await expect(rows(page)).toHaveCount(0); // nothing until Add
  await go(page);
  await expect(face(page, "0,0,right")).toHaveAttribute("data-state", "held");
  await expect.soft(row(page, "0,0,right").locator(".lp-where strong")).toHaveText("Left column, handle row · right divider"); // the screen says handle, not front
  await expect(row(page, "0,0,right")).toContainText("30 mm card");

  await row(page, "0,0,right").locator("[data-edit]").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await dlg(page).locator('[data-f="text"]').fill("Screws");
  await go(page);
  await expect(row(page, "0,0,right")).toContainText("Screws");
  await face(page, "0,0,right").click();
  await expect(dlg(page).locator("#ld-title")).toHaveText("Edit label");
  await expect(dlg(page).locator('[data-f="text"]')).toHaveValue("Screws");
  await cancel(page);
  await expect(rows(page)).toHaveCount(1);
  await expect(row(page, "0,0,right")).toContainText("Screws");

  await row(page, "0,0,right").locator("button[data-remove]").click();
  await expect(p.locator(".lp-list li[data-entry]")).toHaveCount(0);

  // The saved bin carries the holder.
  await addHolder(page, "1,0,left");
  await page.locator("#bin-name").fill("Picker");
  await page.click("#save-open");
  await page.click("#sv-go");
  const saved = await page.evaluate(() => (window as any).sortimo.store.project.library.find((b: any) => b.versions.at(-1).bin.name === "Picker").versions[0].bin.spec.dividerLabels);
  expect(saved).toBe("1,0,left");
});

test("saved holders that no longer exist are listed and can be removed", async ({ page }) => {
  await openSaved(page, { footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1", dividerLabels: "1,0,left; 0,1,right; 9,9,left" });
  const p = view(page);
  await expect(p.locator("li.ok[data-entry]")).toHaveCount(2);
  await expect(p.locator("li.bad")).toHaveCount(1);
  await expect(p.locator("li.bad")).toContainText("No such compartment");
  await expect(face(page, "1,0,left")).toHaveAttribute("data-state", "held");
  await expect(face(page, "0,1,right")).toHaveAttribute("data-state", "held");
  await p.locator("li.bad button[data-remove]").click();
  await expect(rows(page)).toHaveCount(2);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("faces where no card fits are hatched with the reason, and can't be added", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "2");
  await setZones(page, undefined, "1,1");
  const f = face(page, "0,0,back");
  await expect(f).toHaveAttribute("data-state", "nofit");
  await expect(f).toHaveAttribute("fill", /url\(#lp-hatch-\d+\)/);
  await expect(f.locator("title")).toContainText("22 mm clear");
  await f.click();
  await expect(spot(page, "0,0,back")).toHaveClass(/bad/);
  await expect(dlg(page).locator(".ld-why")).toHaveText("Too narrow: 22 mm clear, needs 23");
  await expect(dlg(page).locator("#ld-go")).toBeDisabled();
  await cancel(page);
  await expect(rows(page)).toHaveCount(0);
});

test("the card length is the one the check picks: 30 mm, else 20 mm", async ({ page }) => {
  await threeByTwo(page);
  await page.locator('#bin-form input[name="dividerHeight"]').fill("50");
  await pick(page.locator('#bin-form input[name="scoopRight"]'));
  await pick(page.locator('#bin-form input[name="scoopLeft"]'));
  await page.locator('#bin-form input[name="scoopRadius"]').fill("30");
  await addHolder(page, "0,0,back");
  await addHolder(page, "1,1,front");
  await expect(row(page, "0,0,back")).toContainText("20 mm card");
  await expect(row(page, "1,1,front")).toContainText("30 mm card");
});

test("card depth and thickness show for a holder even with the shelf style", async ({ page }) => {
  await open(page);
  await setZones(page, "1,1");
  const depth = dlg(page).locator('[data-f="cardDepth"]'), thick = dlg(page).locator('[data-f="cardThickness"]');
  await view(page).locator("[data-edit-edge]").click(); // the shelf label has no card
  await expect(depth).toHaveCount(0);
  await cancel(page);
  await expect(page.locator("#card-form")).toBeHidden();
  await face(page, "0,0,right").click();
  await expect(depth).toBeVisible();
  await expect(thick).toBeVisible();
  await depth.fill("7");
  await go(page);
  await expect(view(page).locator('input[name="cardDepth"]')).toHaveValue("7");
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

// T185 (spec section 9, item 11): outer walls take holders.
test("one compartment: four walls, add on one, the label wall says why, the lip note", async ({ page }) => {
  await open(page);
  const p = view(page);
  await expect(face(page, "0,0,back")).toHaveAttribute("data-state", "nofit");
  await expect(face(page, "0,0,back").locator("title")).toContainText("the hinge wall has the label shelf");
  await face(page, "0,0,left").click();
  await expect(dlg(page).locator(".ld-tile.on")).toHaveAttribute("data-kind", "wall");
  await expect(dlg(page).locator(".ld-spot[data-face]")).toHaveCount(4);
  for (const [f, name] of [["left", "Left wall"], ["right", "Right wall"], ["front", "Handle wall"], ["back", "Hinge wall"]] as const)
    await expect(spot(page, `0,0,${f}`)).toHaveAttribute("aria-label", new RegExp(`^${name}`));
  await expect(spot(page, "0,0,back")).toHaveClass(/bad/);
  await expect(spot(page, "0,0,back")).toHaveAttribute("aria-label", "Hinge wall: The label shelf is on this wall");
  await expect(dlg(page).locator(".ld-notes")).not.toContainText("lip");
  await go(page);
  await expect(p.locator("li.ok[data-entry] .lp-where strong")).toHaveText("Left wall");
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await page.locator('#bin-form input[name="stackingLip"]').check();
  await p.locator("li.ok[data-entry] [data-edit]").click();
  await expect(dlg(page).locator(".ld-notes")).toContainText("The lip is cut over the card so it drops in.");
  await spot(page, "0,0,back").click(); // the label wall: the reason, no lip note
  await expect(dlg(page).locator(".ld-why")).toHaveText("The label shelf is on this wall");
  await expect(dlg(page).locator(".ld-notes")).not.toContainText("lip");
});
