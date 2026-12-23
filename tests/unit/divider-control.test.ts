// Lane N (T122) N-02 / N-03: what the divider control saves for − / + and the Equal · Custom switch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, type BinSpec } from "../../src/model/bin.ts";
import { canStep, divCaption, divSummary, narrowWarnings, openDivState, setDivMode, stepDivider } from "../../src/ui/divider-control.ts";

const bin = (o: Partial<BinSpec>): BinSpec => ({ ...DEFAULT_BIN, footprintX: 2, footprintY: 3, ...o });

test("the switch is read from the ratios when a bin opens", () => {
  assert.deepEqual(openDivState(bin({ zonesX: "1,2", zonesY: "1,1,1" })).mode, { x: "custom", y: "equal" });
});

test("Equal + adds a space, − removes the last divider and its holders", () => {
  const s = bin({ zonesX: "1,1" }), st = openDivState(s);
  assert.equal(stepDivider(s, st, "x", 1)?.zonesX, "1,1,1");
  const c = stepDivider(bin({ zonesX: "1,1", dividerLabels: "0,0,right" }), st, "x", -1)!;
  assert.equal(c.zonesX, "1");
  assert.equal(c.holders?.dividerLabels, "");
  assert.equal(c.holders?.dropped, 1);
  assert.equal(divCaption(s, st, "x"), "2 columns: each 48.3 mm");
});

test("− is off at 1 space, Equal + is off at the most (4 for one cell)", () => {
  const st = openDivState(bin({}));
  assert.deepEqual(canStep(bin({ zonesX: "1" }), st, "x"), { minus: false, plus: true });
  assert.equal(canStep(bin({ footprintX: 1, zonesX: "1,1,1,1" }), st, "x").plus, false);
});

test("Custom + splits the widest space, − with none selected removes the smallest pair (worked examples)", () => {
  const s = bin({ zonesX: "40,56.5" }), st = openDivState(s);
  assert.equal(st.mode.x, "custom");
  assert.equal(stepDivider(s, st, "x", 1)?.zonesX, "40,27,28");
  assert.equal(stepDivider(bin({ zonesX: "40,27,28" }), st, "x", -1)?.zonesX, "40,56.5");
  assert.equal(divCaption(s, st, "x"), "2 columns: 40 · 56.5 mm");
});

test("flipping to Custom saves nothing; to Equal spreads evenly; back restores the last positions", () => {
  const s = bin({ zonesX: "40,56.5" }), st = openDivState(s);
  assert.equal(setDivMode(s, st, "x", "custom"), null);
  assert.equal(setDivMode(s, st, "x", "equal")?.zonesX, "1,1");
  assert.equal(setDivMode(bin({ zonesX: "1,1" }), st, "x", "custom")?.zonesX, "40,56.5");
  const e = bin({ zonesX: "1,1" }), st2 = openDivState(e);
  assert.equal(setDivMode(e, st2, "x", "custom"), null);
  assert.equal(st2.mode.x, "custom");
});

test("N-08: too narrow: one line per narrow column; all-equal narrow columns say it once; at most 3 then + more", () => {
  const base = { ...DEFAULT_BIN, footprintX: 2, footprintY: 1, scoopLeft: false, scoopRight: false };
  assert.deepEqual(narrowWarnings({ ...base, zonesX: "14,82.5" }).lines, ["Left column is 14 mm wide. A finger needs about 20 mm."]);
  assert.deepEqual(narrowWarnings({ ...base, zonesX: "14,82.5" }).cols, [0]);
  assert.deepEqual(narrowWarnings({ ...base, zonesX: "40,56.5" }).lines, []);
  assert.deepEqual(narrowWarnings({ ...base, zonesX: "1,1,1,1,1,1" }).lines, ["All 6 columns are 15.1 mm wide. A finger needs about 20 mm."]);
  const many = narrowWarnings({ ...base, footprintX: 3, zonesX: "12,12,12,12,12,57.25" }).lines;
  assert.equal(many.length, 4);
  assert.equal(many[3], "+ 2 more");
});

test("T265: the total counts dividers and compartments over both directions", () => {
  assert.equal(divSummary(bin({ zonesX: "1", zonesY: "1" })), "No dividers · 1 compartment");
  assert.equal(divSummary(bin({ zonesX: "1,1", zonesY: "1" })), "1 divider · 2 compartments");
  assert.equal(divSummary(bin({ zonesX: "1", zonesY: "1,1,1" })), "2 dividers · 3 compartments");
  assert.equal(divSummary(bin({ zonesX: "1,2", zonesY: "1,1" })), "2 dividers · 4 compartments");
  const one = bin({ zonesX: "1" });
  assert.match(divCaption(one, openDivState(one), "x"), /^1 column: [\d.]+ mm$/);
});
