// T210: the top bar does not run past the right edge at 1000 to 1920 px, with a long project name and the export pill showing.
import { test, expect } from "./base";
import { reloadFresh, goHash } from "./reload";

for (const width of [1000, 1100, 1200, 1366, 1440, 1920]) {
  test(`T210: top bar fits at ${width} px with an 80-character name and the export pill`, async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop only");
    await page.setViewportSize({ width, height: 800 });
    await goHash(page, "./#planner");
    await page.evaluate(() => localStorage.clear());
    await reloadFresh(page);
    await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
    await page.click('[data-add-case="320"]');
    await page.locator("#project-name").fill("A".repeat(80));
    await page.evaluate(() => { const b = document.getElementById("export-pill")!; b.hidden = false; b.querySelector(".pill-text")!.textContent = "Exporting 12 of 40"; });
    const m = await page.evaluate(() => {
      const r = (id: string) => document.getElementById(id)!.getBoundingClientRect();
      return { scroll: document.documentElement.scrollWidth, vw: window.innerWidth, gear: r("settings-btn").right, share: r("project-share").right, lib: r("lib-btn").right };
    });
    expect(m.scroll, "no sideways scroll").toBeLessThanOrEqual(m.vw);
    expect(m.gear, "gear inside").toBeLessThanOrEqual(m.vw);
    expect(m.share, "Share link inside").toBeLessThanOrEqual(m.vw);
  });
}
