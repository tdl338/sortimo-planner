// EX-01 time estimates and SH-01 the export pill. Run with PW_PORT=4195 after `vite build`. The renders are
// stood in for by a fake client.render (as in guided.spec.ts) that the test finishes by hand, so the queue
// stays where the test puts it; the estimates themselves are unit-tested (tests/unit/estimate.test.ts).
import { expect, test, type Page } from "@playwright/test";

/** A 330 holding Big (2 x 2) and a 320 holding Small (1 x 1) twice and Wide (1 x 2): three bins to render. */
const seedBins = (page: Page) => page.evaluate(() => {
  const s = (window as any).sortimo;
  s.store.update((p: any) => {
    p.name = "Garage kit";
    const spec = (x: number, y: number) => ({ ...s.DEFAULT_BIN, footprintX: x, footprintY: y });
    p.library = [
      { id: "b1", name: "Big", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(2, 2) }] },
      { id: "b2", name: "Small", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(1, 1) }] },
      { id: "b3", name: "Wide", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(1, 2) }] },
    ];
    p.cases = [
      { id: "c1", kind: "330", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 0 }] },
      { id: "c2", kind: "320", placements: [
        { binId: "b2", version: 1, x: 0, y: 0, rot: 0 }, { binId: "b2", version: 1, x: 1, y: 0, rot: 0 }, { binId: "b3", version: 1, x: 3, y: 0, rot: 0 },
      ] },
    ];
  });
});

const fakeRenders = (page: Page) => page.evaluate(() => {
  const w = window as any, c = w.sortimo.client;
  w.__jobs = [];
  let n = 1000;
  w.__stl = () => { const b = new ArrayBuffer(134); const v = new DataView(b); v.setUint32(80, 1, true); [0, 0, 1, 0, 0, 0, 10, 0, 0, 0, 10, 0].forEach((x, i) => v.setFloat32(84 + 4 * i, x, true)); return b; };
  c.render = (_entry: string, defines: string[]) => {
    const job: any = { id: n++, defines, status: "rendering" };
    job.result = new Promise((r) => (job.finish = r));
    w.__jobs.push(job);
    c.listeners.forEach((fn: any) => fn(job.id, "rendering"));
    return job;
  };
});
const finishJob = (page: Page, i: number) => page.evaluate((i) => {
  const w = window as any;
  w.__jobs[i].finish({ ok: true, stl: w.__stl(), ms: 1200, setupMs: 0, exitCode: 0, logs: [] });
}, i);
const jobCount = (page: Page) => page.evaluate(() => (window as any).__jobs.length);

async function open(page: Page, hash: string) {
  await page.goto(hash);
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await seedBins(page);
  await fakeRenders(page);
}

const pill = (page: Page) => page.locator("#export-pill");
const badge = (page: Page) => page.locator('#tabs button[data-tab="export"] .badge');

test("EX-01: each row, each case and the total say how long they take; the figures are whole seconds", async ({ page }) => {
  await open(page, "#export");
  const rows = page.locator(".export-table tr[data-row]");
  await expect(rows).toHaveCount(3);
  for (let i = 0; i < 3; i++) await expect(rows.nth(i).locator("td.est")).toHaveText(/^≈ \d+ s$/);
  await expect(page.locator("tr.case-group .group-est").first()).toHaveText(/^· ≈ \d+ s$/);
  await expect(page.locator("#export-eta")).toHaveText(/^≈ \d+ (s|min) to render$/);
  // Un-picking a bin takes it out of the total and clears its figure.
  await page.locator('input[data-pick="b3@1"]').uncheck();
  await expect(page.locator('tr[data-row="b3@1"] td.est')).toHaveText("");
  // Nothing in the status column changed: the figures sit in their own cells.
  await expect(page.locator('tr[data-row="b1@1"] .st')).toHaveText("Not started");
});

test("EX-01: the guided Export step shows the same figures", async ({ page }) => {
  await open(page, "#guided/export");
  await expect(page.locator("#guided .qrows li .est")).toHaveText([/^≈ \d+ s$/, /^≈ \d+ s$/, /^≈ \d+ s$/]);
  await expect(page.locator("#guided .qcase h3 .case-est").first()).toHaveText(/^· ≈ \d+ s$/);
  await expect(page.locator("#gx-eta")).toHaveText(/^≈ \d+ (s|min) to render$/);
  await expect(page.locator("#gx-count")).toHaveText("0 of 3 done"); // unchanged
});

test("SH-01: the pill and the n/N badge follow a queue across the tabs, and the pill opens Export", async ({ page }) => {
  await open(page, "#export");
  await expect(pill(page)).toBeHidden();
  await expect(badge(page)).toHaveCount(0);
  await page.click("#export-start");
  await page.click('button[data-tab="planner"]');
  await expect.poll(() => jobCount(page), { timeout: 180_000 }).toBe(1); // a cold engine first
  await expect(pill(page)).toBeVisible();
  await expect(pill(page)).toContainText(/^Exporting 1 of 3 · ≈ \d+ s left$/);
  await expect(pill(page).locator("progress")).toHaveJSProperty("max", 3);
  await expect(pill(page).locator("progress")).toHaveJSProperty("value", 0);
  await expect(badge(page)).toHaveText("1/3");

  // Every tab carries it.
  for (const tab of ["workshop", "preview", "about", "howto", "planner"]) {
    // J-03: About and How it works are footer links, not tabs.
    await page.click(tab === "about" || tab === "howto" ? `.foot-links a[href="#${tab}"]` : `#tabs button[data-tab="${tab}"]`);
    await expect(pill(page)).toBeVisible();
    await expect(pill(page)).toContainText("Exporting 1 of 3");
  }

  // A bin finishes: the count moves on, and the bar with it.
  await finishJob(page, 0);
  await expect(pill(page)).toContainText(/^Exporting 2 of 3 · ≈ \d+ s left$/);
  await expect(pill(page).locator("progress")).toHaveJSProperty("value", 1);
  await expect(badge(page)).toHaveText("2/3");

  // Clicking it opens Export, which shows the same run.
  await pill(page).click();
  await expect(page).toHaveURL(/#export$/);
  await expect(page.locator(".export-table")).toBeVisible();
  await expect(page.locator("#export-count")).toHaveText("1 of 3 finished");
  await expect(page.locator("#export-eta")).toHaveText(/^≈ \d+ s left$/);

  await expect.poll(() => jobCount(page)).toBe(2);
  await finishJob(page, 1);
  await expect.poll(() => jobCount(page)).toBe(3);
  await expect(pill(page)).toContainText("Exporting 3 of 3");
  await finishJob(page, 2);
  await expect(pill(page)).toBeHidden();
  await expect(badge(page)).toHaveCount(0);
  await expect(page.locator("#export-3mf")).toBeEnabled({ timeout: 30_000 });
});

test("SH-01: in the guided flow the pill says paused, shows on the start screen, and opens the guided Export step", async ({ page }) => {
  await open(page, "#guided/export");
  await page.click("#gx-start");
  await expect.poll(() => jobCount(page), { timeout: 180_000 }).toBe(1);
  await expect(pill(page)).toContainText(/^Exporting 1 of 3 · ≈ \d+ s left$/);
  await page.click("#gx-pause");
  await expect(pill(page)).toHaveText(/Exporting 1 of 3 · paused/);
  await page.click("#gx-pause"); // resume

  await page.evaluate(() => { location.hash = "#guided/cases"; });
  await expect(page.locator("#guided .stepper button[aria-current='step']")).toHaveText("1 Cases");
  await expect(pill(page)).toBeVisible();
  await page.evaluate(() => { location.hash = "#start"; });
  await expect(page.locator("#onboarding")).toBeVisible();
  await expect(pill(page)).toBeVisible();

  await pill(page).click();
  await expect(page).toHaveURL(/#guided\/export$/);
  await expect(page.locator("#gx-pause")).toBeVisible(); // M-05: Start hides while a run goes
  for (let i = 0; i < 3; i++) { await expect.poll(() => jobCount(page)).toBe(i + 1); await finishJob(page, i); }
  await expect(pill(page)).toBeHidden();
});
