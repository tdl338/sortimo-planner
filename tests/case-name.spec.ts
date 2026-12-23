// T264 (A74): a case can be named, like a bin or a project. The name box in the Plan title renames it in place:
// the first click selects the whole name, Enter or leaving saves, Esc gives the old name back, an emptied box keeps
// the old name. The name shows wherever the case is labeled and is kept in the autosave, the file and the link.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

test.skip(({ isMobile }) => !!isMobile, "desktop only");

type S = { sortimo: { store: { project: { cases: { name?: string }[] } } } };
const names = (page: Page) => page.evaluate(() => (window as unknown as S).sortimo.store.project.cases.map((c) => c.name ?? null));
const box = (page: Page) => page.locator("#case-name");

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
  await page.click('[data-add-case="320"]');
  await page.click('[data-add-case="120"]');
  await page.click('#case-list [data-case]:first-child');
});

test("a new case shows its default label in the box and nothing is stored", async ({ page }) => {
  await expect(box(page)).toHaveValue("320 #1");
  await expect(page.locator("#board-title")).toContainText("T-BOXX 320");
  expect(await names(page)).toEqual([null, null]);
});

test("click selects the whole name, Enter saves, and the name shows in the case list and the title", async ({ page }) => {
  await box(page).click();
  expect(await page.evaluate(() => { const b = document.querySelector<HTMLInputElement>("#case-name")!; return [b.selectionStart, b.selectionEnd, b.value.length]; })).toEqual([0, 6, 6]);
  await page.keyboard.type("Garage");
  expect(await names(page)).toEqual([null, null]); // nothing is saved while typing
  await page.keyboard.press("Enter");
  await expect(box(page)).not.toBeFocused();
  await expect(box(page)).toHaveValue("Garage");
  expect(await names(page)).toEqual(["Garage", null]);
  await expect(page.locator('#case-list [data-case]').first()).toContainText("Garage");
  await expect(page.locator("#board-title")).toContainText("T-BOXX 320"); // the model name stays next to it
  await expect(page.locator('#case-list [data-case]').nth(1)).toContainText("120 #1");
});

test("leaving the box saves; Esc restores; an emptied box keeps the old name; typing the default clears the name", async ({ page }) => {
  await box(page).click();
  await page.keyboard.type("Shop");
  await page.locator(".cases > h3").first().click(); // leave the box
  expect(await names(page)).toEqual(["Shop", null]);

  await box(page).click();
  await page.keyboard.type("Nope");
  await page.keyboard.press("Escape");
  await expect(box(page)).toHaveValue("Shop");
  expect(await names(page)).toEqual(["Shop", null]);

  await box(page).click();
  await page.keyboard.press("Backspace"); // the whole name was selected: the box is empty
  await page.keyboard.press("Enter");
  await expect(box(page)).toHaveValue("Shop");
  expect(await names(page)).toEqual(["Shop", null]);

  await box(page).click();
  await page.keyboard.type("320 #1");
  await page.keyboard.press("Enter");
  expect(await names(page)).toEqual([null, null]);
  await expect(box(page)).toHaveValue("320 #1");
});

test("80 characters at most", async ({ page }) => {
  await box(page).click();
  await page.keyboard.type("x".repeat(90));
  await page.keyboard.press("Enter");
  expect((await names(page))[0]).toHaveLength(80);
});

test("the name is kept on reload and in the saved file", async ({ page }) => {
  await box(page).click();
  await page.keyboard.type("Kitchen");
  await page.keyboard.press("Enter");
  await reloadFresh(page);
  await expect(box(page)).toHaveValue("Kitchen");
  // The saved file carries it (the share link is covered by tests/unit/codec.test.ts).
  const [dl] = await Promise.all([page.waitForEvent("download"), page.evaluate(() => (document.querySelector("#project-save") as HTMLElement | null)?.click())]);
  const text = await (await import("node:fs/promises")).readFile((await dl.path())!, "utf8");
  expect(JSON.parse(text).cases[0].name).toBe("Kitchen");
});

test("the name shows in Export, Assembly and the Guided cases step", async ({ page }) => {
  await box(page).click();
  await page.keyboard.type("Garage");
  await page.keyboard.press("Enter");
  await page.evaluate(() => {
    const s = (window as unknown as { sortimo: { store: { update: (f: (p: any) => void) => void }; DEFAULT_BIN: object } }).sortimo; // eslint-disable-line @typescript-eslint/no-explicit-any
    s.store.update((pr) => { pr.cases[0].placements = [{ bin: { spec: { ...s.DEFAULT_BIN, footprintX: 1, footprintY: 1 }, name: "Box" }, x: 0.5, y: 0, rot: 0 }]; });
  });
  await goHash(page, "./#export");
  await expect(page.locator(".case-group").first()).toContainText("Garage");
  await expect(page.locator(".case-group").first()).toContainText("T-BOXX 320");
  await goHash(page, "./#preview");
  await expect(page.locator("#p3-stacks")).toContainText("Garage");
  await expect(page.locator("#p3-stacks")).not.toContainText("T-BOXX 320 #1");
  await goHash(page, "./#guided");
  await expect(page.locator("#case-chips")).toContainText("Garage");
  await expect(page.locator("#case-chips")).not.toContainText("320 #1");
});
