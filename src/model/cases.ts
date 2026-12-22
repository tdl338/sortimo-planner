// T-BOXX case grids (requirements D-02..D-04) and the height limits for the
// too-tall warning (G-04). Cell pitch is 52 mm. The 320/330 are shown landscape,
// 8 cells across x 6 deep, with the handle on the bottom (front) long edge (A15, Q35).
export const CELL_MM = 52;

export type CaseKind = "320" | "330" | "120";

export interface CaseDef {
  kind: CaseKind;
  name: string;
  cellsX: number;          // across, 0.5 steps
  cellsY: number;
  /** 120 only: the 1.5 column (full + half cell) is on the left. */
  halfColumn?: "left";
  maxBinHeightMm: number;  // G-04 threshold (assumed, see requirements)
  lidSpots: number;        // P-02: 120s that hook onto the lid
  /** Edge with the carrying handle: "front" is the bottom of the planner grid and the near side in 3D. */
  handleEdge?: "front";
}

/**
 * The 120's node columns (assumed, PL-01): none at x = 0 inside the half strip, so the first column is at
 * the half cell. The drawn lattice (case-draw.ts) and the landing rule (layout.ts) both read this.
 */
export const HALF_STRIP_HAS_NODE_COLUMN = false;

/** Floor node columns (x) and rows (y), in cells from the grid's front-left corner. */
export function nodeLines(kind: CaseKind): { xs: number[]; ys: number[] } {
  const c = CASES[kind], xs: number[] = [], ys: number[] = [];
  if (c.halfColumn === "left" && HALF_STRIP_HAS_NODE_COLUMN) xs.push(0);
  for (let x = c.halfColumn === "left" ? 0.5 : 0; x <= c.cellsX + 1e-6; x += 1) xs.push(x);
  for (let y = 0; y <= c.cellsY + 1e-6; y += 1) ys.push(y);
  return { xs, ys };
}

export const CASES: Record<CaseKind, CaseDef> = {
  "320": { kind: "320", name: "T-BOXX 320", cellsX: 8, cellsY: 6, maxBinHeightMm: 63.5, lidSpots: 2, handleEdge: "front" },
  "330": { kind: "330", name: "T-BOXX 330", cellsX: 8, cellsY: 6, maxBinHeightMm: 95.5, lidSpots: 2, handleEdge: "front" },
  "120": { kind: "120", name: "T-BOXX 120", cellsX: 3.5, cellsY: 5, halfColumn: "left", maxBinHeightMm: 63.5, lidSpots: 0 },
};

/**
 * Real outer footprint in mm (specs/tboxx-cases.md Table 1: 320/330 358 x 444, 120 357 x 205),
 * X = the same axis as the grid's cellsX. The 320/330 are landscape, so X is their 444 side and
 * Y the 358 side. Used only to draw the lid and place 120s on it; the grids and bins stay on the
 * 52 mm cells.
 */
export const OUTER_MM: Record<CaseKind, { x: number; y: number }> = {
  "320": { x: 444, y: 358 },
  "330": { x: 444, y: 358 },
  "120": { x: 205, y: 357 }, // drawn upright (3.5 x 5 cells)
};

/**
 * Two 120s on a 320/330 lid (P-02, Q33): upright, side by side along the lid's 444 mm side
 * (2 x 205 = 410 <= 444), each 357 mm along the 358 mm side. Spot 0 is the left one, spot 1 the
 * right one (as the Planner labels them). Returns each spot's center in lid coordinates
 * (0,0 = lid center) and its footprint on the lid.
 */
export function lidSpotCenters(kind: CaseKind = "320"): { cx: number; cy: number; sx: number; sy: number }[] {
  const lid = OUTER_MM[kind], small = OUTER_MM["120"];
  if (kind === "120") return [{ cx: 0, cy: 0, sx: small.x, sy: small.y }]; // T144: one 120 on top of a 120
  return [-1, 1].map((s) => ({ cx: (s * lid.x) / 4, cy: 0, sx: small.x, sy: small.y }));
}

/** "H63" or "H95": the bin height class a case takes (G-04 limit; the planner header and the guided kind cards show it). */
export const heightClass = (kind: CaseKind): "H63" | "H95" => (CASES[kind].maxBinHeightMm >= 90 ? "H95" : "H63");

/** "8 × 6 cells · H63 bins": one line about a case kind, read from the model (I-11). A kind that hooks onto a lid says so. */
export function kindSubtitle(kind: CaseKind): string {
  const c = CASES[kind], hosts = Object.values(CASES).filter((d) => d.lidSpots > 0).map((d) => d.kind).join("/");
  return `${c.cellsX} × ${c.cellsY} cells · ${heightClass(kind)} bins${c.lidSpots === 0 && hosts ? ` · sits on a ${hosts} lid or another ${kind}` : ""}`;
}

/** Row names as the plan draws them: A is the hinge (back) row, at the top. */
export const ROW_NAMES = "ABCDEF";
/** Column names as the plan draws them: 1..8, and for the 120 "1/2" for its half column, then 1..3. */
export function columnNames(kind: CaseKind): string[] {
  const c = CASES[kind];
  return Array.from({ length: Math.ceil(c.cellsX) }, (_, i) => (c.halfColumn === "left" ? (i === 0 ? "1/2" : String(i)) : String(i + 1)));
}
export const rowNames = (kind: CaseKind): string[] => Array.from({ length: CASES[kind].cellsY }, (_, i) => ROW_NAMES[i]!);

/**
 * I-04: "A\u2013B, 1\u20132": the plan's own row and column names a rect covers. The rect is in cells, x from
 * the left (the 120's half column is x 0-0.5) and y from the handle; rows are named from the hinge.
 */
export function planPlace(kind: CaseKind, r: { x: number; y: number; w: number; h: number }): string {
  const c = CASES[kind], half = c.halfColumn === "left", e = 1e-6;
  const x0 = (i: number) => (half ? (i === 0 ? 0 : 0.5 + (i - 1)) : i), x1 = (i: number) => (half ? 0.5 + i : i + 1);
  const cols = columnNames(kind).filter((_, i) => x1(i) > r.x + e && x0(i) < r.x + r.w - e);
  const rows = rowNames(kind).filter((_, j) => c.cellsY - j > r.y + e && c.cellsY - 1 - j < r.y + r.h - e);
  const span = (a: string[]) => (a.length === 0 ? "off the grid" : a.length === 1 ? a[0]! : `${a[0]}\u2013${a[a.length - 1]}`);
  return `${span(rows)}, ${span(cols)}`;
}
