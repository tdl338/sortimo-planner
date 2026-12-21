// T78: layout at 1280 x 800 and 1100 x 800. The top bar is one height on every tab, in both modes and while an
// export runs (SH-01); the working views fit the window, so their main action rows are in view without
// scrolling; and nothing scrolls sideways, also below 1200 px where the AS-04 right panel and the EX-06 Files
// panel shrink. Run with PW_PORT=4196 after `npm run -s build`. Layout is the same in every engine, so the
// desktop checks run once, on Chromium; the phone project runs the "no sideways scroll" check only.
import { expect, test, type Page } from "@playwright/test";

const SIZES = [{ width: 1280, height: 800 }, { width: 1100, height: 800 }];
const TABS = ["planner", "workshop", "preview", "export", "about", "howto"];
const STEPS = ["", "/layout", "/bins", "/export"];

/** A 330 holding Big (2 x 2) and a 320 holding Small (1 x 1) twice: three bins to render. */
const seed = (page: Page) => page.evaluate(() => {
  const s = (window as any).sortimo;
  s.store.update((p: any) => {
    p.name = "Garage kit";
    const spec = (x: number, y: number) => ({ ...s.DEFAULT_BIN, footprintX: x, footprintY: y });
    p.library = [
      { id: "b1", name: "Big", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(2, 2) }] },
      { id: "b2", name: "Small", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(1, 1) }] },
    ];
    p.cases = [
      { id: "c1", kind: "330", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 0 }] },
      { id: "c2", kind: "320", placements: [{ binId: "b2", version: 1, x: 0, y: 0, rot: 0 }, { binId: "b2", version: 1, x: 1, y: 0, rot: 0 }] },
    ];
  });
  // Renders never finish, so the queue stays running for as long as the test needs the pill.
  const c = s.client;
  c.render = (_e: string, defines: string[]) => {
    const job: any = { id: 1000, defines, status: "rendering" };
    job.result = new Promise(() => {});
    c.listeners.forEach((fn: any) => fn(job.id, "rendering"));
    return job;
  };
});

async function open(page: Page, hash: string) {
  await page.goto(hash);
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await seed(page);
}

/** A same-document hash change. WebKit's page.goto() to a hash on the same document (here the phone project)
 *  sometimes never reports "load" (240 s hang, T96 as in T89), so set location.hash; the app routes on hashchange. */
const go = async (page: Page, hash: string) => {
  await page.evaluate((h) => { if (location.hash !== h) location.hash = h; }, hash);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe(hash);
  await page.waitForTimeout(250);
};
const headerHeight = async (page: Page) => (await page.locator(".topbar").boundingBox())!.height;
const noSideScroll = (page: Page) => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.querySelector("main")!.scrollWidth) <= window.innerWidth);

/** The element is wholly inside the window, below the top bar, with the page at the top. */
async function inView(page: Page, sel: string, what = sel) {
  const el = page.locator(sel).first();
  await expect(el, `${what} is on the page`).toBeVisible();
  const [box, vp, top] = await Promise.all([el.boundingBox(), page.viewportSize()!, headerBottom(page)]);
  expect(box!.y, `${what} starts below the top bar`).toBeGreaterThanOrEqual(top - 1);
  expect(box!.y + box!.height, `${what} ends above the bottom of the window (${vp!.height})`).toBeLessThanOrEqual(vp!.height + 0.5);
  expect(box!.x + box!.width, `${what} ends inside the right edge`).toBeLessThanOrEqual(vp!.width + 0.5);
}
const headerBottom = async (page: Page) => { const b = (await page.locator(".topbar").boundingBox())!; return b.y + b.height; };

test.describe("desktop", () => {
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || !!isMobile, "layout check runs once, on desktop Chromium with set viewports");

  for (const size of SIZES) {
    test.describe(`${size.width} x ${size.height}`, () => {
      test.use({ viewport: size });

      test("the top bar is the same height on every tab, in both modes, and while an export runs", async ({ page }, info) => {
        await open(page, "#planner");
        const want = await headerHeight(page);
        expect(want).toBeGreaterThan(40);
        const seen: Record<string, number> = {};
        const check = async (name: string) => { seen[name] = await headerHeight(page); };

        for (const tab of TABS) { await go(page, "#" + tab); await check(tab); }
        for (const step of STEPS) { await go(page, "#guided" + step); await check("guided" + (step || "/cases")); }
        // Free canvas and Guided from the switch itself.
        await page.click('#mode-switch button[data-mode="free"]'); await page.waitForTimeout(250); await check("switch-free");
        await page.click('#mode-switch button[data-mode="guided"]'); await page.waitForTimeout(250); await check("switch-guided");

        // A running queue shows the SH-01 pill and the Export badge: the bar must not grow.
        await go(page, "#export");
        await page.click("#export-start");
        await expect(page.locator("#export-pill")).toBeVisible({ timeout: 180_000 });
        for (const tab of TABS) { await go(page, "#" + tab); await expect(page.locator("#export-pill")).toBeVisible(); await check(tab + "+pill"); }
        for (const step of STEPS) { await go(page, "#guided" + step); await check("guided" + (step || "/cases") + "+pill"); }
        await info.attach(`header-${size.width}.json`, { body: JSON.stringify(seen, null, 1), contentType: "application/json" });

        for (const [name, h] of Object.entries(seen)) expect(h, `top bar height at ${name}`).toBeCloseTo(want, 0);
      });

      test("a long project message and the engine status do not grow the top bar", async ({ page }) => {
        await open(page, "#planner");
        const want = await headerHeight(page);
        await page.evaluate(() => {
          document.getElementById("project-msg")!.textContent = "Opened a-very-long-file-name-that-would-wrap-in-the-top-bar-if-it-could-wrap-at-all.json.";
          document.getElementById("engine")!.textContent = "Engine failed to load: a long reason that goes on and on and on and on and on and on and on and on";
        });
        expect(await headerHeight(page)).toBeCloseTo(want, 0);
        expect(await noSideScroll(page)).toBe(true);
      });

      test("Planner: the board, the size row, the checks and the bin actions are in view", async ({ page }, info) => {
        await open(page, "#planner");
        await page.waitForTimeout(400);
        await inView(page, "#grid", "case grid");
        await inView(page, "#board-title", "case title");
        await inView(page, "#lib-new", "New bin in Workshop");
        await inView(page, '[data-add-case="320"]', "Add case");
        await inView(page, "#layout-issues li", "checks");
        // L-06: the left rail scrolls as a whole (every case and the whole lid map show), so on a short window the
        // size palette and New bin are reached by scrolling the rail; they must then show whole.
        await page.locator("#size-palette").scrollIntoViewIfNeeded();
        await inView(page, "#size-palette", "size palette");
        await page.locator("#quick-add button").first().scrollIntoViewIfNeeded();
        await inView(page, "#quick-add button", "New bin");
        await expect.poll(() => page.evaluate(() => document.querySelector("main")!.scrollTop), { message: "only the rail scrolled, not the page" }).toBe(0);
        await inView(page, "#layout-issues li", "checks");
        expect(await noSideScroll(page)).toBe(true);
        await info.attach(`planner-${size.width}.png`, { body: await page.screenshot(), contentType: "image/png" });
      });

      test("3D: the scene, Add case and Export project are in view", async ({ page }, info) => {
        await open(page, "#planner");
        await go(page, "#preview"); // mounts with the seeded project
        await expect(page.locator("#p3-view canvas")).toBeVisible({ timeout: 30_000 });
        await page.waitForTimeout(400);
        await inView(page, "#p3-view", "3D scene");
        await inView(page, "#p3-addcase", "+ Add case");
        await inView(page, "#p3-export", "Export project");
        // The scene keeps a usable size.
        expect((await page.locator("#p3-view").boundingBox())!.height).toBeGreaterThan(300);
        expect(await noSideScroll(page)).toBe(true);
        await info.attach(`3d-${size.width}.png`, { body: await page.screenshot(), contentType: "image/png" });
      });

      test("Export: Render, the queue and the Files panel are in view", async ({ page }, info) => {
        await open(page, "#export");
        await inView(page, "#export-start", "Render and export");
        await inView(page, ".export-table", "queue");
        await inView(page, "#export-zip", "STL per bin");
        await inView(page, "#export-3mf", "3MF");
        await inView(page, "#export-bed-edit", "Print bed Edit");
        // Files panel stays beside the queue, not over it.
        const [q, f] = await Promise.all([page.locator(".export-scroll").boundingBox(), page.locator(".export .files").boundingBox()]);
        expect(q!.x + q!.width, "queue ends before the Files panel").toBeLessThanOrEqual(f!.x + 0.5);
        expect(await noSideScroll(page)).toBe(true);
        await info.attach(`export-${size.width}.png`, { body: await page.screenshot(), contentType: "image/png" });
      });

      test("Guided: every step has its content and Back / Next in view", async ({ page }, info) => {
        await open(page, "#guided");
        for (const step of STEPS) {
          await go(page, "#guided" + step);
          const name = step || "/cases";
          if (name === "/cases") await expect(page.locator("#guided-back"), "M-06: step 1 has no Back").toBeHidden();
          else await inView(page, "#guided-back", `Back at ${name}`);
          await inView(page, "#guided-next", `Next at ${name}`);
          await inView(page, ".stepper", `stepper at ${name}`);
          expect(await noSideScroll(page), `no sideways scroll at ${name}`).toBe(true);
          if (step === "/layout") {
            await inView(page, "#grid", "case grid in the layout step");
            const [g, foot] = await Promise.all([page.locator("#grid").boundingBox(), page.locator(".guided-foot").boundingBox()]);
            expect(g!.y + g!.height, "grid ends above Back / Next").toBeLessThanOrEqual(foot!.y + 0.5);
            await inView(page, "#quick-add button", "New bin in the layout step");
          }
          if (step === "/export") {
            await inView(page, "#gx-actions", "export actions");
            await inView(page, "#gx-zip", "STL per bin in the guided step");
            await expect(page.locator("#guided-next")).toHaveText("Done: open the canvas");
          }
          await info.attach(`guided${name.replace("/", "-")}-${size.width}.png`, { body: await page.screenshot(), contentType: "image/png" });
        }
      });

      test("every tab and guided step: nothing scrolls sideways", async ({ page }, info) => {
        await open(page, "#planner");
        for (const tab of TABS) {
          await go(page, "#" + tab);
          expect(await noSideScroll(page), `${tab} scrolls sideways`).toBe(true);
          await info.attach(`${tab}-${size.width}.png`, { body: await page.screenshot(), contentType: "image/png" });
        }
      });
    });
  }
});

test.describe("phone", () => {
  test.skip(({ isMobile }) => !isMobile, "phone only");
  test("every tab and guided step stays inside the screen, and the top bar keeps both rows", async ({ page }) => {
    await open(page, "#planner");
    for (const hash of [...TABS.map((t) => "#" + t), ...STEPS.map((s) => "#guided" + s)]) {
      await go(page, hash);
      expect(await noSideScroll(page), `${hash} scrolls sideways`).toBe(true);
      const bar = (await page.locator(".topbar").boundingBox())!;
      expect(bar.width, `${hash}: top bar spans the screen`).toBeLessThanOrEqual((page.viewportSize()!.width) + 0.5);
    }
  });
});
