// A60 Q72: renaming or recoloring a saved bin that another project uses, or overwriting a version it places, asks:
// this project only (its own copy) or everywhere. And the two-tab and switching cases that could lose such a change.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, addTypes, placeType, storedProject } from "./reload";

const fixtures = JSON.parse(readFileSync(fileURLToPath(new URL("./unit/fixtures/share-links.json", import.meta.url)), "utf8")) as Record<string, { code: string }>;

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
const newProject = async (page: Page, name: string) => {
  await openPanel(page);
  await page.click("#project-new");
  await page.click("#onb-free");
  await rename(page, name);
  await page.click('[data-add-case="320"]');
};
/** "Service van" places 2 × 1; then "Kitchen drawers", open, which places it too when `both`. */
async function twoProjects(page: Page, both = true) {
  await addTypes(page, [[2, 1]]);
  await page.click('[data-add-case="320"]');
  await placeType(page, "2x1");
  await rename(page, "Service van");
  await newProject(page, "Kitchen drawers");
  if (both) await placeType(page, "2x1");
}
type StoredBin = { id: string; versions: { n: number; bin: { name: string; tint?: string; spec: { footprintX: number; height: string | number } } }[] };
/** The saved bins as stored, by the latest version's name. */
const savedBins = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("sortimo-planner/b/")).map((k) => JSON.parse(localStorage.getItem(k)!) as StoredBin));
const names = async (page: Page) => (await savedBins(page)).map((b) => b.versions.at(-1)!.bin.name).sort();
const selectFirst = (page: Page) => page.locator("#grid g.bin").first().click();
const ask = (page: Page) => page.locator("#scope-ask");
const typeName = async (page: Page, to: string) => { await page.fill("#sel-name", to); await page.press("#sel-name", "Enter"); };
const hereOnly = (page: Page) => ask(page).locator('[data-scope="here"]').click();
const everywhere = (page: Page) => ask(page).locator('[data-scope="all"]').click();
/** The Workshop's Save…, then the choice (a new version or a rename when `mode` is left out). */
async function save(page: Page, mode?: "update") {
  await page.click("#save-open");
  if (mode) await page.click("#sv-upd-card");
  await page.click("#sv-go");
}
const height = (page: Page, h: "H63" | "H95") => page.locator('[aria-label="Height"] label', { hasText: h }).click();

test("renaming a shared bin on the Plan asks; Cancel and Esc keep it, This project only copies it", async ({ page }) => {
  await twoProjects(page);
  await typeName(page, "Screws");
  await expect(ask(page)).toBeVisible();
  await expect(ask(page)).toContainText("2x1 is also used in Service van.");
  await page.waitForTimeout(200); // the Enter that committed the name doesn't answer
  await expect(ask(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(ask(page)).toBeHidden();
  await expect(page.locator("#sel-name")).toHaveValue("2x1");
  await typeName(page, "Screws");
  await ask(page).getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("#sel-name")).toHaveValue("2x1");
  await expect.poll(() => names(page)).toEqual(["2x1"]);

  await typeName(page, "Screws");
  await hereOnly(page);
  await expect(page.locator("#sel-name")).toHaveValue("Screws");
  await expect.poll(() => names(page)).toEqual(["2x1", "Screws"]);
  // The copy is only this project's: changing it again asks nothing.
  await typeName(page, "Nails");
  await expect(page.locator("#sel-name")).toHaveValue("Nails");
  await expect(ask(page)).toBeHidden();
  await openRow(page, "Service van");
  await selectFirst(page);
  await expect(page.locator("#sel-name")).toHaveValue("2x1");
});

test("recoloring a shared bin asks once the color is picked: everywhere, or a copy named apart", async ({ page }) => {
  await twoProjects(page);
  const before = (await savedBins(page))[0]!.versions[0]!.bin.tint;
  const swatch = page.locator("#sel [data-tint]:not(.on)").first(), tint = (await swatch.getAttribute("data-tint"))!;
  await swatch.click();
  await expect(ask(page)).toContainText("Service van");
  await everywhere(page);
  await expect.poll(async () => (await savedBins(page)).map((b) => b.versions[0]!.bin.tint)).toEqual([tint]);
  expect(tint).not.toBe(before);

  // The color picker: nothing changes while picking.
  const picker = page.locator("#tint-custom");
  await picker.evaluate((i: HTMLInputElement) => { i.value = "#ff0000"; i.dispatchEvent(new Event("input", { bubbles: true })); });
  await expect(ask(page)).toBeHidden();
  await picker.evaluate((i: HTMLInputElement) => i.dispatchEvent(new Event("change", { bubbles: true })));
  await expect(ask(page)).toContainText("2x1 (2)");
  await hereOnly(page);
  await expect(page.locator("#sel-name")).toHaveValue("2x1 (2)");
  await expect.poll(async () => (await savedBins(page)).map((b) => `${b.versions[0]!.bin.name} ${b.versions[0]!.bin.tint}`).sort()).toEqual([`2x1 ${tint}`, "2x1 (2) #ff0000"].sort());
});

test("no question when no other project uses the bin", async ({ page }) => {
  await twoProjects(page, false);
  await openRow(page, "Service van");
  await selectFirst(page);
  await typeName(page, "Screws");
  await expect(page.locator("#sel-name")).toHaveValue("Screws");
  await expect(ask(page)).toBeHidden();
  await expect.poll(() => names(page)).toEqual(["Screws"]);
});

test("Workshop: a rename asks, a new version doesn't, and Update vN asks for a version another project places", async ({ page }) => {
  await twoProjects(page, false);
  // Kitchen drawers makes v2 from the library, then places it: Service van stays on v1.
  await goHash(page, "./#workshop");
  await page.click('#ws-lib-list li[data-bin="2x1"]');
  await height(page, "H95");
  await save(page);
  await expect(ask(page)).toBeHidden();
  await goHash(page, "./#planner");
  await page.click('[data-add-case="330"]'); // H95
  await placeType(page, "2x1");
  await expect(page.locator("#ver-chip")).toHaveText("linked · v2");

  // A rename alone (no new version) asks; Cancel saves nothing.
  await page.click("#edit");
  await page.fill("#bin-name", "Bolts");
  await save(page);
  await expect(ask(page)).toContainText("Rename 2x1");
  await ask(page).getByRole("button", { name: "Cancel" }).click();
  await expect.poll(() => names(page)).toEqual(["2x1"]);
  await page.fill("#bin-name", "2x1");

  // Overwriting v2, which only this project places: no question.
  await height(page, "H63");
  await save(page, "update");
  await expect(page.locator("#lib-state")).toHaveText("Same as v2.");
  await expect(ask(page)).toBeHidden();

  // With a new name it reaches Service van's v1 too.
  await height(page, "H95");
  await page.fill("#bin-name", "Screws");
  await save(page, "update");
  await expect(ask(page)).toContainText("Update v2 of 2x1");
  await expect(ask(page)).toContainText("Service van");
  await hereOnly(page);
  await expect(page.locator("#bin-name")).toHaveValue("Screws");
  await expect.poll(() => names(page)).toEqual(["2x1", "Screws"]);
  // The form goes on with the copy: the next save asks nothing and leaves the original.
  await height(page, "H63");
  await save(page);
  await expect(ask(page)).toBeHidden();
  await expect.poll(async () => (await savedBins(page)).map((b) => `${b.versions.at(-1)!.bin.name} v${b.versions.at(-1)!.n}`).sort()).toEqual(["2x1 v2", "Screws v3"]);
  // The bin placed here is the copy now.
  await goHash(page, "./#planner");
  await selectFirst(page);
  await expect(page.locator("#sel-name")).toHaveValue("Screws");
  await expect(page.locator("#ver-chip")).toHaveText("linked · v3");

  await openRow(page, "Service van");
  await selectFirst(page);
  await expect(page.locator("#sel-name")).toHaveValue("2x1");
});

test("Workshop: Update vN asks when another project places that version, also without a rename", async ({ page }) => {
  await twoProjects(page);
  await goHash(page, "./#workshop");
  await page.click('#ws-lib-list li[data-bin="2x1"]');
  await page.click('[aria-label="Across (cells) plus"]');
  await save(page, "update");
  await expect(ask(page)).toContainText("Update v1 of 2x1");
  await hereOnly(page);
  await expect(page.locator("#bin-name")).toHaveValue("2x1 (2)");
  await expect.poll(async () => (await savedBins(page)).map((b) => `${b.versions[0]!.bin.name} ${b.versions[0]!.bin.spec.footprintX}`).sort()).toEqual(["2x1 (2) 2.5", "2x1 2"].sort());
});

test("Update vN from a resize on the Plan asks; Undo takes this project's copy away again", async ({ page }) => {
  await twoProjects(page);
  await page.click('#sel-size [data-sz="x"][data-d="1"]');
  await page.click("#gl-ch-update");
  await expect(ask(page)).toContainText("Update v1 of 2x1");
  await hereOnly(page);
  await expect(page.locator("#undo-bar")).toContainText('this project now uses its own copy, "2x1 (2)"');
  await expect.poll(async () => (await savedBins(page)).map((b) => `${b.versions[0]!.bin.name} ${b.versions[0]!.bin.spec.footprintX}`).sort()).toEqual(["2x1 (2) 3", "2x1 2"]);
  await page.click("#bar-undo");
  await expect.poll(() => names(page)).toEqual(["2x1"]);
  await selectFirst(page);
  await expect(page.locator("#ver-chip")).toHaveText("linked · v1");
  await expect(page.locator("#sel-name")).toHaveValue("2x1");
});

test("a share link arriving while a shared bin's name is typed waits for the answer", async ({ page }) => {
  await twoProjects(page);
  await page.fill("#sel-name", "Bolts"); // not committed yet
  await goHash(page, `./#p=${fixtures.VAN!.code}`);
  await expect(ask(page)).toBeVisible();
  await expect(page.locator("#project-msg")).toContainText("to your projects");
  await expect(page.locator("#project-name")).toHaveValue("Kitchen drawers");
  await everywhere(page);
  await expect(page.locator("#sel-name")).toHaveValue("Bolts");
  await openRow(page, "Service van");
  await selectFirst(page);
  await expect(page.locator("#sel-name")).toHaveValue("Bolts");
});

test("another tab's save doesn't wipe a bin name being typed", async ({ page, context }) => {
  await twoProjects(page);
  await expect.poll(async () => (await storedProject(page))?.cases[0]?.placements.length).toBe(1);
  const other = await context.newPage(); // opens Kitchen drawers too; it goes to Service van
  await other.goto("./#planner");
  await openRow(other, "Service van");
  await selectFirst(page);
  await page.fill("#sel-name", "Screws"); // not committed yet
  await other.evaluate(() => {
    const { store } = (window as unknown as { sortimo: { store: { update: (f: (p: { name: string }) => void) => void; flush: () => void } } }).sortimo;
    store.update((p) => { p.name = "Vans"; });
    store.flush();
  });
  await page.waitForTimeout(500); // for the storage event; looking at the panel would leave the box
  await expect(page.locator("#sel-name")).toHaveValue("Screws");
  await page.press("#sel-name", "Enter");
  await expect(ask(page)).toContainText("Vans");
  await everywhere(page);
  await expect.poll(() => names(page)).toEqual(["Screws"]);
});

test("guided step 3: Update v1 asks, and This project only moves the step to the copy", async ({ page }) => {
  await twoProjects(page, false);
  await page.click('[data-add-case="330"]'); // H95
  await placeType(page, "2x1");
  await goHash(page, "./#guided/bins");
  await page.locator(".step-bins .seg label", { hasText: "H95" }).click();
  await page.click("#guided-next");
  await page.click("#gl-ch-update");
  await expect(ask(page)).toContainText("Update v1 of 2x1");
  await hereOnly(page);
  await expect.poll(async () => (await savedBins(page)).map((b) => `${b.versions[0]!.bin.name} ${b.versions[0]!.bin.spec.height}`).sort()).toEqual(["2x1 (2) H95", "2x1 H63"].sort());
  await goHash(page, "./#planner");
  await selectFirst(page);
  await expect(page.locator("#sel-name")).toHaveValue("2x1 (2)");
});

test("a rename in another tab stays when a Workshop that didn't touch the name saves", async ({ page, context }) => {
  await twoProjects(page, false);
  await placeType(page, "2x1");
  // Saved first: a save landing in the other tab while its name is typed draws its Plan again.
  await expect.poll(async () => (await storedProject(page))?.cases[0]?.placements.length).toBe(1);
  await goHash(page, "./#workshop");
  await page.click('#ws-lib-list li[data-bin="2x1"]');
  const other = await context.newPage();
  await other.goto("./#planner");
  await selectFirst(other);
  await typeName(other, "Screws");
  await ask(other).locator('[data-scope="all"]').click(); // Service van places it too
  await expect(page.locator("#bin-name")).toHaveValue("Screws"); // this Workshop draws again
  await height(page, "H95");
  await save(page);
  await expect.poll(async () => (await savedBins(page)).map((b) => `${b.versions.at(-1)!.bin.name} v${b.versions.length}`)).toEqual(["Screws v2"]);
});
