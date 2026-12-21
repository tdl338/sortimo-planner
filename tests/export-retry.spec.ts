import { test, expect } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";

// J-04: when an engine file fails to fetch, Retry starts the engine again once the network is back (no page reload).
test("Retry recovers after a failed engine load (J-04)", async ({ page }) => {
  test.setTimeout(180_000);
  await goHash(page, "./#planner");
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  let blocked = true;
  await page.route("**/vendor/openscad/openscad.wasm", (r) => (blocked ? r.abort("internetdisconnected") : r.continue()));
  await reloadFresh(page);
  await expect(page.locator("#engine")).toContainText("Engine failed to load", { timeout: 30_000 });
  await expect(page.locator("#engine")).toContainText("Retry a bin to try again, or reload the page");

  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "1");
  await page.fill('#quick-add input[name="y"]', "1");
  await page.click("#quick-add button");
  await page.click('button[data-tab="export"]');
  const row = page.locator(".export-table tr[data-row]").first();
  await page.click("#export-start");
  await expect(row).toHaveAttribute("data-status", "failed", { timeout: 30_000 });
  await expect(row.locator("[data-retry]")).toBeVisible();

  // The network is back: Retry reloads the engine and the bin renders, in the same page.
  blocked = false;
  await row.locator("[data-retry]").click();
  await expect(row).toHaveAttribute("data-status", "done", { timeout: 120_000 });
  await expect(row.locator("[data-dl]")).toBeVisible();
  await expect(page.locator("#engine")).toContainText("Engine ready");
});
