// GU-01: the Guided shell, GU-02: step 1 Cases. Run with PW_PORT=4195 after npm run -s build.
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
  await expect(g.locator("#guided-body h2")).toHaveText("Which cases do you have?"); // GU-02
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

// --- GU-02: step 1, Cases ---------------------------------------------------------------------
const kinds = (page: import("@playwright/test").Page) => page.evaluate(() => (window as any).sortimo.store.project.cases.map((c: any) => c.kind));
const lidSpots = (page: import("@playwright/test").Page, i: number) => page.evaluate((n) => (window as any).sortimo.store.project.cases[n].lidSpots ?? null, i);

test("Next is off with no cases and says what to do; adding a case turns it on", async ({ page }) => {
  await page.goto("#guided");
  const g = page.locator("#guided");
  await expect(g.locator("#guided-next")).toBeDisabled();
  await expect(g.locator("#guided-hint")).toHaveText("Add a case to go on");
  await g.getByRole("button", { name: "One more 320" }).click();
  await expect(g.locator("#guided-next")).toBeEnabled();
  await expect(g.locator("#guided-hint")).toHaveText("");
  await g.locator("#case-chips .x").click();
  await expect(g.locator("#guided-next")).toBeDisabled();
  await expect(g.locator("#guided-hint")).toHaveText("Add a case to go on");
  // The disabled Next does not move the step.
  await g.locator("#guided-next").click({ force: true });
  await expect(page).toHaveURL(/#guided$/);
});

test("-/+ count per kind adds and removes cases; chips carry an x; each kind has an outline picture", async ({ page }) => {
  await page.goto("#guided");
  const g = page.locator("#guided");
  for (const k of ["330", "320", "120"]) {
    await expect(g.locator(`.kind[data-kind="${k}"] svg.outline`)).toBeVisible();
    await expect(g.locator(`[data-count="${k}"]`)).toHaveText("0");
    await expect(g.getByRole("button", { name: `One less ${k}` })).toBeDisabled();
  }
  await g.getByRole("button", { name: "One more 330" }).click();
  await g.getByRole("button", { name: "One more 320" }).click();
  await g.getByRole("button", { name: "One more 320" }).click();
  await g.getByRole("button", { name: "One more 120" }).click();
  await expect(g.locator('[data-count="320"]')).toHaveText("2");
  await expect(g.locator("#case-chips .chip span")).toHaveText(["330 #1", "320 #1", "320 #2", "120 #1"]);
  await expect(g.locator("#guided-summary")).toHaveText("Autosaved · 4 cases · 0 bins");
  expect(await kinds(page)).toEqual(["330", "320", "320", "120"]);
  // "-" takes the newest of that kind off.
  await g.getByRole("button", { name: "One less 320" }).click();
  await expect(g.locator("#case-chips .chip span")).toHaveText(["330 #1", "320 #1", "120 #1"]);
  // x on a chip removes that very case.
  await g.getByRole("button", { name: "Remove 320 #1" }).click();
  await expect(g.locator("#case-chips .chip span")).toHaveText(["330 #1", "120 #1"]);
  expect(await kinds(page)).toEqual(["330", "120"]);
  await expect(g.locator('[data-count="320"]')).toHaveText("0");
});

test("a 120 radio list sets its lid spot and the lid map shows it; removing the lid frees the 120", async ({ page }) => {
  await page.goto("#guided");
  const g = page.locator("#guided");
  await expect(g.locator(".lid")).toHaveCount(0); // nothing to map yet
  for (const k of ["330", "320", "120", "120"]) await g.getByRole("button", { name: `One more ${k}` }).click();
  const first = g.locator('fieldset.where >> nth=0'), second = g.locator('fieldset.where >> nth=1');
  await expect(first.locator("legend")).toHaveText("120 #1");
  await expect(first.locator("input")).toHaveCount(5); // loose + left/right on the 330 and the 320
  await expect(first.getByLabel("Loose")).toBeChecked();
  await expect(g.locator(".lid")).toHaveCount(2);
  await expect(g.locator(".lid .cd-lid text")).toHaveText(["Left spot", "Right spot", "Left spot", "Right spot"]);

  await first.getByLabel("Right spot on 330 #1").check();
  expect(await lidSpots(page, 0)).toEqual([null, await page.evaluate(() => (window as any).sortimo.store.project.cases[2].id)]);
  await expect(g.locator('.lid[data-lid] >> nth=0').locator("text")).toHaveText(["Left spot", "120 #1"]);
  await expect(g.locator('.lid >> nth=0').locator("svg")).toHaveAttribute("aria-label", /right spot 120 #1/);
  // The map for the other lid is still empty.
  await expect(g.locator('.lid >> nth=1').locator("text")).toHaveText(["Left spot", "Right spot"]);

  // A taken spot is not offered to the other 120, which can take the left one.
  await expect(second.getByLabel(/Right spot on 330 #1/)).toBeDisabled();
  await second.getByLabel("Left spot on 330 #1").check();
  await expect(g.locator('.lid >> nth=0').locator("text")).toHaveText(["120 #2", "120 #1"]);

  // Moving a 120 clears its old spot (one place at a time), loose frees it.
  await first.getByLabel("Left spot on 320 #1").check();
  await expect(g.locator('.lid >> nth=0').locator("text")).toHaveText(["120 #2", "Right spot"]);
  await expect(g.locator('.lid >> nth=1').locator("text")).toHaveText(["120 #1", "Right spot"]);
  await first.getByLabel("Loose").check();
  await expect(g.locator('.lid >> nth=1').locator("text")).toHaveText(["Left spot", "Right spot"]);

  // Removing the lid's case leaves the 120 loose.
  await first.getByLabel("Right spot on 320 #1").check();
  await g.getByRole("button", { name: "Remove 320 #1" }).click();
  await expect(g.locator("fieldset.where >> nth=0").getByLabel("Loose")).toBeChecked();
  expect(await lidSpots(page, 0)).toEqual([await page.evaluate(() => (window as any).sortimo.store.project.cases[2].id), null]);
  // The Planner (free canvas) sees the same lid spots.
  await page.locator('#mode-switch button[data-mode="free"]').click();
  await expect(page.locator("#lid select[data-lid]")).toHaveCount(2);
});

test("a 120 chosen for a lid survives a reload", async ({ page }) => {
  await page.goto("#guided");
  const g = page.locator("#guided");
  for (const k of ["320", "120"]) await g.getByRole("button", { name: `One more ${k}` }).click();
  await g.locator("fieldset.where").getByLabel("Left spot on 320 #1").check();
  await page.evaluate(() => (window as any).sortimo.store.flush());
  await page.goto("#guided");
  await page.reload();
  await expect(page.locator("#guided fieldset.where").getByLabel("Left spot on 320 #1")).toBeChecked();
});
