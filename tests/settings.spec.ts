// T202 (A52): defaults for new bins, kept in this browser. Spec: a52-settings.md, tests 1-6 and each default.
import { test, expect, openLabels, setEdgeLabel, type Page } from "./base";
import { reloadFresh, goHash, showLibrary, addTypes, placeType } from "./reload";

type Spec = Record<string, unknown> & { footprintX: number; footprintY: number; wallThickness: number; dividerThickness: number; labelStyle: string };
type Pl = { ref?: { id: string; version: number }; bin?: { spec: Spec }; x: number; y: number };
type P = { library: { id: string; versions: { bin: { spec: Spec } }[] }[]; cases: { kind: string; placements: Pl[] }[] };

const KEY = "sortimo-planner/defaults";
// Copied from the build before this change (de5f145, Chromium): a 320 with a 1 x 2 and a 1 x 1 placed from the palette.
const LINK_BEFORE = "#p=AAMIVW50aXRsZWSAoAGAoAEAAQMzMjAAAgQAAAABBnB1cnBsZQICoAEEUAAAAQVncmVlbgA";
const OTHER = {
  wallThickness: 2, dividerThickness: 1, label: false, labelEdge: "left", labelStyle: "vslot", textSize: 10,
  cardDepth: 7, cardThickness: 0.7, cardTextSize: 3, dividerHeight: 50,
  scoopFront: true, scoopBack: true, scoopLeft: true, scoopRight: true, scoopRadius: 20,
  magnets: false, stackingLip: true, lipHeight: 3,
};

const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: P } } }).sortimo.store.project);
const stored = (page: Page) => page.evaluate((k) => localStorage.getItem(k), KEY);
const placedSpecs = async (page: Page) => (await project(page)).cases.flatMap((c) => c.placements.map((q) => q.bin?.spec)).filter(Boolean) as Spec[];
const walls = (s: Spec) => [s.wallThickness, s.dividerThickness];
const wsValue = (page: Page, name: string) => page.locator(`#bin-form input[name="${name}"]`).inputValue();
const setField = async (page: Page, name: string, value: string) => {
  const i = page.locator(`#settings-form input[name="${name}"]`);
  await i.fill(value);
  await i.blur(); // saved on change
};
/** Saved 2.0 / 2.0, through the page. */
async function saveWalls(page: Page) {
  await goHash(page, "./#settings");
  await setField(page, "wallThickness", "2");
  await setField(page, "dividerThickness", "2");
}
/** A size dragged onto the plan at the page point (x, y); synthetic events, as trim.spec.ts. */
const dragSize = (page: Page, size: string, x: number, y: number) => page.evaluate(([size, x, y]) => {
  const dt = new DataTransfer(), s = document.querySelector(`#size-palette [data-size="${size}"]`)!;
  s.dispatchEvent(new DragEvent("dragstart", { bubbles: true, cancelable: true, dataTransfer: dt }));
  for (const type of ["dragover", "drop"])
    document.elementFromPoint(x as number, y as number)!.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt, clientX: x as number, clientY: y as number }));
  s.dispatchEvent(new DragEvent("dragend", { bubbles: true, cancelable: true, dataTransfer: dt }));
}, [size, x, y] as const);

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop only for now (A53)");
  await page.addInitScript(() => {
    if (navigator.clipboard) Object.defineProperty(navigator.clipboard, "writeText", { configurable: true, value: async (t: string) => { (window as unknown as { __link: string }).__link = t; } });
  });
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

async function shareLink(page: Page) {
  await page.click("#project-share");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __link?: string }).__link ?? "")).toContain("#p=");
  return page.evaluate(() => (window as unknown as { __link: string }).__link);
}

test("nothing saved: the share link is byte-identical to the one from before Settings", async ({ page }) => {
  await goHash(page, "./#settings");
  await setField(page, "wallThickness", "2");
  await setField(page, "wallThickness", "1.5"); // back to standard: nothing stays saved
  expect(await stored(page)).toBeNull();
  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await page.click('#size-palette [data-size="1x2"]');
  await page.click('#size-palette [data-size="1x1"]');
  // Compared unpacked: the link is deflated only when that is shorter, and WebKit's deflate differs from Chromium's.
  const bytes = (link: string) => page.evaluate(async (code) => {
    const u8 = Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const body = u8.slice(1);
    return [...(u8[0] === 1 ? new Uint8Array(await new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : body)];
  }, link.slice(link.indexOf("#p=") + 3));
  expect(await bytes(await shareLink(page))).toEqual(await bytes(LINK_BEFORE));
});

test("stored 2.0 / 2.0: the palette, the X / Y form, the first Workshop draft and both New bin buttons use it", async ({ page }) => {
  await saveWalls(page);
  expect(JSON.parse((await stored(page))!)).toEqual({ wallThickness: 2, dividerThickness: 2 });
  await reloadFresh(page); // read back from storage; the draft below is the first one on load
  await goHash(page, "./#workshop");
  await expect(page.locator('#bin-form input[name="wallThickness"]')).toHaveValue("2");
  expect(await wsValue(page, "dividerThickness")).toBe("2");
  // New bin, after the draft was changed by hand
  await page.locator('#bin-form input[name="wallThickness"]').fill("1.2");
  await page.click("#ws-new");
  expect([await wsValue(page, "wallThickness"), await wsValue(page, "dividerThickness")]).toEqual(["2", "2"]);
  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await page.click('#size-palette [data-size="1x2"]');
  await showLibrary(page);
  await page.locator('#quick-add input[name="x"]').fill("2.5");
  await page.click("#quick-add button");
  const specs = await placedSpecs(page);
  expect(specs.map((s) => [s.footprintX, ...walls(s)])).toEqual([[1, 2, 2], [2.5, 2, 2]]);
  // the Plan's "New bin" in the library column opens the Workshop on a new draft
  await showLibrary(page);
  await page.click("#lib-new");
  expect([await wsValue(page, "wallThickness"), await wsValue(page, "dividerThickness")]).toEqual(["2", "2"]);
});

test("stored 2.0 / 2.0: a dragged size, a trimmed dragged size and Guided's Layout use it", async ({ page }) => {
  await saveWalls(page);
  await goHash(page, "./#planner");
  await page.click('[data-add-case="120"]');
  const grid = (await page.locator("#grid").boundingBox())!;
  await dragSize(page, "1x2", grid.x + grid.width / 2, grid.y + grid.height / 2);
  const half = (await page.locator("#grid .cd-half").boundingBox())!;
  await dragSize(page, "1x1", half.x + half.width / 2, half.y + half.height - 20); // trims to 0.5 x 1
  expect((await placedSpecs(page)).map((s) => [s.footprintX, s.footprintY, ...walls(s)])).toEqual([[1, 2, 2, 2], [0.5, 1, 2, 2]]);
  const n = (await placedSpecs(page)).length;
  await goHash(page, "./#guided/layout");
  await page.click('#size-palette [data-size="1x1"]');
  const after = await placedSpecs(page);
  expect(after).toHaveLength(n + 1);
  expect(walls(after.at(-1)!)).toEqual([2, 2]);
});

test("stored 2.0 / 2.0: a 1.5 bin already there, an old file and a link stay 1.5", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await page.click('#size-palette [data-size="1x2"]');
  await saveWalls(page);
  await goHash(page, "./#planner");
  expect((await placedSpecs(page)).map(walls)).toEqual([[1.5, 1.5]]);
  await reloadFresh(page);
  expect((await placedSpecs(page)).map(walls)).toEqual([[1.5, 1.5]]);
  // a file saved before the thickness fields existed
  const old = await page.evaluate(() => {
    const p = JSON.parse(JSON.stringify((window as unknown as { sortimo: { store: { project: P } } }).sortimo.store.project));
    for (const c of p.cases) for (const q of c.placements) { delete q.bin.spec.wallThickness; delete q.bin.spec.dividerThickness; }
    p.name = "Old";
    return JSON.stringify(p);
  });
  page.on("dialog", (d) => void d.accept());
  await page.setInputFiles("#project-file", { name: "old.sortimo.json", mimeType: "application/json", buffer: Buffer.from(old) });
  await expect.poll(async () => (await project(page) as P & { name: string }).name).toBe("Old");
  expect((await placedSpecs(page)).map(walls)).toEqual([[1.5, 1.5]]);
  await goHash(page, "./" + LINK_BEFORE);
  await expect.poll(async () => (await placedSpecs(page)).length).toBe(2);
  expect((await placedSpecs(page)).map(walls)).toEqual([[1.5, 1.5], [1.5, 1.5]]);
});

test("the Workshop draft takes a change only while untouched; a touched draft or a loose bin never", async ({ page }) => {
  await goHash(page, "./#workshop");
  await saveWalls(page);
  await goHash(page, "./#workshop");
  expect(await wsValue(page, "wallThickness")).toBe("2");
  // touched: the label text
  await setEdgeLabel(page, { text: "Screws" });
  await goHash(page, "./#settings");
  await setField(page, "wallThickness", "2.2");
  await goHash(page, "./#workshop");
  expect(await wsValue(page, "wallThickness")).toBe("2");
  await openLabels(page);
  await expect(page.locator('#label-picker input[name="labelText"]')).toHaveValue("Screws");
  // a loose bin from the plan
  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await page.click('#size-palette [data-size="1x2"]');
  await page.click("#edit-loose");
  await expect(page.locator('#bin-form input[name="wallThickness"]')).toHaveValue("2.2");
  await goHash(page, "./#settings");
  await setField(page, "wallThickness", "2.4");
  await goHash(page, "./#workshop");
  expect(await wsValue(page, "wallThickness")).toBe("2.2");
  expect((await placedSpecs(page)).map((s) => s.wallThickness)).toEqual([2.2]);
});

// A 1 x 1 whose spec equals a new bin's: only the "is it a draft" guard keeps Settings off it.
for (const what of ["a loose bin", "a saved type"])
test(`the Workshop keeps ${what} that looks like a new bin`, async ({ page }) => {
  await page.click('[data-add-case="320"]');
  if (what === "a loose bin") {
    await page.click('#size-palette [data-size="1x1"]');
    await page.click("#edit-loose");
  } else {
    await addTypes(page, [[1, 1]]);
    await placeType(page, "1x1");
    await page.click("#edit");
  }
  await expect(page.locator('#bin-form input[name="wallThickness"]')).toHaveValue("1.5");
  await goHash(page, "./#settings");
  await setField(page, "wallThickness", "2.4");
  await goHash(page, "./#workshop");
  expect(await wsValue(page, "wallThickness")).toBe("1.5");
});

test("every default is saved, shown again after a reload, and reaches a new bin", async ({ page }) => {
  await goHash(page, "./#settings");
  const form = page.locator("#settings-form");
  for (const [k, v] of Object.entries(OTHER)) {
    if (k === "labelEdge" || k === "labelStyle") await form.locator(`input[name="${k}"][value="${v}"] + span`).click();
    else if (k.startsWith("scoop") && typeof v === "boolean") await form.locator(`input[name="${k}"] + span`).click();
    else if (typeof v === "boolean") await form.locator(`input[name="${k}"]`).setChecked(v);
    else await setField(page, k, String(v));
  }
  expect(JSON.parse((await stored(page))!)).toEqual(OTHER);
  await reloadFresh(page);
  for (const [k, v] of Object.entries(OTHER)) {
    if (k === "labelEdge" || k === "labelStyle") await expect(form.locator(`input[name="${k}"][value="${v}"]`)).toBeChecked();
    else if (typeof v === "boolean") await expect(form.locator(`input[name="${k}"]`)).toBeChecked({ checked: v });
    else await expect(form.locator(`input[name="${k}"]`)).toHaveValue(String(v));
  }
  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await page.click('#size-palette [data-size="2x2"]');
  const [s] = await placedSpecs(page);
  expect(Object.fromEntries(Object.keys(OTHER).map((k) => [k, s![k]]))).toEqual(OTHER);
  expect(s!.height).toBe("H63");
});

test("unreadable and out-of-range stored values: standard, and clamped", async ({ page }) => {
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ wallThickness: "abc", dividerThickness: 9 })), KEY);
  await reloadFresh(page);
  await goHash(page, "./#settings");
  await expect(page.locator('#settings-form input[name="wallThickness"]')).toHaveValue("1.5");
  await expect(page.locator('#settings-form input[name="dividerThickness"]')).toHaveValue("2.5");
  await setField(page, "wallThickness", "9");
  await expect(page.locator('#settings-form input[name="wallThickness"]')).toHaveValue("2.5");
  await setField(page, "wallThickness", "");
  await expect(page.locator('#settings-form input[name="wallThickness"]')).toHaveValue("1.5");
  await page.evaluate((k) => localStorage.setItem(k, "{not json"), KEY);
  await reloadFresh(page);
  await expect(page.locator('#settings-form input[name="dividerThickness"]')).toHaveValue("1.5");
});

test("a horizontal slot: card depth at most 8.5; a new 0.5 x 1 starts as shelf with no block", async ({ page }) => {
  await goHash(page, "./#settings");
  await setField(page, "cardDepth", "10");
  const depth = page.locator('#settings-form input[name="cardDepth"]');
  await expect(depth).toHaveValue("10");
  await page.locator('#settings-form input[name="labelStyle"][value="slot"] + span').click();
  await expect(depth).toHaveValue("8.5");
  await expect(depth).toHaveAttribute("max", "8.5");
  await expect(page.locator("#set-depth-note")).toBeVisible();
  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await showLibrary(page);
  await page.locator('#quick-add input[name="x"]').fill("0.5");
  await page.click("#quick-add button");
  await page.click('#size-palette [data-size="2x1"]');
  // T271: an untouched new bin made before the FIT table is in switches to the shelf when it lands (asynchronously)
  await expect.poll(async () => (await placedSpecs(page)).map((s) => [s.footprintX, s.labelStyle])).toEqual([[0.5, "shelf"], [2, "slot"]]);
  await page.click("#edit-loose");
  await expect(page.locator("#issues")).toHaveAttribute("data-checking", ""); // the generator has answered
  await expect(page.locator("#bin-form")).toHaveAttribute("data-blocked", "false");
});

test("Done returns to the view and mode Settings was opened from; no tab is marked meanwhile", async ({ page }) => {
  const gear = page.locator("#settings-btn"), tab = page.locator('#tabs button[aria-selected="true"]');
  await expect(gear).toHaveAccessibleName("Settings");
  await expect(gear).toHaveAttribute("title", "Settings");
  for (const hash of ["planner", "workshop", "export", "preview"]) {
    await goHash(page, "./#" + hash);
    await gear.click();
    await expect(page.locator("#settings-form")).toBeVisible();
    await expect(tab).toHaveCount(0);
    await page.click("#settings-done");
    await expect.poll(() => new URL(page.url()).hash).toBe("#" + hash);
    await expect(page.locator(`#tabs button[data-tab="${hash}"]`)).toHaveAttribute("aria-selected", "true");
  }
  await goHash(page, "./#guided/bins");
  await gear.click();
  await page.click("#settings-done");
  await expect.poll(() => new URL(page.url()).hash).toBe("#guided/bins");
  await expect(page.locator('#mode-switch button[data-mode="guided"]')).toHaveAttribute("aria-pressed", "true");
  // #settings as the first page: in Guided, then in the free canvas
  await goHash(page, "./#settings");
  await reloadFresh(page);
  await page.click("#settings-done");
  await expect.poll(() => new URL(page.url()).hash).toBe("#guided/bins");
  await goHash(page, "./#planner");
  await page.click('#mode-switch button[data-mode="free"]');
  await goHash(page, "./#settings");
  await reloadFresh(page);
  await page.click("#settings-done");
  await expect.poll(() => new URL(page.url()).hash).toBe("#workshop");
  await expect(page.locator("#bin-form")).toBeVisible();
});

test("opening a project while on Settings in Guided keeps the gear working", async ({ page }) => {
  await goHash(page, "./#guided/cases");
  await page.click("#settings-btn");
  const p = await page.evaluate(() => JSON.stringify((window as unknown as { sortimo: { store: { project: P } } }).sortimo.store.project));
  page.on("dialog", (d) => void d.accept());
  await page.setInputFiles("#project-file", { name: "other.sortimo.json", mimeType: "application/json", buffer: Buffer.from(p) });
  await expect(page.locator("#project-msg")).toContainText("Opened");
  // A60: a switch shows Plan (Guided: step 1); the gear still opens Settings from there.
  await expect(page).toHaveURL(/#guided\/cases$/);
  await page.click("#settings-btn");
  await expect(page.locator("#settings-form")).toBeVisible();
  await page.click("#settings-done");
  await expect(page.locator("#settings-form")).toHaveCount(0);
});

// With a long project name the top bar already scrolled at 1000 px before the gear, so the long name is tried from 1100.
for (const [name, widths] of [["", [1000, 1100, 1199, 1200, 1440]], ["A rather long project name", [1100, 1199, 1200, 1440]]] as const)
test(`the gear adds no sideways scroll and no extra row (${name ? "long" : "default"} project name)`, async ({ page }, info) => {
  if (name) {
    await page.locator("#project-name").fill(name);
    await page.locator("#project-name").blur();
  }
  for (const width of widths) { // desktop only (A53)
    await page.setViewportSize({ width, height: 844 });
    for (const hash of ["planner", "settings"]) {
      await goHash(page, "./#" + hash);
      const measure = (gear: boolean) => page.evaluate((on) => {
        document.getElementById("settings-btn")!.style.display = on ? "" : "none";
        const d = document.documentElement;
        return { scroll: d.scrollWidth - d.clientWidth, header: document.querySelector(".topbar")!.getBoundingClientRect().height };
      }, gear);
      const without = await measure(false), withGear = await measure(true);
      console.log(`T202 ${info.project.name} ${width} ${hash}: without ${JSON.stringify(without)} with ${JSON.stringify(withGear)}`);
      expect(withGear.scroll, `${width} ${hash}`).toBeLessThanOrEqual(0);
      expect(withGear.header, `${width} ${hash}`).toBe(without.header);
      const box = (await page.locator("#settings-btn").boundingBox())!, share = (await page.locator("#project-share").boundingBox())!;
      expect(box.width).toBeCloseTo(36, 0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      if (Math.abs(box.y - share.y) < 4) expect(box.x).toBeGreaterThanOrEqual(share.x + share.width); // right of Share link
    }
  }
});

test("onboarding hides the gear", async ({ page }) => {
  await goHash(page, "./#start");
  await expect(page.locator(".onboarding")).toBeVisible();
  await expect(page.locator("#settings-btn")).toBeHidden();
});
