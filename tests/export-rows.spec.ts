import { test, expect } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";
import { readFileSync } from "node:fs";

// EX-02 groups by case, EX-03 bar + download per row, EX-04 Retry with a banner while the queue goes on.
test("export rows: grouped by case, shared bin once, progress and download per row, retry a failed bin", async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await reloadFresh(page);

  await page.evaluate(() => {
    const w = window as any;
    const { store, DEFAULT_BIN } = w.sortimo;
    const bin = (id: string, name: string, x: number, y: number) =>
      ({ id, name, versions: [{ n: 1, spec: { ...DEFAULT_BIN, footprintX: x, footprintY: y }, createdAt: "2026-01-01T00:00:00Z" }] });
    const at = (binId: string, x: number, y: number) => ({ binId, version: 1, x, y, rot: 0 });
    store.update((p: any) => {
      p.library = [bin("a", "Glue", 1, 1), bin("b", "Tape", 1, 2), bin("c", "Pens", 0.5, 1), bin("d", "Spare", 1, 1.5)];
      p.cases = [
        { id: "c1", kind: "320", placements: [at("a", 0, 0), at("b", 2, 0)] },
        { id: "c2", kind: "330", placements: [at("a", 0, 0), at("c", 2, 0)] },
      ];
    });
  });
  await page.click('button[data-tab="export"]');

  // EX-02: a group per case with its bin count; Glue is in both cases but is one row.
  const groups = page.locator("tr.case-group");
  await expect(groups).toHaveCount(3);
  await expect(groups.nth(0)).toContainText("320 #1 · T-BOXX 320");
  await expect(groups.nth(0)).toContainText("2 bins");
  await expect(groups.nth(1)).toContainText("330 #1");
  await expect(groups.nth(1)).toContainText("2 bins");
  await expect(groups.nth(2)).toContainText("Not placed");
  const rows = page.locator(".export-table tr[data-row]");
  await expect(rows).toHaveCount(4);                       // Glue once, not twice
  await expect(page.locator('tr[data-row="a@1"] .swatch')).toHaveCount(1);
  await expect(page.locator('tr[data-row="a@1"]')).toContainText("also in 330 #1");
  await expect(page.locator('tr.shared[data-in="c2"]')).toContainText("rendered once, under 320 #1");
  await expect(page.locator("#export-start")).toHaveText("Render and export 3 bins");

  // The 2nd render call (Tape) fails; the 3rd (Pens) is held back until released, so the banner
  // is checked while the queue is still going; the others are real.
  await page.evaluate(() => {
    const w = window as any;
    const client = w.sortimo.client;
    const real = client.render.bind(client);
    let n = 0;
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    w.__release = release;
    client.render = (...args: unknown[]) => {
      const i = ++n;
      if (i === 2) return { id: 99999, status: "failed", result: Promise.resolve({ ok: false, ms: 0, setupMs: 0, exitCode: "boom", logs: [] }) };
      if (i === 3) {
        let res!: (v: unknown) => void;
        const result = new Promise((r) => (res = r));
        void gate.then(() => real(...args).result.then(res));
        return { id: 99998, status: "queued", result };
      }
      return real(...args);
    };
  });
  await page.click("#export-start");
  const tape = page.locator('tr[data-row="b@1"]');
  const banner = page.locator("#export-banner");
  await expect(banner).toContainText("Tape v1 did not render. Retry it, or carry on.", { timeout: 180_000 }); // first render waits for a cold engine
  await expect(tape).toHaveAttribute("data-status", "failed");
  await expect(tape.locator("[data-retry]")).toBeVisible();
  // The queue keeps going: Pens is still ahead of us when the banner shows, and finishes.
  await expect(page.locator("#export-cancel")).toBeVisible();
  await expect(banner).toContainText("The rest of the queue keeps going");
  await expect(page.locator('tr[data-row="c@1"]')).toHaveAttribute("data-status", "queued");
  await page.evaluate(() => (window as any).__release());
  const glue = page.locator('tr[data-row="a@1"]');
  const pens = page.locator('tr[data-row="c@1"]');
  await expect(pens).toHaveAttribute("data-status", "done", { timeout: 180_000 });
  await expect(glue).toHaveAttribute("data-status", "done");
  await expect(glue.locator("progress.row-progress")).toHaveJSProperty("value", 1);
  await expect(tape.locator("progress.row-progress")).toHaveJSProperty("value", 0);
  await page.click("#export-zip"); // EX-06: the zip is available as soon as a bin is ready
  await expect(page.locator("#export-note")).toContainText("Missing (not rendered): Tape v1.");

  // EX-03: a download on each finished row only.
  await expect(tape.locator("[data-dl]")).toHaveCount(0);
  const [dl] = await Promise.all([page.waitForEvent("download"), glue.locator("[data-dl]").click()]);
  expect(dl.suggestedFilename()).toBe("Glue_v1.stl");
  expect(readFileSync((await dl.path())!).length).toBeGreaterThan(84);

  // EX-04: Retry renders it for real; the banner goes and the file is rebuilt with all 3.
  await tape.locator("[data-retry]").click();
  await expect(tape).toHaveAttribute("data-status", "done", { timeout: 180_000 });
  await expect(banner).toHaveCount(0);
  await expect(page.locator("#export-3mf")).toBeEnabled();
  await page.click("#export-zip");
  await expect(page.locator("#export-note")).toContainText("3 bins");
  await expect(page.locator("#export-note")).not.toContainText("Missing");
  await page.screenshot({ path: "test-results/export-rows.png", fullPage: true });
});
