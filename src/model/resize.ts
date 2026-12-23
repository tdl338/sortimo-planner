// O-04 / O-07a / O-04a: resizing a placed bin, following the Lane O reference rules (design/planner-board/loose-math.mjs).
// Coordinates are cells, x from the left, y from the handle; w and h are the size as seen on the Plan.
import type { BinSpec, Edge } from "./bin.ts";
import type { CaseKind } from "./cases.ts";
import { CASES } from "./cases.ts";
import { footprint, inside, landsOk, overlaps, rotatedEdge, turnedToFit, type Rect, type Rot } from "./layout.ts";

const EPS = 1e-6;
const HALF: Record<Edge, Edge> = { left: "right", right: "left", front: "back", back: "front" };
const MAX_LONG = 8, MAX_SHORT = 6; // the generator's 8 x 6 cap

export interface Shaped { spec: BinSpec; x: number; y: number; rot: Rot }
export type SeenEdge = "left" | "right" | "front" | "back";

/** The edge the label sits on as placed. */
export const seenEdge = (kind: CaseKind, spec: BinSpec, rot: Rot, e: Edge = spec.labelEdge): Edge =>
  turnedToFit(kind, spec, rot) ? e : rotatedEdge(e, rot);
const setEdge = (kind: CaseKind, spec: BinSpec, rot: Rot, seen: Edge): Edge =>
  turnedToFit(kind, spec, rot) ? seen : rotatedEdge(seen, ((360 - rot) % 360) as Rot);
const flipList = (t: string) => t.split(",").map((v) => v.trim()).reverse().join(",");

/** Dividers, holders and scoops of a bin turned 180 degrees in place, so they look the same after rot + 180. */
export function flipInside(s: BinSpec): BinSpec {
  const nx = s.zonesX.split(",").length, ny = s.zonesY.split(",").length;
  const face = (code: string) => {
    const [c, r, f] = code.split(",").map((v) => v.trim());
    return `${nx - 1 - Number(c)},${ny - 1 - Number(r)},${HALF[f as Edge]}`;
  };
  const labels = s.labels?.map((e) => (e.col === undefined ? e : { ...e, col: nx - 1 - e.col, row: ny - 1 - e.row!, face: HALF[e.face] }));
  return {
    ...s, ...(labels ? { labels } : {}), zonesX: flipList(s.zonesX), zonesY: flipList(s.zonesY),
    dividerLabels: s.dividerLabels.trim() ? s.dividerLabels.split(";").map((v) => v.trim()).filter(Boolean).map(face).join("; ") : "",
    holderTexts: s.holderTexts.map(([k, t]) => [face(k), t] as [string, string]).sort((a, b) => (a[0] < b[0] ? -1 : 1)),
    scoopFront: s.scoopBack, scoopBack: s.scoopFront, scoopLeft: s.scoopRight, scoopRight: s.scoopLeft,
  };
}

/** The bin at placed rect r, or null when the case, the nodes, the cap or a neighbor refuse it.
 *  halves: also allow half sizes outside the 120's half column (the Workshop's 0.5 steps); a drag does not. */
export function shape(kind: CaseKind, spec: BinSpec, rot: Rot, r: Rect, others: Rect[], halves = false): Shaped | null {
  const c = CASES[kind], turned = turnedToFit(kind, spec, rot);
  const whole = (v: number) => Math.abs(v - Math.round(v)) < EPS, half = !!c.halfColumn && Math.abs(r.x) < EPS;
  const old = footprint(spec, rot);
  const fine = (v: number, was: number, hf: boolean) => Math.abs(v - was) < EPS || (v >= 0.5 - EPS && (halves || hf || whole(v) || whole(v - was)));
  if (!fine(r.w, old.w, half) || !fine(r.h, old.h, false)) return null;
  if (Math.max(r.w, r.h) > MAX_LONG + EPS || Math.min(r.w, r.h) > MAX_SHORT + EPS) return null;
  if (!inside(r, kind) || others.some((o) => overlaps(r, o))) return null;
  // A bin that was only turned for the half column goes back first; else keep the turn, then try 180 degrees.
  const flip = ((rot + 180) % 360) as Rot, order: Rot[] = turned && whole(r.w) ? [flip, rot] : [rot, flip];
  for (const t of order) {
    const foot = t % 180 ? { footprintX: r.h, footprintY: r.w } : { footprintX: r.w, footprintY: r.h };
    if (!landsOk(kind, foot, t, r.x, r.y)) continue;
    const seen = seenEdge(kind, spec, rot), facing = spec.labelTextFacing === "auto" ? null : seenEdge(kind, spec, rot, spec.labelTextFacing);
    const inner = t === rot ? spec : flipInside(spec), next: BinSpec = { ...inner, ...foot };
    next.labelEdge = setEdge(kind, next, t, seen);
    if (facing) next.labelTextFacing = setEdge(kind, next, t, facing);
    // T248: whole-side labels stay on the sides they are seen on, as the edge label does.
    if (spec.labels) next.labels = next.labels!.map((e, k) => (e.col === undefined ? { ...e, face: setEdge(kind, next, t, seenEdge(kind, spec, rot, spec.labels![k]!.face)) } : e));
    return { spec: next, x: r.x, y: r.y, rot: t };
  }
  return null;
}

const rect = (q: Shaped): Rect => ({ x: q.x, y: q.y, ...footprint(q.spec, q.rot) });
const edgeAt = (r: Rect, e: SeenEdge) => ({ left: r.x, right: r.x + r.w, front: r.y, back: r.y + r.h })[e];
const moved = (r: Rect, e: SeenEdge, v: number): Rect =>
  ({ left: { ...r, x: v, w: r.x + r.w - v }, right: { ...r, w: v - r.x }, front: { ...r, y: v, h: r.y + r.h - v }, back: { ...r, h: v - r.y } })[e];

/** Drag one edge (as seen) to `at` (cells). The opposite edge stays. Nearest size that works wins, so it stops at a neighbor. */
export function resize(kind: CaseKind, q: Shaped, edge: SeenEdge, at: number, others: Rect[]): Shaped {
  const r = rect(q), horizontal = edge === "left" || edge === "right";
  const from = edgeAt(r, edge);
  let best: Shaped = { ...q }, d = Math.abs(at - from);
  const max = horizontal ? CASES[kind].cellsX : CASES[kind].cellsY;
  for (let e = -0.5; e <= max + 0.5 + EPS; e += 0.5) {
    if (Math.abs(at - e) >= d - EPS) continue;
    // T206: a drag steps half cells wherever the half fits. A70: the opposite edge never moves. Where the dragged edge cannot
    // sit at a step (a whole size must start on a node, and a half bin's strips lie on one diagonal), that step is skipped
    // and the edge lands on the nearest size that does fit (T207 / A58 shifted the whole bin instead; that read as the bin jumping).
    const s = shape(kind, q.spec, q.rot, moved(r, edge, e), others, true);
    if (s) { best = s; d = Math.abs(at - e); }
  }
  return best;
}

/** What stops edge `edge` from going one more step out: "wall", a neighbor's index in `others`, or null (it can grow). */
export function stopAt(kind: CaseKind, q: Shaped, edge: SeenEdge, others: Rect[]): "wall" | number | null {
  const r = rect(q), out = edge === "left" || edge === "front" ? -0.5 : 0.5;
  for (const step of [2 * out, out]) {
    const n = moved(r, edge, edgeAt(r, edge) + step);
    if (!inside(n, kind)) continue;
    const hit = others.findIndex((o) => overlaps(n, o));
    if (hit >= 0) return hit;
  }
  return inside(moved(r, edge, edgeAt(r, edge) + out), kind) ? null : "wall";
}

/** A size typed or stepped (w x h as seen). One corner stays: hinge-left, then hinge-right, handle-left, handle-right;
 *  null = no room next to it. The bin never moves somewhere else. */
export function fitFor(kind: CaseKind, q: Shaped, w: number, h: number, others: Rect[], halves = true): Shaped | null {
  const r = rect(q), R = r.x + r.w, T = r.y + r.h;
  const at: [number, number][] = [[r.x, T - h], [R - w, T - h], [r.x, r.y], [R - w, r.y]];
  for (const [x, y] of at) {
    if (x < -EPS || y < -EPS) continue;
    const s = shape(kind, q.spec, q.rot, { x, y, w, h }, others, halves);
    if (s) return s;
  }
  return null;
}

/** O-04b: the Selected panel's − / + for one axis (as seen): the next size that fits, growing right or toward the handle
 *  first. Whole cells; a half only where it fills a half gap (+), lies in the 120's half column, or the bin has one. */
export function stepSize(kind: CaseKind, q: Shaped, axis: "x" | "y", d: 1 | -1, others: Rect[]): Shaped | null {
  const r = rect(q), v = axis === "x" ? r.w : r.h, whole = Math.abs(v - Math.round(v)) < EPS;
  const size = (n: number) => (axis === "x" ? [n, r.h] : [r.w, n]) as [number, number];
  const tries: [number, boolean][] = d > 0 ? [[whole ? v + 1 : Math.ceil(v), false], [v + 0.5, true]] : [[whole ? v - 1 : Math.floor(v), false], [v - 0.5, false]];
  for (const [n, gap] of tries) {
    if (n < 0.5 - EPS) continue;
    const s = fitFor(kind, q, ...size(n), others, gap);
    if (s) return s;
  }
  return null;
}

/** A type got a new footprint: its linked bins in one case, in list order, each checked against the bins already moved.
 *  Returns i -> { x, y, rot } or null (no room). */
export function fitLinked(kind: CaseKind, placements: Shaped[], list: { i: number; spec: BinSpec }[]) {
  const rects = placements.map(rect), res = new Map<number, { x: number; y: number; rot: Rot } | null>();
  for (const { i, spec } of list) {
    const q = placements[i]!, f = footprint(spec, q.rot), s = fitFor(kind, q, f.w, f.h, rects.filter((_, j) => j !== i));
    res.set(i, s && { x: s.x, y: s.y, rot: s.rot });
    if (s) rects[i] = rect(s);
  }
  return res;
}
