// Smoke test: the built app renders bins in the browser with OpenSCAD WASM,
// and the geometry matches desktop OpenSCAD on the same shipped .scad files
// (public/scad). Set OPENSCAD_BIN to the desktop binary; without it the
// desktop comparison is skipped and only WASM renders are checked.
import { test, expect } from "@playwright/test";
import { goHash } from "./reload";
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

// T37: the features added with generator f706921. Small bins: 8x6 with everything on loses the fixed
// 0.5 mm³ bar to boolean noise (openscad-review.md §9.5). A skipped holder or scoop still renders, so each
// case also asserts the generator's own echo line and that it printed no WARNING.
interface Feature { o: Record<string, unknown>; off: Record<string, unknown>; echo: RegExp[]; card?: [string, 30 | 20, number] }
const FEATURES: Record<string, Feature> = {
  "scoops 2x1 front back right r12": { o: { footprintX: 2, scoopFront: true, scoopBack: true, scoopRight: true, scoopRadius: 12, labelText: "Scoop" }, off: { scoopFront: false, scoopBack: false, scoopRight: false }, echo: [] },
  "stacking lip 2x1 3mm": { o: { footprintX: 2, stackingLip: true, lipHeight: 3, labelText: "Lip" }, off: { stackingLip: false }, echo: [/Stacking lip: body 60\.5 \+ lip 3 = 63\.5 mm/] },
  "slot 3x2 left edge": { o: { footprintX: 3, footprintY: 2, zonesX: "1,2,1", labelEdge: "left", labelStyle: "slot" }, off: { labelStyle: "shelf" }, echo: [/Label card \(left edge\): 30 x 8 x 0\.5 mm/] },
  "slot lip scoops 2x1": { o: { footprintX: 2, labelStyle: "slot", stackingLip: true, scoopFront: true, scoopLeft: true }, off: { labelStyle: "shelf", stackingLip: false, scoopFront: false, scoopLeft: false }, echo: [/Label card \(back edge\)/, /Stacking lip:/] },
  "divider labels 3x2": { o: { footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1", labelStyle: "slot", dividerLabels: "1,0,left;0,0,right;0,0,back" }, off: { dividerLabels: "" }, echo: [/Divider label card \[1, 0, "left"\]: 30 x 8/, /Divider label card \[0, 0, "right"\]/, /Divider label card \[0, 0, "back"\]/] },
  "divider labels with a scoop, 20 mm card": { o: { footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1", dividerHeight: 50, scoopRight: true, scoopLeft: true, scoopRadius: 30, dividerLabels: "0,0,back;1,1,front" }, off: { dividerLabels: "" }, echo: [/Divider label card \[0, 0, "back"\]: 20 x 8/, /Divider label card \[1, 1, "front"\]: 30 x 8/] },
  "card part 30": { o: {}, off: {}, card: ["Nuts M4", 30, 4], echo: [] },
  "card part 20 thin": { o: { cardDepth: 7, cardThickness: 0.4 }, off: {}, card: ["M3", 20, 3.5], echo: [] },
};

test.describe.configure({ mode: "serial" });

test("workshop UI renders the default bin and offers a download", async ({ page, browserName }) => {
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  await page.locator("#ws-adv > summary").click(); // L-07: Render STL sits under Advanced
  await page.click("#render");
  await expect(page.locator("#download")).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("#status")).toContainText("Done in");
  await expect(page.locator("#result")).toContainText("STL ready");
  // T113: the real render shows in the Workshop's 3D view (its own small viewer is gone).
  await expect(page.locator("#bin-preview")).toHaveAttribute("data-source", "render");
  // T180: a field change keeps the last real render, dimmed, until the new bin's render comes.
  await page.locator("#adv-labels").evaluate((d) => ((d as HTMLDetailsElement).open = true)); // N-03: the ratios are under Advanced
  await page.locator('#bin-form input[name="zonesX"]').fill("1,1");
  await expect(page.locator("#bin-preview")).toHaveAttribute("data-source", "render");
  await expect(page.locator("#bin-preview")).toHaveAttribute("data-dim", "0", { timeout: 60_000 });
  await expect(page.locator("#details")).not.toHaveAttribute("open", "");
  await expect(page.locator("#log")).not.toContainText("Could not initialize localization");
  // Generator c500814 (T34) fits WebKit's small worker stack: every engine,
  // WebKit too, renders in the worker. The page-thread fallback (T30) stays as a safety net.
  void browserName;
  expect(await page.evaluate(() => (window as any).sortimo.client.onPage)).toBe(false);
});

test("the heaviest bin renders in the worker, not on the page thread (T34)", async ({ page }) => {
  test.setTimeout(180_000);
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
  const r = await page.evaluate(async () => {
    const { client, toDefines, DEFAULT_BIN } = (window as any).sortimo;
    // 8x6 with every feature on: label slot, all four scoops, stacking lip, 8 x 6 zones, H95.
    const spec = { ...DEFAULT_BIN, footprintX: 8, footprintY: 6, height: "H95", zonesX: "1,1,1,1,1,1,1,1", zonesY: "1,1,1,1,1,1",
      labelText: "Huge", labelStyle: "slot", scoopFront: true, scoopBack: true, scoopLeft: true, scoopRight: true, stackingLip: true };
    const res = await client.render("sortimo_bin_v1.3.scad", toDefines(spec)).result;
    return { ok: res.ok, code: res.exitCode, bytes: res.stl?.byteLength ?? 0, onPage: client.onPage };
  });
  expect(r.ok, `exit ${r.code}`).toBe(true);
  expect(r.bytes).toBeGreaterThan(1000);
  expect(r.onPage).toBe(false);
});

test("a missing engine file shows a load error instead of hanging", async ({ page }) => {
  await page.route("**/vendor/openscad/openscad.wasm", (r) => r.fulfill({ status: 404, body: "" }));
  await goHash(page, "#workshop");
  await expect(page.locator("#engine")).toContainText("Engine failed to load", { timeout: 30_000 });
});

test("cancel stops a running render and the next one still works", async ({ page }) => {
  await goHash(page, "#workshop");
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
  await goHash(page, "#workshop");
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
    await goHash(page, "#workshop");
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

for (const [name, f] of Object.entries(FEATURES)) {
  test(`WASM render ${name} matches desktop`, async ({ page }) => {
    await goHash(page, "#workshop");
    await expect(page.locator("#engine")).toContainText("Engine ready", { timeout: 60_000 });
    const r = await page.evaluate(async ({ o, off, card }) => {
      const { client, toDefines, cardDefines, DEFAULT_BIN } = (window as any).sortimo;
      const run = async (defines: string[]) => {
        const res = await client.render("sortimo_bin_v1.3.scad", defines).result;
        return { ok: res.ok, ms: res.ms, bytes: res.stl ? Array.from(new Uint8Array(res.stl)) : null, logs: res.logs as string[] };
      };
      const defines: string[] = card ? cardDefines(card[0], card[1], card[2], o) : toDefines({ ...DEFAULT_BIN, ...o });
      const main = await run(defines);
      const plain = card ? null : await run(toDefines({ ...DEFAULT_BIN, ...o, ...off }));
      return { defines, main, plainBytes: plain?.bytes ?? null };
    }, { o: f.o, off: f.off, card: f.card });
    const logs = r.main.logs;
    expect(r.main.ok, logs.join("\n")).toBe(true);
    expect(logs.filter((l) => /WARNING|ERROR/.test(l))).toEqual([]);
    for (const re of f.echo) expect(logs.join("\n")).toMatch(re);
    const wasmStl = new Uint8Array(r.main.bytes!);
    const slug = name.replace(/\W+/g, "_");
    writeFileSync(join(OUT, `wasm_${slug}.stl`), wasmStl);
    const w = stlStats(wasmStl);
    expect(w.tris).toBeGreaterThan(f.card ? 10 : 100);
    if (f.card) {
      // the printed label card: length x depth x (plate + 0.6 mm text)
      expect(Math.abs((w.max[0]! - w.min[0]!) - f.card[1])).toBeLessThan(0.01);
      expect(Math.abs((w.max[1]! - w.min[1]!) - ((f.o.cardDepth as number) ?? 8))).toBeLessThan(0.01);
    } else {
      // the feature must have changed the part (guards against a define that never reached the generator)
      const base = stlStats(new Uint8Array(r.plainBytes!));
      expect(Math.abs(w.volume - base.volume)).toBeGreaterThan(20);
    }
    const row: Record<string, unknown> = { wasmMs: Math.round(r.main.ms), wasmVolume: +w.volume.toFixed(1) };
    if (HAVE_DESKTOP) {
      const out = join(OUT, `desktop_${slug}.stl`);
      execFileSync(OPENSCAD, [join(SCAD, "sortimo_bin_v1.3.scad"), "-o", out, "--backend=manifold", ...r.defines],
        { env: { ...process.env, OPENSCADPATH: SCAD }, stdio: "pipe" });
      const d = stlStats(new Uint8Array(readFileSync(out)));
      Object.assign(row, { desktopVolume: +d.volume.toFixed(1) });
      for (let i = 0; i < 3; i++) {
        expect(Math.abs(w.min[i]! - d.min[i]!)).toBeLessThan(0.01);
        expect(Math.abs(w.max[i]! - d.max[i]!)).toBeLessThan(0.01);
      }
      expect(Math.abs(w.volume - d.volume)).toBeLessThan(0.5);
    }
    results[name] = row;
    console.log(name, JSON.stringify(row));
  });
}

test.afterAll(() => {
  writeFileSync(join(OUT, "results.json"), JSON.stringify(results, null, 1));
  console.log("smoke results:", join(OUT, "results.json"));
});
