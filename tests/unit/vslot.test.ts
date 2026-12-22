// T124: label_style "vslot" (openscad-review.md §12), as the app mirrors the generator.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, geometry, minHeightMm, toDefines, type BinSpec } from "../../src/model/bin.ts";
import { cardsFromPlan, issuesFrom } from "../../src/model/plan.ts";
import { answerOf } from "./answers.ts";
import { fromShareBytes, toShareBytes } from "../../src/model/share-bin.ts";
import { parseProject, toFileText } from "../../src/model/codec.ts";
import { newProject } from "../../src/model/project.ts";
import { specChanges } from "../../src/model/library.ts";

const vslot: BinSpec = { ...DEFAULT_BIN, labelStyle: "vslot" };
// T218: the verdicts are the generator's (its recorded PLAN for each spec).
const issues = (o: Partial<BinSpec>) => { const s = { ...vslot, ...o }; return issuesFrom(s, {}, answerOf(s))!; };
const codes = (o: Partial<BinSpec>) => issues(o).map((i) => `${i.level}/${i.code}`);

test("vslot reaches the generator, without the hidden bottom lip setting", () => {
  const d = toDefines(vslot);
  assert.ok(d.includes('label_style="vslot"'));
  assert.ok(!d.some((a) => a.startsWith("vslot_bottom_lip")));
});

test("vslot minimum height: the card holder's label height, plus the lip (§12.1)", () => {
  const mm = (s: BinSpec) => +minHeightMm(s).toFixed(6);
  assert.equal(mm(vslot), 20.9);
  assert.equal(mm({ ...vslot, stackingLip: true }), 23.4);
  assert.equal(mm({ ...vslot, cardDepth: 10, cardThickness: 0.8 }), 23.2);
  assert.equal(mm({ ...vslot, labelHeight: 15 }), 25);
  assert.equal(mm({ ...vslot, label: false }), 15);
  assert.ok(codes({ height: 20.8 }).includes("block/min-height"));
  assert.ok(!codes({ height: 20.9 }).includes("block/min-height"));
  assert.ok(!codes({ height: 23.2, cardDepth: 10, cardThickness: 0.8 }).includes("block/min-height"));
  assert.match(issues({ height: 20 }).find((i) => i.code === "min-height")!.message, /20\.9 mm/);
});

test("vslot builds a card and no shelf drop; a half-cell edge has no card", () => {
  const g = geometry(vslot);
  assert.deepEqual([g.vslot, g.slot, g.drop], [true, false, 0]);
  assert.equal(g.labelRoom, 8 + 0.5 + 3.4);
  assert.deepEqual(cardsFromPlan(vslot, answerOf(vslot).plan!).map((c) => [c.length, c.source]), [[30, "slot"]]);
  const half = { footprintX: 0.5 };
  assert.equal(geometry({ ...vslot, ...half }).vslot, false);
  assert.ok(codes(half).includes("block/slot-no-fit"));
});

test("vslot has no label height rule for the card depth", () => {
  assert.ok(!codes({ labelHeight: 7 }).includes("block/card-depth"));
  // The scoop cap on the label wall is the generator's rule (PLAN scoop_rs, T178); the planner no longer keeps a copy of it.
});

test("vslot survives a save file and a share link, and is named in version changes", () => {
  const p = {
    ...newProject(),
    library: [{ id: "b1", versions: [{ n: 1, createdAt: "2026-12-21T00:00:00.000Z", bin: { spec: vslot, name: "Bits" } }] }],
  };
  assert.equal(parseProject(toFileText(p)).library[0]!.versions[0]!.bin.spec.labelStyle, "vslot");
  assert.equal(fromShareBytes(toShareBytes(p)).library[0]!.versions[0]!.bin.spec.labelStyle, "vslot");
  assert.ok(specChanges(DEFAULT_BIN, vslot).includes("label style shelf → vertical slot"));
});

test("T151: the label-edge scoop cap is per style: vslot card depth + thickness + 3.4, shelf and slot label height + 1 + drop", () => {
  for (const labelStyle of ["shelf", "slot"] as const) {
    const g = geometry({ ...vslot, labelStyle });
    assert.equal(g.labelRoom, vslot.labelHeight + 1 + g.drop);
  }
  assert.equal(geometry({ ...vslot, cardDepth: 10, cardThickness: 0.8 }).labelRoom, 10 + 0.8 + 3.4);
  assert.equal(geometry({ ...vslot, label: false }).labelRoom, 0);
});
