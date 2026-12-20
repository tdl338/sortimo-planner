// BinSpec mirrors the customizer header of sortimo_bin_v1.3.scad on the
// generator branch pinned in vendor/sortimo. See docs/architecture.md §3.
import { CASES, CELL_MM, type CaseKind } from "./cases.ts";

export type Edge = "back" | "front" | "left" | "right";
export type Height = "H63" | "H95" | number; // number = custom mm

export interface BinSpec {
  footprintX: number;
  footprintY: number;
  height: Height;
  zonesX: string;
  zonesY: string;
  dividerHeight: number;
  label: boolean;
  labelEdge: Edge;
  labelTextFacing: "auto" | Edge;
  labelHeight: number;
  labelText: string;
  textSize: number;
  magnets: boolean;
}

export const DEFAULT_BIN: BinSpec = {
  footprintX: 1, footprintY: 1, height: "H63",
  zonesX: "1", zonesY: "1", dividerHeight: 100,
  label: true, labelEdge: "back", labelTextFacing: "auto", labelHeight: 10,
  labelText: "", textSize: 8, magnets: true,
};

export const PRESET_HEIGHT_MM = { H63: 63.5, H95: 95.5 } as const;
const BIN_FLOOR_MM = 4; // lib/dimensions.scad bin_floor

export const heightMm = (h: Height): number => (typeof h === "number" ? h : PRESET_HEIGHT_MM[h]);

/** Mirrors sortimo_min_height(label, label_height) in lib/dimensions.scad. */
export const minHeightMm = (s: Pick<BinSpec, "label" | "labelHeight">): number =>
  Math.max(15, s.label ? BIN_FLOOR_MM + 5 + s.labelHeight + 1 : 0);

const q = (s: string) => JSON.stringify(s);

/** BinSpec -> OpenSCAD `-D name=value` arguments (each value one argv entry). */
export function toDefines(s: BinSpec): string[] {
  const h = s.height;
  const pairs: [string, string | number | boolean][] = [
    ["footprint_x", s.footprintX],
    ["footprint_y", s.footprintY],
    ["bin_height", h === "H63" ? 0 : h === "H95" ? 1 : 2],
    ...(typeof h === "number" ? [["custom_height", h] as [string, number]] : []),
    ["zone_ratios_x", q(s.zonesX)],
    ["zone_ratios_y", q(s.zonesY)],
    ["divider_height", s.dividerHeight],
    ["label", s.label],
    ["label_edge", q(s.labelEdge)],
    ["label_text_facing", q(s.labelTextFacing)],
    ["label_height", s.labelHeight],
    ["label_text", q(s.labelText)],
    ["text_size", s.textSize],
    ["magnets", s.magnets],
  ];
  return pairs.flatMap(([k, v]) => ["-D", `${k}=${v}`]);
}

export interface Issue { level: "block" | "warn"; code: string; message: string }

export interface CheckContext { caseKind?: CaseKind; bedX?: number; bedY?: number }

/** Checks the generator can't do (it doesn't know the case or the printer). */
export function checkBin(s: BinSpec, ctx: CheckContext = {}): Issue[] {
  const out: Issue[] = [];
  const half = (n: number) => Number.isInteger(n * 2);
  for (const [axis, v] of [["X", s.footprintX], ["Y", s.footprintY]] as const) {
    if (!(v >= 0.5 && v <= 8 && half(v)))
      out.push({ level: "block", code: "footprint", message: `Footprint ${axis} must be 0.5 to 8 in 0.5 steps (got ${v}).` });
  }
  const hmm = heightMm(s.height);
  const min = minHeightMm(s);
  if (hmm < min)
    out.push({ level: "block", code: "min-height", message: `Height ${hmm} mm is below the minimum ${min} mm for this floor and label.` });
  if (ctx.caseKind) {
    const c = CASES[ctx.caseKind];
    if (hmm > c.maxBinHeightMm)
      out.push({ level: "warn", code: "too-tall", message: `${hmm} mm is taller than ${c.maxBinHeightMm} mm, the ${c.name} limit; the lid may not close.` });
  }
  if (ctx.bedX && ctx.bedY) {
    const x = s.footprintX * CELL_MM, y = s.footprintY * CELL_MM;
    const fits = (x <= ctx.bedX && y <= ctx.bedY) || (y <= ctx.bedX && x <= ctx.bedY);
    if (!fits)
      out.push({ level: "warn", code: "bed", message: `About ${x} x ${y} mm does not fit the ${ctx.bedX} x ${ctx.bedY} mm print bed.` });
  }
  return out;
}
