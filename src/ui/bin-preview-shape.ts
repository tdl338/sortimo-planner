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
