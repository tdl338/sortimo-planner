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
  return [-1, 1].map((s) => ({ cx: (s * lid.x) / 4, cy: 0, sx: small.x, sy: small.y }));
}
