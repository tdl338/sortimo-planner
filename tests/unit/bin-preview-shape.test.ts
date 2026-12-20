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
