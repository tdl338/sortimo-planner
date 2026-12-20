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
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("sortimo-planner/project")!).edited)).toBeGreaterThan(0);
  const saved = await page.evaluate(() => localStorage.getItem("sortimo-planner/project")!);

  let asked = 0;
  page.on("dialog", (d) => { asked++; void d.dismiss(); });
  await page.locator("#project-new").click();
  expect(asked).toBe(1);
  await expect(page.locator("#onboarding")).toHaveCount(0);
  page.removeAllListeners("dialog");
  page.on("dialog", (d) => void d.accept());
  await page.locator("#project-new").click();
  await expect(page.locator("#onboarding")).toBeVisible();
  await expect(page.locator("#onb-recent")).toHaveCount(0);

  // Seed through the store: a reload would let pagehide autosave the empty project over it.
  await page.evaluate((s) => { const st = (window as any).sortimo.store; st.replace(JSON.parse(s)); st.flush(); }, saved);
  await page.evaluate(() => { location.hash = "#planner"; });
  await page.evaluate(() => { location.hash = "#start"; });
  const card = page.locator("#onb-recent");
  await expect(card).toContainText("Recent · Garage kit · 2 cases · edited");
  await card.click();
  await expect(page).toHaveURL(/#planner$/);
  await expect(page.locator("#project-name")).toHaveValue("Garage kit");
});
