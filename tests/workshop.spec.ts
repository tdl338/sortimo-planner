// Lane I (T81): the Bin workshop's three columns and header chip (I-13), per-holder card text (I-14)
// and the control styles (I-15).
import { expect, test } from "@playwright/test";

test.describe("I-13 layout", () => {
  test.skip(({ isMobile }) => isMobile, "the three columns are for desktop widths; the phone has its own test below");

  test("three columns side by side at 1440 x 900, no long page, and the header chip", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("#workshop");
    const box = async (sel: string) => (await page.locator(sel).boundingBox())!;
    const [lib, main, rail] = [await box(".ws-lib"), await box(".ws-main"), await box(".ws-side")];
    expect(lib.x + lib.width, "library ends before the centre column").toBeLessThanOrEqual(main.x + 1);
    expect(main.x + main.width, "centre ends before the control rail").toBeLessThanOrEqual(rail.x + 1);
    expect(rail.x + rail.width).toBeLessThanOrEqual(1440);
    expect(main.width, "the centre column is the widest").toBeGreaterThan(Math.max(lib.width, rail.width));
    // The workshop ends inside the window (only the site footer is below it), not 2,500 px tall; the rail scrolls on its own.
    const h = await page.evaluate(() => ({ page: document.querySelector(".workshop")!.getBoundingClientRect().bottom, win: window.innerHeight, rail: document.querySelector(".ws-side")!.scrollHeight, railBox: document.querySelector(".ws-side")!.clientHeight }));
    expect(h.page).toBeLessThanOrEqual(h.win + 2);
    expect(h.rail).toBeGreaterThan(h.railBox);
    // Nothing runs sideways, and the render button stays in view.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const r = await box("#render");
    expect(r.y + r.height).toBeLessThanOrEqual(900);

    // The chip: name, size and height, and the version it would save as.
    const chip = page.locator("#ws-chip");
    await expect(chip).toHaveText("1x1 · 1×1·H63 · not saved");
    await page.locator('#bin-form input[name="footprintX"]').fill("2");
    await page.locator('#bin-form input[name="footprintY"]').fill("2");
    await expect(chip).toHaveText("2x2 · 2×2·H63 · not saved");
    await page.locator("#bin-name").fill("Screws");
    await page.click("#save-open");
    await page.click("#sv-go");
    await expect(chip).toHaveText("Screws · 2×2·H63 · v1 saved");
    await page.locator('#bin-form input[name="footprintX"]').fill("3");
    await expect(chip).toHaveText("Screws · 3×2·H63 · v2 not saved");
  });

  test("the centre column switches between the holder picker and the 3D view", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("#workshop");
    await expect(page.locator("#bin-preview canvas")).toBeVisible();
    await expect(page.locator("#label-picker")).toBeHidden();
    await page.locator("#ws-view label", { hasText: "Card holders" }).click();
    await expect(page.locator("#label-picker svg.lp-plan")).toBeVisible();
    await expect(page.locator("#bin-preview")).toBeHidden();
    await page.locator("#ws-view label", { hasText: "3D" }).click();
    await expect(page.locator("#bin-preview canvas")).toBeVisible();
    const c = await page.locator("#bin-preview canvas").boundingBox(), v = await page.locator("#bin-preview").boundingBox();
    expect(Math.abs(c!.width - v!.width)).toBeLessThan(3);
  });
});

test("phone: the workshop is one column and nothing scrolls sideways", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone project only");
  await page.goto("#workshop");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const a = await page.locator(".ws-main").boundingBox(), b = await page.locator(".ws-side").boundingBox();
  expect(b!.y).toBeGreaterThanOrEqual(a!.y + a!.height - 1);
  await page.locator("#ws-view label", { hasText: "Card holders" }).tap();
  await expect(page.locator("#label-picker svg.lp-plan")).toBeVisible();
  await expect(page.locator("#ws-chip")).toBeVisible();
});
