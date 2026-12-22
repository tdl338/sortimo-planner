import { expect, test as base, type Page } from "@playwright/test";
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

/** Put a card holder on a divider face ("column,row,face") in the Labels view. */
export async function addHolder(page: Page, key: string) {
  await openLabels(page);
  const picker = page.locator("#label-picker"), cell = picker.locator(`[data-cell="${key.split(",").slice(0, 2).join(",")}"]`);
  if ((await cell.getAttribute("aria-pressed")) !== "true") await cell.click();
  await picker.locator(`[data-add="${key}"]`).click();
  await expect(picker.locator(`li[data-entry="${key}"]`)).toHaveCount(1);
}
