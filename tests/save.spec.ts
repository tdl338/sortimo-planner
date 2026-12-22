import { test, expect, type Page } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";
import { readFileSync } from "node:fs";

type Proj = { name: string; library: unknown[]; cases: { kind: string; placements: unknown[] }[] };
const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: Proj } } }).sortimo.store.project);

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("autosave, save/open file, share link, new project (S-01)", async ({ page }) => {
  const dialogs: string[] = [];
  let answer = true;
  page.on("dialog", (d) => { dialogs.push(d.message()); void (answer ? d.accept() : d.dismiss()); });

  await page.fill("#project-name", "Van left");
  await page.press("#project-name", "Enter");
  await page.click('[data-add-case="320"]');
  await page.fill('#quick-add input[name="x"]', "2");
  await page.fill('#quick-add input[name="y"]', "1");
  await page.click("#quick-add button");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);

  // Autosave survives a reload right away (pagehide flush).
  await reloadFresh(page);
  await expect(page.locator("#project-name")).toHaveValue("Van left");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);

  // Save file.
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#project-menu").then(() => page.click("#project-save"))]);
  expect(dl.suggestedFilename()).toBe("Van_left.sortimo.json");
  const filePath = (await dl.path())!;
  const saved = JSON.parse(readFileSync(filePath, "utf8"));
  expect([saved.schemaVersion, saved.name, saved.cases.length, saved.library.length]).toEqual([2, "Van left", 1, 1]);

  // Share link.
  await page.click("#project-share");
  await expect(page.locator("#project-share")).toHaveAttribute("data-link", /#p=[A-Za-z0-9_-]+$/);
  const link = (await page.locator("#project-share").getAttribute("data-link"))!;

  // New asks first; saying no keeps the work.
  answer = false;
  await page.click("#project-menu"); await page.click("#project-new");
  expect(dialogs.at(-1)).toContain('Replace "Van left" with a new empty project?');
  expect((await project(page)).cases.length).toBe(1);
  answer = true;
  await page.click("#project-menu"); await page.click("#project-new");
  await expect(page.locator("#project-name")).toHaveValue("Untitled");
  expect((await project(page)).cases.length).toBe(0);

  // Opening the share link into an empty project needs no question.
  const n = dialogs.length;
  await page.goto(link);
  await expect(page.locator("#project-name")).toHaveValue("Van left");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  expect(dialogs.slice(n)).toEqual([]);
  expect(new URL(page.url()).hash).toBe("#planner");

  // Open file over a non-empty project asks, then replaces.
  await page.click('[data-add-case="120"]');
  await page.fill("#project-name", "Other");
  await page.press("#project-name", "Enter");
  await page.setInputFiles("#project-file", filePath);
  await expect(page.locator("#project-name")).toHaveValue("Van left");
  expect(dialogs.at(-1)).toContain('Replace "Other" with "Van left" from');
  expect((await project(page)).cases.map((c) => c.kind)).toEqual(["320"]);

  // A broken link says so and keeps the project.
  await page.goto(link.replace(/#p=.*/, "#p=abc$"));
  await expect.poll(() => dialogs.at(-1)).toContain("broken or cut off");
  await expect(page.locator("#project-name")).toHaveValue("Van left");
  await page.screenshot({ path: "test-results/save.png" });
});

test("name box keeps typing across other edits; long share link offers a file (T30)", async ({ page }) => {
  type W = { sortimo: { store: { update: (f: (p: Record<string, unknown>) => void) => void } } };
  await page.fill("#project-name", "Half typed");
  // Another edit lands while the box still has focus and no Enter yet.
  await page.evaluate(() => (window as unknown as W).sortimo.store.update(() => {}));
  await expect(page.locator("#project-name")).toHaveValue("Half typed");
  await page.press("#project-name", "Enter");
  expect((await project(page)).name).toBe("Half typed");

  // Make the project too big for a comfortable link (random text barely compresses).
  await page.evaluate(() => (window as unknown as W).sortimo.store.update((p) => {
    p.padding = Array.from({ length: 4000 }, () => Math.random().toString(36)[3]).join("");
  }));
  const dialogs: string[] = [];
  page.on("dialog", (d) => { dialogs.push(d.message()); void d.accept(); });
  await page.click("#project-share");
  await expect(page.locator("#share-pop")).toContainText(/characters long.*Save a file instead\?/);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#share-save")]);
  expect(dl.suggestedFilename()).toBe("Half_typed.sortimo.json");
  expect(dialogs).toEqual([]);
});

// A schema 1 project as an old file, autosave or share link has it: portrait 320, 6 x 8 cells.
const OLD = {
  schemaVersion: 1, name: "Old van", settings: { bedX: 256, bedY: 256 },
  library: [{ id: "b1", name: "Wide", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { footprintX: 2, footprintY: 1 } }] }],
  cases: [
    { id: "c1", kind: "320", placements: [
      { binId: "b1", version: 1, x: 0, y: 0, rot: 0 },   // front-left corner
      { binId: "b1", version: 1, x: 4, y: 7, rot: 0 },   // back-right corner
    ], lidSpots: ["c2", null] },
    { id: "c2", kind: "120", placements: [] },
  ],
};
type PP = { schemaVersion: number; cases: { placements: { x: number; y: number; rot: number }[]; lidSpots?: (string | null)[] }[] };
// Wide (2 x 1) at (0,0) -> 1 x 2 at (8 - 0 - 1, 0) = (7,0) rot 90; at (4,7) -> (8 - 7 - 1, 4) = (0,4) rot 90.
const TURNED = [[7, 0, 90], [0, 4, 90]];

test("an old saved project (autosave) loads turned into the landscape 320 (A15)", async ({ page }) => {
  // The page flushes its own project on pagehide, which would overwrite the old save; stop that for this reload.
  await page.evaluate((doc) => {
    (window as unknown as { sortimo: { store: { flush: () => void } } }).sortimo.store.flush = () => {};
    localStorage.setItem("sortimo-planner/project", JSON.stringify(doc));
  }, OLD);
  await reloadFresh(page);
  await expect(page.locator("#project-name")).toHaveValue("Old van");
  await expect(page.locator("#grid g.bin")).toHaveCount(2);
  await expect(page.locator("#board-title")).toContainText("8 × 6 ·") /* L-16: "8 × 6 · H63", no "cells" */;
  await expect(page.locator("#layout-issues")).toContainText("No problems");
  const p = (await project(page)) as unknown as PP;
  expect(p.schemaVersion).toBe(2);
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y, q.rot])).toEqual(TURNED);
  expect(p.cases[0]!.lidSpots).toEqual([null, "c2"]);
  // The next autosave is version 2 and loads again without turning a second time.
  await page.waitForTimeout(400);
  await reloadFresh(page);
  const again = (await project(page)) as unknown as PP;
  expect(again.cases[0]!.placements.map((q) => [q.x, q.y, q.rot])).toEqual(TURNED);
});

test("an old share link and an old project file load turned (A15)", async ({ page }) => {
  const { deflateRawSync } = await import("node:zlib");
  const code = deflateRawSync(Buffer.from(JSON.stringify(OLD))).toString("base64url");
  await goHash(page, `./#p=${code}`);
  await expect(page.locator("#project-name")).toHaveValue("Old van");
  await expect(page.locator("#grid g.bin")).toHaveCount(2);
  let p = (await project(page)) as unknown as PP;
  expect(p.schemaVersion).toBe(2);
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y, q.rot])).toEqual(TURNED);

  // The same project as an old file, opened into a new empty project.
  await page.evaluate(() => localStorage.clear());
  await goHash(page, "./#planner");
  await reloadFresh(page);
  await page.setInputFiles("#project-file", { name: "old.sortimo.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(OLD)) });
  await expect(page.locator("#project-name")).toHaveValue("Old van");
  p = (await project(page)) as unknown as PP;
  expect(p.cases[0]!.placements.map((q) => [q.x, q.y, q.rot])).toEqual(TURNED);
});
