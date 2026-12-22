import { test, expect, type Page } from "./base";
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
  expect([saved.schemaVersion, saved.name, saved.cases.length, saved.library.length]).toEqual([4, "Van left", 1, 0]); // O-03: a size places a loose bin, no type

  // Share link.
  await page.click("#project-share");
  await expect(page.locator("#project-share")).toHaveAttribute("data-link", /#p=[A-Za-z0-9_-]+$/);
  const link = (await page.locator("#project-share").getAttribute("data-link"))!;

  // A60: New asks nothing; it opens an empty project on the start screen, and the old one stays in the list.
  await page.click("#project-menu"); await page.click("#project-new");
  await expect(page.locator("#project-name")).toHaveValue("Untitled");
  expect((await project(page)).cases.length).toBe(0);
  await expect(page.locator("#onboarding")).toBeVisible();

  // The link is that stored project: opening it adds nothing.
  await page.goto(link);
  await expect(page.locator("#project-name")).toHaveValue("Van left");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  await expect(page.locator("#project-msg")).toHaveText('Opened "Van left".');
  expect(new URL(page.url()).hash).toBe("#planner");

  // Open file adds a project beside a changed one and opens it, with no question.
  await page.click('[data-add-case="120"]');
  await page.fill("#project-name", "Other");
  await page.press("#project-name", "Enter");
  await page.setInputFiles("#project-file", filePath);
  await expect(page.locator("#project-name")).toHaveValue("Van left");
  await expect(page.locator("#project-msg")).toContainText(/^Opened .+\.$/);
  expect((await project(page)).cases.map((c) => c.kind)).toEqual(["320"]);
  await page.click("#project-menu");
  await expect(page.locator("#project-list .proj-name")).toHaveText(["Other", "Van left"]); // newest edit first; a file keeps its own
  await page.keyboard.press("Escape");
  expect(dialogs).toEqual([]);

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
    // O-02: the link drops unknown top-level fields, so the random text rides on a saved type's note.
  const d = (window as unknown as { sortimo: { DEFAULT_BIN: unknown } }).sortimo.DEFAULT_BIN;
  (p.library as unknown[]).push({ id: "pad", name: "Pad", versions: [{ n: 1, spec: { ...(d as object) }, createdAt: "2026-12-21T00:00:00.000Z", note: Array.from({ length: 4000 }, () => Math.random().toString(36)[3]).join("") }] });
  // Q70: a link carries only the saved bins its project places.
  (p.cases as unknown[]).push({ id: "c1", kind: "320", placements: [{ id: "q1", binId: "pad", version: 1, x: 0, y: 0, rot: 0 }] });
  }));
  const dialogs: string[] = [];
  page.on("dialog", (d) => { dialogs.push(d.message()); void d.accept(); });
  await page.click("#project-share");
  await expect(page.locator("#share-pop")).toContainText(/characters long.*Save a file instead\?/);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#share-save")]);
  expect(dl.suggestedFilename()).toBe("Half_typed.sortimo.json");
  expect(dialogs).toEqual([]);
});

// O-01 (Q47): schema 3 only. An older link or file is refused with one message; an older autosave
// sits under the old key and is ignored, not overwritten.
const OLD = {
  schemaVersion: 2, name: "Old van", settings: { bedX: 256, bedY: 256 },
  library: [{ id: "b1", name: "Wide", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { footprintX: 2, footprintY: 1 } }] }],
  cases: [{ id: "c1", kind: "320", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 0 }] }],
};
const OLD_MSG = "This project was made with an older version of the planner and can't be opened.";

test("an older share link or file is refused; an older autosave is ignored and kept (O-01)", async ({ page }) => {
  const messages: string[] = [];
  page.on("dialog", (d) => { messages.push(d.message()); void d.dismiss(); });
  await page.evaluate((doc) => localStorage.setItem("sortimo-planner/project", JSON.stringify(doc)), OLD);
  await reloadFresh(page);
  await expect(page.locator("#project-name")).not.toHaveValue("Old van");
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("sortimo-planner/project")!).name)).toBe("Old van");

  const { deflateRawSync } = await import("node:zlib");
  const code = deflateRawSync(Buffer.from(JSON.stringify(OLD))).toString("base64url");
  await goHash(page, `./#p=${code}`);
  await expect.poll(() => messages.length).toBe(1);
  expect(messages[0]).toBe(OLD_MSG);
  await expect(page.locator("#project-name")).not.toHaveValue("Old van");

  await goHash(page, "./#planner");
  await page.setInputFiles("#project-file", { name: "old.sortimo.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(OLD)) });
  await expect.poll(() => messages.length).toBe(2);
  expect(messages[1]).toBe(`Could not open old.sortimo.json: ${OLD_MSG}`);
});
