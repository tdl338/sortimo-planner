// A28: About and How it works fill the page width at every screen size, like Plan and Workshop, with the text in
// columns; the not-affiliated notice and the credits are never cut off.
import { expect, test, type Page } from "@playwright/test";
import { goHash } from "./reload";

const PAGES = ["#about", "#howto"] as const;

const open = async (page: Page, hash: string) => {
  await goHash(page, hash);
  await expect(page.locator("#view .about h2")).toBeVisible();
};

/** Where the page and its content sit inside <main>, and how far anything sticks out to the side. */
const measure = (page: Page) => page.evaluate(() => {
  const main = document.querySelector("main")!, cs = getComputedStyle(main), m = main.getBoundingClientRect();
  const left = m.left + parseFloat(cs.paddingLeft), right = m.left + main.clientWidth - parseFloat(cs.paddingRight);
  const panel = main.querySelector<HTMLElement>(".about")!, p = panel.getBoundingClientRect(), ps = getComputedStyle(panel);
  const cols = panel.querySelector(".about-cols")!.getBoundingClientRect();
  const boxes = [...panel.querySelectorAll<HTMLElement>("*")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
  return {
    viewport: window.innerWidth, mainWidth: m.width,
    gapLeft: p.left - left, gapRight: right - p.right,
    colsGapRight: p.right - parseFloat(ps.paddingRight) - parseFloat(ps.borderRightWidth) - cols.right,
    overflow: Math.max(main.scrollWidth - main.clientWidth, document.documentElement.scrollWidth - window.innerWidth),
    outside: boxes.filter((r) => r.right > p.right + 0.5 || r.left < p.left - 0.5).length,
    columns: new Set([...panel.querySelectorAll(".about-cols > section")].map((e) => Math.round(e.getBoundingClientRect().left))).size,
    longest: Math.max(...[...panel.querySelectorAll("p, ul")].map((e) => e.getBoundingClientRect().width)),
  };
});

/** Every text the page must never cut: the notice and the credits on About. */
async function notCut(page: Page) {
  const texts = [
    page.locator("#view p", { hasText: "Not affiliated with, endorsed by or sponsored by Sortimo" }),
    page.locator("#view p", { hasText: "Copyright (c) 2026 Richard Milewski" }),
    ...(await page.locator("#view .about td").all()),
  ];
  for (const t of texts) {
    await t.scrollIntoViewIfNeeded();
    await expect(t).toBeInViewport();
    expect(await t.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1 && e.getBoundingClientRect().right <= window.innerWidth)).toBe(true);
  }
}

test.describe("desktop", () => {
  test.skip(({ isMobile }) => isMobile, "desktop sizes");
  for (const [w, h] of [[1280, 720], [1920, 1080], [2560, 1440]] as const) {
    test(`About and How it works fill the width at ${w} px (A28)`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      for (const hash of PAGES) {
        await open(page, hash);
        const r = await measure(page);
        expect(r.mainWidth, `${hash}: <main> is the window's width`).toBe(r.viewport);
        expect(Math.abs(r.gapLeft), `${hash}: page starts at the left padding`).toBeLessThan(1);
        expect(Math.abs(r.gapRight), `${hash}: page ends at the right padding`).toBeLessThan(1);
        expect(Math.abs(r.colsGapRight), `${hash}: the columns reach the right edge too`).toBeLessThan(1);
        expect(r.columns, `${hash}: text in columns`).toBeGreaterThanOrEqual(2);
        expect(r.longest, `${hash}: running text stays readable`).toBeLessThanOrEqual(700);
        expect(r.overflow, `${hash}: no sideways scroll`).toBeLessThanOrEqual(0);
        expect(r.outside, `${hash}: nothing sticks out of the page`).toBe(0);
        if (hash === "#about") await notCut(page);
      }
    });
  }
});

test("About and How it works fit a 390 px phone, with the notice in view (A28)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const hash of PAGES) {
    await open(page, hash);
    const r = await measure(page);
    expect(Math.abs(r.gapLeft), `${hash}: page starts at the left padding`).toBeLessThan(1);
    expect(Math.abs(r.gapRight), `${hash}: page ends at the right padding`).toBeLessThan(1);
    expect(r.columns, `${hash}: one column`).toBe(1);
    expect(r.overflow, `${hash}: no sideways scroll`).toBeLessThanOrEqual(0);
    expect(r.outside, `${hash}: nothing sticks out of the page`).toBe(0);
    await expect(page.locator(".site-footer .foot-legal")).toBeInViewport();
    if (hash === "#about") await notCut(page);
  }
});
