// T-BOXX case grids (requirements D-02..D-04) and the height limits for the
// too-tall warning (G-04). Cell pitch is 52 mm.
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
}

export const CASES: Record<CaseKind, CaseDef> = {
  "320": { kind: "320", name: "T-BOXX 320", cellsX: 6, cellsY: 8, maxBinHeightMm: 63.5, lidSpots: 2 },
  "330": { kind: "330", name: "T-BOXX 330", cellsX: 6, cellsY: 8, maxBinHeightMm: 95.5, lidSpots: 2 },
  "120": { kind: "120", name: "T-BOXX 120", cellsX: 3.5, cellsY: 5, halfColumn: "left", maxBinHeightMm: 63.5, lidSpots: 0 },
};

/**
 * Real outer footprint in mm (specs/tboxx-cases.md Table 1: 320/330 358 x 444, 120 357 x 205),
 * X = the 358 side, the same axis as the 6 grid cells. Used only to draw the lid and place
 * 120s on it; the grids and bins stay on the 52 mm cells.
 */
export const OUTER_MM: Record<CaseKind, { x: number; y: number }> = {
  "320": { x: 358, y: 444 },
  "330": { x: 358, y: 444 },
  "120": { x: 205, y: 357 }, // drawn upright (3.5 x 5 cells); on a lid it is turned 90 degrees
};

/**
 * Two 120s on a 320/330 lid (P-02, Q33): each is turned 90 degrees so its 357 mm length runs
 * along the lid's 358 mm side, and the two sit one behind the other along the 444 mm side
 * (2 x 205 = 410 <= 444). Returns each spot's center in lid coordinates (0,0 = lid center).
 */
export function lidSpotCenters(kind: CaseKind = "320"): { cx: number; cy: number; sx: number; sy: number }[] {
  const lid = OUTER_MM[kind], small = OUTER_MM["120"];
  const sx = small.y, sy = small.x; // footprint after the 90 degree turn
  return [-1, 1].map((s) => ({ cx: 0, cy: (s * lid.y) / 4, sx, sy }));
}
