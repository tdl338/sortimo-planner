// ON-01: first-visit onboarding.
import { expect, test } from "@playwright/test";

test("first visit shows onboarding; a card dismisses it to the Planner", async ({ page }) => {
  await page.goto("./");
  const box = page.locator("#onboarding");
  await expect(box.getByRole("button", { name: "Start guided" })).toBeVisible();
  await expect(box.getByRole("button", { name: "Open the canvas" })).toBeVisible();
  await expect(box.getByRole("button", { name: "Design a bin first" })).toBeVisible();
  await expect(box.getByRole("button", { name: "Open a project file (.json)" })).toBeVisible();
  await expect(box).toContainText("No account. Projects save in this browser");
  await expect(box.locator("#onb-howto")).toHaveAttribute("href", "#howto");
  await box.getByRole("button", { name: "Open the canvas" }).click();
  await expect(page).toHaveURL(/#planner$/);
  await expect(page.locator("#onboarding")).toHaveCount(0);
});

test("Design a bin first opens the workshop; a saved project skips onboarding", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Design a bin first" }).click();
  await expect(page).toHaveURL(/#workshop$/);
  await page.evaluate(() => (window as any).sortimo.store.flush());
  await page.goto("./");
  await page.reload();
  await expect(page.locator("#onboarding")).toHaveCount(0);
});
