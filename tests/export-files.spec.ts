// EX-05 pause and order, EX-06 files panel, on the Export tab. The renders are stood in for by a fake
// client.render that the test finishes by hand (as in export-pill.spec.ts), so the queue stays where the
// test puts it. Run with PW_PORT=4196 after `vite build`.
import { expect, test, type Page } from "@playwright/test";
import { goHash } from "./reload";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

/** A 330 holding Big (2 x 2) and a 320 holding Small (1 x 1) and Wide (1 x 2): By case runs Big, Small, Wide; Small first runs Small, Wide, Big. */
const seed = (page: Page) => page.evaluate(() => {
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
      { id: "c2", kind: "320", placements: [{ binId: "b2", version: 1, x: 0, y: 0, rot: 0 }, { binId: "b3", version: 1, x: 2, y: 0, rot: 0 }] },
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

async function open(page: Page) {
  await goHash(page, "./#export");
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await seed(page);
  await fakeRenders(page);
}

const row = (page: Page, key: string) => page.locator(`tr[data-row="${key}"]`);

test("EX-05: Small first runs the smallest footprint ahead of the cases", async ({ page }) => {
  await open(page);
  const small = page.locator('.export [data-order="small"]'), byCase = page.locator('.export [data-order="case"]');
  await expect(byCase).toHaveAttribute("aria-pressed", "true");
  await expect(small).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#export-pause")).toBeDisabled();

  await small.click();
  await expect(small).toHaveAttribute("aria-pressed", "true");
  await page.click("#export-start");
  await expect(row(page, "b2@1")).toHaveAttribute("data-status", "rendering");
  await expect(row(page, "b1@1")).toHaveAttribute("data-status", "queued");
  await finishJob(page, 0);
  await expect(row(page, "b3@1")).toHaveAttribute("data-status", "rendering"); // 1 x 2 before 2 x 2
  await finishJob(page, 1);
  await expect(row(page, "b1@1")).toHaveAttribute("data-status", "rendering");
  await finishJob(page, 2);
  await expect(page.locator("#export-3mf")).toBeEnabled();

});

test("EX-05, EX-06: pause holds the next bin, the zip downloads during the run, the 3MF unlocks at the end", async ({ page }) => {
  await open(page);
  await expect(page.locator("#export-zip")).toBeDisabled();
  await expect(page.locator("#export-zip-note")).toHaveText("0 ready");
  await expect(page.locator("#export-3mf")).toBeDisabled();
  await expect(page.locator("#export-3mf-note")).toHaveText("unlocks when all are done · 0 of 3");
  await expect(page.locator("#export-bed")).toHaveText(/Print bed 256 × 256 · Edit/);
  await expect(page.locator("#export-magnets")).toHaveText("Magnet holes: on");

  await page.click("#export-start");
  await expect(row(page, "b1@1")).toHaveAttribute("data-status", "rendering"); // By case: Big first
  await finishJob(page, 0);
  await expect(row(page, "b2@1")).toHaveAttribute("data-status", "rendering");
  await expect(page.locator("#export-zip")).toBeEnabled();
  await expect(page.locator("#export-zip-note")).toHaveText("1 ready");
  await expect(page.locator("#export-3mf")).toBeDisabled();
  await expect(page.locator("#export-3mf-note")).toHaveText("unlocks when all are done · 1 of 3");

  // Pause: Small, which is rendering, finishes; Wide is held back.
  await page.click("#export-pause");
  await expect(page.locator("#export-pause")).toHaveText("Resume");
  await expect(page.locator("#export-count")).toHaveText("Paused · 1 of 3 finished");
  await finishJob(page, 1);
  await expect(row(page, "b2@1")).toHaveAttribute("data-status", "done");
  await expect(page.locator("#export-count")).toHaveText("Paused · 2 of 3 finished");
  await expect(row(page, "b3@1")).toHaveAttribute("data-status", "queued");
  await page.waitForTimeout(500);
  expect(await jobCount(page)).toBe(2);

  // The zip of what is ready, while the run is paused and not finished.
  await expect(page.locator("#export-zip-note")).toHaveText("2 ready");
  const [z] = await Promise.all([page.waitForEvent("download"), page.click("#export-zip")]);
  expect(z.suggestedFilename()).toBe("Garage_kit_bins.zip");
  const list = execFileSync("unzip", ["-Z1", (await z.path())!]).toString().trim().split("\n");
  expect(list.length).toBe(2);
  await expect(page.locator("#export-note")).toContainText("Garage_kit_bins.zip: 2 bins");
  await expect(page.locator("#export-note")).toContainText("Missing (not rendered): Wide v1");

  // Resume: Wide starts; once it is done the 3MF unlocks.
  await page.click("#export-pause");
  await expect(page.locator("#export-pause")).toHaveText("Pause");
  await expect(row(page, "b3@1")).toHaveAttribute("data-status", "rendering");
  await expect(page.locator("#export-3mf")).toBeDisabled();
  await finishJob(page, 2);
  await expect(page.locator("#export-3mf")).toBeEnabled();
  await expect(page.locator("#export-3mf-note")).toHaveText("ready");
  await expect(page.locator("#export-zip-note")).toHaveText("3 ready");
  await expect(page.locator("#export-pause")).toBeDisabled();
  // X-6 "One 3MF per case": two cases, so a zip with one 3MF each, holding only that case's bins.
  await expect(page.locator("#export-3mf")).toHaveText("One 3MF per case");
  const [m] = await Promise.all([page.waitForEvent("download"), page.click("#export-3mf")]);
  expect(m.suggestedFilename()).toBe("Garage_kit_bins_3mf.zip");
  const zipPath = (await m.path())!;
  expect(execFileSync("unzip", ["-Z1", zipPath]).toString().trim().split("\n")).toEqual(["Garage_kit_330_1.3mf", "Garage_kit_320_1.3mf"]);
  await expect(page.locator("#export-note")).toContainText("2 3MF files (330 #1, 320 #1)");
  const objects = (file: string) => {
    const tmp = `test-results/ex06-${file}`;
    writeFileSync(tmp, execFileSync("unzip", ["-p", zipPath, file]));
    const model = execFileSync("unzip", ["-p", tmp, "3D/3dmodel.model"]).toString();
    return model.match(/<object /g)?.length;
  };
  expect(objects("Garage_kit_330_1.3mf")).toBe(1);
  expect(objects("Garage_kit_320_1.3mf")).toBe(2);
  expect(readFileSync(zipPath).length).toBeGreaterThan(200);
});

test("EX-06: the print bed summary has an Edit that opens the two fields", async ({ page }) => {
  await open(page);
  await page.click("#export-bed-edit");
  const x = page.locator('#export-bed [data-bed="x"]');
  await expect(x).toBeVisible();
  await x.fill("300");
  await x.dispatchEvent("change");
  await expect(x).toHaveValue("300");      // still editing after the change
  await page.click("#export-bed-ok");
  await expect(page.locator("#export-bed")).toHaveText(/Print bed 300 × 256 · Edit/);
});
