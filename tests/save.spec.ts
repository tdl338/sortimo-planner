import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

type Proj = { name: string; library: unknown[]; cases: { kind: string; placements: unknown[] }[] };
const project = (page: Page) => page.evaluate(() => (window as unknown as { sortimo: { store: { project: Proj } } }).sortimo.store.project);

test.beforeEach(async ({ page }) => {
  await page.goto("./#planner");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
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
  await page.reload();
  await expect(page.locator("#project-name")).toHaveValue("Van left");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);

  // Save file.
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#project-save")]);
  expect(dl.suggestedFilename()).toBe("Van_left.sortimo.json");
  const filePath = (await dl.path())!;
  const saved = JSON.parse(readFileSync(filePath, "utf8"));
  expect([saved.schemaVersion, saved.name, saved.cases.length, saved.library.length]).toEqual([1, "Van left", 1, 1]);

  // Share link.
  await page.click("#project-share");
  await expect(page.locator("#project-msg")).toHaveAttribute("data-link", /#p=[A-Za-z0-9_-]+$/);
  const link = (await page.locator("#project-msg").getAttribute("data-link"))!;

  // New asks first; saying no keeps the work.
  answer = false;
  await page.click("#project-new");
  expect(dialogs.at(-1)).toContain('Replace "Van left" with a new empty project?');
  expect((await project(page)).cases.length).toBe(1);
  answer = true;
  await page.click("#project-new");
  await expect(page.locator("#project-name")).toHaveValue("Untitled");
  expect((await project(page)).cases.length).toBe(0);

  // Opening the share link into an empty project needs no question.
  const n = dialogs.length;
  await page.goto(link);
  await expect(page.locator("#project-name")).toHaveValue("Van left");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  expect(dialogs.length).toBe(n);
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
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#project-share")]);
  expect(dl.suggestedFilename()).toBe("Half_typed.sortimo.json");
  expect(dialogs[0]).toMatch(/characters long.*Save a file instead\?/);
});
