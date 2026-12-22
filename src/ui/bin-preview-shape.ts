// Live bin preview, part 1 (WS-01): the numbers behind the drawing, free of three.js so
// unit tests can run them. Footprint, height, 7 mm corner chamfers and wall thickness
// come from the BinSpec as it stands in the form; nothing here asks OpenSCAD.
import { heightMm, type BinSpec } from "../model/bin.ts";
import { BIN_PER_CELL_MM, CHAMFER_MM, VISUAL_GAP_MM } from "./bin-draw.ts";

export const PREVIEW_WALL_MM = 1.5;   // drawn wall (generator WALL)
export const PREVIEW_FLOOR_MM = 4;    // drawn floor (generator bin_floor)

export interface BinShape {
  /** Outer size at the rim, mm. */
  w: number; d: number; h: number;
  chamfer: number; wall: number; floor: number;
  /** Closed outlines, counter-clockwise, origin at the bin's front-left corner. */
  outer: [number, number][];
  inner: [number, number][];
}

/** Rectangle with 45 degree corner cuts of size c (clamped to half the short side). */
export function chamferPoly(w: number, d: number, c: number): [number, number][] {
  const k = Math.max(0, Math.min(c, w / 2, d / 2));
  if (k === 0) return [[0, 0], [w, 0], [w, d], [0, d]];
  return [[k, 0], [w - k, 0], [w, k], [w, d - k], [w - k, d], [k, d], [0, d - k], [0, k]];
}

export function binShape(spec: Pick<BinSpec, "footprintX" | "footprintY" | "height">): BinShape {
  const ok = (v: number) => (Number.isFinite(v) && v > 0 ? v : 1);
  const w = ok(spec.footprintX) * BIN_PER_CELL_MM - 2 * VISUAL_GAP_MM;
  const d = ok(spec.footprintY) * BIN_PER_CELL_MM - 2 * VISUAL_GAP_MM;
  const h = Math.max(1, heightMm(spec.height) || 1);
  const t = PREVIEW_WALL_MM;
  const inner = chamferPoly(w - 2 * t, d - 2 * t, Math.max(0, CHAMFER_MM - t)).map(([x, y]) => [x + t, y + t] as [number, number]);
  return { w, d, h, chamfer: CHAMFER_MM, wall: t, floor: PREVIEW_FLOOR_MM, outer: chamferPoly(w, d, CHAMFER_MM), inner };
}

// ---- Part 2 (WS-02): dividers, label shelf or slot, scoops and stacking lip ----
// Positions come from the model's own helpers (dividerCenters, geometry), the same ones the
// checks use, so the drawing and the generator's arithmetic agree. All in the bin's own
// coordinates (origin at the front-left corner). The label shelf and card are drawn flat and
// approximate: only their place on the edge, their size and their rough height are exact.
import { CARD_LENGTHS, dividerCenters, geometry, withDefaults, type Edge } from "../model/bin.ts";

const FLOOR = PREVIEW_FLOOR_MM, WALL = PREVIEW_WALL_MM;
export type Vec3 = [number, number, number];
export interface Box { min: Vec3; max: Vec3 }
/** T135: a finger scoop follows its edge's floor outline through both corner chamfers (path J1-V1-V2-J2, in mm from the
 *  bin's corner). The fill height at a floor point P is scoopHeight(r, distance from P to the path); none inside `cut`
 *  (vslot: the card holder's box; slot: the card pocket and the window above it). len, origin, profile: the old straight piece. */
export interface Scoop { edge: Edge; r: number; len: number; origin: [number, number]; profile: [number, number][]; path: [number, number][]; cut: Box[]; area: [number, number, number, number] }

/** h(d) = r - sqrt(r^2 - (r - d)^2) for d < r, else 0 (the generator's quarter-round profile, T135). */
export const scoopHeight = (r: number, d: number) => (d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) * (r - d))) : 0);
/** Distance from p to the polyline. */
export function distToPath(p: [number, number], path: [number, number][]): number {
  let best = Infinity;
  for (let i = 0; i + 1 < path.length; i++) {
    const [ax, ay] = path[i]!, [bx, by] = path[i + 1]!, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L)) : 0;
    best = Math.min(best, Math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy));
  }
  return best;
}
/** The scoop's fill height above the floor at (x, y), 0 inside its cut boxes. */
export function scoopFill(c: Scoop, x: number, y: number): number {
  if (c.cut.some((b) => x > b.min[0] && x < b.max[0] && y > b.min[1] && y < b.max[1])) return 0;
  return scoopHeight(c.r, distToPath([x, y], c.path));
}
const SCOOP_CHAMFER = 7; // the generator's floor-outline chamfer along the path (_scoop_path)
export interface Lip { outer: [number, number][]; inner: [number, number][]; z0: number; z1: number }

export interface BinDetails {
  total: number; body: number;
  dividers: Box[];
  shelf: Box | null;
  frame: Box | null;   // slot styles: the block that holds the card
  card: Box | null;    // slot styles: the card pocket
  scoops: Scoop[];
  lip: Lip | null;
}

const inset = (w: number, d: number, k: number): [number, number][] =>
  chamferPoly(w - 2 * k, d - 2 * k, Math.max(0, CHAMFER_MM - k)).map(([x, y]) => [x + k, y + k]);

export function binDetails(input: Partial<BinSpec>): BinDetails {
  const s = withDefaults(input);
  const sh = binShape(s);
  const g = geometry(s);
  const cx = sh.w / 2, cy = sh.d / 2;
  const c0 = g.cavityAt(FLOOR), c1 = g.cavityAt(g.body);
  const out: BinDetails = { total: g.total, body: g.body, dividers: [], shelf: null, frame: null, card: null, scoops: [], lip: null };

  // Dividers: zonesX gives cuts along X (walls running along Y), zonesY the other way.
  const divTop = Math.max(FLOOR, g.divTop);
  for (const d of dividerCenters(s.zonesX, c0[0]))
    out.dividers.push({ min: [cx + d - WALL / 2, cy - c0[1] / 2, FLOOR], max: [cx + d + WALL / 2, cy + c0[1] / 2, divTop] });
  for (const d of dividerCenters(s.zonesY, c0[1]))
    out.dividers.push({ min: [cx - c0[0] / 2, cy + d - WALL / 2, FLOOR], max: [cx + c0[0] / 2, cy + d + WALL / 2, divTop] });

  // Label on its edge: `along` is the span of the edge, `lo`/`hi` the slab depth measured inward.
  const edgeBox = (e: Edge, depth: number, z0: number, z1: number, along?: number, off = 0): Box => {
    const alongX = e === "back" || e === "front";
    const len = Math.min(along ?? Infinity, alongX ? c1[0] : c1[1]);
    const a0 = (alongX ? cx : cy) - len / 2, a1 = a0 + len;
    const wallPos = e === "back" ? cy + c1[1] / 2 : e === "front" ? cy - c1[1] / 2 : e === "right" ? cx + c1[0] / 2 : cx - c1[0] / 2;
    const sign = e === "back" || e === "right" ? -1 : 1;
    const p0 = Math.min(wallPos + sign * off, wallPos + sign * (off + depth)), p1 = Math.max(wallPos + sign * off, wallPos + sign * (off + depth));
    return alongX ? { min: [a0, p0, z0], max: [a1, p1, z1] } : { min: [p0, a0, z0], max: [p1, a1, z1] };
  };
  if (s.label && g.vslot) {
    // No shelf: the card stands on the label wall in its holder (drawn upright; the real one follows the wall's taper).
    const len = Math.max(...CARD_LENGTHS.filter((l) => l <= g.cardMax));
    const vzp = g.body - 1 - s.cardDepth - 0.3;
    out.frame = edgeBox(s.labelEdge, s.cardThickness + 1.1, vzp - 1, g.body - 3, len + 3);
    out.card = edgeBox(s.labelEdge, s.cardThickness, vzp, g.body - 1.3, len, 0.15);
  } else if (s.label) {
    const top = g.shelfTop;
    out.shelf = edgeBox(s.labelEdge, g.shelfDepth, top - 1.2, top);
    if (g.slot) {
      const len = Math.max(...CARD_LENGTHS.filter((l) => l <= g.cardMax));
      const T = s.cardThickness + 1.1;
      out.frame = edgeBox(s.labelEdge, T + 1.6, g.body - s.cardDepth - 2.3 - g.drop, g.body, len + 4);
      out.card = edgeBox(s.labelEdge, s.cardThickness, g.body - s.cardDepth - 1.3 - g.drop, g.body - 1, len, 0.8);
    }
  }

  // Scoops: a quarter fillet where the wall meets the floor, radius as the generator caps it.
  const sides: [Edge, boolean][] = [["front", s.scoopFront], ["back", s.scoopBack], ["left", s.scoopLeft], ["right", s.scoopRight]];
  for (const [edge, on] of sides) {
    if (!on) continue;
    const r = Math.min(s.scoopRadius, g.body - FLOOR - 2 - (edge === s.labelEdge ? g.labelRoom : 0));
    if (!(r >= 3)) continue;
    const alongX = edge === "back" || edge === "front";
    const len = (alongX ? c0[0] : c0[1]) - 2 * (CHAMFER_MM - WALL);
    const wallPos = edge === "back" ? cy + c0[1] / 2 : edge === "front" ? cy - c0[1] / 2 : edge === "right" ? cx + c0[0] / 2 : cx - c0[0] / 2;
    const a0 = (alongX ? cx : cy) - len / 2;
    const profile: [number, number][] = [[0, 0], [r, 0]];
    for (let i = 1; i <= 12; i++) { const a = -Math.PI / 2 - (i / 12) * (Math.PI / 2); profile.push([r + r * Math.cos(a), r + r * Math.sin(a)]); }
    // T135 path, for the back edge J1 (-X, Y-7), V1 (-X+7, Y), V2 (X-7, Y), J2 (X, Y-7) around the centre; the others turned.
    const X = c0[0] / 2, Y = c0[1] / 2, k = SCOOP_CHAMFER;
    const local: [number, number][] = edge === "back" ? [[-X, Y - k], [-X + k, Y], [X - k, Y], [X, Y - k]]
      : edge === "front" ? [[-X, -Y + k], [-X + k, -Y], [X - k, -Y], [X, -Y + k]]
      : edge === "right" ? [[X - k, -Y], [X, -Y + k], [X, Y - k], [X - k, Y]]
      : [[-X + k, -Y], [-X, -Y + k], [-X, Y - k], [-X + k, Y]];
    const path = local.map(([x, y]) => [cx + x, cy + y] as [number, number]);
    // vslot: the holder's box is kept clear; slot: the card pocket and the window above it.
    const cut = [out.frame, out.card].filter((b): b is Box => !!b && (g.vslot || g.slot));
    out.scoops.push({ edge, r, len, origin: alongX ? [a0, wallPos] : [wallPos, a0], profile, path, cut,
      // Where it can be above the floor: inside the cavity, within r of the path.
      area: [Math.max(cx - X, Math.min(...path.map((q) => q[0])) - r), Math.max(cy - Y, Math.min(...path.map((q) => q[1])) - r),
        Math.min(cx + X, Math.max(...path.map((q) => q[0])) + r), Math.min(cy + Y, Math.max(...path.map((q) => q[1])) + r)] });
  }

  // Stacking lip: a thin ring set in from the rim, standing on the body up to the full height.
  if (s.stackingLip && g.total > g.body) {
    out.lip = { outer: inset(sh.w, sh.d, 0.6), inner: inset(sh.w, sh.d, 0.6 + 0.9), z0: g.body, z1: g.total };
  }
  return out;
}
