// DO-01: the "How it works" tab, linked from the top bar and reachable at #howto.
import { expect, test } from "@playwright/test";

test("How it works tab opens from the top bar and covers every topic", async ({ page }) => {
  await page.goto("#planner");
  const tab = page.locator('#tabs button[data-tab="howto"]');
  await expect(tab).toHaveText("How it works");
  await tab.click();
  await expect(page).toHaveURL(/#howto$/);
  await expect(tab).toHaveAttribute("aria-selected", "true");
  const doc = page.locator("#howto-page");
  await expect(doc.locator("h2")).toHaveText("How it works");
  for (const id of ["howto-grid", "howto-120", "howto-edges", "howto-lid", "howto-export", "howto-print"]) await expect(doc.locator("#" + id)).toBeVisible();
  await expect(doc.locator("#howto-grid + p")).toContainText("52 mm");
  await expect(doc.locator("#howto-120 + p")).toContainText("1.5 cells");
  await expect(doc.locator("#howto-edges + p + ul")).toContainText("Hinge is the back");
  await expect(doc.locator("#howto-edges + p + ul")).toContainText("Handle is the front");
  await expect(doc.locator("#howto-lid + p")).toContainText("two 120");
  await expect(doc.locator("#howto-export + p + ul")).toContainText("Zip of STL files");
  await expect(doc.locator("#howto-export + p + ul")).toContainText("One 3MF");
  // Plain text only: no images, no logos.
  await expect(doc.locator("img, svg")).toHaveCount(0);
});

test("the #howto link opens the page directly", async ({ page }) => {
  await page.goto("#howto");
  await expect(page.locator("#howto-page h2")).toBeVisible();
  await expect(page.locator('#tabs button[data-tab="howto"]')).toHaveAttribute("aria-selected", "true");
});
