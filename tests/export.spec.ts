import { test, expect, type Page } from "@playwright/test";
import { reloadFresh, goHash, showLibrary, addTypes, placeType } from "./reload";
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync } from "node:fs";

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await reloadFresh(page);
});

async function quickAdd(page: Page, x: number, y: number) {
  await page.fill('#quick-add input[name="x"]', String(x));
  await page.fill('#quick-add input[name="y"]', String(y));
  await page.click("#quick-add button");
}

async function download(page: Page, button: "#export-zip" | "#export-3mf") {
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click(button)]);
  const path = (await dl.path())!;
  return { name: dl.suggestedFilename(), path, bytes: readFileSync(path) };
}

test("export: queue renders placed bins, STL zip and 3MF, cache on reload, cancel a queued bin (E-01, E-02)", async ({ page }) => {
  await goHash(page, "./#export");
  await expect(page.locator("#export-empty")).toBeVisible();

  await goHash(page, "./#planner");
  await page.click('[data-add-case="320"]');
  await addTypes(page, [[1, 1], [1, 2]]); // O-03: library types, so the rows have versions
  await placeType(page, "1x1");
  await placeType(page, "1x1"); // 1x1 twice
  await placeType(page, "1x2"); // placed once
  await expect(page.locator("#grid g.bin")).toHaveCount(3);

  await page.click('button[data-tab="export"]');
  const rows = page.locator(".export-table tr[data-row]");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText("1x1 v1");
  await expect(rows.nth(0)).toContainText("2");
  await expect(page.locator("#export-start")).toHaveText("Render and export 2 bins");

  await page.click("#export-start");
  await expect(page.locator("#export-cancel")).toBeVisible();
  await expect(page.locator("#export-3mf")).toBeEnabled({ timeout: 180_000 }); // EX-06: unlocks when every bin is done
  await expect(rows.nth(0)).toHaveAttribute("data-status", "done");
  await expect(rows.nth(1)).toHaveAttribute("data-status", "done");
  await expect(page.locator("#export-zip-note")).toHaveText("2 ready");

  const z = await download(page, "#export-zip");
  await expect(page.locator("#export-note")).toContainText("2 bins");
  expect(z.name).toBe("Untitled_bins.zip");
  expect(z.bytes.subarray(0, 2).toString()).toBe("PK");
  const list = execFileSync("unzip", ["-Z1", z.path]).toString().trim().split("\n");
  expect(list).toEqual(["1x1_v1_x2.stl", "1x2_v1.stl"]);
  expect(execFileSync("unzip", ["-t", z.path]).toString()).toContain("No errors detected");

  // Same renders, packed as one 3MF: 2 objects, 3 build items (one per placed bin).
  const m = await download(page, "#export-3mf");
  expect(m.name).toBe("Untitled_bins.3mf");
  copyFileSync(m.path, "test-results/export.3mf"); // for a manual slicer check
  const model = execFileSync("unzip", ["-p", m.path, "3D/3dmodel.model"], { maxBuffer: 1 << 28 }).toString();
  expect(execFileSync("unzip", ["-Z1", m.path]).toString().trim().split("\n")).toEqual(["[Content_Types].xml", "_rels/.rels", "3D/3dmodel.model"]);
  expect(model.match(/<object /g)?.length).toBe(2);
  expect(model.match(/<item /g)?.length).toBe(3);

  // A reload keeps the project; the STLs come from the IndexedDB cache.
  // A stale entry from another generator commit is evicted on export start.
  const keys = () => page.evaluate(() => new Promise<string[]>((res) => {
    const o = indexedDB.open("sortimo-planner-stl");
    o.onsuccess = () => { const r = o.result.transaction("stl").objectStore("stl").getAllKeys(); r.onsuccess = () => { res(r.result as string[]); o.result.close(); }; };
  }));
  await page.evaluate(() => new Promise((res) => {
    const o = indexedDB.open("sortimo-planner-stl");
    o.onsuccess = () => { const tx = o.result.transaction("stl", "readwrite"); tx.objectStore("stl").put(new ArrayBuffer(4), "oldcommit|x|[]"); tx.oncomplete = () => { o.result.close(); res(0); }; };
  }));
  expect(await keys()).toContain("oldcommit|x|[]");
  await reloadFresh(page);
  await page.click("#export-start");
  await expect(page.locator("#export-3mf")).toBeEnabled({ timeout: 60_000 });
  await expect(rows.nth(0).locator(".st")).toHaveText("Done (cached)");
  await expect(rows.nth(1).locator(".st")).toHaveText("Done (cached)");
  await expect.poll(keys).not.toContain("oldcommit|x|[]");
  expect((await keys()).length).toBe(2);

  // Two new bins: cancel the second while the first renders; the export still
  // packs what finished and names what is missing.
  await page.click('button[data-tab="planner"]');
  await quickAdd(page, 1.5, 1);
  await quickAdd(page, 0.5, 1);
  await page.click('button[data-tab="export"]');
  await expect(rows).toHaveCount(4);
  await page.click("#export-start");
  const fourth = rows.nth(3);
  await expect(fourth).toHaveAttribute("data-status", "queued");
  await fourth.locator("[data-cancel]").click();
  await expect(fourth).toHaveAttribute("data-status", "cancelled");
  await expect(page.locator("#export-cancel")).toHaveCount(0, { timeout: 180_000 }); // the run is over
  await expect(rows.nth(2)).toHaveAttribute("data-status", "done");
  await expect(page.locator("#export-3mf")).toBeDisabled(); // one bin was cancelled, so no 3MF
  await page.click("#export-zip");
  await expect(page.locator("#export-note")).toContainText("Missing (not rendered): 0.5x1 v1.");
  await page.screenshot({ path: "test-results/export.png", fullPage: true });

  // Changing the project adds a bin that is not rendered: the 3MF locks again and the old note goes.
  await page.click('button[data-tab="planner"]');
  await quickAdd(page, 2, 1);
  await page.click('button[data-tab="export"]');
  await expect(page.locator("#export-3mf")).toBeDisabled();
  await expect(page.locator("#export-note")).toHaveText("");
});

test("I-16 Export screen: a tint dot, a bar and a status chip on every row (shared ones too), a download once done", async ({ page }) => {
  await page.evaluate(() => {
    const s = (window as any).sortimo;
    s.store.update((p: any) => {
      const spec = (x: number, y: number) => ({ ...s.DEFAULT_BIN, footprintX: x, footprintY: y });
      p.library = [
        { id: "a", name: "Glue", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(1, 1) }] },
        { id: "b", name: "Tape", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: spec(1, 2) }] },
      ];
      p.cases = [
        { id: "c1", kind: "320", placements: [{ binId: "a", version: 1, x: 0, y: 0, rot: 0 }, { binId: "b", version: 1, x: 2, y: 0, rot: 0 }] },
        { id: "c2", kind: "330", placements: [{ binId: "a", version: 1, x: 0, y: 0, rot: 0 }] },
      ];
    });
    // Jobs the test finishes by hand.
    const w = window as any, c = s.client;
    w.__jobs = [];
    w.__stl = () => { const b = new ArrayBuffer(134); const v = new DataView(b); v.setUint32(80, 1, true); [0, 0, 1, 0, 0, 0, 10, 0, 0, 0, 10, 0].forEach((x, i) => v.setFloat32(84 + 4 * i, x, true)); return b; };
    let n = 2000;
    c.render = (_e: string, defines: string[]) => {
      const job: any = { id: n++, defines, status: "rendering" };
      job.result = new Promise((r) => (job.finish = r));
      w.__jobs.push(job);
      c.listeners.forEach((fn: any) => fn(job.id, "rendering"));
      return job;
    };
  });
  await page.click('button[data-tab="export"]');
  const rows = page.locator(".export-table tr[data-row], .export-table tr.shared");
  await expect(rows).toHaveCount(3); // Glue, Tape, and Glue again under the 330 as a reference
  const parts = async () => {
    for (let i = 0; i < 3; i++) {
      const tr = rows.nth(i);
      await expect(tr.locator(".swatch")).toHaveCount(1);
      await expect(tr.locator("progress.row-progress")).toHaveCount(1);
      await expect(tr.locator(".st.rchip")).toHaveCount(1);
    }
  };
  await parts();
  const glue = page.locator('tr[data-row="a@1"]'), glue2 = page.locator('tr.shared[data-shared="a@1"]');
  await expect(glue.locator(".st")).toHaveText("Not started");
  await expect(glue2.locator(".st")).toHaveText("Not started");
  await expect(glue.locator("[data-dl]")).toHaveCount(0);
  await page.click("#export-start");
  await expect.poll(() => page.evaluate(() => (window as any).__jobs.length)).toBe(1);
  await expect(glue.locator(".st")).toHaveText(/^Rendering/);
  await expect(glue2.locator(".st")).toHaveText(/^Rendering/); // the reference row follows the render
  await page.evaluate(() => { const w = window as any; w.__jobs[0].finish({ ok: true, stl: w.__stl(), ms: 1200, setupMs: 0, exitCode: 0, logs: [] }); });
  await expect(glue.locator(".st")).toHaveText("Done in 1.2 s");
  await expect(glue2.locator(".st")).toHaveText("Done in 1.2 s");
  await expect(glue.locator("progress.row-progress")).toHaveJSProperty("value", 1);
  await expect(glue2.locator("progress.row-progress")).toHaveJSProperty("value", 1);
  await expect(glue2.locator("[data-dl]")).toHaveCount(1);
  await expect(page.locator('tr[data-row="b@1"] [data-dl]')).toHaveCount(0);
  const [dl] = await Promise.all([page.waitForEvent("download"), glue2.locator("[data-dl]").click()]);
  expect(dl.suggestedFilename()).toBe("Glue_v1.stl");
  await parts();
});
