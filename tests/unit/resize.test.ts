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
  // T207: so for those two corners the bin lands shifted half a cell along that axis: the size still steps by half
  const q = { x: 2, y: 2, rot: 0 as const, spec };
  const r = resize("320", resize("320", q, "right", 2.5 + 2, []), "front", 1.5, []), f = L.footprint(r.spec, r.rot);
  assert.equal(`${f.w}x${f.h}`, "2.5x2.5");
});

test("T207: every side steps half a cell on whole bins and on bins already half in the other axis (shifted half a cell where the dragged edge cannot sit)", () => {
  for (const [fx, fy, rot] of [[2, 2, 0], [2.5, 2, 0], [2.5, 2, 90], [2, 2.5, 0], [4, 2.5, 0], [2.5, 2.5, 180]] as const) {
    const spec = bin(fx, fy), f0 = L.footprint(spec, rot as 0);
    for (let y = 0; y + f0.h <= 6; y += 0.5) for (let x = 0; x + f0.w <= 8; x += 0.5) {
      if (!L.landsOk("320", spec, rot as 0, x, y)) continue;
      for (const e of ["left", "right", "front", "back"] as const) {
        const nr = { left: { x: x - 0.5, y, w: f0.w + 0.5, h: f0.h }, right: { x, y, w: f0.w + 0.5, h: f0.h }, front: { x, y: y - 0.5, w: f0.w, h: f0.h + 0.5 }, back: { x, y, w: f0.w, h: f0.h + 0.5 } }[e];
        if (!L.inside(nr, "320")) continue;
        const out = e === "left" || e === "front" ? -0.5 : 0.5, base = { left: x, right: x + f0.w, front: y, back: y + f0.h }[e];
        const r = resize("320", { x, y, rot: rot as 0, spec }, e, base + out, []), f = L.footprint(r.spec, r.rot);
        assert.equal(e === "left" || e === "right" ? f.w - f0.w : f.h - f0.h, 0.5, `${fx}x${fy} rot ${rot} at ${x},${y} ${e}`);
      }
    }
  }
});

test("A58: from 2.5x2 / 2x2.5 (any turn, any spot) a side or a corner drag reaches 2.5x2.5 wherever it fits, the bin shifted when the half-strip diagonal blocks the anchor", () => {
  let n = 0;
  for (const [fx, fy] of [[2.5, 2], [2, 2.5]] as const) for (const rot of [0, 90, 180, 270] as const) {
    const spec = bin(fx, fy), f0 = L.footprint(spec, rot), growX = Math.abs(f0.w % 1) < 1e-6, want = growX ? { w: f0.w + 0.5, h: f0.h } : { w: f0.w, h: f0.h + 0.5 };
    for (let y = 0; y + f0.h <= 6; y += 0.5) for (let x = 0; x + f0.w <= 8; x += 0.5) {
      if (!L.landsOk("320", spec, rot, x, y)) continue;
      const R = x + f0.w, T = y + f0.h, st = { x, y, rot, spec };
      const pos = { left: x, right: R, front: y, back: T } as Record<string, number>, out = (e: string) => (e === "left" || e === "front" ? -0.5 : 0.5);
      const sides = growX ? (["left", "right"] as const) : (["front", "back"] as const), stay = growX ? (["front", "back"] as const) : (["left", "right"] as const);
      const fits = (() => { for (let yy = 0; yy + want.h <= 6; yy += 0.5) for (let xx = 0; xx + want.w <= 8; xx += 0.5) if (L.landsOk("320", { footprintX: rot % 180 ? want.h : want.w, footprintY: rot % 180 ? want.w : want.h }, rot, xx, yy)) return true; return false; })();
      if (!fits) continue;
      const is = (r: { spec: any; rot: any }) => { const f = L.footprint(r.spec, r.rot); return f.w === want.w && f.h === want.h; };
      for (const e of sides) {
        n++; assert.ok(is(resize("320", st, e, pos[e]! + out(e), [])), `${fx}x${fy} rot ${rot} at ${x},${y} side ${e}`);
        for (const e2 of stay) { n++; assert.ok(is(resize("320", resize("320", st, e, pos[e]! + out(e), []), e2, pos[e2]!, [])), `${fx}x${fy} rot ${rot} at ${x},${y} corner ${e}-${e2}`); }
      }
    }
  }
  assert.ok(n > 1000, `${n} cases`);
});
