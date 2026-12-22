// A60 spec §7 in a browser: two tabs, delete, links and files, Undo after a duplicate, the first run over an old
// autosave, and a saved bin's key lost. The panel and rename rules are in projects.spec.ts, the library in shared-library.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, addTypes, placeType } from "./reload";

const fixtures = JSON.parse(readFileSync(fileURLToPath(new URL("./unit/fixtures/share-links.json", import.meta.url)), "utf8")) as Record<string, { code: string }>;

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

const openPanel = async (page: Page) => { if (!(await page.locator("#project-pop").isVisible())) await page.click("#project-menu"); };
const row = (page: Page, name: string) => page.locator("#project-list li").filter({ has: page.locator(".proj-name", { hasText: new RegExp(`^${name}$`) }) });
const rename = async (page: Page, to: string) => { await page.fill("#project-name", to); await page.press("#project-name", "Enter"); };
const name = (page: Page) => page.locator("#project-name");
const cases = (page: Page) => page.locator("#project-cases");

type StoredProject = { name: string; cases: { kind: string; placements: { ref?: { id: string; version: number } }[] }[] };
type StoredBin = { id: string; versions: { n: number; bin: { name: string; tint?: string; spec: Record<string, unknown> } }[] };
const stored = <T>(page: Page, prefix: string) => page.evaluate((p) => Object.keys(localStorage).filter((k) => k.startsWith(p)).map((k) => ({ ...JSON.parse(localStorage.getItem(k)!), id: k.slice(p.length) })), prefix) as Promise<T[]>;
const projects = (page: Page) => stored<StoredProject>(page, "sortimo-planner/p/");
const projectNames = async (page: Page) => (await projects(page)).map((p) => p.name).sort();
const savedBins = (page: Page) => stored<StoredBin>(page, "sortimo-planner/b/");
const binNames = async (page: Page) => (await savedBins(page)).map((b) => b.versions.at(-1)!.bin.name).sort();

/** "Service van": a 320 with the saved bin 2 × 1 in it. */
async function van(page: Page) {
  await addTypes(page, [[2, 1]]);
  await page.click('[data-add-case="320"]');
  await placeType(page, "2x1");
  await rename(page, "Service van");
  await expect.poll(() => projectNames(page)).toEqual(["Service van"]);
}

test("two tabs, two projects: both are kept after both are edited and reloaded", async ({ page, context }) => {
  await van(page);
  const other = await context.newPage();
  await other.goto("./#planner");
  await openPanel(other);
  await other.click("#project-new");
  await other.click("#onb-free");
  await rename(other, "Kitchen drawers");
  await other.click('[data-add-case="330"]');
  await page.click('[data-add-case="120"]');
  await other.click('[data-add-case="120"]');
  await reloadFresh(page);
  await reloadFresh(other);
  await expect(name(page)).toHaveValue("Service van");
  await expect(cases(page)).toHaveText("· 2 cases");
  await expect(name(other)).toHaveValue("Kitchen drawers");
  await expect(cases(other)).toHaveText("· 2 cases");
  expect(await projectNames(page)).toEqual(["Kitchen drawers", "Service van"]);
});

test("two tabs, one project: a rename in one survives the other editing and closing", async ({ page, context }) => {
  await van(page);
  const other = await context.newPage();
  await other.goto("./#planner");
  await expect(name(other)).toHaveValue("Service van");
  await rename(page, "Renamed van");
  await expect(name(other)).toHaveValue("Renamed van");
  await other.click('[data-add-case="120"]');
  await expect(cases(page)).toHaveText("· 2 cases"); // this tab takes the edit
  await other.close({ runBeforeUnload: true });
  await reloadFresh(page);
  await expect(name(page)).toHaveValue("Renamed van");
  await expect(cases(page)).toHaveText("· 2 cases");
});

test("a deleted project stays deleted after closing the tab; its saved bins stay", async ({ page, context }) => {
  page.on("dialog", (d) => void d.accept());
  await van(page);
  await openPanel(page);
  await row(page, "Service van").locator('[data-act="delete"]').click();
  await expect(page.locator("#onboarding")).toBeVisible();
  await page.close({ runBeforeUnload: true });
  const again = await context.newPage();
  await again.goto("./#planner");
  await expect(again.locator("#lib-n")).toHaveText("1");
  expect(await projectNames(again)).toEqual([]);
  expect(await binNames(again)).toEqual(["2x1"]);
});

test("the same link twice adds one project; after an edit it adds a second", async ({ page }) => {
  const link = `./#p=${fixtures.VAN!.code}`;
  await goHash(page, link);
  await expect(name(page)).toHaveValue("Van – left side ü");
  await expect(page.locator("#project-msg")).toHaveText('Added "Van – left side ü" from a link.');
  const bins = await binNames(page);
  expect(bins).toEqual(["Nails", "Screws"]);
  await goHash(page, link);
  await expect(page.locator("#project-msg")).toHaveText('Opened "Van – left side ü".');
  expect(await projects(page)).toHaveLength(1);
  const before = (await projects(page))[0]!.cases.length;
  await page.click('[data-add-case="120"]');
  await expect.poll(async () => (await projects(page))[0]!.cases.length).toBe(before + 1);
  await goHash(page, link);
  await expect(page.locator("#project-msg")).toHaveText('Added "Van – left side ü" from a link.');
  await expect(cases(page)).toHaveText(`· ${before} case${before === 1 ? "" : "s"}`);
  expect(await projects(page)).toHaveLength(2);
  expect(await binNames(page)).toEqual(bins);
});

test("a link opened and reloaded at once is still there, with its bins", async ({ page }) => {
  await goHash(page, `./#p=${fixtures.WALL!.code}`);
  await expect(name(page)).toHaveValue("Workshop wall");
  await reloadFresh(page);
  await expect(name(page)).toHaveValue("Workshop wall");
  expect(await binNames(page)).toEqual(["Long label"]);
});

test("a file with a bin you have: a newer version is added, a changed one comes in as (2), and once only", async ({ page }) => {
  await van(page);
  const v1 = (await savedBins(page))[0]!.versions[0]!;
  const withHeight = (n: number, height: number) => ({ ...v1, n, bin: { ...v1.bin, spec: { ...v1.bin.spec, height } } });
  const open = async (project: string, versions: object[], n: number) => {
    const doc = { schemaVersion: 4, name: project, settings: { bedX: 256, bedY: 256 }, library: [{ id: "2x1", versions }],
      cases: [{ id: "c1", kind: "320", placements: [{ id: "q1", ref: { id: "2x1", version: n }, x: 0, y: 0, rot: 0 }] }] };
    await page.setInputFiles("#project-file", { name: `${project}.sortimo.json`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(doc)) });
    await expect(name(page)).toHaveValue(project);
  };
  const versions = async () => Object.fromEntries((await savedBins(page)).map((b) => [b.versions.at(-1)!.bin.name, b.versions.map((v) => v.n)]));

  await open("Newer", [v1, withHeight(2, 45)], 2);
  expect(await versions()).toEqual({ "2x1": [1, 2] });
  await open("Changed", [withHeight(1, 30)], 1);
  expect(await versions()).toEqual({ "2x1": [1, 2], "2x1 (2)": [1] });
  const copy = (await savedBins(page)).find((b) => b.id !== "2x1")!;
  expect((await projects(page)).find((p) => p.name === "Changed")!.cases[0]!.placements[0]!.ref).toEqual({ id: copy.id, version: 1 });
  await openPanel(page);
  await row(page, "Service van").locator('[data-act="open"]').click();
  await open("Changed", [withHeight(1, 30)], 1);
  expect(await versions()).toEqual({ "2x1": [1, 2], "2x1 (2)": [1] });
  expect(await projectNames(page)).toEqual(["Changed", "Newer", "Service van"]);
});

test("after a duplicate the old Undo bar is gone and neither project changes", async ({ page }) => {
  await van(page);
  await page.click('#sel-size [data-sz="x"][data-d="1"]');
  await page.click("#gl-ch-this");
  await expect(page.locator("#bar-undo")).toBeVisible();
  await openPanel(page);
  await row(page, "Service van").locator('[data-act="duplicate"]').click();
  await expect(name(page)).toHaveValue("Service van copy");
  await expect(page.locator("#undo-bar")).toHaveCount(0);
  const placed = async () => (await projects(page)).map((p) => JSON.stringify(p.cases[0]!.placements.map((q) => q.ref ?? "loose"))).sort();
  expect(await placed()).toEqual(['["loose"]', '["loose"]']);
});

test("after a duplicate the old trim Undo changes neither project", async ({ page }) => {
  await page.click('[data-add-case="120"]');
  await page.click('#size-palette [data-size="1x1"]');
  await rename(page, "Trimmed");
  const bb = (await page.locator("#grid g.bin").first().boundingBox())!, h = (await page.locator("#grid .cd-half").boundingBox())!;
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(h.x + h.width / 2, bb.y + bb.height / 2, { steps: 8 });
  await expect(page.locator("#drop-ghost.trim")).toHaveAttribute("data-size", "0.5x1");
  await page.mouse.up();
  const old = (await page.locator("#trim-undo").elementHandle())!;
  await openPanel(page);
  await row(page, "Trimmed").locator('[data-act="duplicate"]').click();
  await expect(name(page)).toHaveValue("Trimmed copy");
  await expect(page.locator("#trim-undo")).toHaveCount(0);
  const placed = async () => (await projects(page)).map((p) => `${p.name} ${p.cases[0]!.placements.map((q) => `${q.bin!.spec.footprintX}x${q.bin!.spec.footprintY}@${q.x}`)}`).sort();
  await expect.poll(placed).toEqual(["Trimmed 0.5x1@0", "Trimmed copy 0.5x1@0"]);
  await old.evaluate((b) => (b as HTMLButtonElement).click()); // the button from before the duplicate, still holding its old cases
  await page.evaluate(() => (window as unknown as { sortimo: { store: { flush: () => void } } }).sortimo.store.flush());
  expect(await placed()).toEqual(["Trimmed 0.5x1@0", "Trimmed copy 0.5x1@0"]);
});

test("the first run moves an old autosave and the replaced project over, with every saved bin", async ({ page }) => {
  const spec = await page.evaluate(() => (window as unknown as { sortimo: { DEFAULT_BIN: object } }).sortimo.DEFAULT_BIN);
  const type = (id: string, bin: string, tint: string, x: number) => ({ id, name: bin, tint, versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { ...spec, footprintX: x, footprintY: 1 } }] });
  const old = (project: string, library: { id: string }[]) => JSON.stringify({ schemaVersion: 3, name: project, settings: { bedX: 256, bedY: 256 }, library,
    cases: [{ id: "c1", kind: "320", placements: [{ binId: library[0]!.id, version: 1, x: 0, y: 0, rot: 0 }] }] });
  await page.evaluate(([main, recent]) => {
    localStorage.clear();
    localStorage.setItem("sortimo-planner/project-3", main!);
    localStorage.setItem("sortimo-planner/recent-3", recent!);
  }, [old("Old van", [type("a", "2x3", "#2a6fdb", 2), type("b", "2x3 (2)", "#d9480f", 3)]), old("Older wall", [type("c", "Nails", "#2b8a3e", 1)])]);
  await reloadFresh(page);
  await expect(name(page)).toHaveValue("Old van");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  await expect(page.locator("#lib-n")).toHaveText("3");
  expect(await projectNames(page)).toEqual(["Old van", "Older wall"]);
  expect((await savedBins(page)).map((b) => `${b.versions[0]!.bin.name} ${b.versions[0]!.bin.tint}`).sort()).toEqual(["2x3 #2a6fdb", "2x3 (2) #d9480f", "Nails #2b8a3e"].sort());
  expect(await page.evaluate(() => [localStorage.getItem("sortimo-planner/project-3"), localStorage.getItem("sortimo-planner/recent-3")])).toEqual([null, null]);
});

test("a placed bin whose key was removed comes back on reload", async ({ page }) => {
  await van(page);
  await page.evaluate(() => localStorage.removeItem("sortimo-planner/b/2x1"));
  await reloadFresh(page);
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  await expect.poll(() => binNames(page)).toEqual(["2x1"]);
});
