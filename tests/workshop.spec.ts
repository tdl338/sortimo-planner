// Lane I (T81): the Bin workshop's three columns and header chip (I-13), per-holder card text (I-14)
// and the control styles (I-15).
import { clickGo, expect, test, type Locator, openLabels, setZones, addHolder, setEdgeLabel, SIDE_ROWS } from "./base";
import { reloadFresh, goHash } from "./reload";

// Hidden radios and chips: click their label as a person does (a forced check() on the hidden input sometimes misses in Firefox).
async function pick(input: Locator) {
  if (!(await input.isChecked())) await input.locator("xpath=ancestor::label[1]").click();
  await expect(input).toBeChecked();
}

test.describe("I-13 layout", () => {
  test.skip(({ isMobile }) => isMobile, "the three columns are for desktop widths; the phone has its own test below");

  test("three columns side by side at 1440 x 900, no long page, and the header chip", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await goHash(page, "#workshop");
    const box = async (sel: string) => (await page.locator(sel).boundingBox())!;
    const [lib, main, rail] = [await box(".ws-lib"), await box(".ws-main"), await box(".ws-side")];
    expect(lib.x + lib.width, "library ends before the centre column").toBeLessThanOrEqual(main.x + 1);
    expect(main.x + main.width, "centre ends before the control rail").toBeLessThanOrEqual(rail.x + 1);
    expect(rail.x + rail.width).toBeLessThanOrEqual(1440);
    expect(main.width, "the centre column is the widest").toBeGreaterThan(Math.max(lib.width, rail.width));
    // The workshop ends inside the window (only the site footer is below it), not 2,500 px tall; the rail scrolls on its own.
    const h = await page.evaluate(() => ({ page: document.querySelector(".workshop")!.getBoundingClientRect().bottom, win: window.innerHeight, rail: document.querySelector(".ws-side")!.scrollHeight, railBox: document.querySelector(".ws-side")!.clientHeight }));
    expect(h.page).toBeLessThanOrEqual(h.win + 2);
    expect(h.rail).toBeGreaterThan(h.railBox);
    // Nothing runs sideways, and the Export button (the way to the STL) stays in view.
    expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.querySelector("main")!.scrollWidth) <= window.innerWidth)).toBe(true);
    const r = await box("#export-btn");
    expect(r.y + r.height).toBeLessThanOrEqual(900);

    // The chips (L-07): size and height, the version, and saved or not saved.
    const chip = page.locator("#ws-chip");
    await expect(chip).toHaveText("1 × 1 · H63 not saved");
    await page.locator('#bin-form input[name="footprintX"]').fill("2");
    await page.locator('#bin-form input[name="footprintY"]').fill("2");
    await expect(chip).toHaveText("2 × 2 · H63 not saved");
    await page.locator("#bin-name").fill("Screws");
    await page.click("#save-open");
    await page.click("#sv-go");
    await expect(chip).toHaveText("2 × 2 · H63 v1 saved");
    await page.locator('#bin-form input[name="footprintX"]').fill("3");
    await expect(chip).toHaveText("3 × 2 · H63 v2 not saved");
  });

  test("the centre column switches between the Labels view and the 3D view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await goHash(page, "#workshop");
    await expect(page.locator("#bin-preview canvas")).toBeVisible();
    await expect(page.locator("#label-picker")).toBeHidden();
    await page.locator("#ws-view label", { hasText: "Labels" }).click();
    await expect(page.locator("#label-picker svg.lp-plan")).toBeVisible();
    await expect(page.locator("#bin-preview")).toBeHidden();
    await page.locator("#ws-view label", { hasText: "3D" }).click();
    await expect(page.locator("#bin-preview canvas")).toBeVisible();
    const c = await page.locator("#bin-preview canvas").boundingBox(), v = await page.locator("#bin-preview").boundingBox();
    expect(Math.abs(c!.width - v!.width)).toBeLessThan(3);
  });
});

test("phone: the workshop is one column and nothing scrolls sideways", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone project only");
  await goHash(page, "#workshop");
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.querySelector("main")!.scrollWidth) <= window.innerWidth)).toBe(true);
  const a = await page.locator(".ws-pane:not([hidden])").first().boundingBox(), b = await page.locator(".ws-side").boundingBox(); // T157: .ws-main is display:contents on a phone
  expect(b!.y).toBeGreaterThanOrEqual(a!.y + a!.height - 1);
  await page.locator("#ws-view label", { hasText: "Labels" }).tap();
  await expect(page.locator("#label-picker svg.lp-plan")).toBeVisible();
  await expect(page.locator("#ws-chip")).toBeVisible();
});

test.describe("I-15 control styles", () => {
  test("label styles are dialog tiles (shelf / horizontal slot / vertical slot), scoops are wall chips, Size says up to 6 × 8", async ({ page }) => {
    await goHash(page, "#workshop");
    await openLabels(page);
    const form = page.locator(".workshop");
    await expect(form.locator("legend", { hasText: "Size" })).toContainText("up to 6 × 8");
    // No select or plain checkbox row for these any more.
    await expect(form.locator('select[name="labelStyle"]')).toHaveCount(0);
    await page.locator(SIDE_ROWS).locator("[data-edit-n]").click();
    const dlg = page.locator("#label-dialog"), tile = (k: string) => dlg.locator(`.ld-tile[data-kind="${k}"]`);
    await expect(dlg.locator(".ld-tile b")).toContainText(["Shelf", "Horizontal slot", "Vertical slot", "Cullenect"]);
    await expect(tile("shelf")).toHaveAttribute("aria-checked", "true");
    await expect(dlg.locator('[data-f="cardDepth"]')).toHaveCount(0);
    await tile("slot").click();
    await expect(tile("slot")).toHaveAttribute("aria-checked", "true");
    await expect(dlg.locator('[data-f="cardDepth"]')).toBeVisible();
    await clickGo(dlg);
    await expect(page.locator(SIDE_ROWS)).toHaveAttribute("data-kind", "slot");

    const chips = form.locator('[aria-label="Scoop walls"] label.chip-check');
    await expect(chips).toHaveText(["Handle", "Hinge", "Left", "Right"]);
    await expect(form.locator('input[name="scoopRadius"]')).toBeHidden();
    await chips.filter({ hasText: "Handle" }).click();
    await expect(form.locator('input[name="scoopFront"]')).toBeChecked();
    await expect(form.locator('input[name="scoopRadius"]')).toBeVisible();
    const bg = await chips.filter({ hasText: "Handle" }).locator("span").evaluate((e) => getComputedStyle(e).backgroundColor);
    const off = await chips.filter({ hasText: "Left" }).locator("span").evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(bg).not.toBe(off);
    await chips.filter({ hasText: "Handle" }).click();
    await expect(form.locator('input[name="scoopFront"]')).not.toBeChecked();
  });

  test("label cards: 'n cards · Add to export' replaces the Render button, and the cards reach the Export queue", async ({ page }) => {
    await goHash(page, "#workshop");
    await expect(page.locator("#render-card")).toHaveCount(0);
    await openLabels(page);
    const form = page.locator(".workshop");
    await form.locator('input[name="footprintX"]').fill("3");
    await form.locator('input[name="footprintY"]').fill("2");
    await setZones(page, "1,2,1", "1,1");
    await setEdgeLabel(page, { style: "slot", text: "Bits" });
    const toggle = page.locator(".cards-toggle");
    await expect(toggle).toContainText("1 card · Add to export"); // the label slot
    await page.evaluate(() => { (window as any).sortimo.dividerTest = 1; });
    await addHolder(page, "0,0,right");
    await addHolder(page, "1,0,right");
    await expect(toggle).toContainText("3 cards · Add to export");
    await expect(page.locator("#cards-list")).toContainText("“Bits” 30 mm (label slot)");
    await expect(page.locator("#cards-list")).toContainText("2 × “Label” 30 mm");

    // Not in the Export queue until it is on and the bin is saved.
    await page.locator("#bin-name").fill("Bits");
    await toggle.locator("input").check();
    await page.click("#save-open");
    await page.click("#sv-go");
    await page.evaluate(() => { const s = (window as any).sortimo.store; s.update((p: any) => { p.cases.push({ id: "c1", kind: "320", placements: [{ binId: p.library[0].id, version: 1, x: 0, y: 0, rot: 0 }] }); }); });
    await goHash(page, "#export");
    const rows = page.locator("tr[data-row]");
    await expect(rows.filter({ hasText: "Card “Bits” 30 mm" })).toHaveCount(1);
    await expect(rows.filter({ hasText: "Card “Label” 30 mm" })).toHaveCount(1);
    await expect(rows.filter({ hasText: "Card “Label” 30 mm" }).locator(".nm-line")).toHaveText("Card “Label” 30 mm × 2"); // two holders share one card render (L-09: the count sits in the name line)
    await expect(rows.filter({ hasText: "Bits v1" })).toHaveCount(1);
  });

  test("an old project (no card fields) loads and uses the defaults", async ({ page }) => {
    await goHash(page, "#workshop");
    const out = await page.evaluate(() => {
      const s = (window as any).sortimo;
      const old: any = { ...s.DEFAULT_BIN };
      for (const k of ["holderTexts", "cardText", "cardTextSize", "cardsInExport"]) delete old[k];
      s.store.update((p: any) => { p.library = [{ id: "old", name: "Old", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: old }] }]; });
      return true;
    });
    expect(out).toBe(true);
    await reloadFresh(page);
    await goHash(page, "#workshop");
    await page.locator("#ws-lib-list li.lib-card").first().click();
    await expect(page.locator('#label-picker input[name="cardText"]')).toHaveValue("Label");
    await expect(page.locator('#label-picker input[name="cardsInExport"]')).not.toBeChecked();
    await expect(page.locator("#ws-chip")).toContainText("v1 saved");
  });
});

test.describe("I-14 per-holder card text", () => {
  async function threeByTwo(page: import("@playwright/test").Page) {
    await goHash(page, "#workshop");
    await openLabels(page);
    const form = page.locator(".workshop");
    await form.locator('input[name="footprintX"]').fill("3");
    await form.locator('input[name="footprintY"]').fill("2");
    await setZones(page, "1,2,1", "1,1");
    return form;
  }

  test("each holder has its own text, set in its dialog; blank shows the default; saved with the bin", async ({ page }) => {
    await threeByTwo(page);
    const p = page.locator("#label-picker"), dlg = page.locator("#label-dialog");
    const row = (key: string) => p.locator(`li[data-entry="${key}"]`), rows = p.locator("li.ok[data-entry]");
    await addHolder(page, "0,0,right", "M5 nuts");
    await addHolder(page, "1,0,right");
    await expect(rows).toHaveCount(3); // the two faces and the new bin's hinge shelf
    await expect(row("0,0,right")).toContainText("M5 nuts · 30 mm card");
    await expect(row("1,0,right")).toContainText("Label · 30 mm card");

    // Saved with the bin, keyed by holder; removing a holder drops its text; the texts show on a reload from the library.
    await page.locator("#bin-name").fill("Nuts");
    await page.click("#save-open");
    await page.click("#sv-go");
    const spec = await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions[0].bin.spec);
    expect(spec.labels).toMatchObject([{ face: "back", kind: "shelf" }, { col: 0, row: 0, face: "right", text: "M5 nuts" }, { col: 1, row: 0, face: "right" }]);
    expect(spec.labels[2].text).toBeUndefined(); // blank stays blank: the card takes the default at print time
    await openLabels(page);
    await expect(row("0,0,right")).toContainText("M5 nuts");
    await row("0,0,right").locator("button[data-remove]").click();
    await expect(rows).toHaveCount(2);
    await page.click("#save-open");
    await expect(page.locator("#sv-summary")).toContainText("labels");
    await page.click("#sv-cancel");
    // Re-adding the face does not bring the old text back.
    await p.locator('[data-face="0,0,right"]').click();
    await expect(dlg.locator('[data-f="text"]')).toHaveValue("");
    await clickGo(dlg);
    await expect(row("0,0,right")).toContainText("Label · 30 mm card");
  });

  test("a text-only change can be saved as a new version", async ({ page }) => {
    await threeByTwo(page);
    const p = page.locator("#label-picker"), dlg = page.locator("#label-dialog");
    await addHolder(page, "0,0,right");
    await page.locator("#bin-name").fill("T");
    await page.click("#save-open");
    await page.click("#sv-go");
    await openLabels(page);
    await p.locator('li[data-entry="0,0,right"] [data-edit-n]').click();
    await dlg.locator('[data-f="text"]').fill("Own");
    await clickGo(dlg);
    await expect(page.locator("#ws-chip")).toContainText("v2 not saved");
    await page.click("#save-open");
    await expect(page.locator('#save-dialog input[value="version"]')).toBeEnabled();
    await page.click("#sv-go");
    await expect(page.locator("#ws-chip")).toContainText("v2 saved");
    expect(await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions.length)).toBe(2);
  });

  test("legend beside the picker (K-20); a kind that holds a card says why it does not fit", async ({ page }) => {
    await goHash(page, "#workshop");
    await page.locator("#ws-view label", { hasText: "Labels" }).click();
    const form = page.locator("#bin-form");
    await form.locator('input[name="footprintX"]').fill("0.5");
    await form.locator('input[name="footprintY"]').fill("2");
    await setZones(page, undefined, "1,1");
    const p = page.locator("#label-picker");
    const legend = p.locator(".lp-legend");
    await expect(legend).toContainText("Has a label");
    await expect(legend).toContainText("Free face");
    await expect(legend).toContainText("Refused");
    // M-12: the legend sits under the drawing at every width.
    const plan = (await p.locator("svg.lp-plan").boundingBox())!, lg = (await legend.boundingBox())!;
    expect(lg.y).toBeGreaterThanOrEqual(plan.y + plan.height - 1);
    // A65: the face is free because a shelf fits there; a kind that holds a card stays selectable (it fits other faces), says why and can't be added.
    const face = p.locator('[data-face="0,0,back"]');
    await expect(face).toHaveAttribute("data-state", "free");
    await face.click();
    await page.locator('#label-dialog .ld-tile[data-kind="vslot"]').click();
    await expect(page.locator("#label-dialog .ld-why")).toContainText("Too narrow for a card: 22 mm");
    await expect(page.locator("#ld-go")).toBeDisabled();
  });
});
