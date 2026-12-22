// T138: wall and divider thickness (generator T137: wall_thickness, divider_thickness). The formulas are
// scadexpert's spikes/scad/out/t137/bin_ts_facts.md; at 1.5 / 1.5 everything is v1.3's.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, checkBin, dividerCenters, geometry, thicknessIn, toDefines } from "../../src/model/bin.ts";
import { holdersOf } from "../../src/model/plan.ts";
import { LIMITS, answerOf } from "./answers.ts";
import { widths, widthsOf, maxOf } from "../../src/model/dividers.ts";
import { planOf } from "../../src/model/label-picker.ts";
import { fromShareBytes, toShareBytes } from "../../src/model/share-bin.ts";
import { newProject } from "../../src/model/project.ts";
import { specChanges } from "../../src/model/library.ts";

const defs = (a: string[]) => Object.fromEntries(a.filter((_, i) => i % 2).map((d) => d.split(/=(.*)/s).slice(0, 2)));

test("defines: only when not 1.5, with the generator's names", () => {
  assert.equal(defs(toDefines(DEFAULT_BIN)).wall_thickness, undefined);
  assert.equal(defs(toDefines(DEFAULT_BIN)).divider_thickness, undefined);
  const d = defs(toDefines({ ...DEFAULT_BIN, wallThickness: 2.2, dividerThickness: 0.8 }));
  assert.equal(d.wall_thickness, "2.2");
  assert.equal(d.divider_thickness, "0.8");
});

test("the wall grows inward: cavity = top*fp - taper - 2W at the floor", () => {
  const at = (w: number) => geometry({ ...DEFAULT_BIN, footprintX: 2, wallThickness: w }).cavityAt(4)[0];
  assert.equal(at(1.5), 51.75 * 2 - 2.5 - 3);
  assert.ok(Math.abs(at(2.5) - (at(1.5) - 2)) < 1e-9);
  assert.ok(Math.abs(at(1) - (at(1.5) + 1)) < 1e-9);
});

test("card max follows 2W; a 1-cell 30 mm card still fits at 2.5", () => {
  const max = (w: number, style: "slot" | "vslot") => geometry({ ...DEFAULT_BIN, labelStyle: style, wallThickness: w }).cardMax;
  assert.equal(max(1.5, "slot"), Math.floor(51.75 - 3 - 16));
  assert.equal(max(2.5, "slot"), Math.floor(51.75 - 5 - 16));
  assert.ok(max(2.5, "slot") >= 30 && max(2.5, "vslot") >= 30);
});

test("divider centers: D takes the place of 1.5", () => {
  const C = 100;
  assert.deepEqual(dividerCenters("1,1", C), dividerCenters("1,1", C, 1.5));
  assert.deepEqual(dividerCenters("1,1", C, 2.5), [0]);
  const [a] = dividerCenters("1,3", C, 2.5); // clear 97.5, first space 24.375, its divider's middle 1.25 further
  assert.ok(Math.abs(a! - (-50 + 24.375 + 1.25)) < 1e-9);
  // dividers.ts widths and the planner's plan agree with it
  const s = { ...DEFAULT_BIN, footprintX: 2, zonesX: "1,1,1", dividerThickness: 2.5 };
  const w = widthsOf(s, "x");
  assert.ok(Math.abs(w.reduce((p, c) => p + c, 0) + 2 * 2.5 - geometry(s).cavityAt(4)[0]) < 1e-9);
  assert.deepEqual(w, widths([1, 1, 1], geometry(s).cavityAt(4)[0], 2.5));
  const plan = planOf(s);
  assert.ok(Math.abs(plan.dividers[0]!.x1 - plan.dividers[0]!.x0 - 2.5) < 1e-9);
  assert.ok(maxOf({ ...s, dividerThickness: 0.8 }, "x") >= maxOf(s, "x"));
});

test("thicker crossing dividers narrow the rows between them; a holder entry is still checked", () => {
  const base = { ...DEFAULT_BIN, footprintX: 2, footprintY: 2, zonesX: "1,1", zonesY: "1,1,1", dividerLabels: "0,1,right" };
  const spanOf = (d: number) => {
    const s = { ...base, dividerThickness: d }, g = geometry(s), c = g.cavityAt(4);
    const dy = dividerCenters(s.zonesY, c[1], d);
    return (dy[1]! - d / 2) - (dy[0]! + d / 2);
  };
  assert.ok(Math.abs(spanOf(1.5) - spanOf(2.5) - (2 * (2.5 - 1.5)) / 3) < 1e-9); // 3 equal rows share the 2 mm the two dividers took
  const thick = { ...base, dividerThickness: 2.5 }; // T218: the generator's PLAN checks the entry
  assert.equal(holdersOf(thick, answerOf(thick).plan!).length, 1);
});

test("checks: out of the generator's LIMITS blocks; thicknessIn clamps to them and rounds to 0.1", () => {
  assert.deepEqual([LIMITS.wall, LIMITS.divider], [{ min: 1, max: 2.5 }, { min: 0.8, max: 2.5 }]);
  assert.ok(checkBin({ ...DEFAULT_BIN, wallThickness: 3 }).some((i) => i.code === "wall-thickness" && i.level === "block"));
  assert.ok(checkBin({ ...DEFAULT_BIN, dividerThickness: 0.5 }).some((i) => i.code === "divider-thickness"));
  assert.ok(!checkBin(DEFAULT_BIN).some((i) => /thickness/.test(i.code)));
  // T218: before LIMITS is known there is no form check (the generator's refusal says it) and no clamp.
  assert.ok(!checkBin({ ...DEFAULT_BIN, wallThickness: 3 }, { limits: null }).some((i) => /thickness/.test(i.code)));
  assert.equal(thicknessIn(9, null), 9);
  assert.equal(thicknessIn(9, LIMITS.wall), 2.5);
  assert.equal(thicknessIn(0.1, LIMITS.divider), 0.8);
  assert.equal(thicknessIn(1.26, LIMITS.wall), 1.3);
  assert.equal(thicknessIn(NaN, LIMITS.wall), 1.5);
});

test("old specs without the fields read as 1.5; links and library diff carry them", () => {
  const old: Record<string, unknown> = { ...DEFAULT_BIN };
  delete old.wallThickness; delete old.dividerThickness;
  assert.deepEqual(geometry(old as never).cavityAt(4), geometry(DEFAULT_BIN).cavityAt(4));
  const spec = { ...DEFAULT_BIN, wallThickness: 2.3, dividerThickness: 1.1 };
  const p = { ...newProject(), library: [{ id: "b1", versions: [{ n: 1, createdAt: "2026-12-22T00:00:00.000Z", bin: { spec, name: "T" } }] }] };
  const back = fromShareBytes(toShareBytes(p)).library[0]!.versions[0]!.bin.spec;
  assert.equal(back.wallThickness, 2.3);
  assert.equal(back.dividerThickness, 1.1);
  assert.deepEqual(specChanges(DEFAULT_BIN, spec), ["wall thickness 1.5 → 2.3 mm", "divider thickness 1.5 → 1.1 mm"]);
});
