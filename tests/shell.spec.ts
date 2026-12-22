// J-03: the app shell as on the frames: tabs Plan / Workshop / Assembly / Export, a project switcher
// ("name ▾ · n cases"), "Library · n" and Share link in the top bar; About and How it works in the footer.
import { test, expect } from "./base";
import { reloadFresh, goHash, showLibrary, addTypes, placeType } from "./reload";

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("tabs, Library · n, project switcher and footer links", async ({ page }) => {
  page.on("dialog", (d) => void d.accept());
  await expect(page.locator("#tabs button")).toHaveText(["Plan", "Workshop", "Assembly", "Export"]);
  await expect(page.locator('#tabs button[data-tab="planner"]')).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".topbar").getByRole("button", { name: "Share link" })).toBeVisible();

  // A case and a bin: the switcher counts cases, the Library button counts bins.
  await expect(page.locator("#project-cases")).toHaveText("· 0 cases");
  await expect(page.locator("#lib-btn")).toHaveText("Library · 0");
  await page.fill("#project-name", "Service van");
  await page.press("#project-name", "Enter");
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "1");
  await page.click("#quick-add button");
  await expect(page.locator("#project-cases")).toHaveText("· 1 case");
  await expect(page.locator("#lib-btn")).toHaveText("Library · 0"); // O-03: that bin is loose; the button counts types
  await addTypes(page, [[2, 1]]);
  await expect(page.locator("#lib-btn")).toHaveText("Library · 1");

  // Library · n from another tab opens the Plan with its library search focused.
  await page.click('#tabs button[data-tab="export"]');
  await page.click("#lib-btn");
  await expect(page.locator('#tabs button[data-tab="planner"]')).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#lib-search")).toBeFocused();

  // The projects panel: the list, New, Open file, Save file and the note; Escape closes it.
  const pop = page.locator("#project-pop");
  await expect(pop).toBeHidden();
  await page.click("#project-menu");
  await expect(pop.locator(".proj-actions button")).toHaveText(["New project", "Open file…", "Save file"]);
  await expect(pop.locator("#project-list li")).toHaveCount(1);
  await expect(pop).toContainText("Projects are kept in this browser only. Save a file for a backup.");
  await expect(page.locator("#project-menu")).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(pop).toBeHidden();

  // New adds a project; the panel switches back to the first one, and switching keeps both.
  await page.click("#project-menu");
  await page.click("#project-new");
  await goHash(page, "./#planner");
  await expect(page.locator("#project-name")).toHaveValue("Untitled");
  await expect(page.locator("#project-cases")).toHaveText("· 0 cases");
  await page.click("#project-menu");
  await pop.locator('[data-act="open"]', { hasText: "Service van" }).click();
  await expect(page.locator("#project-name")).toHaveValue("Service van");
  await expect(page.locator("#project-cases")).toHaveText("· 1 case");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  // A click outside closes the menu.
  await page.click("#project-menu");
  await expect(pop).toBeVisible();
  await page.locator("#view").click({ position: { x: 5, y: 5 } });
  await expect(pop).toBeHidden();

  // About and How it works are footer links beside the not-affiliated line.
  const foot = page.locator(".site-footer");
  await expect(foot).toContainText("Not affiliated with, endorsed by or sponsored by Sortimo");
  await foot.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator("#view")).toContainText("BSD-2-Clause");
  await foot.getByRole("link", { name: "How it works" }).click();
  await expect(page.locator("#howto-page h2")).toHaveText("How it works");
});

test("T94: the library drawer has Library · n bins and closes; the Library button opens it again", async ({ page }) => {
  await page.click('[data-add-case="320"]');
  await addTypes(page, [[2, 1]]); // O-03: the library holds saved types
  await placeType(page, "2x1");
  await showLibrary(page); // K-04: the new bin is selected, so the right rail shows it until the library is asked for
  const drawer = page.locator("#lib-drawer");
  await expect(drawer.locator("#lib-title")).toHaveText("Library · 1 saved bin"); // O-06: counts types
  await expect(drawer.getByRole("button", { name: "New bin in Workshop" })).toBeVisible();
  await drawer.getByRole("button", { name: "Close library" }).click();
  await expect(drawer).toBeHidden();
  await expect(page.locator("#lib-btn")).toBeFocused();
  // Closed stays closed across tabs, until the button opens it.
  await page.click('#tabs button[data-tab="export"]');
  await page.click('#tabs button[data-tab="planner"]');
  await expect(page.locator("#lib-drawer")).toBeHidden();
  await page.click("#lib-btn");
  await expect(page.locator("#lib-drawer")).toBeVisible();
  await expect(page.locator("#lib-search")).toBeFocused();
});
