// Smoke test: the built app renders bins in the browser with OpenSCAD WASM,
// and the geometry matches desktop OpenSCAD on the same shipped .scad files
// (public/scad). Set OPENSCAD_BIN to the desktop binary; without it the
// desktop comparison is skipped and only WASM renders are checked.
import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stlStats } from "./stl.ts";

const OPENSCAD = process.env.OPENSCAD_BIN ?? "/Applications/OpenSCAD.app/Contents/MacOS/OpenSCAD";
const HAVE_DESKTOP = existsSync(OPENSCAD);
const SCAD = join(process.cwd(), "public", "scad");
const OUT = mkdtempSync(join(tmpdir(), "sortimo-smoke-"));
const results: Record<string, unknown> = {};

const CASES: Record<string, Record<string, unknown>> = {
  "1x1": { labelText: "Test" },
  "3x2 left magnets-off h45": { footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1", labelEdge: "left", magnets: false, height: 45, labelText: "Screws M4" },
  "6x4": { footprintX: 6, footprintY: 4, zonesX: "1,1,1,1,1,1", zonesY: "1,1,1,1", labelText: "Big" },
  "8x6 H95": { footprintX: 8, footprintY: 6, zonesX: "1,1,1,1,1,1,1,1", zonesY: "1,1,1,1,1,1", height: "H95", labelText: "Huge" },
};

test.describe.configure({ mode: "serial" });

test("workshop UI renders the default bin and offers a download", async ({ page, browserName }) => {
  await page.goto("#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  await page.click("#render");
  await expect(page.locator("#download")).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("#status")).toContainText("Done in");
  await expect(page.locator("#result")).toContainText("STL ready");
  await expect(page.locator("#viewer canvas")).toBeVisible();
  await expect(page.locator("#details")).not.toHaveAttribute("open", "");
  await expect(page.locator("#log")).not.toContainText("Could not initialize localization");
  // WebKit worker stacks are too small for the generator: renders fall back to
  // the page thread there (T30); every other engine stays on the worker.
  expect(await page.evaluate(() => (window as any).sortimo.client.onPage)).toBe(browserName === "webkit");
});

test("a missing engine file shows a load error instead of hanging", async ({ page }) => {
  await page.route("**/vendor/openscad/openscad.wasm", (r) => r.fulfill({ status: 404, body: "" }));
  await page.goto("#workshop");
  await expect(page.locator("#engine")).toContainText("Engine failed to load", { timeout: 30_000 });
});

test("cancel stops a running render and the next one still works", async ({ page }) => {
  await page.goto("#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const r = await page.evaluate(async () => {
    const { client, toDefines, DEFAULT_BIN } = (window as any).sortimo;
    const big = client.render("sortimo_bin_v1.3.scad", toDefines({ ...DEFAULT_BIN, footprintX: 8, footprintY: 6 }));
    const queued = client.render("sortimo_bin_v1.3.scad", toDefines(DEFAULT_BIN));
    await new Promise((res) => setTimeout(res, 300));
    client.cancel(big.id);
    const a = await big.result, b = await queued.result;
    return { a: a.exitCode, b: b.ok };
  });
  expect(r).toEqual({ a: "cancelled", b: true });
});

test("parameters reach the generator (magnets, custom height, label edge)", async ({ page }) => {
  await page.goto("#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const stats = async (o: Record<string, unknown>) => {
    const bytes = await page.evaluate(async (o) => {
      const { client, toDefines, DEFAULT_BIN } = (window as any).sortimo;
      const res = await client.render("sortimo_bin_v1.3.scad", toDefines({ ...DEFAULT_BIN, ...o })).result;
      return Array.from(new Uint8Array(res.stl));
    }, o);
    return stlStats(new Uint8Array(bytes));
  };
  const base = await stats({ label: false });
  const noMag = await stats({ label: false, magnets: false });
  // openscad-review.md §6.2: magnets off adds 1137.3 mm³ per full hole.
  expect(Math.abs(noMag.volume - base.volume - 1137.3)).toBeLessThan(1);
  const h45 = await stats({ label: false, height: 45 });
  expect(Math.abs((base.max[2] - h45.max[2]) - (63.5 - 45))).toBeLessThan(0.01);
  const back = await stats({ footprintX: 3, footprintY: 2 });
  const left = await stats({ footprintX: 3, footprintY: 2, labelEdge: "left" });
  // §6.2: the shelf adds 7122.1 mm³ on back/front vs 4586.1 on left/right (3x2).
  expect(Math.abs((back.volume - left.volume) - (7122.1 - 4586.1))).toBeLessThan(1);
});

for (const [name, overrides] of Object.entries(CASES)) {
  test(`WASM render ${name} matches desktop`, async ({ page }) => {
    await page.goto("#workshop");
    await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
    const r = await page.evaluate(async (o) => {
      const { client, toDefines, DEFAULT_BIN } = (window as any).sortimo;
      const defines: string[] = toDefines({ ...DEFAULT_BIN, ...o });
      const res = await client.render("sortimo_bin_v1.3.scad", defines).result;
      const bytes = res.stl ? Array.from(new Uint8Array(res.stl)) : null;
      return { ok: res.ok, ms: res.ms, setupMs: res.setupMs, defines, bytes, logs: res.logs.filter((l: string) => /WARNING|ERROR/.test(l)) };
    }, overrides);
    expect(r.ok, r.logs.join("\n")).toBe(true);
    expect(r.logs.filter((l) => /ERROR/.test(l))).toEqual([]);
    const wasmStl = new Uint8Array(r.bytes!);
    const slug = name.replace(/\W+/g, "_");
    writeFileSync(join(OUT, `wasm_${slug}.stl`), wasmStl);
    const w = stlStats(wasmStl);
    expect(w.tris).toBeGreaterThan(100);
    const row: Record<string, unknown> = { wasmMs: Math.round(r.ms), setupMs: Math.round(r.setupMs), wasmVolume: +w.volume.toFixed(1), warnings: r.logs };

    if (HAVE_DESKTOP) {
      const out = join(OUT, `desktop_${slug}.stl`);
      const t0 = Date.now();
      execFileSync(OPENSCAD, [join(SCAD, "sortimo_bin_v1.3.scad"), "-o", out, "--backend=manifold", ...r.defines],
        { env: { ...process.env, OPENSCADPATH: SCAD }, stdio: "pipe" });
      const d = stlStats(new Uint8Array(readFileSync(out)));
      Object.assign(row, { desktopMs: Date.now() - t0, desktopVolume: +d.volume.toFixed(1) });
      for (let i = 0; i < 3; i++) {
        expect(Math.abs(w.min[i] - d.min[i])).toBeLessThan(0.01);
        expect(Math.abs(w.max[i] - d.max[i])).toBeLessThan(0.01);
      }
      expect(Math.abs(w.volume - d.volume)).toBeLessThan(0.5); // mm³, "SAME" bar from openscad-review.md
    }
    results[name] = row;
    console.log(name, JSON.stringify(row));
  });
}

test.afterAll(() => {
  writeFileSync(join(OUT, "results.json"), JSON.stringify(results, null, 1));
  console.log("smoke results:", join(OUT, "results.json"));
});
