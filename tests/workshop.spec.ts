// Lane I (T81): the Bin workshop's three columns and header chip (I-13), per-holder card text (I-14)
// and the control styles (I-15).
import { expect, test, type Locator } from "@playwright/test";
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
    // Nothing runs sideways, and the render button stays in view.
    expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.querySelector("main")!.scrollWidth) <= window.innerWidth)).toBe(true);
    await page.locator("#ws-adv > summary").click(); // L-07: Render STL sits under Advanced
    const r = await box("#render");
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

  test("the centre column switches between the holder picker and the 3D view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await goHash(page, "#workshop");
    await expect(page.locator("#bin-preview canvas")).toBeVisible();
    await expect(page.locator("#label-picker")).toBeHidden();
    await page.locator("#ws-view label", { hasText: "Card holders" }).click();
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
  await page.locator("#ws-view label", { hasText: "Card holders" }).tap();
  await expect(page.locator("#label-picker svg.lp-plan")).toBeVisible();
  await expect(page.locator("#ws-chip")).toBeVisible();
});

test.describe("I-15 control styles", () => {
  test("label style is a segmented Shelf / Horizontal slot / Vertical slot, scoops are wall chips, Size says up to 6 × 8", async ({ page }) => {
    await goHash(page, "#workshop");
    const form = page.locator("#bin-form");
    await expect(form.locator("legend", { hasText: "Size" })).toContainText("up to 6 × 8");
    // No select or plain checkbox row for these any more.
    await expect(form.locator('select[name="labelStyle"]')).toHaveCount(0);
    const seg = form.locator('[aria-label="Label style"]');
    await expect(seg.locator("label")).toHaveText(["Shelf", "Horizontal slot", "Vertical slot"]);
    await expect(seg.locator('input[value="shelf"]')).toBeChecked();
    await expect(form.locator('input[name="cardDepth"]')).toBeHidden();
    await seg.locator("label", { hasText: "Horizontal slot" }).click();
    await expect(seg.locator('input[value="slot"]')).toBeChecked();
    await expect(form.locator('input[name="cardDepth"]')).toBeVisible();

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
    const form = page.locator("#bin-form");
    await form.locator('input[name="footprintX"]').fill("3");
    await form.locator('input[name="footprintY"]').fill("2");
    await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true)); // N-03: the ratios are under Advanced
    await form.locator('input[name="zonesX"]').fill("1,2,1");
    await form.locator('input[name="zonesY"]').fill("1,1");
    await form.locator('input[name="labelText"]').fill("Bits");
    await pick(form.locator('input[name="labelStyle"][value="slot"]'));
    const toggle = page.locator(".cards-toggle");
    await expect(toggle).toContainText("1 card · Add to export"); // the label slot
    await page.evaluate(() => { (window as any).sortimo.dividerTest = 1; });
    await form.locator('input[name="dividerLabels"]').fill("0,0,right; 1,0,right");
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
    await expect(page.locator('#bin-form input[name="cardText"]')).toHaveValue("Label");
    await expect(page.locator('#bin-form input[name="cardsInExport"]')).not.toBeChecked();
    await expect(page.locator("#ws-chip")).toContainText("v1 saved");
  });
});

test.describe("I-14 per-holder card text", () => {
  async function threeByTwo(page: import("@playwright/test").Page) {
    await goHash(page, "#workshop");
    await page.locator("#ws-view label", { hasText: "Card holders" }).click();
    const form = page.locator("#bin-form");
    await form.locator('input[name="footprintX"]').fill("3");
    await form.locator('input[name="footprintY"]').fill("2");
    await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true)); // N-03: the ratios are under Advanced
    await form.locator('input[name="zonesX"]').fill("1,2,1");
    await form.locator('input[name="zonesY"]').fill("1,1");
    return form;
  }

  test("each holder row has its own text field and card-length chip; blank falls back to the default text", async ({ page }) => {
    const form = await threeByTwo(page);
    const p = page.locator("#label-picker");
    await p.locator('[data-cell="0,0"]').click();
    await p.locator('[data-face="0,0,right"]').click();
    await p.locator('[data-cell="1,0"]').click();
    await p.locator('[data-face="1,0,right"]').click();
    const rows = p.locator("li.ok");
    await expect(rows).toHaveCount(2);
    await expect(rows.locator(".lp-len")).toHaveText(["30 mm", "30 mm"]);
    // Typing keeps the focus in the field (the list redraws under it).
    const first = rows.nth(0).locator("input.lp-text");
    await first.click();
    await page.keyboard.type("M5 nuts");
    await expect(first).toBeFocused();
    await expect(first).toHaveValue("M5 nuts");
    await expect(rows.nth(1).locator("input.lp-text")).toHaveValue("");
    await expect(rows.nth(1).locator("input.lp-text")).toHaveAttribute("placeholder", "Label");
    await form.locator('input[name="cardText"]').fill("Std");
    await expect(rows.nth(1).locator("input.lp-text")).toHaveAttribute("placeholder", "Std");
    // The code the generator gets is untouched by the texts.
    await expect(form.locator('input[name="dividerLabels"]')).toHaveValue("0,0,right; 1,0,right");

    // Saved with the bin, keyed by holder; removing a holder drops its text; the texts show on a reload from the library.
    await page.locator("#bin-name").fill("Nuts");
    await page.click("#save-open");
    await page.click("#sv-go");
    const spec = await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions[0].spec);
    expect(spec.holderTexts).toEqual([["0,0,right", "M5 nuts"]]);
    expect(spec.cardText).toBe("Std");
    await page.locator("#ws-view label", { hasText: "Card holders" }).click();
    await expect(p.locator('li[data-entry="0,0,right"] input.lp-text')).toHaveValue("M5 nuts");
    await p.locator('li[data-entry="0,0,right"] button[data-remove]').click();
    await expect(p.locator("li.ok")).toHaveCount(1);
    await page.click("#save-open");
    await expect(page.locator("#sv-summary")).toContainText("holder card texts");
    await page.click("#sv-cancel");
    // Re-adding the face does not bring the old text back.
    await p.locator('[data-cell="0,0"]').click();
    await p.locator('[data-face="0,0,right"]').click();
    await expect(p.locator('li[data-entry="0,0,right"] input.lp-text')).toHaveValue("");
  });

  test("a text-only change can be saved as a new version", async ({ page }) => {
    const form = await threeByTwo(page);
    const p = page.locator("#label-picker");
    await p.locator('[data-cell="0,0"]').click();
    await p.locator('[data-face="0,0,right"]').click();
    await page.locator("#bin-name").fill("T");
    await page.click("#save-open");
    await page.click("#sv-go");
    await page.locator("#ws-view label", { hasText: "Card holders" }).click();
    await p.locator("input.lp-text").fill("Own");
    await expect(page.locator("#ws-chip")).toContainText("v2 not saved");
    await page.click("#save-open");
    await expect(page.locator('#save-dialog input[value="version"]')).toBeEnabled();
    await page.click("#sv-go");
    await expect(page.locator("#ws-chip")).toContainText("v2 saved");
    expect(await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions.length)).toBe(2);
    void form;
  });

  test("legend beside the picker (K-20); the no-fit reason is shown at its face", async ({ page }) => {
    await goHash(page, "#workshop");
    await page.locator("#ws-view label", { hasText: "Card holders" }).click();
    const form = page.locator("#bin-form");
    await form.locator('input[name="footprintX"]').fill("0.5");
    await form.locator('input[name="footprintY"]').fill("2");
    await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true)); // N-03: the ratios are under Advanced
    await form.locator('input[name="zonesY"]').fill("1,1");
    const p = page.locator("#label-picker");
    const legend = p.locator(".lp-legend");
    await expect(legend).toContainText("Holder with card");
    await expect(legend).toContainText("Free face");
    await expect(legend).toContainText("No card fits");
    // M-12: the legend sits under the drawing at every width.
    const plan = (await p.locator("svg.lp-plan").boundingBox())!, lg = (await legend.boundingBox())!;
    expect(lg.y).toBeGreaterThanOrEqual(plan.y + plan.height - 1);
    await p.locator('[data-cell="0,0"]').click();
    const row = p.locator('[data-face-row="0,0,back"]');
    await expect(row).toBeVisible();
    await expect(row).toHaveAttribute("data-state", "nofit");
    await expect(row).toContainText("no card fits");
    await expect(row).toContainText("22 mm clear");
    await expect(p.locator('[data-face="0,0,back"]')).toHaveAttribute("data-state", "nofit");
  });
});
