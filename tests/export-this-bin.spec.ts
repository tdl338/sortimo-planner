// T234: the Workshop's "Export this bin" works for a bin that is not placed (WS-06, O-07): it lands on Export with
// that bin as the one picked row and renders it through the same path as every export.
import { readFileSync } from "node:fs";
import { test, expect, setEdgeLabel, type Page } from "./base";
import { goHash, reloadFresh } from "./reload";

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#workshop");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

async function render(page: Page) {
  await page.locator("#export-start").click();
  await expect(page.locator("#export-count")).toHaveText("1 of 1 finished", { timeout: 120_000 });
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator(".export-table [data-dl]").first().click()]);
  return { name: dl.suggestedFilename(), bytes: readFileSync((await dl.path())!) };
}

test("a new bin (not saved, not placed) exports from the Workshop as an STL", async ({ page }) => {
  await page.fill("#bin-name", "Loose test");
  await setEdgeLabel(page, { text: "M3" });
  await page.locator("#export-btn").click();
  await expect.poll(() => new URL(page.url()).hash).toBe("#export");
  await expect(page.locator("#export-start")).toHaveText(/Render and export 1 bin\b/);
  await expect(page.locator(".export-table")).toContainText("Loose test");
  await expect(page.locator(".export-table")).toContainText("Not placed in a case");
  const f = await render(page);
  expect(f.name).toMatch(/^Loose_test.*\.stl$/i);
  expect(f.bytes.length).toBeGreaterThan(1000); // a real STL, not an empty file
  expect(f.bytes.subarray(0, 5).toString()).toBe("solid");
  // The other two download buttons take the same row (it has no case and no library id).
  const [mf] = await Promise.all([page.waitForEvent("download"), page.locator("#export-3mf").click()]);
  expect(mf.suggestedFilename()).toMatch(/\.3mf$/i);
  expect(readFileSync((await mf.path())!).length).toBeGreaterThan(500);
  const [zp] = await Promise.all([page.waitForEvent("download"), page.locator("#export-zip").click()]);
  expect(zp.suggestedFilename()).toMatch(/\.zip$/i);
  expect(readFileSync((await zp.path())!).length).toBeGreaterThan(500);
});

test("the extra row lasts one visit: leave Export and come back, it is gone", async ({ page }) => {
  await page.fill("#bin-name", "Once only");
  await page.locator("#export-btn").click();
  await expect(page.locator(".export-table")).toContainText("Once only");
  await goHash(page, "#workshop");
  await goHash(page, "#export");
  await expect(page.locator("#export-empty")).toBeVisible();
});

test("a saved bin that is not placed exports once, with no second row for it", async ({ page }) => {
  await page.fill("#bin-name", "Saved test");
  await page.click("#save-open");
  await page.click("#sv-go");
  await expect(page.locator("#lib-state")).toHaveText("Same as v1.");
  await page.locator("#export-btn").click();
  await expect(page.locator("#export-start")).toHaveText(/Render and export 1 bin\b/);
  await expect(page.locator(".export-table")).toContainText("Saved test");
  await expect(page.locator(".export-table input[data-pick]")).toHaveCount(1); // one row, not two
  const f = await render(page);
  expect(f.name).toMatch(/^Saved_test.*\.stl$/i);
  expect(f.bytes.subarray(0, 5).toString()).toBe("solid");
});
