// GU-01: the Guided shell, GU-02: step 1 Cases, GU-06: step 4 Export. Run with PW_PORT=4196 after npm run -s build.
import { clickGo, expect, test, type Page, openLabels } from "./base";
import { reloadFresh, goHash } from "./reload";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const seed = (page: import("@playwright/test").Page) => page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
  p.name = "Garage kit";
  p.cases.push({ id: "c1", kind: "330", placements: [] });
  p.cases.push({ id: "c2", kind: "320", placements: [] });
}));

test("the onboarding Guided card opens the stepper at Cases", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Start guided" }).click();
  await expect(page).toHaveURL(/#guided$/);
  const g = page.locator("#guided");
  await expect(g.locator(".stepper button")).toHaveText(["1 Cases", "2 Layout", "3 Bins", "4 Export"]);
  await expect(g.locator('.stepper button[aria-current="step"]')).toHaveText("1 Cases");
  await expect(g.locator("#guided-back")).toBeDisabled();
  await expect(g.locator("#guided-summary")).toHaveText("Autosaved · 0 cases · 0 bins");
  await expect(g.locator("#guided-body h2")).toHaveText("Which cases do you have?"); // GU-02
  await expect(page.locator('#mode-switch button[data-mode="guided"]')).toHaveAttribute("aria-pressed", "true");
});

test("Back and Next walk the four steps; each hosts its view; Done leaves for the canvas", async ({ page }) => {
  await goHash(page, "#guided");
  await seed(page);
  const g = page.locator("#guided");
  await expect(g.locator("#guided-summary")).toHaveText("Autosaved · 2 cases · 0 bins"); // live, no remount
  const current = g.locator('.stepper button[aria-current="step"]');
  await page.locator("#guided-next").click();
  await expect(page).toHaveURL(/#guided\/layout$/);
  await expect(current).toHaveText("2 Layout");
  await expect(g.locator("#guided-back")).toBeEnabled();
  await page.locator("#guided-next").click();
  await expect(current).toHaveText("3 Bins");
  await expect(g.locator("#guided-body .step-bins")).toContainText("No bins placed yet"); // GU-05, nothing placed
  await page.locator("#guided-next").click();
  await expect(current).toHaveText("4 Export");
  await expect(page.locator("#guided-next")).toHaveText("Done: open the canvas");
  await g.locator("#guided-back").click();
  await expect(current).toHaveText("3 Bins");
  await g.locator('.stepper button[data-step="cases"]').click(); // the stepper jumps too
  await expect(current).toHaveText("1 Cases");
  await g.locator('.stepper button[data-step="export"]').click();
  await page.locator("#guided-next").click();
  await expect(page).toHaveURL(/#planner$/);
  await expect(page.locator("#guided")).toHaveCount(0);
});

test("the Guided / Free canvas switch works on the same project and remembers the step", async ({ page }) => {
  await goHash(page, "#guided/bins");
  await seed(page);
  const guided = page.locator('#mode-switch button[data-mode="guided"]');
  const free = page.locator('#mode-switch button[data-mode="free"]');
  await expect(guided).toHaveAttribute("aria-pressed", "true");
  await free.click();
  await expect(page).toHaveURL(/#planner$/);
  await expect(free).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#guided")).toHaveCount(0);
  await expect(page.locator("#project-name")).toHaveValue("Garage kit");
  // Edit in the free canvas, come back: same project, same step.
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => { p.cases.pop(); }));
  await guided.click();
  await expect(page).toHaveURL(/#guided\/bins$/);
  await expect(page.locator('#guided .stepper button[aria-current="step"]')).toHaveText("3 Bins");
  await expect(page.locator("#guided-summary")).toHaveText("Autosaved · 1 case · 0 bins");
  await expect(page.locator("#project-name")).toHaveValue("Garage kit");
  // The step survives a reload.
  await page.evaluate(() => (window as any).sortimo.store.flush());
  await goHash(page, "#guided");
  await expect(page.locator('#guided .stepper button[aria-current="step"]')).toHaveText("3 Bins");
});

// --- GU-02: step 1, Cases ---------------------------------------------------------------------
const kinds = (page: import("@playwright/test").Page) => page.evaluate(() => (window as any).sortimo.store.project.cases.map((c: any) => c.kind));
const lidSpots = (page: import("@playwright/test").Page, i: number) => page.evaluate((n) => (window as any).sortimo.store.project.cases[n].lidSpots ?? null, i);

test("Next is off with no cases and says what to do; adding a case turns it on", async ({ page }) => {
  await goHash(page, "#guided");
  const g = page.locator("#guided");
  await expect(page.locator("#guided-next")).toBeDisabled();
  await expect(page.locator("#guided-next")).toHaveText("Add a case to go on"); // K-24: the button says it
  await g.getByRole("button", { name: "One more 320" }).click();
  await expect(page.locator("#guided-next")).toBeEnabled();
  await expect(page.locator("#guided-next")).toHaveText("Next: lay out cases");
  await g.locator("#case-chips .x").click();
  await expect(page.locator("#guided-next")).toBeDisabled();
  await expect(page.locator("#guided-next")).toHaveText("Add a case to go on");
  // The disabled Next does not move the step.
  await page.locator("#guided-next").click({ force: true });
  await expect(page).toHaveURL(/#guided$/);
});

test("-/+ count per kind adds and removes cases; chips carry an x; each kind has an outline picture", async ({ page }) => {
  await goHash(page, "#guided");
  const g = page.locator("#guided");
  for (const k of ["330", "320", "120"]) {
    await expect(g.locator(`.kind[data-kind="${k}"] svg.outline`)).toBeVisible();
    await expect(g.locator(`[data-count="${k}"]`)).toHaveText("0");
    await expect(g.getByRole("button", { name: `One less ${k}` })).toBeDisabled();
  }
  await g.getByRole("button", { name: "One more 330" }).click();
  await g.getByRole("button", { name: "One more 320" }).click();
  await g.getByRole("button", { name: "One more 320" }).click();
  await g.getByRole("button", { name: "One more 120" }).click();
  await expect(g.locator('[data-count="320"]')).toHaveText("2");
  await expect(g.locator("#case-chips .chip span")).toHaveText(["330 #1", "320 #1", "320 #2", "120 #1"]);
  await expect(g.locator("#guided-summary")).toHaveText("Autosaved · 4 cases · 0 bins");
  expect(await kinds(page)).toEqual(["330", "320", "320", "120"]);
  // "-" takes the newest of that kind off.
  await g.getByRole("button", { name: "One less 320" }).click();
  await expect(g.locator("#case-chips .chip span")).toHaveText(["330 #1", "320 #1", "120 #1"]);
  // x on a chip removes that very case.
  await g.getByRole("button", { name: "Remove 320 #1" }).click();
  await expect(g.locator("#case-chips .chip span")).toHaveText(["330 #1", "120 #1"]);
  expect(await kinds(page)).toEqual(["330", "120"]);
  await expect(g.locator('[data-count="320"]')).toHaveText("0");
});

test("a 120 radio list sets its lid spot and the lid map shows it; removing the lid frees the 120", async ({ page }) => {
  await goHash(page, "#guided");
  const g = page.locator("#guided");
  await expect(g.locator(".lid")).toHaveCount(0); // nothing to map yet
  for (const k of ["330", "320", "120", "120"]) await g.getByRole("button", { name: `One more ${k}` }).click();
  const first = g.locator('fieldset.where >> nth=0'), second = g.locator('fieldset.where >> nth=1');
  await expect(first.locator("legend")).toHaveText("120 #1");
  await expect(first.locator("input")).toHaveCount(6); // loose + left/right on the 330 and the 320 + on top of 120 #2 (A36)
  await expect(first.getByLabel("Not on a lid")).toBeChecked();
  await expect(g.locator(".lid")).toHaveCount(2);
  await expect(g.locator(".lid .cd-lid text")).toHaveText(["Left spot", "Right spot", "Left spot", "Right spot"]);

  await first.getByLabel("Right spot on 330 #1").check();
  expect(await lidSpots(page, 0)).toEqual([null, await page.evaluate(() => (window as any).sortimo.store.project.cases[2].id)]);
  await expect(g.locator('.lid[data-lid] >> nth=0').locator("text")).toHaveText(["Left spot", "120 #1"]);
  await expect(g.locator('.lid >> nth=0').locator("svg")).toHaveAttribute("aria-label", /right spot 120 #1/);
  // The map for the other lid is still empty.
  await expect(g.locator('.lid >> nth=1').locator("text")).toHaveText(["Left spot", "Right spot"]);

  // A taken spot is not offered to the other 120, which can take the left one.
  await expect(second.getByLabel(/Right spot on 330 #1/)).toBeDisabled();
  await second.getByLabel("Left spot on 330 #1").check();
  await expect(g.locator('.lid >> nth=0').locator("text")).toHaveText(["120 #2", "120 #1"]);

  // Moving a 120 clears its old spot (one place at a time), loose frees it.
  await first.getByLabel("Left spot on 320 #1").check();
  await expect(g.locator('.lid >> nth=0').locator("text")).toHaveText(["120 #2", "Right spot"]);
  await expect(g.locator('.lid >> nth=1').locator("text")).toHaveText(["120 #1", "Right spot"]);
  await first.getByLabel("Not on a lid").check();
  await expect(g.locator('.lid >> nth=1').locator("text")).toHaveText(["Left spot", "Right spot"]);

  // Removing the lid's case leaves the 120 loose.
  await first.getByLabel("Right spot on 320 #1").check();
  await g.getByRole("button", { name: "Remove 320 #1" }).click();
  await expect(g.locator("fieldset.where >> nth=0").getByLabel("Not on a lid")).toBeChecked();
  expect(await lidSpots(page, 0)).toEqual([await page.evaluate(() => (window as any).sortimo.store.project.cases[2].id), null]);
  // The Planner (free canvas) sees the same lid spots.
  await page.locator('#mode-switch button[data-mode="free"]').click();
  await expect(page.locator("#lid .cd-spot")).toHaveCount(2);
});

test("a 120 chosen for a lid survives a reload", async ({ page }) => {
  await goHash(page, "#guided");
  const g = page.locator("#guided");
  for (const k of ["320", "120"]) await g.getByRole("button", { name: `One more ${k}` }).click();
  await g.locator("fieldset.where").getByLabel("Left spot on 320 #1").check();
  await page.evaluate(() => (window as any).sortimo.store.flush());
  await goHash(page, "#guided");
  await reloadFresh(page);
  await expect(page.locator("#guided fieldset.where").getByLabel("Left spot on 320 #1")).toBeChecked();
});

// ---- GU-06: step 4, Export. The renders are stood in for by a fake client.render (one job per call,
// finished by the test), so order, pause, cancel and retry are checked without waiting for OpenSCAD.
// One test at the end renders for real.

/** Garage kit: a 330 holding Big (2 x 2) once and a 320 holding Small (1 x 1) twice and Wide (1 x 2). */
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

/** Replaces client.render with jobs the test finishes by hand; window.__jobs lists them in the order they start. */
const fakeRenders = (page: Page) => page.evaluate(() => {
  const w = window as any, c = w.sortimo.client;
  w.__jobs = [];
  let n = 1000;
  w.__stl = () => { const b = new ArrayBuffer(134); const v = new DataView(b); v.setUint32(80, 1, true); [0, 0, 1, 0, 0, 0, 10, 0, 0, 0, 10, 0].forEach((x, i) => v.setFloat32(84 + 4 * i, x, true)); return b; };
  c.render = (_entry: string, defines: string[]) => {
    const job: any = { id: n++, defines, status: "rendering" }; // an idle client starts the job inside render()
    job.result = new Promise((r) => (job.finish = r));
    w.__jobs.push(job);
    c.listeners.forEach((fn: any) => fn(job.id, "rendering"));
    return job;
  };
  const cancel = c.cancel.bind(c);
  c.cancel = (id: number) => {
    const j = w.__jobs.find((x: any) => x.id === id);
    if (j) j.finish({ ok: false, ms: 0, setupMs: 0, exitCode: "cancelled", logs: [] }); else cancel(id);
  };
});
const finishJob = (page: Page, i: number, ok = true) => page.evaluate(([i, ok]) => {
  const w = window as any;
  w.__jobs[i as number].finish(ok ? { ok: true, stl: w.__stl(), ms: 1200, setupMs: 0, exitCode: 0, logs: [] } : { ok: false, ms: 0, setupMs: 0, exitCode: "boom", logs: [] });
}, [i, ok] as const);
const jobCount = (page: Page) => page.evaluate(() => (window as any).__jobs.length);
const startedFootprints = (page: Page) => page.evaluate(() => (window as any).__jobs.map((j: any) => j.defines.filter((d: string) => /^footprint_[xy]=/.test(d)).join(",")));

async function openExport(page: Page) {
  await goHash(page, "#guided/export");
  await page.evaluate(async () => {
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await seedBins(page);
  await fakeRenders(page);
}
const row = (page: Page, name: string) => page.locator(`#guided .qrows li:has(.nm:text-is("${name}"))`);

test("step 4 lists the bins by case, with the Files panel beside the queue", async ({ page }) => {
  await openExport(page);
  const g = page.locator("#guided");
  await expect(g.locator('.stepper button[aria-current="step"]')).toHaveText("4 Export");
  const cases = g.locator(".qcase");
  await expect(cases).toHaveCount(2);
  await expect(cases.nth(0).locator("h3")).toContainText("330 #1");
  await expect(cases.nth(0).locator(".qrows li")).toHaveText([/Big v1\s+2 × 2/]);
  await expect(cases.nth(1).locator("h3")).toContainText("320 #1");
  await expect(cases.nth(1).locator(".qrows li .nm")).toHaveText(["Small v1 × 2", "Wide v1"]);
  await expect(g.locator("#gx-start")).toHaveText("Render 3 bins");
  await expect(g.locator("#gx-pause")).toBeDisabled();
  await expect(g.locator("#gx-cancel")).toBeDisabled();
  await expect(g.locator('[data-order="case"]')).toHaveAttribute("aria-pressed", "true");
  await expect(g.locator("#gx-count")).toHaveText("0 of 3 done");
  const files = g.locator("aside.files");
  await expect(files.locator("#gx-zip")).toBeDisabled();
  await expect(files.locator("#gx-zip-note")).toHaveText("0 ready");
  await expect(files.locator("#gx-3mf")).toBeDisabled();
  await expect(files.locator("#gx-3mf-note")).toHaveText("unlocks when all are done · 0 of 3");
  await expect(files.locator("#gx-bed")).toHaveText(/Print bed 256 × 256 · Edit/);
  await expect(files.locator("#gx-magnets")).toHaveText("Magnet holes: on");
  await expect(files.locator("#gx-cards")).toBeHidden(); // M-10: no line when none are needed
  await expect(page.locator("#guided-next")).toHaveText("Done: open the canvas");
});

test("with no bins placed the step says so and offers nothing to render", async ({ page }) => {
  await goHash(page, "#guided/export");
  await expect(page.locator("#gx-empty")).toContainText("No bins are placed yet");
  await expect(page.locator("#gx-actions button")).toHaveCount(0);
  await expect(page.locator("#gx-zip")).toBeDisabled();
});

test("the queue runs by case, the zip is there mid-run, Pause holds the next bin, the 3MF unlocks at the end", async ({ page }) => {
  await openExport(page);
  const g = page.locator("#guided");
  await g.locator("#gx-start").click();
  await expect.poll(() => jobCount(page)).toBe(1);
  expect((await startedFootprints(page))[0]).toContain("footprint_x=2"); // the 330 first
  await expect(row(page, "Big v1")).toHaveAttribute("data-status", "rendering");
  await expect(row(page, "Small v1 × 2")).toHaveAttribute("data-status", "queued");
  await expect(row(page, "Small v1 × 2").locator(".st")).toHaveText("Waiting");
  await expect(g.locator("#gx-pause")).toBeEnabled();
  await expect(g.locator("#gx-start")).toBeDisabled();

  await finishJob(page, 0);
  await expect(row(page, "Big v1").locator(".st")).toHaveText("Done in 1.2 s");
  await expect(g.locator(".qcase").nth(0).locator("h3")).toContainText("1 of 1 done");
  await expect(g.locator("#gx-count")).toHaveText("1 of 3 done");
  await expect(g.locator("#gx-zip-note")).toHaveText("1 ready");
  await expect(g.locator("#gx-3mf")).toBeDisabled();
  await expect(g.locator("#gx-3mf-note")).toHaveText("unlocks when all are done · 1 of 3");

  // The zip can be had now, with the one bin that is ready.
  const [dl] = await Promise.all([page.waitForEvent("download"), g.locator("#gx-zip").click()]);
  expect(dl.suggestedFilename()).toBe("Garage_kit_bins.zip");
  const list = execFileSync("unzip", ["-Z1", (await dl.path())!]).toString().trim().split("\n");
  expect(list).toEqual(["Big_v1.stl"]);
  await expect(g.locator("#gx-file-msg")).toContainText("Garage_kit_bins.zip: 1 bin");

  // Pause: the bin that renders now finishes, the next one waits.
  await expect.poll(() => jobCount(page)).toBe(2);
  await g.locator("#gx-pause").click();
  await expect(g.locator("#gx-pause")).toHaveText("Resume");
  await expect(g.locator("#gx-count")).toContainText("Paused");
  await finishJob(page, 1);
  await expect(g.locator("#gx-count")).toHaveText("Paused · 2 of 3 done");
  await page.waitForTimeout(400);
  expect(await jobCount(page)).toBe(2);
  await expect(row(page, "Wide v1")).toHaveAttribute("data-status", "queued");
  await g.locator("#gx-pause").click();
  await expect.poll(() => jobCount(page)).toBe(3);
  await finishJob(page, 2);
  await expect(g.locator("#gx-count")).toHaveText("3 of 3 done");
  await expect(g.locator("#gx-start")).toHaveText("All rendered");
  await expect(g.locator("#gx-progress")).toHaveJSProperty("value", 3);
  await expect(g.locator("#gx-3mf")).toBeEnabled();
  await expect(g.locator("#gx-3mf-note")).toHaveText("ready");

  const [mf] = await Promise.all([page.waitForEvent("download"), g.locator("#gx-3mf").click()]);
  // X-6: one 3MF per case, in one zip when there is more than one case.
  expect(mf.suggestedFilename()).toBe("Garage_kit_bins_3mf.zip");
  expect(execFileSync("unzip", ["-Z1", (await mf.path())!]).toString().trim().split("\n").every((n) => n.endsWith(".3mf"))).toBe(true);

  // The Export tab shows the same run.
  await page.locator('#mode-switch button[data-mode="free"]').click();
  await page.locator('button[data-tab="export"]').click();
  await expect(page.locator('.export-table tr[data-status="done"]')).toHaveCount(3);
});

test("Small first starts with the smallest bin", async ({ page }) => {
  await openExport(page);
  const g = page.locator("#guided");
  await g.locator('[data-order="small"]').click();
  await expect(g.locator('[data-order="small"]')).toHaveAttribute("aria-pressed", "true");
  await g.locator("#gx-start").click();
  await expect.poll(() => jobCount(page)).toBe(1);
  expect((await startedFootprints(page))[0]).toContain("footprint_x=1"); // Small, not the 330's Big
  await finishJob(page, 0);
  await expect.poll(() => jobCount(page)).toBe(2);
  expect((await startedFootprints(page))[1]).toMatch(/footprint_x=1.*footprint_y=2|footprint_y=2.*footprint_x=1/); // Wide (1 x 2) next
});

test("Cancel all stops the run; Retry renders a cancelled bin again", async ({ page }) => {
  await openExport(page);
  const g = page.locator("#guided");
  await g.locator("#gx-start").click();
  await expect.poll(() => jobCount(page)).toBe(1);
  await g.locator("#gx-cancel").click();
  for (const n of ["Big v1", "Small v1 × 2", "Wide v1"]) await expect(row(page, n)).toHaveAttribute("data-status", "cancelled");
  await expect(g.locator("#gx-cancel")).toBeDisabled();
  await expect(g.locator("#gx-start")).toHaveText("Render 3 again");
  await row(page, "Wide v1").locator("[data-retry]").click();
  await expect.poll(() => jobCount(page)).toBe(2);
  await expect(row(page, "Wide v1")).toHaveAttribute("data-status", "rendering");
  await expect(row(page, "Big v1")).toHaveAttribute("data-status", "cancelled"); // only that one
  // A second Retry while the first renders joins the same run. The two Retry buttons sit one above the
  // other, so on a phone two quick taps there read as a double-tap; wait it out as a person would.
  if (test.info().project.use.isMobile) await page.waitForTimeout(500);
  await row(page, "Big v1").locator("[data-retry]").click();
  await expect(row(page, "Big v1")).toHaveAttribute("data-status", "queued");
  await finishJob(page, 1);
  await expect(row(page, "Wide v1")).toHaveAttribute("data-status", "done");
  await expect.poll(() => jobCount(page)).toBe(3);
  await finishJob(page, 2);
  await expect(row(page, "Big v1")).toHaveAttribute("data-status", "done");
  await expect(g.locator("#gx-zip-note")).toHaveText("2 ready");
});

test("a failed bin shows Failed and Retry; the rest of the queue goes on", async ({ page }) => {
  await openExport(page);
  const g = page.locator("#guided");
  await g.locator("#gx-start").click();
  await expect.poll(() => jobCount(page)).toBe(1);
  await finishJob(page, 0, false);
  await expect(row(page, "Big v1").locator(".st")).toHaveText("Failed (boom)");
  await expect.poll(() => jobCount(page)).toBe(2); // the next one started anyway
  await finishJob(page, 1);
  await expect.poll(() => jobCount(page)).toBe(3);
  await finishJob(page, 2);
  await expect(g.locator("#gx-count")).toHaveText("2 of 3 done · some did not finish");
  await expect(g.locator("#gx-3mf")).toBeDisabled(); // not all are done
  await row(page, "Big v1").locator("[data-retry]").click();
  await expect.poll(() => jobCount(page)).toBe(4);
  await finishJob(page, 3);
  await expect(row(page, "Big v1")).toHaveAttribute("data-status", "done");
  await expect(g.locator("#gx-3mf")).toBeEnabled();
});

test("the print bed edits in place from the Files panel", async ({ page }) => {
  await openExport(page);
  const g = page.locator("#guided");
  await g.locator("#gx-bed-edit").click();
  await g.locator('[data-bed="x"]').fill("300");
  await g.locator('[data-bed="x"]').press("Enter");
  await expect(g.locator('[data-bed="x"]')).toHaveValue("300");
  expect(await page.evaluate(() => (window as any).sortimo.store.project.settings.bedX)).toBe(300);
  await g.locator("#gx-bed-ok").click();
  await expect(g.locator("#gx-bed")).toHaveText(/Print bed 300 × 256 · Edit/);
});

test("the Files panel reports magnets and the label cards the bins need", async ({ page }) => {
  await openExport(page);
  await page.evaluate(() => (window as any).sortimo.store.update((p: any) => {
    p.library[1].versions[0].bin.spec.magnets = false;
    Object.assign(p.library[2].versions[0].bin.spec, { labelStyle: "slot", labelText: "M4" });
  }));
  await expect(page.locator("#gx-magnets")).toHaveText("Magnet holes: on for 2 of 3 bins");
  await expect(page.locator("#gx-cards")).toContainText("Label cards: 1 for card slots, 0 for card holders");
});

test("Done: open the canvas leaves for the Free canvas with the same project", async ({ page }) => {
  await openExport(page);
  await page.locator("#guided-next").click();
  await expect(page).toHaveURL(/#planner$/);
  await expect(page.locator("#guided")).toHaveCount(0);
  await expect(page.locator('#mode-switch button[data-mode="free"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#project-name")).toHaveValue("Garage kit");
});

test("the step renders a bin for real and the zip holds a valid STL", async ({ page }) => {
  await goHash(page, "#guided/export");
  await page.evaluate(async () => {
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await page.evaluate(() => {
    const s = (window as any).sortimo;
    s.store.update((p: any) => {
      p.name = "Real";
      p.library = [{ id: "b1", name: "One", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { ...s.DEFAULT_BIN } }] }];
      p.cases = [{ id: "c1", kind: "320", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 0 }] }];
    });
  });
  await page.locator("#gx-start").click();
  await expect(row(page, "One v1")).toHaveAttribute("data-status", "done", { timeout: 180_000 });
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("#gx-zip").click()]);
  expect(dl.suggestedFilename()).toBe("Real_bins.zip");
  const path = (await dl.path())!;
  expect(readFileSync(path).subarray(0, 2).toString()).toBe("PK");
  expect(execFileSync("unzip", ["-Z1", path]).toString().trim()).toBe("One_v1.stl");
  expect(execFileSync("unzip", ["-t", path]).toString()).toContain("No errors detected");
});

test("GU-05 / O-12 step 3: one chip per placed bin (a repeated name adds size and place), edit dividers/label/height, Save and next bin asks the three choices", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await seedBins(page);
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => { p.cases[0].placements.push({ binId: "b2", version: 1, x: 2, y: 0, rot: 0 }); }); s.store.flush(); });
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
  const g = page.locator("#guided .step-bins");
  await expect(g.locator(".bin-group h3")).toHaveText(["330 #1 · 2", "320 #1 · 3"]);
  await expect(g.locator('.bin-chip[data-case="c2"]')).toHaveText([/^Small · 1 × 1 · [A-F]1$/, /^Small · 1 × 1 · [A-F]2$/, "Wide"]);
  await expect(g.locator(".bin-chip.current")).toHaveText(["Big"]);
  await expect(g.getByTestId("dv-top").locator("svg.dv-top-svg")).toBeVisible();
  // L-15: the mini plan draws the bins as the plan does; this bin carries the accent outline (.gb-here).
  await expect(g.locator(".mini-plan .gb-here")).toHaveCount(1);
  await expect(g.locator("#gb-multi")).toHaveCount(0);
  // L-15: "Save and next bin" is the footer's main button (#guided-next). No change: it just moves on.
  await page.locator("#guided-next").click();
  await expect(g.locator(".bin-chip.done")).toHaveText(["✓ Big"]);
  await expect(g.locator(".bin-chip.current")).toHaveText(["Small"]); // O-12: one chip per placed bin
  await expect(g.locator("#gb-multi")).toContainText("used in 2 cases");
  // The other case's first Small takes the light, and "Where it sits" follows it.
  await g.locator('.bin-chip[data-case="c2"]').first().click();
  await expect(g.locator(".bin-chip.current")).toHaveCount(1);
  await expect(g.locator('.bin-chip[data-case="c2"].current')).toHaveText(/^Small · 1 × 1/);
  await expect(g.locator(".gb-where figcaption")).toHaveText("Where it sits · 320 #1");
  // Change dividers and height; Save and next asks the three choices; Update v1 changes every Small.
  await g.getByRole("button", { name: "Across: one divider more" }).click(); // N-09: the Lane N control
  await g.getByRole("button", { name: "Across: one divider more" }).click();
  await g.locator(".seg label", { hasText: "H95" }).click();
  await expect(g.getByRole("radio", { name: "H95" })).toBeChecked();
  await expect(g.locator("#gb-status")).toContainText("Changed from v1");
  await page.locator("#guided-next").click();
  const dlg = page.locator("#gl-save");
  await expect(dlg).toBeVisible();
  await expect(dlg.locator("#gl-ch-update")).toContainText("Update v1 for all 3 bins");
  await dlg.locator("#gl-ch-update").click();
  await expect(g.locator(".bin-chip.current")).toHaveText([/^Small · 1 × 1 · [A-F]2$/]); // the next one after it
  const st = await page.evaluate(() => { const p = (window as any).sortimo.store.project; const b = p.library.find((x: any) => x.id === "b2"); return { n: b.versions.length, zx: b.versions[0].bin.spec.zonesX, h: b.versions[0].bin.spec.height, vs: p.cases.flatMap((c: any) => c.placements.filter((q: any) => q.ref?.id === "b2").map((q: any) => q.ref?.version)) }; });
  expect(st).toEqual({ n: 1, zx: "1,1,1", h: "H95", vs: [1, 1, 1] });
});

test("O-12 step 3: a loose bin changes at once, the footer says Next bin, Save as type opens the Workshop's dialog", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => {
    p.library = [{ id: "b1", name: "Big", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 2 } }] }];
    p.cases = [{ id: "c1", kind: "320", placements: [
      { spec: { ...s.DEFAULT_BIN, footprintX: 1, footprintY: 1 }, name: "Ferrules", x: 0, y: 0, rot: 0 },
      { binId: "b1", version: 1, x: 2, y: 0, rot: 0 },
    ] }];
  }); s.store.flush(); });
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
  const g = page.locator("#guided .step-bins"), next = page.locator("#guided-next");
  await expect(g.locator(".bin-chip.current")).toHaveText(["Ferrules"]);
  await expect(g.locator(".gb-bin .chip.ver.loose")).toHaveText("not linked");
  await expect(g.locator("#gb-status")).toHaveText("Not linked. Changes apply to this bin at once.");
  await expect(next).toHaveText("Next bin");
  await g.getByRole("button", { name: "Across: one divider more" }).click();
  await expect.poll(() => page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements[0].bin.spec.zonesX)).toBe("1,1");
  await expect(g.locator("#gdv-n-x")).toHaveText("1");
  // Next bin goes on without a dialog; the linked one is last.
  await next.click();
  await expect(page.locator("#gl-save")).toHaveCount(0);
  await expect(g.locator(".bin-chip.done")).toHaveText(["✓ Ferrules"]);
  await expect(g.locator(".bin-chip.current")).toHaveText(["Big"]);
  await expect(next).toHaveText("Next: export");
  // Save as type… on the loose bin opens the Workshop with the O-08 dialog.
  await g.locator(".bin-chip", { hasText: "Ferrules" }).click();
  await g.locator("#gb-save-type").click();
  await expect(page).toHaveURL(/#workshop$/);
  await expect(page.locator("#save-dialog")).toBeVisible();
  await expect(page.locator("#sv-title")).toHaveText("Save to library");
  await expect(page.locator("#sv-name")).toHaveValue("Ferrules");
});

test("J-02 step 3: Custom mm height (15 to 150 mm) saves as a number; saved bins get a ✓ chip", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await seedBins(page);
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
  const g = page.locator("#guided .step-bins");
  await expect(g.locator(".bin-chip.current")).toHaveText(["Big"]);
  await expect(g.getByRole("radiogroup", { name: "Height" }).getByRole("radio")).toHaveCount(3);
  await expect(g.locator('input[name="hmm"]')).toHaveCount(0);
  await g.locator(".seg label", { hasText: "Custom mm" }).click();
  // (L-15: the footer's Next, #guided-next, saves the bin.)
  await expect(g.getByRole("radio", { name: "Custom mm" })).toBeChecked();
  const mm = g.locator('input[name="hmm"]');
  await expect(mm).toHaveValue("63.5");
  // Out of range comes back to the nearest end, as in the Workshop.
  await mm.fill("200");
  await mm.dispatchEvent("change");
  await expect(g.locator('input[name="hmm"]')).toHaveValue("150");
  await g.locator('input[name="hmm"]').fill("80");
  await g.locator('input[name="hmm"]').dispatchEvent("change");
  await expect(g.locator(".bin-edit figure > figcaption").first()).toContainText("80 mm");
  await page.locator("#guided-next").click();
  await page.locator("#gl-ch-new").click(); // O-12: the three choices; a new version for this bin
  await expect(g.locator(".bin-chip.done").first()).toHaveText("✓ Big");
  const h = await page.evaluate(() => { const b = (window as any).sortimo.store.project.library.find((x: any) => x.versions.at(-1).bin.name === "Big"); return b.versions.at(-1).bin.spec.height; });
  expect(h).toBe(80);
  // Back to a preset hides the mm field.
  await g.locator(".bin-chip", { hasText: "Big" }).click();
  await expect(g.getByRole("radio", { name: "Custom mm" })).toBeChecked();
  await g.locator(".seg label", { hasText: "H95" }).click();
  await expect(g.locator('input[name="hmm"]')).toHaveCount(0);
});

test("GU-03 step 2: one case at a time, 'Fill the T-BOXX 120', n of N filled, only sizes with a valid spot", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => { p.cases = [{ id: "a", kind: "120", placements: [] }, { id: "b", kind: "320", placements: [] }]; }); s.store.flush(); });
  await goHash(page, "#guided/layout");
  await reloadFresh(page);
  const g = page.locator("#guided .step-layout");
  await expect(g.locator("#gl-title")).toHaveText("Fill the T-BOXX 120");
  await expect(g.locator("#gl-fill")).toHaveText("0 of 17.5 filled");
  await expect(g.locator(".gl-case.current")).toHaveText("120 #1");
  await expect(g.locator(".planner-cols > .cases")).toBeHidden();
  // Empty 120: a 4 x 3 fits (rotated). After a 3 x 3 it has no valid spot left: no longer offered.
  await expect(g.locator('#size-palette [data-size="4x3"]')).toBeVisible();
  await g.locator('#size-palette [data-size="3x3"]').click();
  await expect(g.locator("#gl-fill")).toHaveText("9 of 17.5 filled");
  await expect(g.locator("#grid g.bin")).toHaveCount(1);
  await expect(g.locator('#size-palette li.nospot [data-size="4x3"]')).toBeVisible(); // T157 O-8: greyed, not hidden
  await expect(g.locator('#size-palette [data-size="1x1"]')).toBeVisible();
  // The 320 chip switches the case.
  await g.locator('.gl-case:has-text("320 #1")').click();
  await expect(g.locator("#gl-title")).toHaveText("Fill the T-BOXX 320");
  await expect(g.locator("#gl-fill")).toHaveText("0 of 48 filled");
  await expect(g.locator("#grid g.bin")).toHaveCount(0);
});

test("GU-04 label-edge picture picker: four cards, 'Rotated to fit' on a turned half bin, same picker in the workshop", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => {
    p.library = [{ id: "h1", name: "Spare parts", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { ...s.DEFAULT_BIN, footprintX: 1.5, footprintY: 3, label: true, labelEdge: "back" } }] }];
    p.cases = [{ id: "a", kind: "120", placements: [{ binId: "h1", version: 1, x: 0, y: 0, rot: 180 }] }];
  }); s.store.flush(); });
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
  const g = page.locator("#guided .step-bins");
  // L-15: step 3 shows the label edge as one segment (Hinge · Handle · Left · Right), not picture cards.
  await expect(g.locator(".gb-edge label")).toHaveText(["Hinge", "Handle", "Left", "Right"]);
  await expect(g.getByRole("radio", { name: "Hinge" })).toBeChecked();
  await expect(g.locator(".ep-rotated")).toContainText("Rotated to fit.");
  await expect(g.locator(".ep-rotated")).toContainText("turned 180°");
  await g.locator(".gb-edge label", { hasText: "Handle" }).click();
  await expect(g.getByRole("radio", { name: "Handle" })).toBeChecked();
  await expect(g.locator("#gb-status")).toContainText("Changed from v1");
  // The workshop uses the same picker, with the note for this bin.
  await g.locator("#gb-more").click();
  await expect(page).toHaveURL(/#workshop$/);
  await openLabels(page);
  const w = page.locator("#label-picker");
  await expect(w.locator(".lp-band .lb-short")).toHaveText(["HINGE", "HANDLE", "LEFT", "RIGHT"]); // the side names are on the bars
  await expect(w.locator(".ep-rotated")).toBeVisible(); // A65 §6: the note sits under the whole-side label's row
  await expect(w.locator(".ep-rotated")).toContainText("turned 180°");
  await w.locator('.lp-band[data-side="left"]').click(); // A62: opens the dialog with that side chosen
  await clickGo(page.locator("#label-dialog"));
  await expect(w.locator('li[data-entry="left"]')).toHaveCount(1);
});

test("I-10 step 2: the selected bin shows four edge cards, the rotated note and chips of sizes that fit the spot", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => {
    const spec = (o: object) => ({ ...s.DEFAULT_BIN, label: true, labelEdge: "back", ...o });
    p.library = [
      { id: "h1", name: "Spare parts", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec({ footprintX: 1.5, footprintY: 3 }) }] },
      { id: "h2", name: "Half fuses", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec({ footprintX: 1.5, footprintY: 2 }) }] },
      { id: "w1", name: "Wide", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec({ footprintX: 2, footprintY: 2 }) }] },
    ];
    p.cases = [{ id: "a", kind: "120", placements: [{ binId: "h1", version: 1, x: 0, y: 0, rot: 180 }] }];
  }); s.store.flush(); });
  await goHash(page, "#guided/layout");
  await reloadFresh(page);
  const g = page.locator("#guided .step-layout");
  await expect(g.locator("#gl-edit")).toBeHidden(); // nothing selected yet
  await g.locator("#grid g.bin").first().click();
  const e = g.locator("#gl-edit");
  await expect(e.locator("#gl-edit-title")).toHaveText("Spare parts · 1.5 × 3 half bin");
  await expect(e.locator(".ep-card")).toHaveText(["Hinge", "Handle", "Left", "Right"]);
  await expect(e.locator(".ep-card svg.ep-mini")).toHaveCount(4);
  await expect(e.locator('.ep-card[data-edge="back"] input')).toBeChecked();
  await expect(e.locator(".ep-rotated")).toContainText("Rotated to fit.");
  await expect(e.locator(".ep-rotated")).toContainText("turned 180°");
  // Chips: sizes 1.5 wide that fit the column from this spot (the 1.5 x 5 only if nothing is above it), and library bins of that width.
  await expect(e.locator("#gl-fits-title")).toHaveText("Fits the 1.5 column");
  await expect(e.locator(".gl-fits [data-swap-size]")).toHaveText(["1.5 × 1", "1.5 × 2", "1.5 × 3", "1.5 × 4", "1.5 × 5"]);
  await expect(e.locator("[data-swap-bin]")).toHaveText(["From library: Half fuses"]); // the 2 x 2 "Wide" does not fit the column
  // O-11: on a linked bin a card asks the three choices; Cancel puts the edge back.
  await e.locator('.ep-card[data-edge="left"]').click();
  const dlg = page.locator("#gl-save");
  await expect(dlg).toBeVisible();
  await expect(dlg.locator("#gl-ch-new")).toContainText("New version v2");
  await expect(dlg.locator("#gl-ch-update")).toContainText("Update v1 (1 bin)");
  await expect(dlg.locator("#gl-ch-this")).toContainText("Only this bin");
  await dlg.locator("#gl-ch-cancel").click();
  await expect(dlg).toBeHidden();
  await expect(e.locator('.ep-card[data-edge="back"] input')).toBeChecked();
  expect(await page.evaluate(() => (window as any).sortimo.store.project.library[0].versions.length)).toBe(1);
  // New version: this bin moves to v2 with that edge.
  await e.locator('.ep-card[data-edge="left"]').click();
  await dlg.locator("#gl-ch-new").click();
  let st = await page.evaluate(() => { const p = (window as any).sortimo.store.project; return { edges: p.library[0].versions.map((v: any) => v.bin.spec.labelEdge), ver: p.cases[0].placements[0].ref?.version }; });
  expect(st).toEqual({ edges: ["back", "left"], ver: 2 });
  await expect(e.locator('.ep-card[data-edge="left"] input')).toBeChecked();
  await expect(e.locator(".ep-rotated")).toContainText("turned 180°");
  // O-11: a chip resizes this bin in the same spot and keeps its settings (still turned 180° into the half column);
  // a linked bin unlinks, with the bar.
  const libBefore = await page.evaluate(() => (window as any).sortimo.store.project.library.length);
  await e.locator('[data-swap-size="1.5x5"]').click();
  const sw = await page.evaluate(() => { const p = (window as any).sortimo.store.project, q = p.cases[0].placements[0]; return { binId: q.ref?.id, fx: q.bin!.spec.footprintX, fy: q.bin!.spec.footprintY, edge: q.bin!.spec.labelEdge, x: q.x, rot: q.rot, lib: p.library.length }; });
  expect(sw).toEqual({ binId: undefined, fx: 1.5, fy: 5, edge: "left", x: 0, rot: 180, lib: libBefore });
  await expect(e.locator("#gl-edit-title")).toHaveText("Spare parts · 1.5 × 5 half bin");
  await expect(g.locator("#undo-bar")).toContainText("Unlinked from Spare parts v2.");
  // The bar is slim, so the case keeps 0.9 px/mm and its "rotated" tag.
  await expect(g.locator("#grid .rotated-tag")).toHaveCount(1);
});

test("I-11 wording: a step line, a Next that names the step, a subtitle per case kind read from the model, × in headers", async ({ page }) => {
  await goHash(page, "#guided/cases");
  const g = page.locator("#guided");
  const line = g.locator("#guided-stepline"), next = page.locator("#guided-next");
  // Step 1: the line, the subtitles and the Next label.
  await expect(line).toHaveText("Step 1 of 4");
  await expect(g.locator('.kind[data-kind="320"] .sub')).toHaveText("8 × 6 cells · H63 bins");
  await expect(g.locator('.kind[data-kind="330"] .sub')).toHaveText("8 × 6 cells · H95 bins");
  await expect(g.locator('.kind[data-kind="120"] .sub')).toHaveText("3.5 × 5 cells · H63 bins · sits on a 320/330 lid or another 120");
  await g.getByRole("button", { name: "One more 320" }).click();
  await expect(next).toHaveText("Next: lay out cases");
  // Step 2: "case n of N", the next step named, × in the plan header.
  await seedBins(page);
  await next.click();
  await expect(line).toHaveText("Step 2 of 4 · case 1 of 2");
  await expect(next).toHaveText("Next: bins");
  await expect(page.locator("#board-title")).toContainText("8 × 6 ·") /* L-16: "8 × 6 · H63", no "cells" */;
  await expect(page.locator("#board-title")).not.toContainText("8 x 6");
  await g.locator('.gl-case:has-text("320 #1")').click();
  await expect(line).toHaveText("Step 2 of 4 · case 2 of 2");
  // Step 3: "bin n of N" follows the current bin chip.
  await next.click();
  await expect(line).toHaveText("Step 3 of 4 · bin 1 of 4"); // O-12: one per placed bin
  // L-15: "Next: export" is for the last bin only; before it the footer says Save and next bin.
  await expect(next).toHaveText("Save and next bin");
  await page.locator("#guided-next").click();
  await expect(line).toHaveText("Step 3 of 4 · bin 2 of 4");
  await next.click();
  await expect(line).toHaveText("Step 3 of 4 · bin 3 of 4");
  // L-15: the last bin's Next says Next: export.
  await next.click();
  await expect(line).toHaveText("Step 3 of 4 · bin 4 of 4");
  await expect(next).toHaveText("Next: export");
  // Step 4: the bare line; the last button is Done; sizes use ×.
  await next.click();
  await expect(line).toHaveText("Step 4 of 4");
  await expect(next).toHaveText("Done: open the canvas");
  await expect(row(page, "Big v1").locator(".sz")).toHaveText("2 × 2 · H63"); // M-10: the height too
  // Back to step 1 drops the tail again.
  await g.locator('.stepper button[data-step="cases"]').click();
  await expect(line).toHaveText("Step 1 of 4");
});

test("I-16 step 4: every row has a tint dot, a bar and a status chip; a done row has a download for its file", async ({ page }) => {
  await openExport(page);
  const g = page.locator("#guided");
  const rows = g.locator(".qrows li");
  await expect(rows).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    const li = rows.nth(i);
    await expect(li.locator(".swatch")).toHaveAttribute("style", /background:#[0-9a-f]{6}/i);
    await expect(li.locator("progress.row-progress")).toHaveCount(1);
    await expect(li.locator(".st.rchip")).toHaveText("Not started");
    await expect(li.locator("[data-dl]")).toHaveCount(0);
  }
  await g.locator("#gx-start").click();
  await expect.poll(() => jobCount(page)).toBe(1);
  const big = row(page, "Big v1");
  await expect(big.locator(".st.rchip")).toHaveText(/^Rendering/);
  await expect(big.locator("progress.row-progress")).toHaveJSProperty("max", 1); // indeterminate while it renders
  await expect(big.locator("[data-dl]")).toHaveCount(0);
  await finishJob(page, 0);
  await expect(big.locator(".st.rchip")).toHaveText("Done in 1.2 s");
  await expect(big.locator("progress.row-progress")).toHaveJSProperty("value", 1);
  await expect(row(page, "Wide v1").locator("progress.row-progress")).toHaveJSProperty("value", 0);
  await expect(row(page, "Wide v1").locator("[data-dl]")).toHaveCount(0);
  const [dl] = await Promise.all([page.waitForEvent("download"), big.locator("[data-dl]").click()]);
  expect(dl.suggestedFilename()).toBe("Big_v1.stl");
  expect(readFileSync((await dl.path())!).length).toBeGreaterThan(84);
  // Every row still has all three parts, whatever its state.
  for (let i = 0; i < 3; i++) {
    const li = rows.nth(i);
    await expect(li.locator(".swatch")).toHaveCount(1);
    await expect(li.locator("progress.row-progress")).toHaveCount(1);
    await expect(li.locator(".st.rchip")).toHaveCount(1);
  }
});
