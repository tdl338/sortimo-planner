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

export function binShape(spec: Pick<BinSpec, "footprintX" | "footprintY" | "height"> & Partial<Pick<BinSpec, "wallThickness">>): BinShape {
  const ok = (v: number) => (Number.isFinite(v) && v > 0 ? v : 1);
  const w = ok(spec.footprintX) * BIN_PER_CELL_MM - 2 * VISUAL_GAP_MM;
  const d = ok(spec.footprintY) * BIN_PER_CELL_MM - 2 * VISUAL_GAP_MM;
  const h = Math.max(1, heightMm(spec.height) || 1);
  const t = spec.wallThickness ?? PREVIEW_WALL_MM; // T138: the wall grows inward
  const inner = chamferPoly(w - 2 * t, d - 2 * t, Math.max(0, CHAMFER_MM - t)).map(([x, y]) => [x + t, y + t] as [number, number]);
  return { w, d, h, chamfer: CHAMFER_MM, wall: t, floor: PREVIEW_FLOOR_MM, outer: chamferPoly(w, d, CHAMFER_MM), inner };
}

// ---- Part 2 (WS-02): dividers, label shelf or slot, scoops and stacking lip ----
// Positions come from the model's own helpers (dividerCenters, geometry), the same ones the
// checks use, so the drawing and the generator's arithmetic agree. All in the bin's own
// coordinates (origin at the front-left corner). The label shelf and card are drawn flat and
// approximate: only their place on the edge, their size and their rough height are exact.
import { CARD_LENGTHS, dividerCenters, geometry, withDefaults, type Edge } from "../model/bin.ts";

const FLOOR = PREVIEW_FLOOR_MM;
export type Vec3 = [number, number, number];
export interface Box { min: Vec3; max: Vec3 }
export interface Scoop { edge: Edge; r: number; len: number; origin: [number, number]; profile: [number, number][] }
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
  const divTop = Math.max(FLOOR, g.divTop), D = g.divider;
  for (const d of dividerCenters(s.zonesX, c0[0], D))
    out.dividers.push({ min: [cx + d - D / 2, cy - c0[1] / 2, FLOOR], max: [cx + d + D / 2, cy + c0[1] / 2, divTop] });
  for (const d of dividerCenters(s.zonesY, c0[1], D))
    out.dividers.push({ min: [cx - c0[0] / 2, cy + d - D / 2, FLOOR], max: [cx + c0[0] / 2, cy + d + D / 2, divTop] });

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
    const len = (alongX ? c0[0] : c0[1]) - 2 * (CHAMFER_MM - g.wall);
    const wallPos = edge === "back" ? cy + c0[1] / 2 : edge === "front" ? cy - c0[1] / 2 : edge === "right" ? cx + c0[0] / 2 : cx - c0[0] / 2;
    const a0 = (alongX ? cx : cy) - len / 2;
    const profile: [number, number][] = [[0, 0], [r, 0]];
    for (let i = 1; i <= 12; i++) { const a = -Math.PI / 2 - (i / 12) * (Math.PI / 2); profile.push([r + r * Math.cos(a), r + r * Math.sin(a)]); }
    out.scoops.push({ edge, r, len, origin: alongX ? [a0, wallPos] : [wallPos, a0], profile });
  }

  // Stacking lip: a thin ring set in from the rim, standing on the body up to the full height.
  if (s.stackingLip && g.total > g.body) {
    out.lip = { outer: inset(sh.w, sh.d, 0.6), inner: inset(sh.w, sh.d, 0.6 + 0.9), z0: g.body, z1: g.total };
  }
  return out;
}
