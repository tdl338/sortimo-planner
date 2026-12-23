// Lane N (T122): the divider control's math, one direction at a time. Ported from the designer's reference
// (design/planner-board/divider-math.mjs, T121). `w` = clear widths in mm at the bin floor, in generator order:
// left to right ("x", zonesX) or handle to hinge ("y", zonesY). C = the cavity at the floor = 51.75 * cells - 5.5.
// Dividers stay full-span: everything is still zonesX / zonesY, and no generator change.
import type { LabelEntry } from "./plan.ts";
import { BIN_FLOOR_MM, geometry, withDefaults, zoneRatios, type BinSpec } from "./bin.ts";

/** Divider thickness (the default; a bin's own is its dividerThickness, passed as `t`), smallest space (a drag stops there), finger room (below it, warn), fraction snap, most spaces. */
export const T = 1.5, MIN = 10, FINGER = 20, SNAP = 1.5, MAX = 8;
export type Axis = "x" | "y";
export type Mode = "equal" | "custom";

export const r2 = (x: number) => Math.round(x * 100) / 100;
export const r1 = (x: number) => Math.round(x * 10) / 10;
const sum = (a: number[]) => a.reduce((p, c) => p + c, 0);
/** A size as shown: 0.1 mm, no trailing ".0". */
export const mm = (x: number) => String(r1(x));

export const cavity = (cells: number) => 51.75 * cells - 5.5;
export const clear = (C: number, n: number, t = T) => C - (n - 1) * t;
/** Ratios (as saved) -> clear widths. The generator raises every ratio below 1 to 1. */
export const widths = (ratios: number[], C: number, t = T) => {
  const v = ratios.map((r) => Math.max(1, r)), tot = sum(v), c = clear(C, v.length, t);
  return v.map((r) => (r / tot) * c);
};
export const isEqual = (w: number[]) => Math.max(...w) - Math.min(...w) <= 0.02 + 1e-9;
/** What to save: "1,1,1" when equal, else the clear widths with at most 2 decimals. */
export const toRatios = (w: number[]) => (isEqual(w) ? w.map(() => "1").join(",") : w.map((x) => String(r2(x))).join(","));
export const maxEqual = (C: number, t = T) => Math.max(1, Math.min(MAX, Math.floor((C + t) / (MIN + t))));

/** Left face of divider k (between space k and k + 1), from the left (or handle) wall. */
export const faceAt = (w: number[], k: number, t = T) => sum(w.slice(0, k + 1)) + k * t;
/** Snap places: the left faces Equal gives for 2, 3 and 4 spaces. Fixed places in the bin. */
export const fractions = (C: number, t = T) =>
  ([["1/2", 2, 0], ["1/3", 3, 0], ["2/3", 3, 1], ["1/4", 4, 0], ["3/4", 4, 2]] as const).map(([name, n, k]) => ({ name, at: (k + 1) * (clear(C, n, t) / n) + k * t }));

/** Where divider k lands when its left face is dragged to `at`. Only spaces k and k + 1 change. */
export function move(w: number[], k: number, at: number, C: number, snap = true, t = T): { w: number[]; tag: string } {
  const start = k === 0 ? 0 : faceAt(w, k - 1, t) + t, both = w[k]! + w[k + 1]!;
  const lo = Math.min(MIN, w[k]!), hi = both - Math.min(MIN, w[k + 1]!);
  let a = Math.max(lo, Math.min(hi, at - start)), tag = "";
  if (snap) {
    const f = fractions(C, t).map((q) => ({ ...q, d: Math.abs(q.at - at) })).filter((q) => q.d <= SNAP && q.at - start >= lo && q.at - start <= hi).sort((x, y) => x.d - y.d)[0];
    if (f) { a = f.at - start; tag = f.name; } else { const m = Math.round(a); if (m >= lo && m <= hi) a = m; }
  }
  const out = [...w]; out[k] = a; out[k + 1] = both - a;
  return { w: out, tag };
}
/** Arrow keys and the − 1 / + 1 mm buttons: the next whole mm that way, no fraction snap. */
export function nudge(w: number[], k: number, d: number): number[] {
  const both = w[k]! + w[k + 1]!, lo = Math.min(MIN, w[k]!), hi = both - Math.min(MIN, w[k + 1]!);
  const a = Math.max(lo, Math.min(hi, d > 0 ? Math.floor(r2(w[k]!)) + d : Math.ceil(r2(w[k]!)) + d)), out = [...w];
  out[k] = a; out[k + 1] = both - a; return out;
}
/** The space `at` (mm from the left or handle wall) falls in, and whether it has room for a new divider. */
export function spaceAt(w: number[], at: number, t = T): number {
  let s = 0;
  for (let k = 0; k < w.length; k++) { if (at <= s + w[k]! + t / 2 || k === w.length - 1) return k; s += w[k]! + t; }
  return w.length - 1;
}
/** Click on an edge: a divider whose middle is at `at`. Null when there is no room (or already MAX spaces). */
export function add(w: number[], at: number, C: number, t = T): { w: number[]; tag: string; k: number } | null {
  if (w.length >= MAX) return null;
  const k = spaceAt(w, at, t);
  if (w[k]! < 2 * MIN + t - 1e-9) return null;
  const seed = [...w.slice(0, k), MIN, w[k]! - t - MIN, ...w.slice(k + 1)];
  return { ...move(seed, k, at - t / 2, C, true, t), k };
}
/** "+" in Custom: the widest space (first one when tied) splits in the middle, on a whole mm. */
export function plus(w: number[], t = T): { w: number[]; k: number } | null {
  const k = w.indexOf(Math.max(...w));
  if (w.length >= MAX || w[k]! < 2 * MIN + t) return null;
  const a = Math.max(MIN, Math.floor((w[k]! - t) / 2));
  return { w: [...w.slice(0, k), a, w[k]! - t - a, ...w.slice(k + 1)], k };
}
/** Remove divider k: its two spaces and its own thickness become one space. */
export const remove = (w: number[], k: number, t = T) => [...w.slice(0, k), w[k]! + t + w[k + 1]!, ...w.slice(k + 2)];
/** "−" in Custom with no divider selected: the one with the smallest two spaces beside it (the last one when tied). */
export function minusPick(w: number[]): number {
  let b = 0;
  for (let k = 1; k < w.length - 1; k++) if (w[k]! + w[k + 1]! <= w[b]! + w[b + 1]! + 1e-9) b = k;
  return b;
}
/** Even spread of n spaces. */
export const even = (C: number, n: number, t = T) => Array.from({ length: n }, () => clear(C, n, t) / n);

// ---- the spec, per direction ----
export const zonesKey = (a: Axis) => (a === "x" ? "zonesX" : "zonesY") as "zonesX" | "zonesY";
/** The bin's divider thickness (T138), 1.5 for specs saved before it. */
export const thickOf = (spec: Partial<BinSpec>) => withDefaults(spec).dividerThickness;
/** The cavity at the bin floor along that direction, as planOf() and the generator use it. */
export const cavityOf = (spec: BinSpec, a: Axis) => geometry(withDefaults(spec)).cavityAt(BIN_FLOOR_MM)[a === "x" ? 0 : 1];
/** The clear widths the generator prints, from the saved ratios (never shown as saved: footprint changes scale them). */
export const widthsOf = (spec: BinSpec, a: Axis) => widths(zoneRatios(spec[zonesKey(a)]).values, cavityOf(spec, a), thickOf(spec));
/** The switch as read when a bin is opened: Equal when the widths differ by at most 0.02 mm. */
export const modeOf = (spec: BinSpec, a: Axis): Mode => (isEqual(widthsOf(spec, a)) ? "equal" : "custom");
export const maxOf = (spec: BinSpec, a: Axis) => maxEqual(cavityOf(spec, a), thickOf(spec));

// ---- card holders "col,row,face": the index moves with the space it is in ----
type Key = [number, number, string];
const AX = { x: { i: 0, lo: "left", hi: "right" }, y: { i: 1, lo: "front", hi: "back" } } as const;
/** After adding a divider that splits space k into k and k + 1. `w` = the new widths. */
export function holdersAfterAdd(keys: Key[], axis: Axis, k: number, w: number[]): Key[] {
  const a = AX[axis];
  return keys.map((h) => {
    const n: Key = [...h];
    if (n[a.i] > k) n[a.i]++;
    else if (n[a.i] === k) n[a.i] = n[2] === a.lo ? k : n[2] === a.hi ? k + 1 : w[k + 1]! > w[k]! + 1e-9 ? k + 1 : k;
    return n;
  });
}
/** After removing divider k. Holders on it go; when two land on one face the left (or handle) one stays. */
export function holdersAfterRemove(keys: Key[], axis: Axis, k: number): Key[] {
  const a = AX[axis], seen = new Set<string>(), out: Key[] = [];
  for (const h of [...keys].sort((p, q) => p[a.i] - q[a.i])) {
    if ((h[a.i] === k && h[2] === a.hi) || (h[a.i] === k + 1 && h[2] === a.lo)) continue;
    const n: Key = [...h]; if (n[a.i] > k) n[a.i]--;
    const key = n.join(","); if (seen.has(key)) continue; seen.add(key); out.push(n);
  }
  return out;
}

const parseKey = (t: string): Key | null => {
  const p = t.split(",").map((x) => x.trim());
  return p.length === 3 && /^\d+$/.test(p[0]!) && /^\d+$/.test(p[1]!) && /^(left|right|front|back)$/.test(p[2]!) ? [Number(p[0]), Number(p[1]), p[2]!] : null;
};

/**
 * N-07: renumber the divider labels code and the holder texts together after a divider is added or removed,
 * before read() (it drops texts whose holder is gone). Entries that are not a plain "col,row,face" pass through.
 * `dropped` = holders that went with a removed divider.
 */
export function renumberHolders(spec: Pick<BinSpec, "dividerLabels" | "holderTexts" | "labels">, axis: Axis, op: { add: number; w: number[] } | { remove: number }):
  { dividerLabels: string; holderTexts: BinSpec["holderTexts"]; labels?: LabelEntry[]; dropped: number } {
  const tokens = spec.dividerLabels.split(";").map((t) => t.trim()).filter(Boolean);
  const parsed = tokens.map(parseKey), keys = parsed.filter((k): k is Key => !!k);
  const texts = new Map((Array.isArray(spec.holderTexts) ? spec.holderTexts : []).map(([k, t]) => [k, t]));
  // moved[n] = where the n-th well-formed key goes, or undefined when it went with the divider.
  const moved: (Key | undefined)[] = [];
  if ("add" in op) holdersAfterAdd(keys, axis, op.add, op.w).forEach((k, n) => (moved[n] = k));
  else {
    const a = AX[axis], seen = new Set<string>();
    const order = keys.map((k, n) => n).sort((p, q) => keys[p]![a.i] - keys[q]![a.i] || p - q);
    for (const n of order) {
      const [k] = holdersAfterRemove([keys[n]!], axis, op.remove);
      if (!k || seen.has(k.join(","))) continue;
      seen.add(k.join(",")); moved[n] = k;
    }
  }
  const holderTexts: BinSpec["holderTexts"] = [], out: string[] = [];
  let ki = 0, dropped = 0;
  for (let n = 0; n < tokens.length; n++) {
    if (!parsed[n]) { out.push(tokens[n]!); continue; }
    const old = keys[ki]!, nk = moved[ki++];
    if (!nk) { dropped++; continue; }
    out.push(nk.join(","));
    const t = texts.get(old.join(","));
    if (t !== undefined) holderTexts.push([nk.join(","), t]);
  }
  holderTexts.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const old = { dividerLabels: out.join("; "), holderTexts, dropped };
  if (spec.labels === undefined) return old;
  // T248: a list bin's compartment labels move the same way; `dropped` counts those.
  const seen = new Set<string>();
  let gone = 0;
  const a = AX[axis];
  const byPlace = spec.labels.map((e, n) => n).sort((p, q) => (spec.labels![p]![a.i ? "row" : "col"] ?? -1) - (spec.labels![q]![a.i ? "row" : "col"] ?? -1) || p - q);
  const to: (LabelEntry | undefined)[] = [];
  for (const n of byPlace) {
    const e = spec.labels[n]!;
    if (e.col === undefined) { to[n] = e; continue; }
    const at: Key[] = [[e.col, e.row!, e.face]];
    const [k] = "add" in op ? holdersAfterAdd(at, axis, op.add, op.w) : holdersAfterRemove(at, axis, op.remove);
    if (!k || seen.has(k.join(","))) { gone++; continue; }
    seen.add(k.join(","));
    to[n] = { ...e, col: k[0], row: k[1] };
  }
  return { ...old, labels: to.filter((e): e is LabelEntry => !!e), dropped: gone };
}

/** Opening of a space from above: the label shelf covers labelHeight − 1.25 mm of the space at the label edge. */
export const opening = (w: number, atLabel: boolean, labelHeight: number) => (atLabel ? w - (labelHeight - 1.25) : w);
