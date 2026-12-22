// A port of the generator's _divider_holders (lib/sortimo_bin.scad, Sortimo 9a65080: T179 lowered dividers,
// T184 outer-wall holders, T189 centering clamp). Pure numbers in, one result per entry out; bin.ts maps a
// BinSpec onto it (checkDividerLabels). Same operand order as the generator so edge cases land on the same side.
// Frame: mm, bin center origin, x to the right, y toward the back (hinge).
import { zoneRatios } from "./bin.ts";

export type Face = "back" | "front" | "left" | "right";

const TOP = 51.75, TAPER = 2.5, FLOOR = 4, WALL = 1.5;

export interface HolderParams {
  footprint: [number, number];
  zonesX: string;
  zonesY: string;
  /** the generator's `height`: body height, lip excluded */
  height: number;
  divTop: number;
  /** T230 wall_top: an outer-wall holder hangs from here (the top of a 100% divider), whatever the divider height */
  wallTop?: number;
  /** card lengths (or Cullenect label widths), longest first */
  lens: number[];
  cardDepth: number;
  cardThickness: number;
  /** label ? label_edge : "" */
  labelEdge: Face | "";
  /** shelf depth (label_height for shelf/slot) */
  labelH: number;
  scoops: Face[];
  scoopR: number;
  lip: boolean;
  wt?: number;
  dt?: number;
  cul?: boolean;
  /** T179: [axis the shelf is at the end of (1 = y), top of each divider along that axis] */
  tops?: [0 | 1, number[]];
  vslot?: boolean;
}

export interface Holder {
  entry: string;
  ok: boolean;
  /** the generator's WARNING text after "skipped: " ("" when placed) */
  reason: string;
  cardLength?: number;
  /** holder center on its face: the divider (or wall) face position and the T189-clamped middle along it */
  x?: number;
  y?: number;
  /** rotation as the generator's (back 0, front 180, right -90, left 90) */
  angle?: number;
  /** the top the holder hangs from (T179: a lowered divider's top) */
  top?: number;
  /** T184: on an outer wall's inner face (no finger notch) */
  outer?: boolean;
  /** clear span [lo, hi] along the face, and the compartment middle (cmid) the center is clamped from */
  lo?: number;
  hi?: number;
  cmid?: number;
  /** T184 with a stacking lip: width of the drop channel cut through the ledge over the card */
  channel?: number;
}

type Entry = [number | undefined, number | undefined, string];

/** _cavity_at */
export const cavityAt = (fp: [number, number], z: number, height: number, wt = WALL): [number, number] => [
  TOP * fp[0] - TAPER - 2 * wt + (TAPER * (z - FLOOR)) / (height - FLOOR),
  TOP * fp[1] - TAPER - 2 * wt + (TAPER * (z - FLOOR)) / (height - FLOOR),
];

/** _divider_centers */
export function centers(zones: string, cavity: number, dt = WALL): number[] {
  const w = zoneRatios(zones).values.map((r) => Math.max(1, r));
  if (w.length < 2) return [];
  const clear = cavity - (w.length - 1) * dt, total = w.reduce((a, b) => a + b, 0);
  let acc = 0;
  return w.slice(1).map((_, k) => { acc += w[k]!; return -cavity / 2 + (clear * acc) / total + (k + 0.5) * dt; });
}

const strip = (s: string) => s.replace(/^ +| +$/g, "");
const int10 = (t: string) => (/^[+-]?\d+$/.test(t) ? Number(t) : NaN);   // as the planner always did: "x" is no compartment

/** _parse_divider_labels */
export function parseEntries(text: string): Entry[] {
  const out: Entry[] = [];
  for (const t of text.split(";")) {
    const p = t.split(",").map(strip);
    if (p.length === 3) out.push([int10(p[0]!), int10(p[1]!), p[2]!]);
    else if (strip(t).length > 0) out.push([undefined, undefined, t]);
  }
  return out;
}

/** _scoop_path / _box_seg / _scoop_box_dist: distance in plan from a holder's box to a scoop's wall line */
function scoopPath(c0: [number, number], w: Face, ch = 7): [number, number][] {
  const X = c0[0] / 2, Y = c0[1] / 2;
  return w === "back" ? [[-X, Y - ch], [-X + ch, Y], [X - ch, Y], [X, Y - ch]]
    : w === "front" ? [[-X, -Y + ch], [-X + ch, -Y], [X - ch, -Y], [X, -Y + ch]]
    : w === "right" ? [[X - ch, -Y], [X, -Y + ch], [X, Y - ch], [X - ch, Y]]
    : [[-X + ch, -Y], [-X, -Y + ch], [-X, Y - ch], [-X + ch, Y]];
}
const hyp = (a: number, b: number) => Math.sqrt(a * a + b * b);
function ptSeg(p: number[], a: number[], b: number[]): number {
  const d = [b[0]! - a[0]!, b[1]! - a[1]!];
  const t = Math.max(0, Math.min(1, ((p[0]! - a[0]!) * d[0]! + (p[1]! - a[1]!) * d[1]!) / (d[0]! * d[0]! + d[1]! * d[1]!)));
  return hyp(p[0]! - a[0]! - t * d[0]!, p[1]! - a[1]! - t * d[1]!);
}
const ptBox = (p: number[], bx: number[], by: number[]) =>
  hyp(Math.max(0, bx[0]! - p[0]!, p[0]! - bx[1]!), Math.max(0, by[0]! - p[1]!, p[1]! - by[1]!));
function boxSeg(bx: number[], by: number[], a: number[], b: number[]): number {
  const cs = [[bx[0]!, by[0]!], [bx[1]!, by[0]!], [bx[1]!, by[1]!], [bx[0]!, by[1]!]];
  const n = [b[1]! - a[1]!, a[0]! - b[0]!];
  const sd = cs.map((c) => (c[0]! - a[0]!) * n[0]! + (c[1]! - a[1]!) * n[1]!);
  const meet = Math.max(a[0]!, b[0]!) >= bx[0]! && Math.min(a[0]!, b[0]!) <= bx[1]! && Math.max(a[1]!, b[1]!) >= by[0]! && Math.min(a[1]!, b[1]!) <= by[1]!
    && Math.min(...sd) <= 0 && Math.max(...sd) >= 0;
  return meet ? 0 : Math.min(...cs.map((c) => ptSeg(c, a, b)), ptBox(a, bx, by), ptBox(b, bx, by));
}
function scoopBoxDist(c0: [number, number], w: Face, bx: number[], by: number[]): number {
  const p = scoopPath(c0, w);
  return Math.min(...[0, 1, 2].map((i) => boxSeg(bx, by, p[i]!, p[i + 1]!)));
}

const round1 = (x: number) => Math.round(x * 10) / 10;
/** OpenSCAD's str() of a number: up to 6 significant digits, no trailing zeros */
export const num = (x: number) => String(Number(x.toPrecision(6)));

/** _divider_holders: every entry, placed (ok) or skipped with the generator's reason. */
export function dividerHolders(p: HolderParams, entries: Entry[] = []): Holder[] {
  const wt = p.wt ?? WALL, dt = p.dt ?? WALL, cul = p.cul ?? false, vslot = p.vslot ?? false;
  const fp = p.footprint, H = p.height;
  const cav = (z: number) => cavityAt(fp, z, H, wt);
  const c0 = cav(FLOOR);
  const dx = centers(p.zonesX, c0[0], dt), dy = centers(p.zonesY, c0[1], dt);
  const nx = dx.length + 1, ny = dy.length + 1;
  const T = cul ? 1.6 : p.cardThickness + 0.3 + 0.8;
  const ledgeW = 3 - wt, ledgeLo = Math.max(0, 1.09 - wt);
  const stripX = (TOP * fp[0]) / 2 - wt - p.labelH, stripY = (TOP * fp[1]) / 2 - wt - p.labelH;
  const minLen = Math.min(...p.lens);

  const one = (e: Entry, quiet: boolean): Holder => {
    const [i, j, f] = e;
    const entry = i === undefined || j === undefined ? f : `${i},${j},${f}`;
    const okIdx = typeof i === "number" && typeof j === "number" && i >= 0 && i < nx && j >= 0 && j < ny;
    const ii = i as number, jj = j as number;
    const xd = okIdx && (f === "left" || f === "right");
    const div0 = !okIdx ? undefined
      : f === "right" ? (ii < nx - 1 ? dx[ii]! - dt / 2 : undefined)
      : f === "left" ? (ii > 0 ? dx[ii - 1]! + dt / 2 : undefined)
      : f === "back" ? (jj < ny - 1 ? dy[jj]! - dt / 2 : undefined)
      : f === "front" ? (jj > 0 ? dy[jj - 1]! + dt / 2 : undefined) : undefined;
    const outer = okIdx && div0 === undefined
      && (f === "left" ? ii === 0 : f === "right" ? ii === nx - 1 : f === "front" ? jj === 0 : f === "back" ? jj === ny - 1 : false);
    const div = outer ? (f === "right" ? c0[0] / 2 : f === "left" ? -c0[0] / 2 : f === "back" ? c0[1] / 2 : -c0[1] / 2) : div0;
    const v = div !== undefined;
    let dtop = outer && p.wallTop !== undefined ? p.wallTop : p.divTop;
    if (p.tops && v && !outer) {
      const a = xd ? 0 : 1, k = f === "right" ? ii : f === "left" ? ii - 1 : f === "back" ? jj : jj - 1;
      const t = p.tops[1][k];
      if (a === p.tops[0] && t !== undefined && t < p.divTop) dtop = t;
    }
    const zbot = cul ? dtop - 2 - 14 - 1.0 - T : dtop - p.cardDepth - 0.3 - 1.0 - T;
    const cz = cav(Math.max(FLOOR, zbot));
    const m = 0.2 + (p.lip ? Math.max(0, Math.min(ledgeW, (dtop - 2 - (H - 2.5 - ledgeLo)) * (ledgeW / (2 + ledgeLo))) - 1.2) : 0);
    const mo = outer ? 7.3 : m;
    const lo0 = !v ? 0 : xd ? (jj === 0 ? -cz[1] / 2 + mo : dy[jj - 1]! + dt / 2) : (ii === 0 ? -cz[0] / 2 + mo : dx[ii - 1]! + dt / 2);
    const hi0 = !v ? 0 : xd ? (jj === ny - 1 ? cz[1] / 2 - mo : dy[jj]! - dt / 2) : (ii === nx - 1 ? cz[0] / 2 - mo : dx[ii]! - dt / 2);
    const lo1 = Math.max(lo0, xd ? (p.labelEdge === "front" ? -stripY : -1e9) : (p.labelEdge === "left" ? -stripX : -1e9));
    const hi1 = Math.min(hi0, xd ? (p.labelEdge === "back" ? stripY : 1e9) : (p.labelEdge === "right" ? stripX : 1e9));
    const yv = cul ? T + 0.2 : 0.15 + p.cardThickness + 0.2;
    const has = (q: Entry) => entries.some((k) => k[0] === q[0] && k[1] === q[1] && k[2] === q[2]);
    const pf = xd && has([ii, jj, "front"]) && one([ii, jj, "front"], true).ok;
    const pb = xd && has([ii, jj, "back"]) && one([ii, jj, "back"], true).ok;
    const lo = lo1 + (pf ? yv : 0), hi = hi1 - (pb ? yv : 0);
    const partner = pf ? " front" : pb ? " back" : "";
    const cmid = !v ? 0 : xd
      ? ((jj === 0 ? -c0[1] / 2 : dy[jj - 1]! + dt / 2) + (jj === ny - 1 ? c0[1] / 2 : dy[jj]! - dt / 2)) / 2
      : ((ii === 0 ? -c0[0] / 2 : dx[ii - 1]! + dt / 2) + (ii === nx - 1 ? c0[0] / 2 : dx[ii]! - dt / 2)) / 2;
    const at = (L: number) => Math.min(Math.max(cmid, lo + L / 2), hi - L / 2);
    const angle = f === "back" ? 0 : f === "front" ? 180 : f === "right" ? -90 : 90;
    const spanOk = !v ? [] : p.lens.filter((l) => hi - lo >= l + 3);
    const fits = !v ? [] : p.lens.filter((l) => {
      const L = l + 3, mid = at(L), d = div!;
      const bx = xd ? (f === "right" ? [d - T, d] : [d, d + T]) : [mid - L / 2, mid + L / 2];
      const by = xd ? [mid - L / 2, mid + L / 2] : (f === "back" ? [d - T, d] : [d, d + T]);
      const r = p.scoopR;
      const scTop = Math.max(0, ...p.scoops.map((w) => scoopBoxDist(c0, w, bx, by))
        .map((k) => (k < r ? FLOOR + r - Math.sqrt(r * r - (r - Math.max(0, k)) ** 2) : 0)));
      return hi - lo >= L && scTop <= zbot;
    });
    const reason = i === undefined ? `can't read "${f}" (use col,row,face)`
      : !okIdx ? `no compartment [${i}, ${j}] (${nx} x ${ny})`
      : !v ? `compartment [${i}, ${j}] has no divider on its ${f} side`
      : outer && f === p.labelEdge ? (vslot ? `the ${f} wall holds the label card` : `the ${f} wall has the label shelf (no room for a holder under it)`)
      : outer && zbot < FLOOR + 1 ? `bin too low for a ${cul ? "Cullenect socket" : `${num(p.cardDepth)} mm card`} on the ${f} wall (needs a ${num(FLOOR + 1 + (cul ? 2 + 14 : p.cardDepth + 0.3) + 1 + T + p.height - dtop)} mm bin body)`
      : zbot < FLOOR + 1 ? (cul ? `divider too low for a Cullenect socket (needs a ${num(FLOOR + 1 + 2 + 14 + 1 + T)} mm divider top)`
        : `divider too low for a ${num(p.cardDepth)} mm card (needs a ${num(FLOOR + 1 + p.cardDepth + 0.3 + 1 + T)} mm divider top)`)
      : spanOk.length === 0 ? `compartment [${i}, ${j}] ${f} side has ${num(round1(hi - lo))} mm clear${partner === "" ? "" : ` (${num(yv)} mm left for the${partner} holder in the same corner)`}; the shortest ${cul ? "label" : "card"} (${num(minLen)} mm) needs ${num(minLen + 3)} mm${cul ? "; needs a wider compartment" : ""}`
      : fits.length === 0 ? `compartment [${i}, ${j}] ${f} side: a finger scoop rises above the holder's bottom (z ${num(round1(zbot))}); ${outer ? "use a taller bin" : "raise the dividers"} or drop the scoop`
      : "";
    void quiet;
    if (reason !== "") return { entry, ok: false, reason };
    const len = fits[0]!, mid = at(len + 3);
    return {
      entry, ok: true, reason, cardLength: len,
      x: xd ? div! : mid, y: xd ? mid : div!, angle, top: dtop, outer, lo, hi, cmid,
      ...(outer && p.lip ? { channel: cul ? len + 0.3 : len + 0.6 } : {}),
    };
  };
  return entries.map((e) => one(e, false));
}

/** T179 div_tops: a divider parallel to the label edge whose back face is past the shelf's inner edge stops 2 mm
 * under the shelf's 45 deg underside. Returns [axis, top of each divider along it] as the generator passes `tops`. */
export function dividerTops(o: { footprint: [number, number]; zonesX: string; zonesY: string; height: number; divTop: number;
  label: boolean; labelEdge: Face; labelH: number; drop: number; vslot?: boolean; wt?: number; dt?: number }): [0 | 1, number[]] {
  const wt = o.wt ?? WALL, dt = o.dt ?? WALL;
  const side: 0 | 1 = o.labelEdge === "back" || o.labelEdge === "front" ? 1 : 0;
  const shelfY0 = (TOP * o.footprint[side]) / 2 - wt;
  const lsgn = o.labelEdge === "back" || o.labelEdge === "right" ? 1 : -1;
  const c0 = cavityAt(o.footprint, FLOOR, o.height, wt);
  return [side, centers(side === 1 ? o.zonesY : o.zonesX, c0[side], dt).map((d) => {
    const b = lsgn * d + dt / 2;
    return o.label && !o.vslot && b > shelfY0 - o.labelH ? Math.min(o.divTop, o.height - 1 - o.drop - o.labelH + (shelfY0 - b) - 2) : o.divTop;
  })];
}
