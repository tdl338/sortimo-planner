import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, type BinSpec } from "../../src/model/bin.ts";
import { rotatedEdge, type Rot } from "../../src/model/layout.ts";
import { binSvg, chamferPath, ghostSvg, halfStripSides, landingRings, outlineOf, selectionSvg } from "../../src/ui/bin-draw.ts";

const spec = (s: Partial<BinSpec>): BinSpec => ({ ...DEFAULT_BIN, ...s });
const rects = (rs: { x: number; y: number }[]) => rs.map((r) => `${r.x},${r.y}`);

test("chamfer path cuts 45 degree corners of 7 mm", () => {
  assert.equal(chamferPath(0, 0, 50, 30, 7), "M7 0H43L50 7V23L43 30H7L0 23V7Z");
  // clamped so a corner never passes the middle of a short side
  assert.equal(chamferPath(10, 10, 8, 40, 7), "M14 10H14L18 14V46L14 50H14L10 46V14Z");
});

test("drawn outline is 51.75 mm per cell, centered, 0.4 mm in per side", () => {
  const o = outlineOf({ x: 52, y: 104, w: 104, h: 52 });
  assert.deepEqual([o.x, o.y, o.w, o.h].map((v) => +v.toFixed(3)), [52 + 0.25 + 0.4, 104 + 0.125 + 0.4, 103.5 - 0.8, 51.75 - 0.8].map((v) => +v.toFixed(3)));
});

test("half strip side per rotation (half cell is on +X right and +Y back at 0 degrees, turns counter-clockwise)", () => {
  const w = { footprintX: 1.5, footprintY: 1 };
  assert.deepEqual(halfStripSides(w, 0), ["right"]);
  assert.deepEqual(halfStripSides(w, 90), ["back"]);   // hinge side
  assert.deepEqual(halfStripSides(w, 180), ["left"]);  // the 120's half column
  assert.deepEqual(halfStripSides(w, 270), ["front"]);
  const d = { footprintX: 1, footprintY: 2.5 };
  assert.deepEqual([0, 90, 180, 270].map((r) => halfStripSides(d, r as Rot)), [["back"], ["left"], ["front"], ["right"]]);
  assert.deepEqual(halfStripSides({ footprintX: 2.5, footprintY: 1.5 }, 180), ["left", "front"]);
  assert.deepEqual(halfStripSides({ footprintX: 2, footprintY: 3 }, 0), []);
  // agrees with the label edge rotation used for the band
  assert.equal(rotatedEdge("right", 180), "left");
});

test("landing rings of whole-cell bins are every corner of every cell", () => {
  assert.deepEqual(rects(landingRings({ footprintX: 1, footprintY: 1 }, 0)), ["0,0", "52,0", "0,52", "52,52"]);
  assert.equal(landingRings({ footprintX: 3, footprintY: 2 }, 90).length, 4 * 3);
  // 2 x 1 turned 90 degrees is 1 x 2 on screen
  assert.deepEqual(rects(landingRings({ footprintX: 2, footprintY: 1 }, 90)), ["0,0", "52,0", "0,52", "52,52", "0,104", "52,104"]);
});

test("landing rings of a 1.5 x 1 bin skip the half strip, and 180 degrees moves it", () => {
  const b = { footprintX: 1.5, footprintY: 1 };
  // rect 78 x 52; half strip on the right (x 52..78): rings at x = 0 and 52
  assert.deepEqual(rects(landingRings(b, 0)), ["0,0", "52,0", "0,52", "52,52"]);
  // turned 180: half strip on the left (x 0..26): rings at x = 26 and 78, the 120's node columns
  assert.deepEqual(rects(landingRings(b, 180)), ["26,0", "78,0", "26,52", "78,52"]);
  // turned 90: rect 52 x 78, half strip at the back (top, y 0..26): rings at y = 26 and 78
  assert.deepEqual(rects(landingRings(b, 90)), ["0,26", "52,26", "0,78", "52,78"]);
  assert.deepEqual(rects(landingRings(b, 270)), ["0,0", "52,0", "0,52", "52,52"].map((s) => s)); // half strip at the front (y 52..78)
});

test("landing rings of a 2.5 x 1.5 bin: (floor+1) columns and rows, none in the half strips", () => {
  const rs = landingRings({ footprintX: 2.5, footprintY: 1.5 }, 0);
  assert.equal(rs.length, 3 * 2);
  assert.deepEqual([...new Set(rs.map((r) => r.x))], [0, 52, 104]);
  assert.deepEqual([...new Set(rs.map((r) => r.y))], [26, 78]); // half row at the back (top) first
  const turned = landingRings({ footprintX: 2.5, footprintY: 1.5 }, 180);
  assert.deepEqual([...new Set(turned.map((r) => r.x))], [26, 78, 130]);
  assert.deepEqual([...new Set(turned.map((r) => r.y))], [0, 52]);
});

test("a 0.5 wide bin has one ring column on its left edge", () => {
  assert.deepEqual(rects(landingRings({ footprintX: 0.5, footprintY: 1 }, 0)), ["0,0", "0,52"]);
});

test("binSvg: chamfered path, shadow, label band on the rotated edge, height chip", () => {
  const rect = { x: 52, y: 52, w: 52, h: 52 };
  const o = outlineOf(rect);
  const svg = binSvg(spec({}), rect, 0, { name: "Screws", pxPerMm: 2 });
  assert.ok(svg.includes(chamferPath(o.x, o.y, o.w, o.h)));
  assert.ok(svg.includes(chamferPath(o.x + 1, o.y + 2, o.w, o.h)));          // shadow (+1, +2)
  assert.ok(svg.includes("SCREWS"));                                          // label text at >= 1.6
  assert.ok(svg.includes(">63<"));                                           // K-21: 63, not 63.5
  const tallSvg = binSvg(spec({ height: "H95" }), rect, 0, { name: "Screws", pxPerMm: 2 });
  assert.ok(tallSvg.includes(chamferPath(o.x + 1.6, o.y + 3.2, o.w, o.h)));  // H >= 90 shadow
  // label_edge back, turned 90 -> left: the text turns -90 degrees
  assert.ok(binSvg(spec({}), rect, 90, { name: "Screws", pxPerMm: 2 }).includes("rotate(-90"));
  assert.ok(!svg.includes("rotate(-90"));
});

test("binSvg: too tall chip is red with a warning sign; no brand colors, text escaped", () => {
  const svg = binSvg(spec({ height: "H95" }), { x: 0, y: 0, w: 52, h: 52 }, 0, { name: "A<b>&", pxPerMm: 2, tooTall: true });
  assert.ok(svg.includes("#B42318") && svg.includes("⚠ 95"));
  assert.ok(!svg.includes("<b>"));
});

test("binSvg: level of detail", () => {
  const rect = { x: 0, y: 0, w: 104, h: 52 };
  const plain = binSvg(spec({}), rect, 0, { name: "Nuts", pxPerMm: 0.5 });
  assert.ok(!plain.includes("<text") && !plain.includes("clipPath"));
  const mid = binSvg(spec({}), rect, 0, { name: "Nuts", pxPerMm: 0.95 });
  assert.ok(mid.includes("<text") && mid.includes(">63<") && mid.includes(">Nuts<") && !mid.includes("NUTS")); // band under 10 px: name in the middle
  assert.ok(binSvg(spec({}), rect, 0, { name: "Nuts", pxPerMm: 1.0 }).includes("NUTS")); // L-15: a 10 px band carries the name (was 12 px, K-21)
  assert.ok(binSvg(spec({}), rect, 0, { name: "Nuts", pxPerMm: 2 }).includes("NUTS"));
});

test("binSvg: half hatch on 1.5 bins and dividers from zone ratios", () => {
  const rect = { x: 0, y: 0, w: 78, h: 52 };
  const half = binSvg(spec({ footprintX: 1.5 }), rect, 0, { name: "x", pxPerMm: 2 });
  assert.ok(half.includes("stroke-dasharray") && half.includes("<clipPath id=\"bin-0-0-o\">"));
  assert.ok(!binSvg(spec({ footprintX: 2 }), { x: 0, y: 0, w: 104, h: 52 }, 0, { name: "x", pxPerMm: 2 }).includes("-o\">"));
  const lines = (s: string) => (s.match(/<line /g) ?? []).length;
  assert.equal(lines(binSvg(spec({ zonesX: "1,1,2" }), rect, 0, { name: "x", pxPerMm: 2 })) - lines(binSvg(spec({}), rect, 0, { name: "x", pxPerMm: 2 })), 2);
});

test("ghost: valid draws green rings, blocked is red with a hatch and no rings", () => {
  const b = { footprintX: 1.5, footprintY: 1 };
  const rect = { x: 26, y: 0, w: 78, h: 52 };
  const ok = ghostSvg(b, rect, 180, true);
  assert.ok(ok.includes("#2E7D4F") && ok.includes("stroke-dasharray=\"3.75 2.5\""));
  assert.equal((ok.match(/<rect /g) ?? []).length, 4);
  const bad = ghostSvg(b, rect, 180, false);
  assert.ok(bad.includes("#B42318") && bad.includes("clip-path") && !bad.includes("<rect "));
});

test("selection: grown path, no square corner marks (T206)", () => {
  const svg = selectionSvg({ x: 0, y: 0, w: 52, h: 52 }, 2);
  assert.ok(svg.includes("var(--sel)") && svg.includes("var(--sel-halo)"));
  assert.equal((svg.match(/<rect /g) ?? []).length, 0);
});

test("T270: rings from the generator's base_rings equal the planner's own copy for the recorded sizes and every turn", async () => {
  const { ringsFromPlan } = await import("../../src/ui/bin-draw.ts");
  const cases: [number, number, number[], number[]][] = [
    [1, 1, [0, 1], [0, 1]], [1.5, 2, [0, 1], [0, 1, 2]], [0.5, 2, [0], [0, 1, 2]], [2.5, 1.5, [0, 1, 2], [0, 1]], [0.5, 0.5, [0], [0]], [3, 2, [0, 1, 2, 3], [0, 1, 2]],
  ];
  for (const [fx, fy, u, v] of cases) for (const rot of [0, 90, 180, 270] as Rot[]) {
    const b = { footprintX: fx, footprintY: fy };
    assert.deepEqual(ringsFromPlan([u, v], b, rot), landingRings(b, rot), `${fx}x${fy} rot ${rot}`);
  }
});
