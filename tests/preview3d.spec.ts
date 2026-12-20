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
  await page.click('#lid .cd-spot[data-spot="1"]'); await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();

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
  await page.click('#lid .cd-spot[data-spot="0"]'); await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();
  await page.click('#lid .cd-spot[data-spot="1"]'); await page.getByRole("menuitem", { name: "120 #2", exact: true }).click();

  await page.goto("./#preview");
  await expect(page.locator("#p3-note")).toHaveText("320 #1: 0 bins, 2 T-BOXX 120 on the lid.");
  const raw = await page.locator(".preview3d").getAttribute("data-bounds");
  const b = JSON.parse(raw!) as Record<string, [number, number, number, number, number, number]>;
  const lid = b["lid"]!, a = b["lid-0"]!, c = b["lid-1"]!;
  expect(lid, "lid, lid-0 and lid-1 are in the scene").toBeTruthy();
  expect(a).toBeTruthy();
  expect(c).toBeTruthy();

  // The lid is the real outer size, landscape: 444 wide x 358 deep (A15).
  expect(lid[3] - lid[0]).toBeCloseTo(444, 1);
  expect(lid[4] - lid[1]).toBeCloseTo(358, 1);

  const eps = 0.01;
  // The lid ends flush with the box edges, no overhang (A16).
  const shell = b["shell"]!;
  expect(shell, "case shell is in the scene").toBeTruthy();
  for (const k of [0, 1, 3, 4]) expect(lid[k]).toBeCloseTo(shell[k]!, 1);
  // Handle stands out in front of the box.
  expect(b["handle"]![4]).toBeLessThanOrEqual(shell[1] + eps);

  for (const s of [a, c]) {
    expect(s[0]).toBeGreaterThanOrEqual(lid[0] - eps);
    expect(s[3]).toBeLessThanOrEqual(lid[3] + eps);
    expect(s[1]).toBeGreaterThanOrEqual(lid[1] - eps);
    expect(s[4]).toBeLessThanOrEqual(lid[4] + eps);
    expect(s[2]).toBeGreaterThanOrEqual(lid[5] - eps); // stands on the lid, not in it
    // Turned with the lid: the long side (the 5 cells) runs along the lid's 358 side (y).
    expect(s[4] - s[1]).toBeGreaterThan(s[3] - s[0]);
  }
  // Side by side along the 444 side: their X ranges do not overlap, spot 0 on the left.
  expect(a[3]).toBeLessThanOrEqual(c[0] + eps);

  // The handle is on the bottom (front) long edge: in front of the case wall, centered, and
  // not at the back.
  const handle = b["handle"]!;
  expect(handle, "handle is in the scene").toBeTruthy();
  expect(handle[4]).toBeLessThan(0);
  expect((handle[0] + handle[3]) / 2).toBeCloseTo((lid[0] + lid[3]) / 2, 0);
});
