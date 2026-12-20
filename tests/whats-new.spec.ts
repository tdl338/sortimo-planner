// A19: the footer links to a "What's new" list on About.
import { expect, test } from "@playwright/test";

test("footer link opens About with the What's new list", async ({ page }) => {
  await page.goto("#planner");
  await page.locator("footer.site-footer a[data-whats-new]").click();
  await expect(page.locator("#whats-new")).toBeVisible();
  await expect(page.locator("ul.whats-new li").first()).toContainText(/\d{4}-\d{2}-\d{2}/);
});
