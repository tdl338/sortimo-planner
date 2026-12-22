import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readOff, Part } from "../../src/render/off.ts";

test("T163 OFF reader: triangles, a part per face from its color, default yellow is the shell", () => {
  // Written by desktop OpenSCAD 2026.11: a 10 mm cube, a red 5 mm cube and a blue 3 mm cube, unioned.
  const m = readOff(readFileSync(new URL("./fixture-colors.off", import.meta.url), "utf8"));
  assert.equal(m.colored, true);
  assert.equal(m.positions.length, m.parts.length * 9);
  const count = (p: number) => m.parts.filter((x) => x === p).length;
  assert.deepEqual([count(Part.Shell), count(Part.Divider), count(Part.Text), count(Part.Shelf)], [20, 10, 10, 0]);
});

test("T163 OFF reader: no colors, a quad face, comments, header counts on the OFF line", () => {
  const m = readOff("OFF 4 1 0\n# a square\n0 0 0\n1 0 0\n1 1 0\n0 1 0\n4 0 1 2 3\n");
  assert.equal(m.colored, false);
  assert.equal(m.parts.length, 2);
  assert.deepEqual(Array.from(m.positions.slice(9, 18)), [0, 0, 0, 1, 1, 0, 0, 1, 0]);
  assert.throws(() => readOff("STL"), /no OFF header/);
});
