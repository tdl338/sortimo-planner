import { test, expect } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";
import { readFileSync } from "node:fs";

// J-05 (G-02): a half bin turned 180° to fit the 120's half column keeps its label on the edge that is set (hinge),
// in the plan and in the exported STL.
test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise((r) => { const q = indexedDB.deleteDatabase("sortimo-planner-stl"); q.onsuccess = q.onerror = q.onblocked = r; });
  });
  await reloadFresh(page);
});

/** Mean y of an STL's vertices (ASCII or binary), and the middle of its y range. */
function centroidY(b: Buffer | Uint8Array) {
  const buf = Buffer.from(b), ys: number[] = [];
  if (buf.subarray(0, 5).toString() === "solid" && buf.includes("vertex")) {
    for (const m of buf.toString().matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)) ys.push(Number(m[2]));
  } else {
    const n = buf.readUInt32LE(80);
    for (let i = 0; i < n; i++) for (let v = 0; v < 3; v++) ys.push(buf.readFloatLE(84 + i * 50 + 12 + v * 12 + 4));
  }
  let sum = 0, lo = Infinity, hi = -Infinity;
  for (const y of ys) { sum += y; lo = Math.min(lo, y); hi = Math.max(hi, y); }
  return { mean: sum / ys.length, mid: (lo + hi) / 2 };
}

test("a 1.5 × 3 turned to fit the 120 keeps its hinge label in the plan and the STL (J-05)", async ({ page }) => {
  test.setTimeout(240_000);
  await page.click('[data-add-case="120"]');
  await page.fill('#quick-add input[name="x"]', "1.5");
  await page.fill('#quick-add input[name="y"]', "3");
  await page.click("#quick-add button");
  const bin = page.locator("#grid g.bin").first();
  await expect(bin).toBeVisible();
  const st = await page.evaluate(() => {
    const p = (window as any).sortimo.store.project;
    return { rot: p.cases[0].placements[0].rot, edge: p.cases[0].placements[0].spec.labelEdge };
  });
  expect(st).toEqual({ rot: 180, edge: "back" }); // turned to fit, label edge Hinge

  // Plan: the band sits along the top (hinge) edge of the bin, not the bottom (handle).
  const [hit, band] = await bin.evaluate((g) => [g.querySelector("rect.hit"), g.querySelector("rect[clip-path]")].map((e) => {
    const r = e!.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: r.height };
  }));
  expect(band.h).toBeLessThan(hit.h / 3);
  expect(band.top - hit.top).toBeLessThan(12);

  // Export: the turned copy is its own row, built with the label on the bin's front so it faces the hinge once placed.
  await page.click('button[data-tab="export"]');
  const row = page.locator(".export-table tr[data-row]").first();
  await expect(row).toHaveAttribute("data-row", /@turn180$/);
  await expect(row.locator(".rot-chip")).toHaveText("rotated"); // M-05: a chip after the size, not "(turned to fit)" in the name
  await expect(row.locator(".swatch")).toHaveCount(1);
  await page.click("#export-start");
  await expect(row).toHaveAttribute("data-status", "done", { timeout: 200_000 });
  const [dl] = await Promise.all([page.waitForEvent("download"), row.locator("[data-dl]").click()]);
  expect(dl.suggestedFilename()).toBe("1_5x3_turned.stl"); // O-03: a loose bin has no version
  const turned = centroidY(readFileSync((await dl.path())!));

  // The same bin unturned (label on the back), rendered by the same engine: its label pulls the other way.
  const plain = await page.evaluate(async () => {
    const { client, toDefines, store } = (window as any).sortimo;
    const res = await client.render("sortimo_bin_v1.3.scad", toDefines(store.project.cases[0].placements[0].spec)).result;
    return Array.from(new Uint8Array(res.stl));
  });
  const back = centroidY(Uint8Array.from(plain));
  // Generator +Y is the bin's back. Unturned: label at +Y; the turned row: label at -Y (its front), hinge side once turned.
  expect(back.mean - back.mid).toBeGreaterThan(0.2);
  expect(turned.mean - turned.mid).toBeLessThan(-0.2);
});
