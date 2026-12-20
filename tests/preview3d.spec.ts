import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#planner");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("3D tab: empty state, then a 320 with bins and a 120 on its lid", async ({ page }) => {
  await page.goto("./#preview");
  await expect(page.locator("#p3-note")).toContainText("No cases yet");

  await page.goto("./#planner");
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  await page.click("[data-place]");
  await page.click('[data-add-case="120"]');
  await page.click('[data-add-case="320"]'); // not selected; the lid holder is preferred
  // Back to the first 320 to set its lid spot.
  await page.locator("[data-case]").first().click();
  await page.selectOption('[data-lid="1"]', { label: "120 #1" });

  await page.goto("./#preview");
  await expect(page.locator("#p3-note")).toHaveText("320 #1: 2 bins, 1 T-BOXX 120 on the lid.");
  const canvas = page.locator("#p3-view canvas");
  await expect(canvas).toBeVisible();
  // case shell + lid + one 120 on the lid
  await expect(page.locator(".preview3d")).toHaveAttribute("data-meshes", "3");
  await page.screenshot({ path: "test-results/preview3d.png" });

  await page.selectOption("#p3-case", { label: "120 #1" });
  await expect(page.locator("#p3-note")).toHaveText("120 #1: 0 bins.");
});

test("3D tab: both 120s on a 320 lid lie inside the lid and do not overlap", async ({ page }) => {
  await page.goto("./#planner");
  await page.click('[data-add-case="320"]');
  await page.click('[data-add-case="120"]');
  await page.click('[data-add-case="120"]');
  await page.locator("[data-case]").first().click();
  await page.selectOption('[data-lid="0"]', { label: "120 #1" });
  await page.selectOption('[data-lid="1"]', { label: "120 #2" });

  await page.goto("./#preview");
  await expect(page.locator("#p3-note")).toHaveText("320 #1: 0 bins, 2 T-BOXX 120 on the lid.");
  const raw = await page.locator(".preview3d").getAttribute("data-bounds");
  const b = JSON.parse(raw!) as Record<string, [number, number, number, number, number, number]>;
  const lid = b["lid"]!, a = b["lid-0"]!, c = b["lid-1"]!;
  expect(lid, "lid, lid-0 and lid-1 are in the scene").toBeTruthy();
  expect(a).toBeTruthy();
  expect(c).toBeTruthy();

  // The lid is the real outer size, 358 x 444 mm.
  expect(lid[3] - lid[0]).toBeCloseTo(358, 1);
  expect(lid[4] - lid[1]).toBeCloseTo(444, 1);

  const eps = 0.01;
  for (const s of [a, c]) {
    expect(s[0]).toBeGreaterThanOrEqual(lid[0] - eps);
    expect(s[3]).toBeLessThanOrEqual(lid[3] + eps);
    expect(s[1]).toBeGreaterThanOrEqual(lid[1] - eps);
    expect(s[4]).toBeLessThanOrEqual(lid[4] + eps);
    expect(s[2]).toBeGreaterThanOrEqual(lid[5] - eps); // stands on the lid, not in it
    // Turned 90 degrees: the long side (the 5 cells) now runs along the lid's 358 side.
    expect(s[3] - s[0]).toBeGreaterThan(s[4] - s[1]);
  }
  // One behind the other along the 444 side: their Y ranges do not overlap.
  const [first, second] = a[1] < c[1] ? [a, c] : [c, a];
  expect(first[4]).toBeLessThanOrEqual(second[1] + eps);
});
