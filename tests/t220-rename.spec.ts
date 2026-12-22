// T220: renaming the project in the header (specs/a60-rename-bug.md, rows 1-5). Desktop only (A53).
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

type W = { sortimo: { store: { project: { name: string }; update: (f: (p: { name: string }) => void) => void } } };
const box = (page: Page) => page.locator("#project-name");
const stored = (page: Page) => page.evaluate(() => (window as unknown as W).sortimo.store.project.name);
const setName = (page: Page, name: string) =>
  page.evaluate((n) => (window as unknown as W).sortimo.store.update((p) => { p.name = n; }), name);
const selection = (page: Page) => box(page).evaluate((i: HTMLInputElement) => [i.selectionStart, i.selectionEnd]);

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(box(page)).toHaveValue("Untitled");
});

test("1: a click selects the whole name, so typing replaces it", async ({ page }) => {
  await box(page).click(); // the middle of the name
  expect(await selection(page)).toEqual([0, "Untitled".length]);
  await page.keyboard.type("Van");
  await page.keyboard.press("Tab");
  await expect(box(page)).toHaveValue("Van");
  expect(await stored(page)).toBe("Van");
});

test("1: a second click places the cursor", async ({ page }) => {
  await box(page).click();
  const { height } = (await box(page).boundingBox())!;
  await box(page).click({ position: { x: 5, y: height / 2 } }); // left of the first letter
  await page.keyboard.type("X");
  await expect(box(page)).toHaveValue("XUntitled");
});

test("1: focus coming back to a half-typed name does not reselect it", async ({ page }) => {
  await box(page).click();
  await page.keyboard.type("Van");
  await box(page).dispatchEvent("focus"); // as when the window is focused again
  await page.keyboard.type(" two");
  await expect(box(page)).toHaveValue("Van two");
});

test("2: Esc restores the name and leaves the box", async ({ page }) => {
  await setName(page, "Van");
  await box(page).click();
  await box(page).press("ControlOrMeta+a");
  await page.keyboard.type("Oops");
  await page.keyboard.press("Escape");
  await expect(box(page)).not.toBeFocused();
  await expect(box(page)).toHaveValue("Van");
  await page.locator("#project-cases").click();
  expect(await stored(page)).toBe("Van");
});

test("3: Enter saves and leaves the box", async ({ page }) => {
  await box(page).fill("Van");
  await box(page).press("Enter");
  await expect(box(page)).not.toBeFocused();
  await expect(box(page)).toHaveValue("Van");
  expect(await stored(page)).toBe("Van");
});

for (const [what, typed] of [["clearing", ""], ["blanking", "   "]] as const)
for (const old of ["Untitled", "Van"])
test(`4: ${what} the name "${old}" gives it back`, async ({ page }) => {
  await setName(page, old);
  await box(page).fill(typed);
  await box(page).press("Tab");
  await expect(box(page)).toHaveValue(old);
  expect(await stored(page)).toBe(old);
});

test("4: the box shows the name as stored, without outer spaces", async ({ page }) => {
  await setName(page, "Van");
  await box(page).fill("  Van ");
  await box(page).press("Tab");
  await expect(box(page)).toHaveValue("Van");
});

test("5: a name still being typed survives a reload", async ({ page }) => {
  await box(page).click();
  await box(page).press("ControlOrMeta+a");
  await page.keyboard.type("Van right");
  await reloadFresh(page);
  await expect(box(page)).toHaveValue("Van right");
});
