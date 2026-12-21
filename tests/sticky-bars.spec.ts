// T114: the top bar (both rows) and the footer stay put while the content scrolls, on every tab, in Guided and on a
// phone. Only <main> scrolls; the page itself never does, and the guided Back/Next bar sits above the footer.
import { expect, test, type Page } from "@playwright/test";
import { goHash } from "./reload";

const HASHES = ["#planner", "#workshop", "#preview", "#export", "#about", "#howto", "#guided", "#guided/layout", "#guided/bins", "#guided/export"];

const seed = (page: Page) => page.evaluate(() => {
  const s = (window as any).sortimo;
  s.store.update((p: any) => {
    const spec = (x: number, y: number) => ({ ...s.DEFAULT_BIN, footprintX: x, footprintY: y });
    p.library = [
      { id: "b1", name: "Big", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(2, 2) }] },
      { id: "b2", name: "Small", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(1, 1) }] },
    ];
    p.cases = [
      { id: "c1", kind: "330", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 0 }] },
      { id: "c2", kind: "320", placements: [{ binId: "b2", version: 1, x: 0, y: 0, rot: 0 }] },
      { id: "c3", kind: "120", placements: [] },
    ];
  });
});

/** Scroll <main> and every scrolling box inside it to the end, then measure the bars. */
const measure = (page: Page) => page.evaluate(() => {
  const bar = () => document.querySelector(".topbar")!.getBoundingClientRect();
  const foot = () => document.querySelector(".site-footer")!.getBoundingClientRect();
  const main = document.querySelector("main")!;
  const before = { top: bar().top, foot: foot().top };
  main.scrollTop = 1e6;
  for (const e of main.querySelectorAll<HTMLElement>("*")) if (e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 1e6;
  window.scrollTo(0, 1e6);
  const gf = document.querySelector("#guided .guided-foot")?.getBoundingClientRect();
  const m = main.getBoundingClientRect();
  return {
    before, after: { top: bar().top, foot: foot().top }, footBottom: foot().bottom, barBottom: bar().bottom, footTop: foot().top,
    mainTop: m.top, mainBottom: m.bottom, pageScroll: window.scrollY, h: window.innerHeight,
    guided: gf ? { top: gf.top, bottom: gf.bottom } : null,
  };
});

async function check(page: Page) {
  await goHash(page, "#planner");
  await seed(page);
  for (const hash of HASHES) {
    await page.evaluate((h) => { location.hash = h; }, hash);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(hash);
    await page.waitForTimeout(300);
    const r = await measure(page);
    expect(r.pageScroll, `${hash}: the page itself does not scroll`).toBe(0);
    expect(r.after.top, `${hash}: top bar stays at the top`).toBe(r.before.top);
    expect(r.before.top, `${hash}: top bar at 0`).toBe(0);
    expect(r.after.foot, `${hash}: footer stays put`).toBe(r.before.foot);
    expect(Math.abs(r.footBottom - r.h), `${hash}: footer on the window's bottom edge`).toBeLessThan(1);
    expect(r.mainTop, `${hash}: content starts under the top bar`).toBeGreaterThanOrEqual(r.barBottom - 0.5);
    expect(r.mainBottom, `${hash}: content ends above the footer`).toBeLessThanOrEqual(r.footTop + 0.5);
    // A11: the not-affiliated sentence is never cut off.
    const legal = await page.locator(".site-footer .foot-legal").evaluate((e) => { const r = e.getBoundingClientRect(), f = e.closest("footer")!.getBoundingClientRect(); return { fits: e.scrollWidth <= e.clientWidth + 1 && r.right <= f.right + 0.5 && r.left >= f.left - 0.5, shown: r.width > 0 && getComputedStyle(e).visibility !== "hidden" }; });
    expect(legal, `${hash}: not-affiliated notice fully shown`).toEqual({ fits: true, shown: true });
    if (r.guided) {
      expect(r.guided.bottom, `${hash}: Back/Next bar above the footer`).toBeLessThanOrEqual(r.footTop + 0.5);
      expect(r.guided.top, `${hash}: Back/Next bar under the top bar`).toBeGreaterThanOrEqual(r.barBottom - 0.5);
    }
  }
}

test.describe("desktop", () => {
  test.skip(({ isMobile }) => isMobile, "desktop sizes");
  for (const [w, h] of [[1440, 900], [1280, 720]] as const) {
    test(`top bar and footer stay put on every tab at ${w} x ${h} (T114)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await check(page);
    });
  }
});

test("phone: top bar and footer stay put on every tab (T114)", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await check(page);
});
