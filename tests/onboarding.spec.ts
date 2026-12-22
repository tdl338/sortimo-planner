// ON-01: first-visit onboarding.
import { expect, test } from "@playwright/test";
import { reloadFresh } from "./reload";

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
  await reloadFresh(page);
  await expect(page.locator("#onboarding")).toHaveCount(0);
});

// ON-02: New returns to onboarding; Recent reopens the autosave.
test("New confirms, then returns to onboarding; the Recent card reopens the project", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Open the canvas" }).click();
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    p.name = "Garage kit";
    p.cases.push({ id: "c1", kind: "330", placements: [] });
    p.cases.push({ id: "c2", kind: "320", placements: [] });
  }));
  await page.evaluate(() => (window as any).sortimo.store.flush());
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("sortimo-planner/project-3")!).edited)).toBeGreaterThan(0);

  let asked = 0;
  page.on("dialog", (d) => { asked++; void d.dismiss(); });
  await page.click("#project-menu"); await page.locator("#project-new").click();
  expect(asked).toBe(1);
  await expect(page.locator("#onboarding")).toHaveCount(0);
  page.removeAllListeners("dialog");
  page.on("dialog", (d) => void d.accept());
  await page.click("#project-menu"); await page.locator("#project-new").click();
  await expect(page.locator("#onboarding")).toBeVisible();
  // I-17: the project New replaced is offered as Recent, in the row beside Design a bin / Open a file.
  const card = page.locator("#onb-recent");
  await expect(card).toHaveText(/^\s*Recent\s+Garage kit\s+· 2 cases · edited (just now|\d+ min ago|today)\s*$/);
  await expect(page.locator("#onb-open + input + #onb-recent")).toBeVisible();
  await card.click();
  await expect(page).toHaveURL(/#planner$/);
  await expect(page.locator("#project-name")).toHaveValue("Garage kit");
});
