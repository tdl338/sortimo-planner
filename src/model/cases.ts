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
