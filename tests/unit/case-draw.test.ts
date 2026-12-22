import { test } from "node:test";
import assert from "node:assert/strict";
import { CASES, CELL_MM, OUTER_MM, type CaseKind } from "../../src/model/cases.ts";
import { GRID_ORIGIN_MM, caseGeom, caseLayersSvg, columnNames, latticeNodes, lidSpotsSvg, lodFor, rowNames } from "../../src/ui/case-draw.ts";

test("caseGeom matches the spec table (outer size and grid origin, mm)", () => {
  assert.deepEqual(caseGeom("320"), { W: 444, H: 358, gx: 14, gy: 23 });
  assert.deepEqual(caseGeom("330"), { W: 444, H: 358, gx: 14, gy: 23 });
  assert.deepEqual(caseGeom("120"), { W: 205, H: 357, gx: 11.5, gy: 48.5 });
});

test("level of detail by px per mm: >= 1.6 full, 0.9 to 1.6 mid, < 0.9 plain", () => {
  assert.equal(lodFor(2.5), "full");
  assert.equal(lodFor(1.6), "full");
  assert.equal(lodFor(1.59), "mid");
  assert.equal(lodFor(0.9), "mid");
  assert.equal(lodFor(0.89), "plain");
  assert.equal(lodFor(0.3), "plain");
});

test("lattice nodes: every intersection on a 320, columns at 26/78/130/182 on a 120", () => {
  const a = latticeNodes("320");
  assert.deepEqual(a.xs, [0, 52, 104, 156, 208, 260, 312, 364, 416]);
  assert.deepEqual(a.ys, [0, 52, 104, 156, 208, 260, 312]);
  const b = latticeNodes("120");
  assert.deepEqual(b.xs, [26, 78, 130, 182]);
  assert.deepEqual(b.ys, [0, 52, 104, 156, 208, 260]);
});

test("coordinates: columns 1-8 or 1/2,1,2,3; rows A-F with A at the hinge", () => {
  assert.deepEqual(columnNames("320"), ["1", "2", "3", "4", "5", "6", "7", "8"]);
  assert.deepEqual(columnNames("120"), ["1/2", "1", "2", "3"]);
  assert.deepEqual(rowNames("320"), ["A", "B", "C", "D", "E", "F"]);
  assert.deepEqual(rowNames("120"), ["A", "B", "C", "D", "E"]);
});

const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

test("full detail: shell, handle, well, shadow, emboss, rings, ribs, ticks, coordinates", () => {
  const s = caseLayersSvg("320", 2);
  assert.match(s, /<rect x="0" y="0" width="444" height="358" rx="18" class="case"/);
  assert.match(s, /class="handle"/);
  assert.match(s, /x="13" y="22" width="418" height="314" rx="4"/); // well = grid grown by 1 mm
  assert.match(s, /fill-opacity="0.07"/);
  assert.match(s, /class="cd-emboss" transform="translate\(-0.5 -0.5\)"/);
  assert.match(s, /class="cd-rings cd-ribs"/);
  assert.equal(count(s, /<rect [^>]*rx="4.75"/g), 2 * 9 * 7); // a ring per node, plus the emboss copy
  assert.match(s, /class="cd-ticks"/);
  assert.equal(count(s, /<text /g), 8 + 6);
  assert.equal(count(s, /<line /g), 17 + 13); // wall ticks every 26 mm, 0 to 416 and 0 to 312
});

test("handle: 180 x 9 pill centered on x, in the handle-side margin (y = H - gy/2)", () => {
  const s = caseLayersSvg("320", 2);
  assert.match(s, /<rect x="132" y="342" width="180" height="9" rx="4.5"/);
  assert.match(s, /<rect x="140" y="345.5" width="164" height="2"/);
  assert.equal(count(caseLayersSvg("120", 2), /class="handle"/g), 0); // the 120 has no handle (Q37)
});

test("mid detail: rings and ticks, no ribs, no coordinates", () => {
  const s = caseLayersSvg("320", 1.2);
  assert.match(s, /class="cd-rings"/);
  assert.doesNotMatch(s, /cd-ribs/);
  assert.doesNotMatch(s, /<path d="M/);
  assert.match(s, /class="cd-ticks"/);
  assert.equal(count(s, /<text /g), 0);
});

test("plain detail: cell lines only, no rings, ticks or text", () => {
  const s = caseLayersSvg("320", 0.5);
  assert.doesNotMatch(s, /cd-rings|cd-ticks|<text/);
  assert.equal(count(s, /stroke:var\(--case-lattice\)/g), 7 + 5); // interior cell lines: 7 across the 8 columns, 5 across the 6 rows
});

test("120: half strip hatch, dashed edge at x = 26, ribs run to the left wall", () => {
  const s = caseLayersSvg("120", 2);
  assert.match(s, /class="cd-half"/);
  assert.match(s, /x1="37.5" y1="48.5" x2="37.5" y2="308.5"/);
  assert.equal(count(s, /<text /g), 4 + 5);
  assert.match(s, /M0 /); // a rib bar starting at the wall
  assert.doesNotMatch(caseLayersSvg("320", 2), /cd-half/);
});

test("ids are per case kind so a lid map and a grid on one page do not collide", () => {
  assert.match(caseLayersSvg("320", 2), /id="cd-320-well"/);
  assert.match(caseLayersSvg("120", 2), /id="cd-120-well"/);
});

test("lid spots: two 205 x 357 footprints at x = 8.5 and 230.5; empty dashed, filled white with the name", () => {
  const s = lidSpotsSvg([null, "Tools <A>"], 0.8);
  assert.match(s, /<rect x="0" y="0" width="444" height="358"/);
  assert.match(s, /x="8.5" y="0.5" width="205" height="357"/);
  assert.match(s, /x="230.5" y="0.5" width="205" height="357"/);
  assert.match(s, /Left spot/);
  assert.doesNotMatch(s, /Right spot/);
  assert.match(s, /Tools &#60;A&#62;/);
  assert.equal(count(s, /stroke-dasharray/g), 1);
  assert.equal(count(s, /class="cd-spot filled"/g), 1);
});

test("assumed wall margins equal the grid centered in the outline (change them on purpose, not by accident)", () => {
  for (const k of Object.keys(CASES) as CaseKind[]) {
    assert.equal(GRID_ORIGIN_MM[k].gx, (OUTER_MM[k].x - CASES[k].cellsX * CELL_MM) / 2, k);
    assert.equal(GRID_ORIGIN_MM[k].gy, (OUTER_MM[k].y - CASES[k].cellsY * CELL_MM) / 2, k);
  }
});
