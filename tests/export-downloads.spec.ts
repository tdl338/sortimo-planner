import { test, expect } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";
import { readFileSync } from "node:fs";

// T87: every row's Download works, 12+ in a row on one page (Chromium cut off the 11th in T85).
test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await reloadFresh(page);
});

test("13 row Downloads in a row each hand over their STL (T87)", async ({ page }) => {
  test.setTimeout(300_000);
  await page.click('[data-add-case="330"]');
  const sizes = [[0.5, 0.5], [0.5, 1], [1, 0.5], [1, 1], [1, 1.5], [1.5, 1], [0.5, 1.5], [1.5, 0.5], [1, 2], [2, 1], [0.5, 2], [2, 0.5], [1.5, 1.5]];
  for (const [x, y] of sizes) {
    await page.fill('#quick-add input[name="x"]', String(x));
    await page.fill('#quick-add input[name="y"]', String(y));
    await page.click("#quick-add button");
  }
  await expect(page.locator("#grid g.bin")).toHaveCount(sizes.length);
  await page.click('button[data-tab="export"]');
  const rows = page.locator(".export-table tr[data-row]");
  await expect(rows).toHaveCount(sizes.length);
  await page.click("#export-start");
  await expect(page.locator("#export-3mf")).toBeEnabled({ timeout: 240_000 });

  const dls = page.locator(".export-table [data-dl]");
  await expect(dls).toHaveCount(sizes.length);
  const names: string[] = [];
  for (let i = 0; i < sizes.length; i++) {
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 15_000 }), dls.nth(i).click()]);
    names.push(dl.suggestedFilename());
    const bytes = readFileSync((await dl.path())!);
    expect(bytes.length, dl.suggestedFilename()).toBeGreaterThan(1000);
  }
  expect(new Set(names).size).toBe(sizes.length);
  expect(names.every((n) => n.endsWith(".stl"))).toBe(true);
});
