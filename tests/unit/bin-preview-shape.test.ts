import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN } from "../../src/model/bin.ts";
import { binShape, chamferPoly } from "../../src/ui/bin-preview-shape.ts";

test("preview shape follows footprint, height, 7 mm chamfer and wall", () => {
  const a = binShape({ ...DEFAULT_BIN, footprintX: 1, footprintY: 2, height: "H63" });
  assert.equal(+a.w.toFixed(2), 50.95);
  assert.equal(+a.d.toFixed(2), 102.7);
  assert.equal(a.h, 63.5);
  assert.equal(a.chamfer, 7);
  assert.equal(a.outer.length, 8);
  const b = binShape({ ...DEFAULT_BIN, footprintX: 3, footprintY: 2, height: 40 });
  assert.ok(b.w > a.w && b.h === 40);
  assert.equal(binShape({ ...DEFAULT_BIN, footprintX: NaN, footprintY: 1, height: "H95" }).w, 51.75 - 0.8);
});

test("chamfer polygon clamps to half the short side", () => {
  assert.deepEqual(chamferPoly(50, 30, 7)[0], [7, 0]);
  assert.deepEqual(chamferPoly(8, 40, 7).slice(0, 2), [[4, 0], [4, 0]]);
});

import { binDetails } from "../../src/ui/bin-preview-shape.ts";

test("preview details: dividers, label, scoops and lip follow the spec (WS-02)", () => {
  const plain = binDetails({ ...DEFAULT_BIN, label: false });
  assert.equal(plain.dividers.length, 0);
  assert.equal(plain.shelf, null);
  assert.equal(plain.scoops.length, 0);
  assert.equal(plain.lip, null);

  const s = binDetails({ ...DEFAULT_BIN, footprintX: 2, footprintY: 2, zonesX: "1,2", zonesY: "1,1,1", dividerHeight: 50, label: false });
  assert.equal(s.dividers.length, 3); // 1 cut along X, 2 along Y
  const x = s.dividers[0]!; // zones 1:2 puts the cut a third of the way across
  assert.ok(x.min[0] < 103.5 / 2 - 1 && x.max[2] === 63.5 / 2);
  assert.ok(s.dividers[1]!.min[1] < s.dividers[2]!.min[1]);

  const l = binDetails({ ...DEFAULT_BIN, footprintX: 2, labelEdge: "back", labelHeight: 10 });
  assert.ok(l.shelf && l.shelf.max[1] > 40 && l.shelf.max[1] - l.shelf.min[1] === 10);
  assert.equal(l.card, null);
  const slot = binDetails({ ...DEFAULT_BIN, footprintX: 2, labelStyle: "slot", labelEdge: "left" });
  assert.ok(slot.card && slot.frame && slot.shelf);

  const sc = binDetails({ ...DEFAULT_BIN, label: false, scoopFront: true, scoopRight: true, scoopRadius: 10 });
  assert.deepEqual(sc.scoops.map((c) => c.edge), ["front", "right"]);
  assert.equal(sc.scoops[0]!.r, 10);

  const lip = binDetails({ ...DEFAULT_BIN, stackingLip: true, lipHeight: 3 });
  assert.ok(lip.lip && lip.lip.z1 === 63.5 && lip.lip.z0 === 60.5 && lip.body === 60.5);
});

test("T135: a scoop follows the floor outline through the chamfers, rounds off past the ends, and keeps the vslot card clear", async () => {
  const { binDetails: bd, scoopFill, scoopHeight } = await import("../../src/ui/bin-preview-shape.ts");
  const d = bd({ footprintX: 2, footprintY: 2, height: 63, scoopBack: true, scoopRadius: 10, label: false });
  const c = d.scoops[0]!, [, V1, V2, J2] = c.path;
  assert.equal(c.path.length, 4);
  assert.ok(Math.abs(V1![1] - V2![1]) < 1e-9 && Math.abs(J2![1] - (V2![1] - 7)) < 1e-9 && Math.abs(J2![0] - (V2![0] + 7)) < 1e-9);
  const mid = (V1![0] + V2![0]) / 2;
  assert.equal(scoopFill(c, mid, V1![1]), 10);                       // at the wall: the full radius
  assert.ok(Math.abs(scoopFill(c, mid, V1![1] - 4) - scoopHeight(10, 4)) < 1e-9); // square to the flat wall
  assert.equal(scoopFill(c, mid, V1![1] - 10), 0);                   // r away: nothing
  // On the chamfer: measured square to it. Past J2 along the side wall: the distance to J2, so it fades out over r.
  const cm: [number, number] = [(V2![0] + J2![0]) / 2, (V2![1] + J2![1]) / 2];
  assert.equal(scoopFill(c, cm[0], cm[1]), 10);
  assert.ok(Math.abs(scoopFill(c, J2![0], J2![1] - 3) - scoopHeight(10, 3)) < 1e-9);
  assert.equal(scoopFill(c, J2![0], J2![1] - 10.5), 0);
  // vslot on the back edge: inside the holder's box the fill is cut away.
  const v = bd({ footprintX: 2, footprintY: 2, height: 63, scoopBack: true, scoopRadius: 10, labelStyle: "vslot", label: true, labelEdge: "back" });
  const f = v.frame!, s = v.scoops[0]!;
  assert.equal(scoopFill(s, (f.min[0] + f.max[0]) / 2, (f.min[1] + f.max[1]) / 2), 0);
  assert.deepEqual(s.cut.length, 2);
});
