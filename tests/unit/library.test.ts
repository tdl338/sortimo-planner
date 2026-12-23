import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN } from "../../src/model/bin.ts";
import { newProject } from "../../src/model/project.ts";
import { planPlace } from "../../src/model/cases.ts";
import { addBin, addVersion, copiesBehind, copyName, keepBefore, specChanges, latest, nameOfDesign, ownCopy, placementsBehind, putBack, removeBin, renameDesign, sameSpec, updatePlacements } from "../../src/model/library.ts";

test("versions auto-number with optional note (W-02)", () => {
  const p = newProject();
  const b = addBin(p, "b1", "Screws", DEFAULT_BIN);
  assert.equal(latest(b).n, 1);
  assert.equal(addVersion(p, "b1", { ...DEFAULT_BIN, labelText: "M3" }, "add label"), 2);
  assert.equal(addVersion(p, "b1", { ...DEFAULT_BIN, labelText: "M4" }), 3);
  assert.deepEqual(b.versions.map((v) => [v.n, v.note]), [[1, undefined], [2, "add label"], [3, undefined]]);
});

test("placed bins stay on their version until updated (W-01)", () => {
  const p = newProject();
  addBin(p, "b1", "Screws", DEFAULT_BIN);
  p.cases.push({ id: "c", kind: "320", placements: [{ ref: { id: "b1", version: 1 }, x: 0, y: 0, rot: 0 }, { ref: { id: "b1", version: 1 }, x: 1, y: 0, rot: 0 }] });
  const n = addVersion(p, "b1", { ...DEFAULT_BIN, magnets: false });
  assert.equal(placementsBehind(p, "b1", n), 2);
  assert.equal(p.cases[0]!.placements[0]!.ref?.version, 1);
  assert.equal(updatePlacements(p, "b1", n), 2);
  assert.equal(placementsBehind(p, "b1", n), 0);
});

test("sameSpec ignores key order; removeBin refuses placed bins", () => {
  const { magnets, ...rest } = DEFAULT_BIN;
  assert.ok(sameSpec(DEFAULT_BIN, { magnets, ...rest }));
  assert.ok(!sameSpec(DEFAULT_BIN, { ...DEFAULT_BIN, textSize: 9 }));
  const p = newProject();
  addBin(p, "b1", "A", DEFAULT_BIN);
  p.cases.push({ id: "c", kind: "120", placements: [{ ref: { id: "b1", version: 1 }, x: 0, y: 0, rot: 0 }] });
  assert.equal(removeBin(p, "b1"), false);
  p.cases[0]!.placements = [];
  assert.equal(removeBin(p, "b1"), true);
});

test("sameSpec treats a field an old save lacks as its default (T37)", () => {
  const { scoopFront, scoopRadius, dividerLabels, ...old } = DEFAULT_BIN;
  void scoopFront; void scoopRadius; void dividerLabels;
  assert.ok(sameSpec(old as never, DEFAULT_BIN));
  assert.ok(!sameSpec(old as never, { ...DEFAULT_BIN, scoopFront: true }));
});

test("copiesBehind lists place and fit per copy; updatePlacements only moves chosen ones (VR-02)", () => {
  const p = newProject();
  addBin(p, "b1", "Screws", DEFAULT_BIN);
  p.cases.push(
    { id: "a", kind: "320", placements: [{ ref: { id: "b1", version: 1 }, x: 2, y: 3, rot: 0 }, { ref: { id: "b1", version: 1 }, x: 0.5, y: 0, rot: 90 }] },
    { id: "b", kind: "330", placements: [{ ref: { id: "b1", version: 1 }, x: 0, y: 0, rot: 0 }] },
  );
  const n = addVersion(p, "b1", { ...DEFAULT_BIN, footprintX: 2, height: "H95" });
  const c = copiesBehind(p, "b1", n);
  assert.deepEqual(c.map((x) => [x.key, x.place, x.fits, x.maxMm]), [
    ["a:0", "C, 3\u20134", false, 63.5],
    ["a:1", "E\u2013F, 1\u20132", false, 63.5],
    ["b:0", "F, 1\u20132", true, 95.5],
  ]);
  assert.equal(updatePlacements(p, "b1", n, new Set(["b:0"])), 1);
  assert.deepEqual(p.cases.map((x) => x.placements.map((q) => q.ref?.version)), [[1, 1], [n]]);
  assert.equal(copiesBehind(p, "b1", n).length, 2);
  // I-04: the plan's own labels; y counts from the handle, rows are named from the hinge.
  assert.equal(planPlace("320", { x: 3, y: 3, w: 1, h: 1 }), "C, 4");
  assert.equal(planPlace("120", { x: 0.5, y: 3, w: 2, h: 2 }), "A\u2013B, 1\u20132");
  assert.equal(planPlace("120", { x: 0, y: 0, w: 1.5, h: 3 }), "C\u2013E, 1/2\u20131");
  assert.equal(planPlace("320", { x: 0, y: 0, w: 8, h: 6 }), "A\u2013F, 1\u20138");
});

test("specChanges names what moved; copyName numbers separate bins (VR-01)", () => {
  assert.deepEqual(specChanges(DEFAULT_BIN, DEFAULT_BIN), []);
  assert.deepEqual(specChanges({ ...DEFAULT_BIN, height: 63 }, { ...DEFAULT_BIN, height: 68 }), ["height 63 \u2192 68 mm"]);
  assert.deepEqual(specChanges(DEFAULT_BIN, { ...DEFAULT_BIN, footprintX: 2, labelText: "M3", scoopLeft: true }), [
    "footprint 1 \u00d7 1 \u2192 2 \u00d7 1 cells", 'label text none \u2192 "M3"', "scoops none \u2192 left",
  ]);
  assert.equal(copyName("Screws", ["Screws"]), "Screws (2)");
  assert.equal(copyName("Screws (2)", ["Screws", "Screws (2)"]), "Screws (3)");
});

test("Undo puts back the cases and only the saved bins the action changed", () => {
  const p = newProject();
  addBin(p, "a", "A", DEFAULT_BIN);
  addBin(p, "b", "B", DEFAULT_BIN);
  p.cases.push({ id: "c", kind: "320", placements: [{ ref: { id: "a", version: 1 }, x: 0, y: 0, rot: 0 }] });
  const before = keepBefore(p, ["a"]);
  const n = addVersion(p, "a", { ...DEFAULT_BIN, footprintX: 2 });
  p.cases[0]!.placements[0]!.ref!.version = n;
  renameDesign(p.library[1]!, "Renamed elsewhere"); // not the action's bin: stays
  putBack(p, before);
  const [a, b] = p.library;
  assert.deepEqual([a!.versions.length, p.cases[0]!.placements[0]!.ref!.version, nameOfDesign(b!)], [1, 1, "Renamed elsewhere"]);
});


test("A60: a project's own copy keeps every version, repoints its placements and leaves the original alone", () => {
  const p = newProject();
  const b = addBin(p, "b1", "Screws", { ...DEFAULT_BIN });
  addVersion(p, "b1", { ...DEFAULT_BIN, height: 40 });
  p.cases.push({ id: "c1", kind: "320", placements: [{ id: "q1", ref: { id: "b1", version: 1 }, x: 0, y: 0, rot: 0 }, { id: "q2", ref: { id: "b1", version: 2 }, x: 2, y: 0, rot: 0 }] });
  const copy = ownCopy(p, "b1", "b9");
  renameDesign(copy, "Nails");
  assert.deepEqual(copy.versions.map((v) => v.n), [1, 2]);
  assert.deepEqual(p.cases[0]!.placements.map((q) => q.ref), [{ id: "b9", version: 1 }, { id: "b9", version: 2 }]);
  assert.equal(nameOfDesign(copy), "Nails");
  assert.equal(nameOfDesign(b), "Screws");
});

test("A60: Undo takes away the saved bin an action added", () => {
  const p = newProject();
  addBin(p, "b1", "Screws", { ...DEFAULT_BIN });
  p.cases.push({ id: "c1", kind: "320", placements: [{ id: "q1", ref: { id: "b1", version: 1 }, x: 0, y: 0, rot: 0 }] });
  const before = keepBefore(p, ["b1"]);
  ownCopy(p, "b1", "b9");
  putBack(p, { ...before, added: ["b9"] });
  assert.deepEqual(p.library.map((b) => b.id), ["b1"]);
  assert.deepEqual(p.cases[0]!.placements[0]!.ref, { id: "b1", version: 1 });
});

test("T265: a change in dividers is told as a divider count, not as ratios", () => {
  const s = (zonesX: string, zonesY = "1") => ({ ...DEFAULT_BIN, zonesX, zonesY });
  assert.deepEqual(specChanges(s("1"), s("1,1")), ["dividers across 0 → 1"]);
  assert.deepEqual(specChanges(s("1", "1,1,1"), s("1", "1")), ["dividers front to back 2 → 0"]);
  assert.deepEqual(specChanges(s("1,1"), s("1,2")), ["divider spacing across changed"]);
});
