// T124: label_style "vslot" (openscad-review.md §12), as the app mirrors the generator.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, cardsOf, checkBin, geometry, minHeightMm, toDefines, type BinSpec } from "../../src/model/bin.ts";
import { fromShareBytes, toShareBytes } from "../../src/model/share-bin.ts";
import { parseProject, toFileText } from "../../src/model/codec.ts";
import { newProject } from "../../src/model/project.ts";
import { specChanges } from "../../src/model/library.ts";
import { binDetails } from "../../src/ui/bin-preview-shape.ts";

const vslot: BinSpec = { ...DEFAULT_BIN, labelStyle: "vslot" };
const codes = (o: Partial<BinSpec>) => checkBin({ ...vslot, ...o }).map((i) => `${i.level}/${i.code}`);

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
  assert.match(checkBin({ ...vslot, height: 20 }).find((i) => i.code === "min-height")!.message, /below the minimum 20\.9 mm .*vertical slot/);
});

test("vslot builds a card and no shelf drop; a half-cell edge has no card", () => {
  const g = geometry(vslot);
  assert.deepEqual([g.vslot, g.slot, g.drop], [true, false, 0]);
  assert.equal(g.labelRoom, 8 + 0.5 + 3.4);
  assert.deepEqual(cardsOf(vslot).map((c) => [c.length, c.source]), [[30, "slot"]]);
  const half = { footprintX: 0.5 };
  assert.equal(geometry({ ...vslot, ...half }).vslot, false);
  assert.ok(codes(half).includes("block/slot-no-fit"));
});

test("vslot has no label height rule for the card depth, and its own scoop cap", () => {
  assert.ok(!codes({ labelHeight: 7 }).includes("block/card-depth"));
  // The label wall's scoop stops card depth + thickness + 3.4 short: at 25 mm, 25 - 4 - 2 - 11.9 = 7.1 mm.
  const scoop = binDetails({ ...vslot, height: 25, scoopBack: true }).scoops[0]!;
  assert.equal(+scoop.r.toFixed(6), 7.1);
});

test("vslot preview: a card on the wall and no shelf", () => {
  const d = binDetails(vslot);
  assert.equal(d.shelf, null);
  assert.ok(d.frame && d.card);
  assert.ok(d.card!.max[2] < d.body && d.card!.max[2] - d.card!.min[2] > 7.9);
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
