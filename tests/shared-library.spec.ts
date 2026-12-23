// A60 §3: one library of saved bins for every project, the "Used in" filter, and what says who else uses a bin.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, addTypes, placeType } from "./reload";

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

const row = (page: Page, name: string) => page.locator("#project-list li").filter({ has: page.locator(".proj-name", { hasText: new RegExp(`^${name}$`) }) });
const openPanel = async (page: Page) => { if (!(await page.locator("#project-pop").isVisible())) await page.click("#project-menu"); };
const rename = async (page: Page, to: string) => { await page.fill("#project-name", to); await page.press("#project-name", "Enter"); };
const openRow = async (page: Page, name: string) => {
  await openPanel(page);
  await row(page, name).locator('[data-act="open"]').click();
  await expect(page.locator("#project-name")).toHaveValue(name);
};
/** A case with one linked bin of the library. */
async function linkedBin(page: Page, id: string) {
  await page.click('[data-add-case="320"]');
  await placeType(page, id);
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
}
/** "Service van" places 2 × 1; then a second project, "Kitchen drawers", on the free canvas. */
async function twoProjects(page: Page) {
  await addTypes(page, [[2, 1]]);
  await linkedBin(page, "2x1");
  await rename(page, "Service van");
  await openPanel(page);
  await page.click("#project-new");
  await page.click("#onb-free");
  await rename(page, "Kitchen drawers");
}
/** The saved bins a list shows, by id. */
const listed = (page: Page, list: string) => page.locator(`${list} li.lib-card:visible`).evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.bin).sort());
const libraryButton = async (page: Page) => { if (!(await page.locator("#lib-drawer").isVisible())) await page.click("#lib-btn"); };

test("saved bins are in every project, Used in narrows both lists, and a bin placed anywhere can't be deleted", async ({ page }) => {
  page.on("dialog", (d) => void d.accept());
  await twoProjects(page);
  await addTypes(page, [[1, 1], [3, 1]]);
  await linkedBin(page, "1x1");
  await libraryButton(page);

  await expect(page.locator("#lib-title")).toHaveText("Library · 3 saved bins");
  await expect(page.locator("#lib-used option")).toHaveText(["All bins", "This project", "Service van", "Not used"]);
  // T237: "Used in" and its select share one row in the Plan drawer, as in the Workshop (`.planner label` is a column).
  const lab = await page.locator("label.used-in").boundingBox(), sel = await page.locator("#lib-used").boundingBox();
  expect(sel!.x).toBeGreaterThan(lab!.x + 30);
  expect(lab!.height).toBeLessThan(sel!.height + 8);
  expect(await listed(page, "#lib-list")).toEqual(["1x1", "2x1", "3x1"]);
  await expect(page.locator('#lib-list [data-del-bin="2x1"]')).toHaveCount(0); // placed in Service van
  await expect(page.locator('#lib-list [data-del-bin="1x1"]')).toHaveCount(0); // placed here
  await expect(page.locator('#lib-list [data-del-bin="3x1"]')).toHaveCount(1);

  await page.selectOption("#lib-used", { label: "This project" });
  expect(await listed(page, "#lib-list")).toEqual(["1x1"]);
  await page.selectOption("#lib-used", { label: "Service van" });
  expect(await listed(page, "#lib-list")).toEqual(["2x1"]);
  await page.selectOption("#lib-used", { label: "Not used" });
  expect(await listed(page, "#lib-list")).toEqual(["3x1"]);
  // With the search: both narrow.
  await page.fill("#lib-search", "1x");
  expect(await listed(page, "#lib-list")).toEqual([]);
  await page.fill("#lib-search", "3x");
  expect(await listed(page, "#lib-list")).toEqual(["3x1"]);
  await page.fill("#lib-search", "");
  await page.click('#lib-list [data-del-bin="3x1"]');
  await expect(page.locator("#lib-list .lib-empty")).toHaveText("Every saved bin is used in a project.");
  await expect(page.locator("#lib-title")).toHaveText("Library · 2 saved bins");

  // The Workshop's list has the same filter.
  await page.selectOption("#lib-used", { label: "Service van" });
  await goHash(page, "./#workshop");
  await expect(page.locator("#ws-used option:checked")).toHaveText("Service van");
  expect(await listed(page, "#ws-lib-list")).toEqual(["2x1"]);
  await page.selectOption("#ws-used", { label: "This project" });
  expect(await listed(page, "#ws-lib-list")).toEqual(["1x1"]);
  await page.selectOption("#ws-used", { label: "Service van" });

  // The chosen project is deleted: back to all bins, and its bin can go now.
  await openPanel(page);
  await row(page, "Service van").locator('[data-act="delete"]').click();
  await expect(page.locator("#ws-used option:checked")).toHaveText("All bins");
  expect(await listed(page, "#ws-lib-list")).toEqual(["1x1", "2x1"]);
  await goHash(page, "./#planner");
  await libraryButton(page);
  await expect(page.locator('#lib-list [data-del-bin="2x1"]')).toHaveCount(1);

  // Not stored: a reload shows all bins.
  await page.selectOption("#lib-used", { label: "This project" });
  await reloadFresh(page);
  await libraryButton(page);
  await expect(page.locator("#lib-used option:checked")).toHaveText("All bins");

  // A project that places no saved bin says so.
  await openPanel(page);
  await page.click("#project-new");
  await page.click("#onb-free");
  await libraryButton(page);
  await page.selectOption("#lib-used", { label: "This project" });
  await expect(page.locator("#lib-list .lib-empty")).toHaveText("This project uses no saved bins yet.");
});

test("a new version leaves the other project on its version, and the notes name the other projects' use", async ({ page }) => {
  await twoProjects(page);
  await linkedBin(page, "2x1");
  await expect(page.locator("#sel-type-note")).toHaveText("Changes the saved bin and its 1 linked bin, also in 1 other project.");
  await placeType(page, "2x1");
  await expect(page.locator("#grid g.bin")).toHaveCount(2);

  await page.click("#edit");
  await page.locator('[aria-label="Height"] label', { hasText: "H95" }).click();
  await page.click("#save-open");
  await page.click("#sv-go");
  await expect(page.locator("#upd-dialog")).toBeVisible();
  await expect(page.locator("#upd-text")).toContainText("Also used in 1 other project; it keeps its version.");
  await page.click("#upd-no");

  await goHash(page, "./#planner");
  await openRow(page, "Service van");
  await page.locator("#grid g.bin").first().click();
  await expect(page.locator("#ver-chip")).toHaveText("linked · v1 · v2 available");
  await expect(page.locator("#upd")).toHaveText("Update to v2");
});
