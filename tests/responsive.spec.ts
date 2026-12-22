// Responsive layout (T35, A13): no fixed page width; the planner grid, 3D view
// and workshop grow with the window, and phone/tablet widths don't overflow.
// Screenshots of every view at every width are attached to the report
// (npx playwright show-report). Layout is the same in every engine, so this
// runs once, on Chromium.
import { test, expect, type Page } from "@playwright/test";
import { reloadFresh, goHash, showLibrary } from "./reload";

const SIZES = [
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1920", width: 1920, height: 1080 },
  { name: "2560", width: 2560, height: 1440 },
  { name: "3440", width: 3440, height: 1440 },
];

test.skip(({ browserName, isMobile }) => browserName !== "chromium" || !!isMobile, "layout check runs once, on desktop Chromium with set viewports");

async function setup(page: Page) {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  await page.click("#quick-add button"); // O-03: a second loose bin
}

const noSideScroll = (page: Page) => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.querySelector("main")!.scrollWidth) <= window.innerWidth);
const width = async (page: Page, sel: string) => (await page.locator(sel).boundingBox())!.width;

test("views fill the window at every width, nothing overflows sideways", async ({ page }, info) => {
  await setup(page);
  const grid: Record<string, number> = {}, view3d: Record<string, number> = {};
  for (const s of SIZES) {
    await page.setViewportSize({ width: s.width, height: s.height });
    for (const tab of ["planner", "preview", "workshop", "export", "about", "howto"]) {
      await goHash(page, "./#" + tab);
      await page.waitForTimeout(150);
      expect(await noSideScroll(page), `${tab} at ${s.name} scrolls sideways`).toBe(true);
      // The main area spans the window (minus padding): no fixed cap.
      expect(await width(page, "main"), `${tab} at ${s.name}`).toBeGreaterThan(s.width - 2);
      await info.attach(`${tab}-${s.name}.png`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
      if (tab === "planner") grid[s.name] = await width(page, "#grid");
      if (tab === "preview") {
        const host = page.locator("#p3-view"), canvas = page.locator("#p3-view canvas");
        await expect(canvas).toBeVisible();
        // The canvas follows its host (ResizeObserver), within a pixel.
        await expect.poll(async () => Math.abs((await width(page, "#p3-view canvas")) - (await host.boundingBox())!.width + 2)).toBeLessThan(3);
        view3d[s.name] = await width(page, "#p3-view canvas");
      }
    }
  }
  console.log("grid", JSON.stringify(grid), "3d", JSON.stringify(view3d));
  // Wide screens get a bigger grid and 3D view than 1280.
  expect(grid["1920"]!).toBeGreaterThan(grid["1280"]! * 1.15);
  expect(view3d["2560"]!).toBeGreaterThan(view3d["1280"]! * 1.8);
});

test("workshop puts the 3D result beside the form on wide screens, below it on narrow ones", async ({ page }) => {
  const sideBySide = () => page.evaluate(() => {
    const a = document.querySelector(".ws-pane:not([hidden])")!.getBoundingClientRect(), b = document.querySelector(".ws-side")!.getBoundingClientRect();
    return b.left >= a.right;
  });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await goHash(page, "./#workshop");
  expect(await sideBySide()).toBe(true);
  await page.setViewportSize({ width: 820, height: 1180 });
  expect(await sideBySide()).toBe(false);
});

test("3D canvas resizes with the window", async ({ page }) => {
  await setup(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await goHash(page, "./#preview");
  const canvas = page.locator("#p3-view canvas");
  await expect(canvas).toBeVisible();
  const before = await width(page, "#p3-view canvas");
  await page.setViewportSize({ width: 2400, height: 1300 });
  await expect.poll(() => width(page, "#p3-view canvas")).toBeGreaterThan(before * 1.7);
});
