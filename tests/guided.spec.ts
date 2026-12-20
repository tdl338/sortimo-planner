// GU-01: the Guided shell. Run with PW_PORT=4195 after npm run -s build.
import { expect, test } from "@playwright/test";

const seed = (page: import("@playwright/test").Page) => page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
  p.name = "Garage kit";
  p.cases.push({ id: "c1", kind: "330", placements: [] });
  p.cases.push({ id: "c2", kind: "320", placements: [] });
}));

test("the onboarding Guided card opens the stepper at Cases", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Start guided" }).click();
  await expect(page).toHaveURL(/#guided$/);
  const g = page.locator("#guided");
  await expect(g.locator(".stepper button")).toHaveText(["1 Cases", "2 Layout", "3 Bins", "4 Export"]);
  await expect(g.locator('.stepper button[aria-current="step"]')).toHaveText("1 Cases");
  await expect(g.locator("#guided-back")).toBeDisabled();
  await expect(g.locator("#guided-summary")).toHaveText("Autosaved · 0 cases · 0 bins");
  await expect(g.locator("#guided-body #grid")).toBeVisible(); // hosts the Planner
  await expect(page.locator('#mode-switch button[data-mode="guided"]')).toHaveAttribute("aria-pressed", "true");
});

test("Back and Next walk the four steps; each hosts its view; Done leaves for the canvas", async ({ page }) => {
  await page.goto("#guided");
  await seed(page);
  const g = page.locator("#guided");
  await expect(g.locator("#guided-summary")).toHaveText("Autosaved · 2 cases · 0 bins"); // live, no remount
  const current = g.locator('.stepper button[aria-current="step"]');
  await g.locator("#guided-next").click();
  await expect(page).toHaveURL(/#guided\/layout$/);
  await expect(current).toHaveText("2 Layout");
  await expect(g.locator("#guided-back")).toBeEnabled();
  await g.locator("#guided-next").click();
  await expect(current).toHaveText("3 Bins");
  await expect(g.locator("#guided-body")).toContainText("Dividers"); // the Workshop form
  await g.locator("#guided-next").click();
  await expect(current).toHaveText("4 Export");
  await expect(g.locator("#guided-next")).toHaveText("Done");
  await g.locator("#guided-back").click();
  await expect(current).toHaveText("3 Bins");
  await g.locator('.stepper button[data-step="cases"]').click(); // the stepper jumps too
  await expect(current).toHaveText("1 Cases");
  await g.locator('.stepper button[data-step="export"]').click();
  await g.locator("#guided-next").click();
  await expect(page).toHaveURL(/#planner$/);
  await expect(page.locator("#guided")).toHaveCount(0);
});

test("the Guided / Free canvas switch works on the same project and remembers the step", async ({ page }) => {
  await page.goto("#guided/bins");
  await seed(page);
  const guided = page.locator('#mode-switch button[data-mode="guided"]');
  const free = page.locator('#mode-switch button[data-mode="free"]');
  await expect(guided).toHaveAttribute("aria-pressed", "true");
  await free.click();
  await expect(page).toHaveURL(/#planner$/);
  await expect(free).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#guided")).toHaveCount(0);
  await expect(page.locator("#project-name")).toHaveValue("Garage kit");
  // Edit in the free canvas, come back: same project, same step.
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => { p.cases.pop(); }));
  await guided.click();
  await expect(page).toHaveURL(/#guided\/bins$/);
  await expect(page.locator('#guided .stepper button[aria-current="step"]')).toHaveText("3 Bins");
  await expect(page.locator("#guided-summary")).toHaveText("Autosaved · 1 case · 0 bins");
  await expect(page.locator("#project-name")).toHaveValue("Garage kit");
  // The step survives a reload.
  await page.evaluate(() => (window as any).sortimo.store.flush());
  await page.goto("#guided");
  await expect(page.locator('#guided .stepper button[aria-current="step"]')).toHaveText("3 Bins");
});
