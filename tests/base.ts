import { expect, test as base, type Locator, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { goHash } from "./reload";
export * from "@playwright/test";

/** T192: many specs build a project in the page with the schema 3 shapes (a type has name/tint and versions with a spec;
 *  a placement has binId/version, or a loose spec/name/tint). The app now holds one Bin type (version.bin, placement.bin or
 *  placement.ref), so this wraps store.update in the page and turns those fixtures into the Bin shapes after the callback.
 *  Specs that read the store read the new shapes. */
function legacyFixtures() {
  type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
  const norm = (p: Any) => {
    for (const b of p.library ?? []) {
      if (!b.versions?.some((v: Any) => !v.bin)) continue;
      for (const v of b.versions) if (!v.bin) { v.bin = { spec: v.spec, name: b.name ?? "", ...(b.tint !== undefined ? { tint: b.tint } : {}) }; delete v.spec; }
      delete b.name; delete b.tint;
    }
    for (const c of p.cases ?? []) for (const q of c.placements ?? []) {
      if (q.binId !== undefined) { q.ref = { id: q.binId, version: q.version }; delete q.binId; delete q.version; delete q.spec; }
      else if (q.spec && !q.bin) { q.bin = { spec: q.spec, name: q.name ?? "", ...(q.tint !== undefined ? { tint: q.tint } : {}) }; delete q.spec; delete q.name; delete q.tint; }
    }
  };
  let val: Any;
  Object.defineProperty(window, "sortimo", {
    configurable: true,
    get: () => val,
    set: (v: Any) => { const u = v.store.update.bind(v.store); v.store.update = (f: Any) => u((p: Any) => { const r = f(p); norm(p); return r; }); val = v; },
  });
}

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(legacyFixtures);
    await use(page);
  },
});

/** T187: the edge label, holder and card fields are in the Workshop's "Labels" view. */
export async function openLabels(page: Page) {
  const view = page.locator('#ws-view input[value="holders"]');
  if (!(await view.isChecked())) await page.locator("#ws-view label", { hasText: "Labels" }).click();
  await expect(view).toBeChecked();
  await answered(page);
}

/** T236: the generator's answer for the bin on screen is in (#issues carries data-checking until then). A late answer redraws the Labels view and the issue list, and a click that lands in the swap does nothing. */
export async function answered(page: Page) {
  // The page-start preload brings the generator's LIMITS; the forms redraw when it lands.
  await page.waitForFunction(() => (window as unknown as { sortimo?: { plan: { limitsNow(): unknown } } }).sortimo?.plan.limitsNow() != null, null, { timeout: 30_000 });
  await expect(page.locator("#issues")).toHaveAttribute("data-checking", "", { timeout: 15_000 });
}

/** Set the divider ratios of the open bin. They have no field (T188): the hidden inputs the divider control writes. */
export async function setZones(page: Page, x?: string, y?: string) {
  for (const [name, v] of [["zonesX", x], ["zonesY", y]] as const) {
    if (v === undefined) continue;
    await page.locator(`#bin-form input[name="${name}"]`).evaluate((i: HTMLInputElement, value) => {
      i.value = value;
      i.dispatchEvent(new Event("input", { bubbles: true }));
    }, v);
  }
}

/** Put a card holder on a divider face ("column,row,face") through the Add label dialog; `text` is the holder's own text. */
export async function addHolder(page: Page, key: string, text = "") {
  await openLabels(page);
  const picker = page.locator("#label-picker");
  await picker.locator(`svg [data-face="${key}"]`).click();
  const dlg = page.locator("#label-dialog");
  await expect(dlg).toBeVisible();
  if (text) await dlg.locator('[data-f="text"]').fill(text);
  await clickGo(dlg);
  await expect(picker.locator(`li[data-entry="${key}"]`)).toHaveCount(1);
}

export interface EdgeLabel { style?: "shelf" | "slot" | "vslot"; side?: "back" | "front" | "left" | "right"; text?: string; textSize?: number; facing?: string; height?: number; cardDepth?: number; cardThickness?: number }
/** The list rows of the whole-side labels. */
export const SIDE_ROWS = ["back", "front", "left", "right"].map((s) => `#label-picker .lp-list li[data-entry="${s}"]`).join(", ");
/** Set the bin's whole-side label through the Add label dialog (Edit when there is one, Add when not). Fields not named keep their value. */
export async function setEdgeLabel(page: Page, o: EdgeLabel = {}) {
  await openLabels(page);
  const dlg = page.locator("#label-dialog"), has = (await page.locator(SIDE_ROWS).count()) > 0;
  if (has) await page.locator(SIDE_ROWS).first().locator("[data-edit-n]").click(); else await page.locator("#lp-add").click();
  await expect(dlg).toBeVisible();
  if (o.side || !has) await dlg.locator(`.ld-spot[data-side="${o.side ?? "back"}"]`).click();
  if (!has || o.style) await dlg.locator(`.ld-tile[data-kind="${o.style ?? "shelf"}"]`).click();
  if (o.text !== undefined) await dlg.locator('[data-f="text"]').fill(o.text);
  for (const [n, v] of [["textSize", o.textSize], ["labelTextFacing", o.facing], ["labelHeight", o.height], ["cardDepth", o.cardDepth], ["cardThickness", o.cardThickness]] as const) {
    if (v === undefined) continue;
    const f = dlg.locator(`[data-f="${n}"]`);
    if (n === "labelTextFacing") await f.selectOption(String(v)); else await f.fill(String(v));
  }
  await clickGo(dlg);
}

/** T180: STL files come from Export. Place the Workshop's new (never saved) bin as a loose bin named `name`; needs a
 *  case in the project. Leaves the page on the Plan. */
export async function placeFromWorkshop(page: Page, name: string) {
  await page.locator("#bin-name").fill(name);
  await page.locator("#place-btn").click();
  await expect.poll(() => new URL(page.url()).hash).toBe("#planner");
}

/** Render the whole Export queue, then download every row's STL. Returns the bytes by file name. */
export async function exportStls(page: Page) {
  await goHash(page, "#export");
  await page.locator("#export-start").click();
  await expect(page.locator("#export-3mf")).toBeEnabled({ timeout: 120_000 });
  const files: Record<string, Buffer> = {};
  for (const button of await page.locator(".export-table [data-dl]").all()) {
    const [dl] = await Promise.all([page.waitForEvent("download"), button.click()]);
    files[dl.suggestedFilename()] = readFileSync((await dl.path())!);
  }
  return files;
}

/** T236: click the Add label dialog's main button until the dialog closes. The button waits (disabled) while an answer is out and a click in the instant it flips back is ignored, as for a person, who clicks again. */
export async function clickGo(dlg: Locator) {
  const go = dlg.locator("#ld-go");
  await expect(async () => {
    if (await dlg.isVisible()) { await expect(go).toBeEnabled({ timeout: 2000 }); await go.click({ timeout: 2000 }); }
    await expect(dlg).toBeHidden({ timeout: 1500 });
  }).toPass({ timeout: 20_000 });
}
