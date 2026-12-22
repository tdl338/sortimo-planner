import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, checkDividerLabels } from "../../src/model/bin.ts";
import { faceStatuses, innerFaces, planOf, removeEntry, toggleFace } from "../../src/model/label-picker.ts";

const three = { ...DEFAULT_BIN, footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1" };

test("plan: compartments from the zone weights, row 0 at the front", () => {
  const p = planOf(three);
  assert.deepEqual([p.nx, p.ny, p.cells.length], [3, 2, 6]);
  const c = (i: number, j: number) => p.cells.find((x) => x.i === i && x.j === j)!;
  assert.ok(c(1, 0).x1 - c(1, 0).x0 > 1.8 * (c(0, 0).x1 - c(0, 0).x0)); // weight 2 vs 1
  assert.ok(c(0, 0).y1 < c(0, 1).y0); // row 0 has the smaller y: the front
  assert.equal(planOf({ ...DEFAULT_BIN, zonesX: "0.5,1" }).cells[0]!.x1 - planOf({ ...DEFAULT_BIN, zonesX: "0.5,1" }).cells[0]!.x0, planOf({ ...DEFAULT_BIN, zonesX: "1,1" }).cells[0]!.x1 - planOf({ ...DEFAULT_BIN, zonesX: "1,1" }).cells[0]!.x0); // max(1, r), as the generator
});

test("inner faces leave out the outer walls", () => {
  const p = planOf(three);
  assert.deepEqual(innerFaces(p, 0, 0), ["right", "back"]);
  assert.deepEqual(innerFaces(p, 1, 1), ["left", "right", "front"]);
  assert.deepEqual(innerFaces(planOf(DEFAULT_BIN), 0, 0), []);
});

test("toggle adds, removes, and keeps what it doesn't draw", () => {
  assert.equal(toggleFace("", 0, 0, "right"), "0,0,right");
  assert.equal(toggleFace("0,0,right", 1, 0, "left"), "0,0,right; 1,0,left");
  assert.equal(toggleFace("0,0,right; 1,0,left", 0, 0, "right"), "1,0,left");
  assert.equal(toggleFace(" 0 , 0 ,right;5,0,left;x", 0, 0, "right"), "5,0,left; x");
  assert.equal(toggleFace("5,0,left; x", 2, 1, "front"), "5,0,left; x; 2,1,front");
  assert.equal(removeEntry("0,0,right; x; 1,0,left", 1), "0,0,right; 1,0,left");
});

test("statuses come from checkDividerLabels, including the corner rule", () => {
  const spec = { ...three, labelStyle: "slot" as const, dividerLabels: "1,0,left" };
  const { results, faces } = faceStatuses(spec, planOf(spec));
  assert.deepEqual(results, checkDividerLabels(spec));
  const held = faces.get("1,0,left")!, [real] = results;
  assert.deepEqual(held, { placed: true, ok: true, reason: "", cardLength: 30, x: real!.x, y: real!.y });
  assert.equal(faces.get("0,0,right")!.placed, false);
  assert.equal(faces.get("0,0,right")!.ok, true);
  // A face with no room, as in bin.test.ts: 0.5 x 2 cells, two rows, back face.
  const narrow = { ...DEFAULT_BIN, footprintX: 0.5, footprintY: 2, zonesY: "1,1" };
  const f = faceStatuses(narrow, planOf(narrow)).faces.get("0,0,back")!;
  assert.equal(f.ok, false);
  assert.match(f.reason, /22 mm clear/);
});
