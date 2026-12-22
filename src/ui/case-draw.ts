// Case drawing for the planner grid and the lid map (T42, spec: planner-grid-spec.md, layers 1-4).
// Everything is in millimeters: the viewBox is the case's outer size with the origin at its outer
// top-left, so a caller turns mm into screen px with one scale (px per mm). Fixed-pixel strokes and
// text are divided by that scale. No DOM here: the functions return SVG markup strings, so they run
// in the unit tests as well as in the browser. Neutral grays only, no product colors or artwork (A11).
import { CELL_MM, CASES, HALF_STRIP_HAS_NODE_COLUMN, OUTER_MM, columnNames, lidSpotCenters, nodeLines, rowNames, type CaseKind } from "../model/cases.ts";
export { ROW_NAMES, columnNames, rowNames } from "../model/cases.ts";

// --- Not measured: named so they are easy to change (spec "Not measured") -----------------------------
/** Outer corner radius of the shell and the lid, mm. */
export const SHELL_RADIUS = 18;
/** The carrying handle on a 320/330: pill size, mm. Its center sits in the bottom (handle side) wall margin. */
export const HANDLE_W = 180, HANDLE_H = 9;
/** Grip line inside the handle, mm. */
export const GRIP_W = 164, GRIP_H = 2;
/** The 120's node columns are assumed: see HALF_STRIP_HAS_NODE_COLUMN in model/cases.ts (one place). */
export { HALF_STRIP_HAS_NODE_COLUMN } from "../model/cases.ts";
/**
 * Grid origin: wall margins from the outer top-left to the first cell, mm. NOT measured: assumed equal
 * on both sides (the grid centered in the outline). Change a value here if a real case differs.
 */
export const GRID_ORIGIN_MM: Record<CaseKind, { gx: number; gy: number }> = {
  "320": { gx: 14, gy: 23 },
  "330": { gx: 14, gy: 23 },
  "120": { gx: 11.5, gy: 48.5 },
};
/** Corner radius of a lid spot (the 120's footprint on the lid), mm. */
export const LID_SPOT_RADIUS = 12;
/** Height limits for the too-tall warning (G-04) live in CASES[kind].maxBinHeightMm: 63.5 / 95.5 mm. */

// --- Measured / drawn from the spec ------------------------------------------------------------
export const WELL_PAD = 1, WELL_RADIUS = 4;          // floor well = grid grown by 1 mm
export const RING_OUTER = 24, RING_WALL = 1.5, RING_RADIUS = 5.5; // floor lattice ring (hollow rounded square)
export const RIB_LEN = CELL_MM - RING_OUTER;          // 28 mm, ring edge to ring edge
export const RIB_OFFSET = 5.5;                        // twin ribs sit +/- 5.5 mm off the cell edge line
export const EMBOSS_MM = 0.5;                         // light copy offset up-left under the lattice
export const SHADOW_BAND_MM = 3;                      // inner shadow on the hinge and left edges of the well
export const TICK_STEP_MM = CELL_MM / 2;              // wall ticks every half cell
export const TICK_FULL_MM = 6, TICK_HALF_MM = 3.5, TICK_GAP_MM = 1.5;
export const COORD_PX = 10;                           // coordinate text, screen px

/** Colors: the case tokens (T224). styled() moves them into style="", where var() is certain to resolve. */
export const COL = {
  shell: "var(--case-shell)", shellEdge: "var(--case-edge)", handle: "var(--case-edge)", grip: "var(--case-grip)",
  well: "var(--case-well)", shadow: "#000000", lattice: "var(--case-lattice)", emboss: "var(--case-emboss)", cell: "var(--case-lattice)",
  hatch: "var(--case-hatch)", tick: "var(--case-edge)", text: "var(--case-text)", lidSpot: "var(--case-text)",
} as const;

/** Turns `fill="var(--x)"` / `stroke="var(--x)"` in each tag into one style attribute. */
const styled = (svg: string) => svg.replace(/<[^<>]+>/g, (tag) => {
  const css: string[] = [];
  const out = tag.replace(/ (fill|stroke)="(var\([^"]*\))"/g, (_, k: string, v: string) => { css.push(`${k}:${v}`); return ""; });
  return css.length ? out.replace(/\s*(\/?>)$/, ` style="${css.join(";")}"$1`) : tag;
});

/** Level of detail, by px per mm: "full" >= 1.6, "mid" 0.9 to 1.6, "plain" < 0.9 (thumbnails, lid map). */
export type Lod = "full" | "mid" | "plain";
export const LOD_FULL_PX_PER_MM = 1.6, LOD_MID_PX_PER_MM = 0.9;
export const lodFor = (pxPerMm: number): Lod => (pxPerMm >= LOD_FULL_PX_PER_MM ? "full" : pxPerMm >= LOD_MID_PX_PER_MM ? "mid" : "plain");

export interface CaseGeom {
  /** Outer size, mm. */
  W: number; H: number;
  /** Grid origin (top-left of the first cell), mm from the outer top-left. */
  gx: number; gy: number;
}

/** Outer size and grid origin of a case, in mm. The grid is centered in the outline. */
export function caseGeom(kind: CaseKind): CaseGeom {
  const { x: W, y: H } = OUTER_MM[kind];
  return { W, H, ...GRID_ORIGIN_MM[kind] };
}

/** Grid size in mm. */
export const gridMm = (kind: CaseKind) => ({ gw: CASES[kind].cellsX * CELL_MM, gh: CASES[kind].cellsY * CELL_MM });

/** Node columns (x) and rows (y) of the floor lattice, mm from the grid origin. */
export function latticeNodes(kind: CaseKind): { xs: number[]; ys: number[] } {
  // 120: node columns at 26, 78, 130, 182 (none at x = 0, assumed). Rows are counted from the
  // front in the model and from the top (back) here.
  const { gh } = gridMm(kind), n = nodeLines(kind);
  return { xs: n.xs.map((x) => x * CELL_MM), ys: n.ys.map((y) => gh - y * CELL_MM).sort((a, b) => a - b) };
}

/** Column names left to right: "1".."8", or "1/2","1","2","3" on the 120. Row names top (hinge) to bottom. */

const f = (n: number) => String(+n.toFixed(2));
const rect = (x: number, y: number, w: number, h: number, attrs: string, rx = 0) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${rx ? ` rx="${f(rx)}"` : ""} ${attrs}/>`;

/** The lattice drawn in one color: rings, and (full detail) the twin ribs as a single path. */
function latticeSvg(kind: CaseKind, color: string, ribs: boolean): string {
  const { xs, ys } = latticeNodes(kind);
  const s = RING_OUTER - RING_WALL; // the ring is a 1.5 mm stroke centered on its wall
  let o = `<g fill="none" stroke="${color}" stroke-width="${RING_WALL}">`;
  for (const x of xs) for (const y of ys) o += rect(x - s / 2, y - s / 2, s, s, "", RING_RADIUS - RING_WALL / 2);
  o += "</g>";
  if (!ribs) return o;
  let d = "";
  const bar = (x: number, y: number, w: number, h: number) => (d += `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`);
  const half = RIB_OFFSET, t = RING_WALL, ring = RING_OUTER / 2;
  for (const y of ys) {
    for (let i = 0; i < xs.length - 1; i++) for (const k of [-half, half]) bar(xs[i]! + ring, y + k - t / 2, RIB_LEN, t);
    // 120: the ribs run on from the first ring column to the left wall
    if (CASES[kind].halfColumn === "left" && !HALF_STRIP_HAS_NODE_COLUMN) for (const k of [-half, half]) bar(0, y + k - t / 2, xs[0]! - ring, t);
  }
  for (const x of xs) for (let j = 0; j < ys.length - 1; j++) for (const k of [-half, half]) bar(x + k - t / 2, ys[j]! + ring, t, RIB_LEN);
  return o + `<path d="${d}" fill="${color}"/>`;
}

/**
 * The case drawn under the bins: shell, handle, floor well with inner shadow, lattice, half marks,
 * wall ticks and coordinates, at the level of detail that pxPerMm allows. Returns SVG elements in mm
 * for the inside of an <svg viewBox="0 0 W H">. Ids carry the case kind, so a lid map in the same
 * page does not collide.
 */
export function caseLayersSvg(kind: CaseKind, pxPerMm: number): string {
  const { W, H, gx, gy } = caseGeom(kind), { gw, gh } = gridMm(kind), c = CASES[kind];
  const lod = lodFor(pxPerMm), px = (n: number) => f(n / pxPerMm), id = `cd-${kind}`;
  const halfLeft = c.halfColumn === "left";
  let s = "";

  // 1 shell, 1b handle
  s += `<g class="cd-shell">${rect(0, 0, W, H, `class="case" fill="${COL.shell}" stroke="${COL.shellEdge}" stroke-width="${px(1.25)}"`, SHELL_RADIUS)}`;
  if (c.handleEdge) {
    const cy = H - gy / 2;
    s += `<g class="handle"><title>Handle</title>${rect(W / 2 - HANDLE_W / 2, cy - HANDLE_H / 2, HANDLE_W, HANDLE_H, `fill="${COL.handle}"`, HANDLE_H / 2)}` +
      rect(W / 2 - GRIP_W / 2, cy - GRIP_H / 2, GRIP_W, GRIP_H, `fill="${COL.grip}" fill-opacity="0.6"`, GRIP_H / 2) + "</g>";
  }
  s += "</g>";

  // 2 floor well + inner shadow on the hinge (top) and left edges
  const wx = gx - WELL_PAD, wy = gy - WELL_PAD, ww = gw + 2 * WELL_PAD, wh = gh + 2 * WELL_PAD;
  s += `<defs><clipPath id="${id}-well">${rect(wx, wy, ww, wh, "", WELL_RADIUS)}</clipPath>` +
    `<pattern id="${id}-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">${rect(0, 0, 1, 4, `fill="${COL.hatch}" fill-opacity="0.22"`)}</pattern></defs>`;
  s += `<g class="cd-well">${rect(wx, wy, ww, wh, `fill="${COL.well}" stroke="${COL.shellEdge}" stroke-width="${px(1)}"`, WELL_RADIUS)}` +
    `<g clip-path="url(#${id}-well)">${rect(wx, wy, ww, SHADOW_BAND_MM, `fill="${COL.shadow}" fill-opacity="0.07"`)}${rect(wx, wy, SHADOW_BAND_MM, wh, `fill="${COL.shadow}" fill-opacity="0.05"`)}</g></g>`;

  // 3 lattice (clipped to the well), or plain cell lines when small
  s += `<g class="cd-lattice" data-lod="${lod}" clip-path="url(#${id}-well)"><g transform="translate(${f(gx)} ${f(gy)})">`;
  if (lod === "plain") {
    const sw = `stroke="${COL.cell}" stroke-width="${px(1)}"`;
    for (let x = halfLeft ? CELL_MM / 2 : CELL_MM; x < gw - 0.01; x += CELL_MM) s += `<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${f(gh)}" ${sw}/>`;
    for (let y = CELL_MM; y < gh - 0.01; y += CELL_MM) s += `<line x1="0" y1="${f(y)}" x2="${f(gw)}" y2="${f(y)}" ${sw}/>`;
  } else {
    const ribs = lod === "full";
    s += `<g class="cd-emboss" transform="translate(${-EMBOSS_MM} ${-EMBOSS_MM})">${latticeSvg(kind, COL.emboss, ribs)}</g>`;
    s += `<g class="cd-rings${ribs ? " cd-ribs" : ""}">${latticeSvg(kind, COL.lattice, ribs)}</g>`;
  }
  s += "</g></g>";

  // 4 half-cell marks: the 120's half strip (hatch + dashed edge)
  if (halfLeft) {
    s += `<g class="cd-half"><rect x="${f(gx)}" y="${f(gy)}" width="${CELL_MM / 2}" height="${f(gh)}" fill="url(#${id}-hatch)" clip-path="url(#${id}-well)"/>` +
      `<line x1="${f(gx + CELL_MM / 2)}" y1="${f(gy)}" x2="${f(gx + CELL_MM / 2)}" y2="${f(gy + gh)}" stroke="${COL.hatch}" stroke-width="${px(1)}" stroke-dasharray="${px(4)} ${px(3)}"/></g>`;
  }
  // wall ticks every half cell on the hinge and left edges: long at cell boundaries, short at halves
  if (lod !== "plain") {
    const x0 = halfLeft ? CELL_MM / 2 : 0; // column boundary phase
    const tk = (x1: number, y1: number, x2: number, y2: number) =>
      `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
    let t = "";
    for (let x = 0; x <= gw + 0.01; x += TICK_STEP_MM) {
      const full = x === 0 || Math.abs(((x - x0) / CELL_MM) % 1) < 0.01;
      t += tk(gx + x, gy - TICK_GAP_MM, gx + x, gy - (full ? TICK_FULL_MM : TICK_HALF_MM));
    }
    for (let y = 0; y <= gh + 0.01; y += TICK_STEP_MM) {
      const full = Math.abs((y / CELL_MM) % 1) < 0.01;
      t += tk(gx - TICK_GAP_MM, gy + y, gx - (full ? TICK_FULL_MM : TICK_HALF_MM), gy + y);
    }
    s += `<g class="cd-ticks" stroke="${COL.tick}" stroke-opacity="0.55" stroke-width="${px(1)}">${t}</g>`;
  }
  // coordinates: columns across the hinge margin, rows down the left margin (A = hinge = top)
  if (lod === "full") {
    let t = "";
    const cols = columnNames(kind);
    cols.forEach((name, i) => {
      const x0 = halfLeft ? (i === 0 ? 0 : CELL_MM / 2 + (i - 1) * CELL_MM) : i * CELL_MM;
      const w = halfLeft && i === 0 ? CELL_MM / 2 : CELL_MM;
      t += `<text x="${f(gx + x0 + w / 2)}" y="${f(gy - 9)}">${name === "1/2" ? "½" : name}</text>`;
    });
    rowNames(kind).forEach((name, j) => { t += `<text x="${f(gx - 9)}" y="${f(gy + j * CELL_MM + CELL_MM / 2)}" dominant-baseline="central">${name}</text>`; });
    s += `<g class="cd-coords" font-family="system-ui, sans-serif" font-size="${px(COORD_PX)}" fill="${COL.text}" text-anchor="middle">${t}</g>`;
  }
  return styled(s);
}

/**
 * The lid map: a 444 x 358 lid with the two 120 spots (P-02). names[i] is the name of the 120 hooked
 * on spot i (0 left, 1 right) or null for an empty spot. Elements in mm for <svg viewBox="0 0 W H">
 * of the 320/330 outline. The spot labels are drawn at every detail level, the map is small by design.
 */
export function lidSpotsSvg(names: readonly (string | null | undefined)[], pxPerMm: number, kind: CaseKind = "320"): string {
  const { W, H } = caseGeom(kind), px = (n: number) => f(n / pxPerMm);
  const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
  let s = `<g class="cd-lid">${rect(0, 0, W, H, `fill="${COL.shell}" stroke="${COL.shellEdge}" stroke-width="${px(1.25)}"`, SHELL_RADIUS)}`;
  const one = kind === "120";
  lidSpotCenters(kind).forEach((sp, i) => {
    const x = W / 2 + sp.cx - sp.sx / 2, y = H / 2 + sp.cy - sp.sy / 2, name = names[i];
    s += `<g class="cd-spot${name ? " filled" : ""}" data-spot="${i}">` +
      rect(x, y, sp.sx, sp.sy, name ? `fill="var(--lid-fill)" stroke="${COL.shellEdge}" stroke-width="${px(1.5)}"` : `fill="none" stroke="${COL.lidSpot}" stroke-width="${px(1.5)}" stroke-dasharray="${px(6)} ${px(4)}"`, LID_SPOT_RADIUS) +
      `<text x="${f(x + sp.sx / 2)}" y="${f(y + sp.sy / 2)}" font-family="system-ui, sans-serif" font-size="${px(12)}" font-weight="600" fill="${COL.lidSpot}" text-anchor="middle" dominant-baseline="central">${name ? esc(name) : one ? "Top spot" : i ? "Right spot" : "Left spot"}</text></g>`;
  });
  return styled(s + "</g>");
}
