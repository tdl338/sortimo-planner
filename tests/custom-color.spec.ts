// A30: besides the six preset tints a bin takes any color. The pick shows on the plan, the library card, the
// export row, both 3D views and the card-holder picker, survives a reload and a share link, and the text on it
// stays readable.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

type W = { sortimo: { DEFAULT_BIN: Record<string, unknown>; store: { project: { library: { id: string; tint?: string }[] }; update: (f: (p: Record<string, unknown>) => void) => void } } };

const DARK = "#14213d", LIGHT = "#fde68a", MID = "#c2255c";
const tintOf = (page: Page, id: string) =>
  page.evaluate((x) => (window as unknown as W).sortimo.store.project.library.find((b) => b.id === x)!.versions.at(-1)!.bin.tint, id);
/** What the native color input does when a color is chosen in its picker. */
const pick = (page: Page, hex: string) => page.locator("#tint-custom").evaluate((el, v) => {
  (el as HTMLInputElement).value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}, hex);
const bin = (page: Page, i: number) => page.locator("#grid g.bin").nth(i);
const textOn = (page: Page, i: number, text: string) => bin(page, i).locator("text", { hasText: text });
const body = (page: Page, i: number, hex: string) => bin(page, i).locator(`g.bin-draw > path[fill="${hex}"]`).first();
const select = async (page: Page, i: number) => {
  await bin(page, i).click();
  await expect(page.locator("#tint-custom")).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  // A 120 is narrow, so text is drawn on a phone too: "Screws" has its label text in the band, "Bare" only its size in the middle (T183).
  await page.evaluate(() => {
    const { store, DEFAULT_BIN } = (window as unknown as W).sortimo;
    const lib = (id: string, name: string, tint: string, o: object) =>
      ({ id, name, tint, versions: [{ n: 1, spec: { ...DEFAULT_BIN, footprintX: 2, footprintY: 2, ...o }, createdAt: "2026-01-01T00:00:00Z" }] });
    store.update((p) => {
      p.library = [lib("s", "Screws", "blue", { label: true, labelEdge: "back", labelText: "Screws", zonesX: "1,1" }), lib("b", "Bare", "gray", { label: false })];
      p.cases = [{ id: "c", kind: "120", placements: [{ binId: "s", version: 1, x: 0.5, y: 0, rot: 0 }, { binId: "b", version: 1, x: 0.5, y: 2, rot: 0 }] }];
    });
  });
  await expect(page.locator("#grid g.bin")).toHaveCount(2);
});

test("presets still work beside a seventh Custom swatch", async ({ page }) => {
  await select(page, 0);
  await expect(page.locator("#sel .tint")).toHaveCount(7);
  await expect(page.locator("#sel [data-tint]")).toHaveCount(6);
  await page.click('#sel [data-tint="purple"]');
  await expect.poll(() => tintOf(page, "s")).toBe("purple");
  await expect(body(page, 0, "#EEDDF6")).toBeAttached();
  await expect(textOn(page, 0, "SCREWS")).toHaveAttribute("fill", "#2A3140");
  await expect(page.locator('#sel [data-tint="purple"]')).toHaveClass(/\bon\b/);
  await expect(page.locator("#sel .tint-custom")).not.toHaveClass(/\bon\b/);
  // The swatch is the native input itself: a real click at its middle lands on it.
  const hit = await page.locator("#sel .tint-custom").evaluate((l) => {
    l.scrollIntoView({ block: "center" });
    const r = l.getBoundingClientRect();
    return { id: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id, w: r.width, h: r.height };
  });
  expect(hit).toEqual({ id: "tint-custom", w: 20, h: 20 });
});

test("a custom pick shows everywhere and survives a reload and a share link", async ({ page, browser }) => {
  await select(page, 0);
  // The input must stay the same element while the picker is open, or the browser closes the picker.
  await page.locator("#tint-custom").evaluate((el) => (el.dataset.mark = "1"));
  await pick(page, MID);
  await pick(page, DARK);
  await expect(page.locator('#tint-custom[data-mark="1"]')).toHaveCount(1);
  await expect.poll(() => tintOf(page, "s")).toBe(DARK);
  await expect(page.locator("#sel .tint-custom")).toHaveClass(/\bon\b/);
  await expect(page.locator("#sel .tint-custom")).toHaveCSS("background-color", "rgb(20, 33, 61)");
  await expect(page.locator("#sel [data-tint].on")).toHaveCount(0);
  await expect(body(page, 0, DARK)).toBeAttached();
  await expect(page.locator(`#lib-list svg.thumb path[fill="${DARK}"]`).first()).toBeAttached();

  // Dark pick: light text on the label band. Light pick: dark text. The same for a name in the middle.
  await expect(textOn(page, 0, "SCREWS")).toHaveAttribute("fill", "#FFFFFF");
  await select(page, 1);
  await pick(page, LIGHT);
  await expect(textOn(page, 1, "2 × 2")).toHaveAttribute("fill", "#18202E");
  await pick(page, DARK);
  await expect(textOn(page, 1, "2 × 2")).toHaveAttribute("fill", "#FFFFFF");
  await pick(page, LIGHT);
  await select(page, 0);
  // Reopening the panel shows the picked color in the input.
  await expect(page.locator("#tint-custom")).toHaveValue(DARK);
  await pick(page, LIGHT);
  await expect(textOn(page, 0, "SCREWS")).toHaveAttribute("fill", "#18202E");
  await pick(page, DARK);
  await page.locator(".planner").screenshot({ path: "test-results/custom-color-plan.png" });

  // A preset replaces a custom pick, and back.
  await page.click('#sel [data-tint="green"]');
  await expect(body(page, 0, "#D8F0E0")).toBeAttached();
  await expect(page.locator("#sel .tint-custom")).not.toHaveClass(/\bon\b/);
  await pick(page, DARK);
  await expect(body(page, 0, DARK)).toBeAttached();

  // Export row.
  await page.click('button[data-tab="export"]');
  await expect(page.locator('tr[data-row="s@1"] .swatch')).toHaveAttribute("style", new RegExp(DARK, "i"));
  await expect(page.locator('tr[data-row="b@1"] .swatch')).toHaveAttribute("style", new RegExp(LIGHT, "i"));

  // 3D view.
  await page.click('button[data-tab="preview"]');
  await expect(page.locator("#p3-view canvas")).toBeVisible();
  const detail = async () => (JSON.parse((await page.locator(".preview3d").getAttribute("data-bin-detail")) ?? "{}") as Record<string, { tint: string; color: string }[]>)["c"]?.map((d) => [d.tint, d.color]);
  await expect.poll(detail).toEqual([[DARK, DARK], [LIGHT, LIGHT]]);
  await page.locator("#p3-view").screenshot({ path: "test-results/custom-color-3d.png" });

  // Workshop: the bin preview and the card-holder picker.
  await goHash(page, "./#workshop");
  await page.click('#ws-lib-list li.lib-card[data-bin="s"]');
  await expect(page.locator("#bin-preview")).toHaveAttribute("data-tint", DARK);
  await expect(page.locator(`.lp-cell[style*="fill:${DARK}"]`).first()).toBeAttached();
  await page.locator("#bin-preview").screenshot({ path: "test-results/custom-color-workshop.png" });

  // Reload.
  await goHash(page, "./#planner");
  await reloadFresh(page);
  expect(await tintOf(page, "s")).toBe(DARK);
  await expect(body(page, 0, DARK)).toBeAttached();
  await expect(body(page, 1, LIGHT)).toBeAttached();

  // Share link, opened in a fresh browser.
  await page.click("#project-share");
  await expect(page.locator("#project-share")).toHaveAttribute("data-link", /#p=[A-Za-z0-9_-]+$/);
  const link = (await page.locator("#project-share").getAttribute("data-link"))!;
  const fresh = await browser.newContext();
  const other = await fresh.newPage();
  await other.goto(link);
  await expect(body(other, 0, DARK)).toBeAttached();
  await expect(body(other, 1, LIGHT)).toBeAttached();
  // The link gives types short ids (O-02), so find Screws by name.
  expect(await other.evaluate(() => (window as unknown as W).sortimo.store.project.library.find((b) => b.versions.at(-1)!.bin.name === "Screws")!.versions.at(-1)!.bin.tint)).toBe(DARK);
  await fresh.close();
});

test("a tint that is neither a preset nor #rrggbb (a tampered link) is not put into the page", async ({ page }) => {
  await page.evaluate(() => (window as unknown as W).sortimo.store.update((p) => {
    (p.library as { versions: { bin: { tint?: string } }[] }[])[0]!.versions.forEach((v) => { v.bin.tint = '#123456"><b id="injected">'; });
  }));
  await select(page, 0);
  await expect(page.locator("#injected")).toHaveCount(0);
  await expect(page.locator("#sel [data-tint].on")).toHaveCount(1);
  await expect(page.locator("#sel .tint-custom")).not.toHaveClass(/\bon\b/);
});

// T182 (A42): the picker itself (Playwright fills the color input as a person's pick does), on a loose bin and on a
// saved one: the color sets, stays after the picker closes, and survives a reload and a share link.
test("the picker sets the color of a loose bin and of a saved bin, and it is kept", async ({ page, browser }) => {
  await page.evaluate(() => {
    const { store, DEFAULT_BIN } = (window as unknown as W).sortimo;
    store.update((p) => {
      const c = (p.cases as { placements: unknown[] }[])[0]!;
      c.placements[1] = { id: "loose1", spec: { ...DEFAULT_BIN, footprintX: 2, footprintY: 2, label: false }, name: "Loose", x: 0.5, y: 2, rot: 0 };
    });
  });
  await expect(page.locator("#grid g.bin")).toHaveCount(2);
  const looseTint = () => page.evaluate(() => ((window as unknown as W).sortimo.store.project as unknown as { cases: { placements: { bin?: { tint?: string } }[] }[] }).cases[0]!.placements.find((q) => q.bin)?.bin?.tint);
  // Loose bin.
  await select(page, 1);
  await page.locator("#tint-custom").fill(MID);
  await expect.poll(looseTint).toBe(MID);
  await expect(body(page, 1, MID)).toBeAttached();
  await expect(page.locator("#sel .tint-custom")).toHaveClass(/\bon\b/);
  // Saved bin.
  await select(page, 0);
  await page.locator("#tint-custom").fill(DARK);
  await expect.poll(() => tintOf(page, "s")).toBe(DARK);
  await expect(body(page, 0, DARK)).toBeAttached();
  // Both stay when the other bin is picked again (the panel is rebuilt).
  await select(page, 1);
  await expect(page.locator("#tint-custom")).toHaveValue(MID);
  await expect(body(page, 0, DARK)).toBeAttached();
  // Reload.
  await reloadFresh(page);
  expect(await looseTint()).toBe(MID);
  expect(await tintOf(page, "s")).toBe(DARK);
  await expect(body(page, 0, DARK)).toBeAttached();
  await expect(body(page, 1, MID)).toBeAttached();
  // Share link, in a fresh browser.
  await page.click("#project-share");
  await expect(page.locator("#project-share")).toHaveAttribute("data-link", /#p=[A-Za-z0-9_-]+$/);
  const link = (await page.locator("#project-share").getAttribute("data-link"))!;
  const fresh = await browser.newContext();
  const other = await fresh.newPage();
  await other.goto(link);
  await expect(body(other, 0, DARK)).toBeAttached();
  await expect(body(other, 1, MID)).toBeAttached();
  await fresh.close();
});
