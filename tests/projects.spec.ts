// A60: several projects with one library of saved bins (spec a60-projects.md §7, and Q70-Q72).
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, addTypes, placeType } from "./reload";

/* eslint-disable @typescript-eslint/no-explicit-any */
type W = { sortimo: { store: { update: (f: (p: any) => void) => void } } };

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

/** A case with one linked 2 × 1 bin from the library. */
async function linkedBin(page: Page) {
  await addTypes(page, [[2, 1]]);
  await page.click('[data-add-case="320"]');
  await placeType(page, "2x1");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
}

/** Changes v1 of the saved bin from outside the view under test, as "Update v1" on the Plan does. */
const setHeight = (page: Page, mm: number) => page.evaluate((h) => (window as unknown as W).sortimo.store.update((p) => { p.library[0].versions[0].bin.spec.height = h; }), mm);

test("the Workshop and guided step 3 follow a saved bin changed elsewhere, and keep only what was edited there", async ({ page }) => {
  await linkedBin(page);
  await goHash(page, "./#workshop");
  await page.click('#ws-lib-list li[data-bin="2x1"]');
  await expect(page.locator("#lib-state")).toHaveText("Same as v1.");

  // Nothing edited: the form takes the new height instead of calling its old one a change.
  await goHash(page, "./#planner");
  await setHeight(page, 45);
  await goHash(page, "./#workshop");
  await expect(page.locator("#ws-chip")).toContainText("45 mm");
  await expect(page.locator("#lib-state")).toHaveText("Same as v1.");

  // Guided step 3: an untouched draft follows too, so Next has nothing to ask about.
  await goHash(page, "./#guided/bins");
  await expect(page.locator(".gb-bin figcaption")).toContainText("45 mm");
  await goHash(page, "./#planner");
  await setHeight(page, 50);
  await goHash(page, "./#guided/bins");
  await expect(page.locator(".gb-bin figcaption")).toContainText("50 mm");
  await page.click("#guided-next");
  await expect(page).toHaveURL(/#guided\/export$/);
  await expect(page.locator("#gl-save")).toHaveCount(0);
});

const rows = (page: Page) => page.locator("#project-list li");
const row = (page: Page, name: string) => rows(page).filter({ has: page.locator(".proj-name", { hasText: new RegExp(`^${name}$`) }) });
const openPanel = async (page: Page) => { if (!(await page.locator("#project-pop").isVisible())) await page.click("#project-menu"); };
const rename = async (page: Page, to: string) => { await page.fill("#project-name", to); await page.press("#project-name", "Enter"); };
/** A new project: the start screen, then the free canvas. It is stored from its first change. */
async function newProject(page: Page) {
  await openPanel(page);
  await page.click("#project-new");
  await expect(page.locator("#onboarding")).toBeVisible();
  await page.click("#onb-free");
  await expect(page.locator("#project-name")).toHaveValue(/^Untitled/);
}

test("the panel lists projects: open, new, duplicate, delete, and switching keeps each one's edits", async ({ page }) => {
  const asked: string[] = [];
  page.on("dialog", (d) => { asked.push(d.message()); void d.accept(); });
  await rename(page, "Service van");
  await page.click('[data-add-case="320"]');
  await newProject(page);
  // New copies the print bed and leaves no trace until something changes.
  await openPanel(page);
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).first()).toContainText("Untitled");
  await expect(rows(page).first()).toContainText("0 cases · new");
  await page.keyboard.press("Escape");
  await expect(page.locator("#project-pop")).toBeHidden();
  await expect(page.locator("#project-menu")).toBeFocused();

  // Edit, switch at once (before the 300 ms autosave), switch back: the edit is there.
  await rename(page, "Kitchen drawers");
  await page.click('[data-add-case="120"]');
  await openPanel(page);
  await row(page, "Service van").locator('[data-act="open"]').click();
  await expect(page.locator("#project-pop")).toBeHidden();
  await expect(page).toHaveURL(/#planner$/);
  await expect(page.locator("#project-name")).toHaveValue("Service van");
  await expect(page.locator("#project-cases")).toHaveText("· 1 case");
  await openPanel(page);
  await expect(row(page, "Service van").locator('[data-act="open"]')).toHaveAttribute("aria-current", "true");
  await row(page, "Kitchen drawers").locator('[data-act="open"]').click();
  await expect(page.locator("#project-cases")).toHaveText("· 1 case");
  await expect(page.locator("#project-name")).toHaveValue("Kitchen drawers");
  expect(asked).toEqual([]);

  // Duplicate: "Name copy", stored and opened.
  await openPanel(page);
  await row(page, "Service van").locator('[data-act="duplicate"]').click();
  await expect(page.locator("#project-name")).toHaveValue("Service van copy");
  await openPanel(page);
  await expect(rows(page)).toHaveCount(3);

  // Delete another project: the panel stays; delete the open one: the newest other opens.
  await row(page, "Service van").locator('[data-act="delete"]').click();
  expect(asked.at(-1)).toBe('Delete "Service van" (1 case)? This can\'t be undone. Saved bins stay in the library.');
  await expect(rows(page)).toHaveCount(2);
  await row(page, "Service van copy").locator('[data-act="delete"]').click();
  await expect(page.locator("#project-name")).toHaveValue("Kitchen drawers");
  await openPanel(page);
  await expect(rows(page)).toHaveCount(1);
  // The last one: a new Untitled on the start screen; after a reload the deleted ones stay deleted.
  await row(page, "Kitchen drawers").locator('[data-act="delete"]').click();
  await expect(page.locator("#onboarding")).toBeVisible();
  await reloadFresh(page);
  await goHash(page, "./#planner");
  await openPanel(page);
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText("0 cases · new");
});

test("rename rules in the header and the list; the tabs don't move while a name is typed", async ({ page }) => {
  await rename(page, "Van");
  await newProject(page);
  await rename(page, "Kitchen");

  // Header: the whole name is selected, Enter saves and leaves, Esc restores, an emptied name keeps the old one.
  const name = page.locator("#project-name");
  await name.click();
  await page.keyboard.type("Workshop wall");
  await page.keyboard.press("Enter");
  await expect(name).not.toBeFocused();
  await expect(name).toHaveValue("Workshop wall");
  await name.click();
  await page.keyboard.type("Oops");
  await page.keyboard.press("Escape");
  await expect(name).toHaveValue("Workshop wall");
  await name.fill("");
  await page.keyboard.press("Tab");
  await expect(name).toHaveValue("Workshop wall");

  // List rows: the same rules, and renaming doesn't open the project.
  await openPanel(page);
  await row(page, "Van").locator('[data-act="rename"]').click();
  const box = page.locator("#project-list .proj-rename");
  await expect(box).toBeFocused();
  await page.keyboard.type("Service van");
  await page.keyboard.press("Enter");
  await expect(row(page, "Service van")).toHaveCount(1);
  await expect(name).toHaveValue("Workshop wall");
  await row(page, "Service van").locator('[data-act="rename"]').click();
  await page.keyboard.type("Oops");
  await page.keyboard.press("Escape");
  await expect(page.locator("#project-pop")).toBeVisible(); // Esc gave back the name and kept the panel open
  await expect(row(page, "Service van")).toHaveCount(1);
  await row(page, "Service van").locator('[data-act="rename"]').click();
  await box.fill("");
  await page.keyboard.press("Enter");
  await expect(row(page, "Service van")).toHaveCount(1);
  // Leaving the box saves, and the click that left it still acts.
  await row(page, "Service van").locator('[data-act="rename"]').click();
  await page.keyboard.type("Van 2");
  await row(page, "Workshop wall").locator('[data-act="rename"]').click();
  await expect(row(page, "Van 2")).toHaveCount(1);
  await expect(box).toBeFocused();
  // A name typed but not left is saved by a reload: a row's and the header's.
  await page.keyboard.type("Wall");
  await reloadFresh(page);
  await expect(name).toHaveValue("Wall");
  await name.click();
  await page.keyboard.type("Wall 2");
  await reloadFresh(page);
  await expect(name).toHaveValue("Wall 2");
  await openPanel(page);
  await expect(row(page, "Van 2")).toHaveCount(1);
  await page.keyboard.press("Escape");

  for (const width of [1000, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const x = async () => (await page.locator('#tabs button[data-tab="planner"]').boundingBox())!.x;
    const before = await x();
    for (const typed of ["", "A", "A very long project name that would not fit in any header box"]) {
      await name.fill(typed);
      expect(await x(), `${width}px, "${typed}"`).toBe(before);
    }
    await name.press("Escape");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await openPanel(page);
  await page.screenshot({ path: "test-results/projects-panel.png" });
});
