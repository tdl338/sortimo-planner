// Lane N (T122): the divider control in the Workshop and guided step 3.
import { expect, test, type Page } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";

/** One 330 holding Uneven (2 x 2, zones "1,2" across and "1:2" front to back, label on). */
const seedUneven = (page: Page, zx = "1,2", zy = "1:2") => page.evaluate(([zx, zy]) => {
  const s = (window as any).sortimo;
  s.store.update((p: any) => {
    p.name = "Dividers";
    const spec = { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 2, zonesX: zx, zonesY: zy, label: true, labelText: "WAGO" };
    p.library = [{ id: "b1", name: "Uneven", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec }] }];
    p.cases = [{ id: "c1", kind: "330", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 0 }] }];
  });
  s.store.flush();
}, [zx, zy]);

const savedSpec = (page: Page) => page.evaluate(() => { const b = (window as any).sortimo.store.project.library[0]; return b.versions[b.versions.length - 1].spec; });

test("N-01 step 3: editing the label text keeps uneven dividers", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await seedUneven(page);
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
  const g = page.locator("#guided .step-bins");
  await expect(g.locator(".bin-chip.current")).toHaveText(["Uneven"]);
  await g.locator('input[name="text"]').fill("WAGO 221");
  await g.locator('input[name="text"]').dispatchEvent("change");
  await expect(g.locator("#gb-status")).toContainText("Changed from v1");
  await expect(g.locator("#gb-status")).not.toContainText(/divider|zone/i);
  await page.locator("#guided-next").click();
  await page.locator("#gl-ch-update").click(); // O-12: the three choices; v1 changes in place
  await expect.poll(async () => { const s = await savedSpec(page); return { zx: s.zonesX, zy: s.zonesY, t: s.labelText }; })
    .toEqual({ zx: "1,2", zy: "1:2", t: "WAGO 221" });
});
