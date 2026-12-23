// O-04: the Lane O worked examples (design/planner-board/loose-math.mjs), run on src/model/resize.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { withDefaults } from "../../src/model/bin.ts";
import { planPlace } from "../../src/model/cases.ts";
import * as L from "../../src/model/layout.ts";
import { resize, fitFor, fitLinked, seenEdge, shape } from "../../src/model/resize.ts";

const bin = (w: number, h: number, o: object = {}) => withDefaults({ footprintX: w, footprintY: h, ...o } as never);
const show = (k: any, q: any) => { const f = L.footprint(q.spec, q.rot); return `${f.w}x${f.h} at ${planPlace(k, { x: q.x, y: q.y, ...f })} rot ${q.rot} · label ${seenEdge(k, q.spec, q.rot)} · X ${q.spec.zonesX}`; };
const bad: string[] = [];
let ok = 0;
const t = (name: string, got: unknown, want: string) => { const g = typeof got === "string" ? got : JSON.stringify(got); if (g === want) ok++; else bad.push(`${name}: ${g} (wanted ${want})`); };

test("loose-math resize / fit examples", () => {
    const q22 = { x: 0, y: 3, rot: 0, spec: bin(2, 2, { zonesX: '1,2' }) };
    t('320: right edge to 3.2 -> 3 wide', show('320', resize('320', q22, 'right', 3.2, [])), '3x2 at B–C, 1–3 rot 0 · label back · X 1,2');
    t('320: T206 a drag steps half cells (2.4 -> 2.5)', show('320', resize('320', q22, 'right', 2.4, [])), '2.5x2 at B–C, 1–3 rot 0 · label back · X 1,2');
    t('320: stops at a neighbor in column 4', show('320', resize('320', q22, 'right', 6, [{ x: 3, y: 0, w: 2, h: 6 }])), '3x2 at B–C, 1–3 rot 0 · label back · X 1,2');
    t('320: a neighbor right next to it: no change', show('320', resize('320', q22, 'right', 6, [{ x: 2, y: 0, w: 2, h: 6 }])), '2x2 at B–C, 1–2 rot 0 · label back · X 1,2');
    t('320: never under half a cell', show('320', resize('320', q22, 'right', -2, [])), '0.5x2 at B–C, 1 rot 0 · label back · X 1,2');
    t('320: handle edge down moves y', show('320', resize('320', q22, 'front', 1, [])), '2x4 at B–E, 1–2 rot 0 · label back · X 1,2');
    t('320: hinge edge to the wall', show('320', resize('320', q22, 'back', 9, [])), '2x3 at A–C, 1–2 rot 0 · label back · X 1,2');
    const q90 = { x: 0, y: 3, rot: 90, spec: bin(2, 3) };
    t('320: turned 90, right edge +1 grows the bin\'s own Y', (() => { const r = resize('320', q90, 'right', 4, []); return `${show('320', r)} · own ${r.spec.footprintX}x${r.spec.footprintY}`; })(), '4x2 at B–C, 1–4 rot 90 · label left · X 1 · own 2x4');
    const q120 = { x: 0.5, y: 2, rot: 0, spec: bin(1, 3, { zonesX: '1,2', dividerLabels: '0,0,right', holderTexts: [['0,0,right', 'M3']], scoopLeft: true }) };
    const a = resize('120', q120, 'left', 0, []);
    t('120: left edge into the half column: 1.5, turned 180, looks the same', show('120', a), '1.5x3 at A–C, 1/2–1 rot 180 · label back · X 2,1');
    t('   its holder and scoop follow', `${a.spec.dividerLabels} · ${JSON.stringify(a.spec.holderTexts)} · left ${a.spec.scoopLeft} right ${a.spec.scoopRight}`, '1,0,left · [["1,0,left","M3"]] · left false right true');
    const b = resize('120', a, 'left', 0.5, []);
    t('120: and back out: 1 wide, turn undone', `${show('120', b)} · ${b.spec.dividerLabels} · scoopLeft ${b.spec.scoopLeft}`, '1x3 at A–C, 1 rot 0 · label back · X 1,2 · 0,0,right · scoopLeft true');
    t('120: right edge in to the half column alone: 0.5 (as T128 trims)', show('120', resize('120', a, 'right', 0.6, [])), '0.5x3 at A–C, 1/2 rot 180 · label back · X 2,1');
    const u = { x: 0.5, y: 0, rot: 180, spec: bin(1, 2) };
    t('120: a bin the person turned 180 keeps its label at the handle', show('120', resize('120', u, 'left', 0, [])), '1.5x2 at D–E, 1/2–1 rot 180 · label front · X 1');
    t('120: right edge out of the half column stays x.5', show('120', resize('120', a, 'right', 2.6, [])), '2.5x3 at A–C, 1/2–2 rot 180 · label back · X 2,1');
    t('fit: 2x2 -> 3x2 in place', show('320', fitFor('320', q22, 3, 2, [])), '3x2 at B–C, 1–3 rot 0 · label back · X 1,2');
    t('fit: neighbor right, grows from the right corner', show('320', fitFor('320', { x: 2, y: 3, rot: 0, spec: bin(2, 2) }, 3, 2, [{ x: 4, y: 0, w: 4, h: 6 }])), '3x2 at B–C, 2–4 rot 0 · label back · X 1');
    t('fit: boxed in is no room, even with a free spot elsewhere', String(fitFor('320', { x: 2, y: 2, rot: 0, spec: bin(1, 1) }, 2, 2, [{ x: 0, y: 2, w: 2, h: 4 }, { x: 3, y: 2, w: 3, h: 4 }, { x: 2, y: 3, w: 1, h: 3 }, { x: 0, y: 0, w: 6, h: 2 }])), 'null');
    t('320: a 1.5 x 3 keeps its half width and gets deeper', show('320', resize('320', { x: 0, y: 3, rot: 0, spec: bin(1.5, 3) }, 'front', 2, [])), '1.5x4 at A–D, 1–2 rot 0 · label back · X 1');
    t('320: fills the half gap beside a 1.5 bin on the right', show('320', resize('320', q22, 'right', 3, [{ x: 2.5, y: 0, w: 1.5, h: 6 }])), '2.5x2 at B–C, 1–3 rot 0 · label back · X 1,2');
    t('320: fills the half gap on the left, turned 180, looks the same', show('320', resize('320', { x: 2, y: 3, rot: 0, spec: bin(2, 2, { zonesX: '1,2' }) }, 'left', 1, [{ x: 0, y: 0, w: 1.5, h: 6 }])), '2.5x2 at B–C, 2–4 rot 180 · label back · X 2,1');
    t('fit: the Workshop may set 1.5 in a 320', show('320', fitFor('320', q22, 1.5, 2, [])), '1.5x2 at B–C, 1–2 rot 0 · label back · X 1,2');
    t('fit: in a 120, 1 -> 1.5 needs the half column', show('120', fitFor('120', q120, 1.5, 3, [])), '1.5x3 at A–C, 1/2–1 rot 180 · label back · X 2,1');
    t('320: a 2.5 wide bin shrinks to 1.5', show('320', resize('320', { x: 1.5, y: 3, rot: 180, spec: bin(2.5, 2) }, 'right', 3, [])), '1.5x2 at B–C, 2–3 rot 180 · label front · X 1');
    const g5 = resize('320', { x: 1.5, y: 3, rot: 180, spec: bin(0.5, 2) }, 'right', 3, []);
    t('320: a trimmed 0.5 bin grows to 1.5', show('320', g5), '1.5x2 at B–C, 2–3 rot 180 · label front · X 1');
    t('320: and goes back to 0.5', show('320', resize('320', g5, 'right', 2.1, [])), '0.5x2 at B–C, 2 rot 180 · label front · X 1');
    t('320: the same front to back, 2.5 -> 1.5', show('320', resize('320', { x: 0, y: 0, rot: 0, spec: bin(2, 2.5) }, 'back', 1.4, [])), '2x1.5 at E–F, 1–2 rot 0 · label back · X 1');
    const two = [{ x: 0, y: 0, rot: 0, spec: bin(2, 3) }, { x: 3, y: 0, rot: 0, spec: bin(2, 3) }, { x: 5, y: 0, rot: 0, spec: bin(3, 6) }];
  assert.deepEqual(bad, []);
  assert.ok(ok === 26, `ran ${ok}`);
});

test("O-04b: panel − / + take the next size that fits", async () => {
  const { stepSize } = await import("../../src/model/resize.ts");
  const sz = (q: any) => q && `${L.footprint(q.spec, q.rot).w}x${L.footprint(q.spec, q.rot).h}@${q.x},${q.y}`;
  const q = { x: 2, y: 2, rot: 0 as const, spec: bin(2, 2) };
  assert.equal(sz(stepSize("320", q, "x", 1, [])), "3x2@2,2", "grows right first");
  assert.equal(sz(stepSize("320", q, "x", 1, [{ x: 4, y: 0, w: 4, h: 6 }])), "3x2@1,2", "else left");
  assert.equal(stepSize("320", q, "x", 1, [{ x: 4, y: 0, w: 4, h: 6 }, { x: 0, y: 0, w: 2, h: 6 }]), null, "boxed in");
  assert.equal(sz(stepSize("320", q, "y", 1, [])), "2x3@2,1", "grows toward the handle first");
  assert.equal(sz(stepSize("320", q, "x", -1, [])), "1x2@2,2", "shrinks, left edge stays");
  assert.equal(stepSize("320", { ...q, spec: bin(1, 2) }, "x", -1, []), null, "never under 1 outside the half column");
  assert.equal(sz(stepSize("320", { ...q, spec: bin(2.5, 2) }, "x", -1, [])), "2x2@2,2", "2.5 goes to 2");
  assert.equal(sz(stepSize("320", q, "x", 1, [{ x: 4.5, y: 0, w: 3, h: 6 }, { x: 0, y: 0, w: 2, h: 6 }])), "2.5x2@2,2", "a half fills a half gap");
});

test("T206: a bin with a half in both axes has its half strips on one diagonal (right+back, or left+front when turned 180)", () => {
  const spec = bin(2, 2), ok = (x: number, y: number) => !!shape("320", spec, 0, { x, y, w: 2.5, h: 2.5 }, [], true);
  assert.deepEqual([ok(2, 2), ok(1.5, 1.5), ok(2, 1.5), ok(1.5, 2)], [true, true, false, false]); // corners right-back, left-front: yes; right-front, left-back: no
  // A70: the other two corners do not shift the bin (T207 did): the front stays at y 2, so the size stays 2.5 x 2
  const q = { x: 2, y: 2, rot: 0 as const, spec };
  const r = resize("320", resize("320", q, "right", 2.5 + 2, []), "front", 1.5, []), f = L.footprint(r.spec, r.rot);
  assert.equal(`${f.w}x${f.h} at ${r.x},${r.y}`, "2.5x2 at 2,2");
});

/** A70: the bins, turns and spots the sweeps below run over (whole and half sizes, all four turns, every landing). */
function* placements(kind: "320" | "120" = "320") {
  for (const [fx, fy] of [[2, 2], [2.5, 2], [2, 2.5], [1.5, 2.5], [2.5, 2.5], [1, 1], [3, 2]] as const)
    for (const rot of [0, 90, 180, 270] as const) {
      const spec = bin(fx, fy), f = L.footprint(spec, rot), c = kind === "320" ? { x: 8, y: 6 } : { x: 3.5, y: 5 };
      for (let y = 0; y + f.h <= c.y; y += 0.5) for (let x = 0; x + f.w <= c.x; x += 0.5) if (L.landsOk(kind, spec, rot, x, y)) yield { spec, rot, x, y, f };
    }
}
const E = (r: { x: number; y: number; w: number; h: number }, e: string) => ({ left: r.x, right: r.x + r.w, front: r.y, back: r.y + r.h } as Record<string, number>)[e]!;
const RECT = (q: { spec: any; rot: any; x: number; y: number }) => ({ x: q.x, y: q.y, ...L.footprint(q.spec, q.rot) });
const OPP = { left: "right", right: "left", front: "back", back: "front" } as const;

test("A70: dragging a side keeps the opposite side where it was, for every bin, turn, spot and drag distance (T207's shift is gone)", () => {
  let n = 0;
  for (const kind of ["320", "120"] as const) for (const p of placements(kind)) {
    const q = { x: p.x, y: p.y, rot: p.rot, spec: p.spec }, r0 = RECT(q);
    for (const e of ["left", "right", "front", "back"] as const) for (let d = -2; d <= 2; d += 0.25) {
      const r = RECT(resize(kind, q, e, E(r0, e) + d, [])); n++;
      assert.equal(E(r, OPP[e]), E(r0, OPP[e]), `${kind} ${p.f.w}x${p.f.h} rot ${p.rot} at ${p.x},${p.y}: ${e} by ${d} moved the ${OPP[e]} side`);
    }
  }
  assert.ok(n > 10000, `${n} drags`);
});

test("A70: dragging a corner keeps the opposite corner where it was", () => {
  let n = 0;
  for (const p of placements("320")) {
    const q = { x: p.x, y: p.y, rot: p.rot, spec: p.spec }, r0 = RECT(q);
    for (const [h, v] of [["left", "back"], ["right", "back"], ["left", "front"], ["right", "front"]] as const) for (const [dx, dy] of [[0.5, 0.5], [-0.5, -0.5], [1, -1], [-1, 1], [0.5, -1.5], [2, 2]]) {
      const r = RECT(resize("320", resize("320", q, h, E(r0, h) + dx, []), v, E(r0, v) + dy, [])); n++;
      assert.equal(E(r, OPP[h]), E(r0, OPP[h]), `${p.f.w}x${p.f.h} rot ${p.rot} at ${p.x},${p.y}: corner ${h}-${v} moved the ${OPP[h]} side`);
      assert.equal(E(r, OPP[v]), E(r0, OPP[v]), `${p.f.w}x${p.f.h} rot ${p.rot} at ${p.x},${p.y}: corner ${h}-${v} moved the ${OPP[v]} side`);
    }
  }
  assert.ok(n > 5000, `${n} drags`);
});

test("T207 / A70: a side steps half a cell wherever the half lands with the opposite side fixed; otherwise it skips to a size that does", () => {
  let half = 0;
  for (const p of placements("320")) {
    const q = { x: p.x, y: p.y, rot: p.rot, spec: p.spec }, r0 = RECT(q);
    for (const e of ["left", "right", "front", "back"] as const) {
      const out = e === "left" || e === "front" ? -0.5 : 0.5, nr = { left: { ...r0, x: r0.x - 0.5, w: r0.w + 0.5 }, right: { ...r0, w: r0.w + 0.5 }, front: { ...r0, y: r0.y - 0.5, h: r0.h + 0.5 }, back: { ...r0, h: r0.h + 0.5 } }[e];
      if (!L.inside(nr, "320") || !shape("320", p.spec, p.rot, nr, [], true)) continue;
      const r = RECT(resize("320", q, e, E(r0, e) + out, []));
      assert.equal(E(r, e), E(r0, e) + out, `${p.f.w}x${p.f.h} rot ${p.rot} at ${p.x},${p.y}: ${e} +0.5 lands, so it steps`); half++;
    }
  }
  assert.ok(half > 500, `${half} half steps`);
  // The reported bin: 1.5 x 2.5 turned 180 at 2.5,1.5. A half step up cannot land with the front fixed; a whole one does.
  const q = { x: 2.5, y: 1.5, rot: 180 as const, spec: bin(1.5, 2.5) };
  assert.equal(`${L.footprint(resize("320", q, "back", 4.5, []).spec, 180).h}`, "3.5");
  assert.equal(`${L.footprint(resize("320", q, "back", 3, []).spec, 180).h}`, "1.5");
  assert.equal(resize("320", q, "back", 4.25, []).y, 1.5);
});

test("A58 / A70: a 2.5 x 2 bin on the back wall cannot grow by the back side, and the bin does not shift; the front side still reaches 2.5 x 3", () => {
  const q = { x: 0, y: 4, rot: 0 as const, spec: bin(2.5, 2) };
  const a = resize("320", q, "back", 6.5, []);
  assert.deepEqual([a.x, a.y, a.spec.footprintX, a.spec.footprintY], [0, 4, 2.5, 2]);
  const b = resize("320", q, "front", 3, []), f = L.footprint(b.spec, b.rot);
  assert.equal(`${f.w}x${f.h} at ${b.x},${b.y}`, "2.5x3 at 0,3");
});
