// T202 (A52): the defaults layer. Node has no localStorage, which is also the "storage blocked" case.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, type BinSpec } from "../../src/model/bin.ts";
import { issuesFrom } from "../../src/model/plan.ts";
import { answerOf, fitOfSpec } from "./answers.ts";
import { DEFAULT_RULES, currentDefaults, fitSpec, newBinFits, newBinSpec, sanitizeDefaults, saveDefaults, setRulesSource, slotCardDepthMax, whenFitKnown, type DefaultKey, type Defaults } from "../../src/model/defaults.ts";
import { addSizeBin } from "../../src/model/library.ts";
import { designBin, newProject } from "../../src/model/project.ts";

const standard = Object.fromEntries(Object.keys(DEFAULT_RULES).map((k) => [k, DEFAULT_BIN[k as DefaultKey]])) as Defaults;
const reset = () => saveDefaults(standard);

/** A non-standard value for every default. */
const OTHER: Required<Defaults> = {
  wallThickness: 2, dividerThickness: 1, label: false, labelEdge: "left", labelStyle: "vslot", textSize: 10,
  cardDepth: 7, cardThickness: 0.7, cardTextSize: 3, dividerHeight: 50,
  scoopFront: true, scoopBack: true, scoopLeft: true, scoopRight: true, scoopRadius: 20,
  magnets: false, stackingLip: true, lipHeight: 3,
};

test("nothing saved: a new bin is DEFAULT_BIN, field for field and in the same order", () => {
  reset();
  assert.equal(JSON.stringify(newBinSpec()), JSON.stringify(DEFAULT_BIN));
  assert.equal(JSON.stringify(newBinSpec(2, 0.5)), JSON.stringify({ ...DEFAULT_BIN, footprintX: 2, footprintY: 0.5 }));
});

test("every default reaches a new bin; DEFAULT_BIN does not change", () => {
  reset();
  const before = JSON.stringify(DEFAULT_BIN);
  assert.deepEqual(Object.keys(OTHER).sort(), Object.keys(DEFAULT_RULES).sort());
  saveDefaults(OTHER);
  const s = newBinSpec(2, 2);
  for (const [k, v] of Object.entries(OTHER)) assert.equal(s[k as DefaultKey], v, k);
  assert.equal(s.footprintX, 2);
  assert.equal(JSON.stringify(DEFAULT_BIN), before);
  reset();
  assert.deepEqual(currentDefaults().wallThickness, 1.5);
});

test("stored values: unreadable or unknown give standard, numbers come into range and onto the step", () => {
  assert.deepEqual(sanitizeDefaults({ wallThickness: "abc", labelEdge: "toString", labelStyle: "x", magnets: "no", height: "H95", labelHeight: 12, nope: 1 }), {});
  assert.deepEqual(sanitizeDefaults({ wallThickness: 9, dividerThickness: 0.1, dividerHeight: 52, scoopRadius: 7.4, lipHeight: 99 }),
    { wallThickness: 2.5, dividerThickness: 0.8, dividerHeight: 50, scoopRadius: 7, lipHeight: 4 });
  for (const bad of [null, 5, "x", [1]]) assert.deepEqual(sanitizeDefaults(bad), {});
  assert.deepEqual(sanitizeDefaults({ wallThickness: 1.5, magnets: true }), {}, "standard values are not stored");
});

/** The generator's blocking verdicts for a spec (its recorded PLAN or refusal). */
const blocks = (s: BinSpec) => (issuesFrom(s, {}, answerOf(s)) ?? []).filter((i) => i.level === "block");

test("a horizontal slot caps the card depth at label height - 1.3; other styles keep it", () => {
  assert.equal(slotCardDepthMax(), 8.5); // T218: label height 10 less the generator's card depth margin (LIMITS)
  assert.equal(slotCardDepthMax(null), undefined);
  assert.equal(sanitizeDefaults({ labelStyle: "slot", cardDepth: 10 }).cardDepth, 8.5);
  assert.equal(sanitizeDefaults({ labelStyle: "vslot", cardDepth: 10 }).cardDepth, 10);
  assert.equal(sanitizeDefaults({ cardDepth: 10 }).cardDepth, 10);
  reset();
  saveDefaults({ cardDepth: 10 });
  saveDefaults({ labelStyle: "slot" }); // chosen after the depth
  const s = newBinSpec(2, 1);
  assert.equal(s.labelStyle, "slot");
  assert.deepEqual(blocks(s), []);
  reset();
});

test("a slot style with no card fit on the new bin's label edge starts as shelf", () => {
  for (const style of ["slot", "vslot"] as const) {
    reset();
    saveDefaults({ labelStyle: style });
    for (const [x, y] of [[0.5, 1], [0.5, 0.5]] as const) {
      const s = newBinSpec(x, y);
      assert.equal(s.labelStyle, "shelf", `${style} ${x}x${y} hinge`);
      assert.deepEqual(blocks(s), []);
    }
    assert.equal(newBinSpec(2, 1).labelStyle, style);
    saveDefaults({ labelEdge: "left" }); // the left edge runs front to back
    assert.equal(newBinSpec(2, 0.5).labelStyle, "shelf", `${style} 2x0.5 left`);
    assert.equal(newBinSpec(0.5, 2).labelStyle, style, `${style} 0.5x2 left`);
    saveDefaults({ labelEdge: "back", label: false });
    assert.equal(newBinSpec(0.5, 1).labelStyle, "shelf", "label off: turning it on later must not block");
  }
  reset();
});

test("T218 (Q64, C): before the FIT table is in, a new bin keeps the saved style; once in, an untouched one is told to take the shelf", async () => {
  reset();
  saveDefaults({ labelStyle: "slot" });
  let table: ReturnType<typeof fitOfSpec> | undefined;
  setRulesSource({ fit: () => table, askFit: async (spec) => { table = fitOfSpec(spec); } });
  try {
    const s = newBinSpec(0.5, 1);
    assert.equal(newBinFits(s), undefined);
    assert.equal(s.labelStyle, "slot", "no table yet: the saved style");
    const told = await new Promise<BinSpec>((ok) => whenFitKnown(s, ok));
    assert.equal(told.labelStyle, "shelf");
    assert.deepEqual({ ...told, labelStyle: "slot" }, s, "only the style changes");
    assert.equal(newBinSpec(0.5, 1).labelStyle, "shelf", "the table is in now");
    let called = false;
    whenFitKnown(newBinSpec(2, 1), () => { called = true; });
    await new Promise((ok) => setTimeout(ok, 0));
    assert.equal(called, false, "a known answer needs no switch");
  } finally {
    setRulesSource({ fit: fitOfSpec });
    reset();
  }
  assert.equal(fitSpec().label, true);
});

test("addSizeBin starts from the defaults", () => {
  reset();
  saveDefaults({ wallThickness: 2, dividerThickness: 2 });
  const { spec } = designBin(addSizeBin(newProject(), "a", 2, 1));
  assert.deepEqual([spec.wallThickness, spec.dividerThickness, spec.footprintX], [2, 2, 2]);
  reset();
});
