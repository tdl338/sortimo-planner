// WS-07 / T187 (A45): the Labels view. The bin-edge label is placed by the side names around the
// drawing; holders by clicking a compartment, then one of its faces.
import { expect, openLabels, setZones, test, type Page, type Locator } from "./base";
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
/** A compartment is picked in its middle, where no face is near. */
async function pickCell(page: Page, key: string) {
  if ((await cell(page, key).getAttribute("aria-pressed")) !== "true") await cell(page, key).click();
  await expect(cell(page, key)).toHaveAttribute("aria-pressed", "true");
}
const addOn = async (page: Page, key: string) => {
  await pickCell(page, key.split(",").slice(0, 2).join(","));
  await view(page).locator(`[data-add="${key}"]`).click();
  await expect(view(page).locator(`li[data-entry="${key}"]`)).toHaveCount(1);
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
  await view(page).locator('input[name="labelText"]').fill("M5 bolts");
  await size(page, "2", "2");
  await pick(page.locator('#bin-form input[name="heightSel"][value="H95"]'));
  await expect(view(page).locator('input[name="label"]')).toBeChecked();
  await expect(radio(page, "back")).toBeChecked();
  await expect(view(page).locator('input[name="labelText"]')).toHaveValue("M5 bolts");
  await expect(view(page).locator('.lp-shelf[data-edge="back"]')).toHaveCount(1);
  await expect(view(page).locator(".lp-shelf-t")).toHaveText("M5 bolts");
});

test("a side name moves the label, turns it on, never off; arrows move it; Top view follows", async ({ page, isMobile }) => {
  await open(page);
  await view(page).locator('input[name="label"]').uncheck();
  await expect(view(page).locator(".lp-shelf")).toHaveCount(0);
  await band(page, "left").click();
  await expect(view(page).locator('input[name="label"]')).toBeChecked();
  await expect(radio(page, "left")).toBeChecked();
  await expect(view(page).locator(".lp-shelf")).toHaveAttribute("data-edge", "left");
  // On the current side: to the label text field (on touch it is highlighted, the keyboard stays shut).
  await band(page, "left").click();
  await expect(view(page).locator('input[name="label"]')).toBeChecked();
  if (isMobile) {
    await expect(view(page).locator('input[name="labelText"]')).toHaveClass(/lp-flash/);
    await expect(view(page).locator('input[name="labelText"]')).not.toBeFocused();
  } else {
    await expect(view(page).locator('input[name="labelText"]')).toBeFocused();
    await radio(page, "left").focus();
    await page.keyboard.press("ArrowRight");
    await expect(radio(page, "right")).toBeChecked();
    await expect(radio(page, "right")).toBeFocused();
    await expect(view(page).locator(".lp-shelf")).toHaveAttribute("data-edge", "right");
    await page.keyboard.press("ArrowLeft");
    await expect(radio(page, "left")).toBeChecked();
  }
  await page.locator("#ws-view label", { hasText: "Top" }).click();
  await expect(page.locator(".dv-shelf")).toHaveAttribute("data-edge", "left");
});

test("a side no card fits is hatched with the reason, and a click changes nothing", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "1");
  await band(page, "left").click();
  await pick(view(page).locator('input[name="labelStyle"][value="slot"]'));
  for (const s of ["back", "front"]) await expect(band(page, s)).toHaveClass(/nofit/);
  await expect(band(page, "left")).not.toHaveClass(/nofit/);
  await expect(view(page).locator(".lp-why")).toContainText("No label card fits the hinge edge: it leaves 6 mm and the shortest card is 20 mm.");
  await expect(view(page).locator(".lp-why")).toContainText("No label card fits the handle edge");
  await band(page, "back").click({ force: true }); // aria-disabled: a person can still click it
  await expect(radio(page, "left")).toBeChecked();
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("a style that can't fit the side is off, with the reason as a line", async ({ page }) => {
  await open(page);
  await size(page, "0.5", "1");
  await expect(view(page).locator('input[name="labelStyle"][value="slot"]')).toBeDisabled();
  await expect(view(page).locator('input[name="labelStyle"][value="vslot"]')).toBeDisabled();
  await expect(view(page).locator(".lp-style-why")).toContainText("No label card fits the hinge edge");
});

test("moving the label resets text faces that no longer fit", async ({ page }) => {
  await open(page);
  const facing = view(page).locator('select[name="labelTextFacing"]');
  await expect(facing.locator("option")).toHaveText(["auto", "hinge", "handle"]);
  await facing.selectOption("front");
  await band(page, "left").click();
  await expect(facing).toHaveValue("auto");
  await expect(facing.locator("option")).toHaveText(["auto", "left", "right"]);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("moving the label can make a holder stop fitting: red row, message, × removes, moving back restores", async ({ page }) => {
  await open(page);
  await setZones(page, "1,1", "2,3");
  await band(page, "left").click();
  await addOn(page, "0,1,right");
  await expect(view(page).locator("li.ok .lp-len")).toHaveText("20 mm");
  await band(page, "back").click();
  await expect(view(page).locator("li.bad")).toContainText("right side has 18.1 mm clear; the shortest card (20 mm) needs 23 mm");
  await expect(view(page).locator(".lp-moved")).toHaveText("1 holder no longer fits: see the list.");
  await expect(page.locator("#issues li.block")).toContainText("Holder at Left column, hinge row, right divider can't be placed");
  await expect(page.locator("#issues li.block")).not.toContainText("Divider label");
  await band(page, "left").click();
  await expect(view(page).locator("li.ok")).toHaveCount(1);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  await band(page, "back").click();
  await view(page).locator("li.bad button[data-remove]").click();
  await expect(rows(page)).toHaveCount(0);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("click a compartment, then a face: a holder is added; a held face goes to its text; only × removes", async ({ page, isMobile }) => {
  await threeByTwo(page);
  const p = view(page);
  await expect(p.locator("li.none")).toHaveText("No holders yet.");
  // Row 0 is the handle row: it is drawn below row 1.
  expect((await cell(page, "0,0").boundingBox())!.y).toBeGreaterThan((await cell(page, "0,1").boundingBox())!.y);

  await pickCell(page, "0,0");
  await expect(p.locator('[data-face^="0,0,"]')).toHaveCount(4);
  await expect(p.locator("[data-face-row] strong")).toHaveText(["Left wall", "Right divider", "Handle wall", "Hinge divider"]);
  // A face strip adds on a mouse click (a tap is tested below).
  if (isMobile) await p.locator('[data-add="0,0,right"]').click();
  else await face(page, "0,0,right").click();
  await expect(face(page, "0,0,right")).toHaveAttribute("data-state", "held");
  await expect(p.locator("li.ok .lp-where strong")).toHaveText("Left column, handle row");
  await expect(p.locator("li.ok .lp-where small")).toHaveText("Right divider");
  await expect(p.locator("li.ok .lp-len")).toHaveText("30 mm");
  await expect(p.locator('[data-face-row="0,0,right"]')).toContainText("Holder added");

  const text = p.locator("li.ok input.lp-text");
  await text.fill("Screws");
  // Held: Edit text (and the face itself) goes to the field, and keeps holder and text.
  await p.locator('[data-edit="0,0,right"]').click();
  if (isMobile) {
    await expect(text).toHaveClass(/lp-flash/);
    await expect(text).not.toBeFocused();
  } else {
    await expect(text).toBeFocused();
    await face(page, "0,0,right").click();
    await expect(text).toBeFocused();
  }
  await expect(rows(page)).toHaveCount(1);
  await expect(text).toHaveValue("Screws");

  // Typing in the middle of the text keeps the caret there.
  await text.click();
  await text.evaluate((i: HTMLInputElement) => i.setSelectionRange(2, 2));
  await page.keyboard.type("XY");
  await expect(text).toHaveValue("ScXYrews");
  await expect(text).toBeFocused();

  await p.locator("li.ok button[data-remove]").click();
  await expect(rows(page)).toHaveCount(0);
  await expect(p.locator("li.none")).toBeVisible();

  // The saved bin carries the holder.
  await addOn(page, "1,0,left");
  await page.locator("#bin-name").fill("Picker");
  await page.click("#save-open");
  await page.click("#sv-go");
  const saved = await page.evaluate(() => (window as any).sortimo.store.project.library.find((b: any) => b.versions.at(-1).bin.name === "Picker").versions[0].bin.spec.dividerLabels);
  expect(saved).toBe("1,0,left");
});

test("saved holders that no longer exist are listed and can be removed", async ({ page }) => {
  await openSaved(page, { footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1", dividerLabels: "1,0,left; 0,1,right; 9,9,left" });
  const p = view(page);
  await expect(p.locator("li.ok")).toHaveCount(2);
  await expect(p.locator("li.bad")).toHaveCount(1);
  await expect(p.locator("li.bad")).toContainText("no compartment [9, 9]");
  await expect(face(page, "1,0,left")).toHaveAttribute("data-state", "held");
  await expect(face(page, "0,1,right")).toHaveAttribute("data-state", "held");
  await p.locator("li.bad button[data-remove]").click();
  await expect(rows(page)).toHaveCount(2);
  await expect(page.locator("#issues li.block")).toHaveCount(0);
});

test("faces where no card fits are hatched with the reason, and offer no Add", async ({ page, isMobile }) => {
  await open(page);
  await size(page, "0.5", "2");
  await setZones(page, undefined, "1,1");
  const p = view(page);
  await pickCell(page, "0,0");
  const f = face(page, "0,0,back");
  await expect(f).toHaveAttribute("data-state", "nofit");
  await expect(f).toHaveAttribute("fill", /url\(#lp-hatch-\d+\)/);
  await expect(f.locator("title")).toContainText("22 mm clear");
  const why = p.locator('[data-face-row="0,0,back"]');
  await expect(why).toContainText("Hinge divider · no card fits:");
  await expect(why).toContainText("hinge side has 22 mm clear; the shortest card (20 mm) needs 23 mm");
  await expect(why.locator("button")).toHaveCount(0);
  if (!isMobile) {
    await f.click();
    await expect(p.locator(".lp-status")).toContainText("Can't place a holder on the hinge divider");
  }
  await expect(rows(page)).toHaveCount(0);
});

test("the card length is the one the check picks: 30 mm, else 20 mm", async ({ page }) => {
  await threeByTwo(page);
  await page.locator('#bin-form input[name="dividerHeight"]').fill("50");
  await pick(page.locator('#bin-form input[name="scoopRight"]'));
  await pick(page.locator('#bin-form input[name="scoopLeft"]'));
  await page.locator('#bin-form input[name="scoopRadius"]').fill("30");
  await addOn(page, "0,0,back");
  await addOn(page, "1,1,front");
  await expect(view(page).locator('li[data-entry="0,0,back"] .lp-len')).toHaveText("20 mm");
  await expect(view(page).locator('li[data-entry="1,1,front"] .lp-len')).toHaveText("30 mm");
});

test("card depth and thickness show for a holder even with the shelf style", async ({ page }) => {
  await open(page);
  await setZones(page, "1,1");
  const depth = view(page).locator('input[name="cardDepth"]');
  await expect(depth).toBeHidden();
  await addOn(page, "0,0,right");
  await expect(depth).toBeVisible();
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
  await expect(cell(page, "0,0")).toHaveAttribute("aria-pressed", "true");
  await expect(p.locator("[data-face-row] strong")).toHaveText(["Left wall", "Right wall", "Handle wall", "Hinge wall"]);
  await expect(p.locator('[data-face-row="0,0,back"]')).toContainText("the hinge wall has the label shelf");
  await expect(p.locator('[data-add="0,0,back"]')).toHaveCount(0);
  await expect(p.locator(".lp-lip")).toHaveCount(0);
  await p.locator('[data-add="0,0,left"]').click();
  await expect(p.locator("li.ok .lp-where small")).toHaveText("Left wall");
  await expect(page.locator("#issues li.block")).toHaveCount(0);
  // A click in the middle keeps the only compartment picked.
  await cell(page, "0,0").click();
  await expect(cell(page, "0,0")).toHaveAttribute("aria-pressed", "true");
  await page.locator('#bin-form input[name="stackingLip"]').check();
  await expect(p.locator('[data-face-row="0,0,left"] .lp-lip')).toHaveText("The lip is cut over the card so it drops in.");
  await expect(p.locator('[data-face-row="0,0,back"] .lp-lip')).toHaveCount(0);
});
