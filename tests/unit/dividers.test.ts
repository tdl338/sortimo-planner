// Lane N: the divider math. Every worked example in the spec and every check in the designer's divider-math.mjs.
import { flipInside } from "../../src/model/resize.ts";
import { DEFAULT_BIN as BIN0 } from "../../src/model/bin.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { BIN_FLOOR_MM, DEFAULT_BIN, geometry, zoneRatios } from "../../src/model/bin.ts";
import { planOf } from "../../src/model/label-picker.ts";
import {
  add, cavity, cavityOf, holdersAfterAdd, holdersAfterRemove, maxEqual, minusPick, modeOf, move, nudge, opening, plus, r2,
  remove, renumberHolders, toRatios, widths, widthsOf,
} from "../../src/model/dividers.ts";

const C = cavity(2), show = (a: number[]) => a.map(r2).join(" / ");
const bin = (x: number, y: number, zx = "1", zy = "1") => ({ ...DEFAULT_BIN, footprintX: x, footprintY: y, zonesX: zx, zonesY: zy });

test("parity: the cavity and the widths are the ones planOf() and the generator use", () => {
  for (const n of [1, 2, 3]) assert.equal(r2(geometry(bin(n, n)).cavityAt(BIN_FLOOR_MM)[0]), r2(cavity(n)));
  assert.deepEqual([cavity(1), C, cavity(3)], [46.25, 98, 149.75]);
  for (const z of ["1,2", "40,56.5", "1:2:1", "0.5,1", "3/4,1"]) {
    const p = planOf(bin(2, 3, z, z)), wx = p.cells.filter((c) => c.j === 0).map((c) => c.x1 - c.x0), wy = p.cells.filter((c) => c.i === 0).map((c) => c.y1 - c.y0);
    assert.equal(show(widthsOf(bin(2, 3, z, z), "x")), show(wx), z);
    assert.equal(show(widthsOf(bin(2, 3, z, z), "y")), show(wy), z);
    assert.equal(show(widths(zoneRatios(z).values, cavityOf(bin(2, 3), "y"))), show(wy));
  }
});

test("worked examples (spec Lane N)", () => {
  assert.equal(show(widths([1, 2], C)), "32.17 / 64.33");
  assert.equal(modeOf(bin(2, 2, "1,2"), "x"), "custom");
  assert.equal(modeOf(bin(2, 2, "1,1,1"), "x"), "equal");
  assert.equal(toRatios(move(widths([1, 2], C), 0, 40.3, C).w), "40,56.5");
  const h = move(widths([1, 2], C), 0, 47.1, C);
  assert.equal(`${h.tag} ${toRatios(h.w)}`, "1/2 1,1");
  assert.equal(show(move(widths([1, 2], C), 0, 3, C).w), "10 / 86.5");
  assert.equal(toRatios(move(widths([1, 2], C), 0, 3, C).w), "10,86.5");
  assert.equal(toRatios(plus([40, 56.5])!.w), "40,27,28");
  assert.equal(minusPick([40, 27, 28]), 1);
  assert.equal(toRatios(remove([40, 27, 28], minusPick([40, 27, 28]))), "40,56.5");
  assert.equal(toRatios(remove([40, 27, 28], 0)), "68.5,28");
  assert.equal(toRatios(nudge(widths([1, 2], C), 0, 1)), "33,63.5");
  assert.equal(show(nudge(widths([1, 2], C), 0, -1)), "32 / 64.5");
});

test("limits, add, equality", () => {
  assert.deepEqual([0.5, 1, 1.5, 2].map((n) => maxEqual(cavity(n))), [1, 4, 6, 8]);
  assert.equal(show(add([40, 56.5], 70, C)!.w), "40 / 28 / 27");
  assert.equal(add([21, 23.75], 10, 46.25), null);
  assert.equal(toRatios([126, 125.75]), "126,125.75");
  assert.equal(show(widths([1, 1, 1, 1, 1, 1], C).slice(0, 1)), "15.08");
  assert.equal(opening(24, true, 10), 15.25);
  assert.equal(plus([10, 11]), null);
});

test("holders follow their space", () => {
  const a = add([40, 56.5], 70, C)!;
  assert.deepEqual(holdersAfterAdd([[0, 0, "right"], [1, 0, "left"], [1, 2, "front"]], "x", 1, a.w).map((x) => x.join(",")), ["0,0,right", "1,0,left", "1,2,front"]);
  assert.deepEqual(holdersAfterAdd([[0, 0, "right"], [0, 1, "front"], [1, 0, "left"]], "x", 0, [15, 23.5, 56.5]).map((x) => x.join(",")), ["1,0,right", "1,1,front", "2,0,left"]);
  assert.deepEqual(holdersAfterRemove([[0, 0, "right"], [0, 1, "front"], [1, 1, "front"], [2, 0, "left"]], "x", 0).map((x) => x.join(",")), ["0,1,front", "1,0,left"]);
});

test("renumberHolders moves the code and the texts together; odd entries pass through", () => {
  const s = { dividerLabels: "0,0,right; 0,1,front; junk; 1,1,front; 2,0,left", holderTexts: [["0,1,front", "A"], ["1,1,front", "B"], ["2,0,left", "C"]] as [string, string][] };
  const r = renumberHolders(s, "x", { remove: 0 });
  assert.deepEqual(r, { dividerLabels: "0,1,front; junk; 1,0,left", holderTexts: [["0,1,front", "A"], ["1,0,left", "C"]], dropped: 2 });
  const q = renumberHolders({ dividerLabels: "0,0,right; 0,1,back", holderTexts: [["0,0,right", "R"]] }, "x", { add: 0, w: [15, 23.5, 56.5] });
  assert.deepEqual(q, { dividerLabels: "1,0,right; 1,1,back", holderTexts: [["1,0,right", "R"]], dropped: 0 });
  const y = renumberHolders({ dividerLabels: "0,1,front; 0,0,back", holderTexts: [] }, "y", { remove: 0 });
  assert.deepEqual(y.dividerLabels, "");
  assert.equal(y.dropped, 2);
});

// T185: a holder on an outer wall stays on that wall when dividers come, go, or the bin is turned.
test("outer-wall holders keep their wall through add, remove, merge and flip", () => {
  const one = { dividerLabels: "0,0,left; 0,0,right; 0,0,front; 0,0,back", holderTexts: [["0,0,right", "R"]] as [string, string][] };
  const x = renumberHolders(one, "x", { add: 0, w: [50, 45] });
  assert.equal(x.dividerLabels, "0,0,left; 1,0,right; 0,0,front; 0,0,back");
  assert.deepEqual(x.holderTexts, [["1,0,right", "R"]]);
  assert.equal(renumberHolders(one, "y", { add: 0, w: [45, 50] }).dividerLabels, "0,1,left; 0,1,right; 0,0,front; 0,1,back"); // side walls follow the wider row
  assert.deepEqual(renumberHolders(x, "x", { remove: 0 }), { ...one, dropped: 0 });
  // Two back-wall holders land on one face when their columns merge: the left one stays, with its text.
  const two = { dividerLabels: "1,0,back; 0,0,back", holderTexts: [["0,0,back", "L"], ["1,0,back", "Rr"]] as [string, string][] };
  assert.deepEqual(renumberHolders(two, "x", { remove: 0 }), { dividerLabels: "0,0,back", holderTexts: [["0,0,back", "L"]], dropped: 1 });
  const f = flipInside({ ...BIN0, zonesX: "1,1", zonesY: "1,1", dividerLabels: "0,0,left; 1,1,back", holderTexts: [["0,0,left", "L"]] });
  assert.equal(f.dividerLabels, "1,1,right; 0,0,front");
  assert.deepEqual(f.holderTexts, [["1,1,right", "L"]]);
});
