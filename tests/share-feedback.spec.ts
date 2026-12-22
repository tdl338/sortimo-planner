import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

// A35: Share link reports at its own button: check + "Link copied", and a popover under it for a very long link
// (save a file instead?) or a failed copy (the link, selected, to copy by hand). Fully visible at every width.
type W = { copied?: string; sortimo: { store: { update: (f: (p: Record<string, unknown>) => void) => void } } };
const WIDTHS = [390, 1280, 2560];
const btn = (page: Page) => page.locator("#project-share");
const pop = (page: Page) => page.locator("#share-pop");
const live = (page: Page) => page.locator("#share-live");

/** Opens the planner with navigator.clipboard.writeText stubbed to record the text, or to reject. */
async function open(page: Page, clipboard: "ok" | "fail") {
  await page.addInitScript((mode) => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      configurable: true,
      value: (t: string) => mode === "fail" ? Promise.reject(new Error("denied")) : ((window as unknown as W).copied = t, Promise.resolve()),
    });
  }, clipboard);
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(btn(page)).toBeVisible();
}
// Random text barely compresses, so the link passes the 2000-character warning.
const makeLong = (page: Page) => page.evaluate(() => (window as unknown as W).sortimo.store.update((p) => {
  // O-02: the link drops unknown top-level fields, so the random text rides on a saved type's note.
  const d = (window as unknown as { sortimo: { DEFAULT_BIN: unknown } }).sortimo.DEFAULT_BIN;
  (p.library as unknown[]).push({ id: "pad", name: "Pad", versions: [{ n: 1, spec: { ...(d as object) }, createdAt: "2026-12-21T00:00:00.000Z", note: Array.from({ length: 4000 }, () => Math.random().toString(36)[3]).join("") }] });
  // Q70: a link carries only the saved bins its project places.
  (p as { cases: unknown[] }).cases.push({ id: "c1", kind: "320", placements: [{ id: "q1", binId: "pad", version: 1, x: 0, y: 0, rot: 0 }] });
}));

/** The element is inside the window and nothing covers or clips it: its corners (inset) hit itself. */
async function fullyVisible(page: Page, selector: string) {
  const bad = await page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect(), w = document.documentElement.clientWidth, h = window.innerHeight;
    const out: string[] = [];
    if (r.left < 0 || r.top < 0 || r.right > w || r.bottom > h) out.push(`outside ${w}x${h}: ${JSON.stringify(r)}`);
    if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) out.push("content cut off");
    for (const [x, y] of [[r.left + 6, r.top + 6], [r.right - 6, r.top + 6], [r.left + 6, r.bottom - 6], [r.right - 6, r.bottom - 6]])
      if (!el.contains(document.elementFromPoint(x, y))) out.push(`covered at ${x},${y}`);
    return out;
  });
  expect(bad).toEqual([]);
}

for (const width of WIDTHS) {
  test.describe(`at ${width} px`, () => {
    test.beforeEach(({ page }) => page.setViewportSize({ width, height: width > 1000 ? 900 : 700 }));

    test("copied: the button says so, then goes back", async ({ page }) => {
      await open(page, "ok");
      const before = (await btn(page).boundingBox())!;
      await expect(btn(page)).toHaveAccessibleName("Share link");
      await btn(page).click();
      await expect(btn(page)).toHaveAccessibleName("Link copied");
      await expect(btn(page).locator("svg.ico")).toHaveCount(1);
      await fullyVisible(page, "#project-share");
      expect((await btn(page).boundingBox())!.width).toBe(before.width);
      await expect(pop(page)).toBeHidden();
      await expect(live(page)).toHaveAttribute("aria-live", "polite");
      await expect(live(page)).toContainText(/^Link copied \(\d+ characters\).*nothing is uploaded/);
      expect(await page.evaluate(() => (window as unknown as W).copied)).toBe(await btn(page).getAttribute("data-link"));
      await expect(page.locator("#project-msg")).toHaveText("");
      await page.screenshot({ path: `test-results/share-copied-${width}-${test.info().project.name}.png` });
      await expect(btn(page)).toHaveAccessibleName("Share link", { timeout: 4000 });
    });

    test("long link: copied, and a popover offers a file instead", async ({ page }) => {
      await open(page, "ok");
      await makeLong(page);
      await btn(page).click();
      await expect(btn(page)).toHaveAccessibleName("Link copied");
      await expect(pop(page)).toContainText(/characters long.*Save a file instead\?/);
      await fullyVisible(page, "#share-pop");
      await expect(live(page)).toContainText(/Link copied\. This link is \d+ characters long/);
      await page.screenshot({ path: `test-results/share-long-${width}-${test.info().project.name}.png` });
      const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#share-save")]);
      expect(dl.suggestedFilename()).toMatch(/\.sortimo\.json$/);
      await expect(pop(page)).toBeHidden();
    });

    test("copy failed: the link is shown, selected", async ({ page }) => {
      await open(page, "fail");
      await btn(page).click();
      const input = page.locator("#share-url");
      await expect(input).toBeFocused();
      const link = (await btn(page).getAttribute("data-link"))!;
      expect(link).toMatch(/#p=[A-Za-z0-9_-]+$/);
      await expect(input).toHaveValue(link);
      expect(await input.evaluate((i: HTMLInputElement) => [i.selectionStart, i.selectionEnd])).toEqual([0, link.length]);
      await expect(btn(page)).toHaveAccessibleName("Share link");
      await expect(live(page)).toContainText("Could not copy the link");
      await fullyVisible(page, "#share-pop");
      await page.screenshot({ path: `test-results/share-failed-${width}-${test.info().project.name}.png` });
      await page.keyboard.press("Escape");
      await expect(pop(page)).toBeHidden();
      await expect(btn(page)).toBeFocused();
    });
  });
}

test("copy failed on a long link: one popover with both; Close and an outside click dismiss it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await open(page, "fail");
  await makeLong(page);
  await btn(page).click();
  await expect(page.locator("#share-url")).toBeVisible();
  await expect(page.locator("#share-save")).toBeVisible();
  await fullyVisible(page, "#share-pop");
  await page.click("#share-close");
  await expect(pop(page)).toBeHidden();
  await btn(page).click();
  await expect(pop(page)).toBeVisible();
  await page.locator(".site-footer").click({ position: { x: 4, y: 4 } });
  await expect(pop(page)).toBeHidden();
});

test("the real clipboard gets the link", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "only Chromium lets a test grant and read the clipboard");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await goHash(page, "./#planner");
  await btn(page).click();
  await expect(btn(page)).toHaveAccessibleName("Link copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await btn(page).getAttribute("data-link"));
});
