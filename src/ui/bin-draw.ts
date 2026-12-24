// Bin drawing for the planner grid (specs/planner-grid-spec.md layers 5 and 6).
// Pure functions that return SVG strings. All coordinates are GRID-relative millimeters:
// origin = the grid's top-left, x to the right, y down, hinge (back) at the top, 52 mm per cell.
// A `rect` is the bin's CELL rectangle in mm (cell x * 52, cell w * 52, ...) after rotation, so
// rect.w / 52 is the bin's width in cells on screen. Stroke widths that stay a fixed number of
// pixels are written as px / pxPerMm millimeters.
import { wholeLabels } from "../model/labels.ts";
import { heightMm, zoneRatios, type BinSpec, type Edge } from "../model/bin.ts";
import { CELL_MM } from "../model/cases.ts";
import { halfStripSides, rotatedEdge, type Rot } from "../model/layout.ts";

export interface MmRect { x: number; y: number; w: number; h: number }
export interface BinDrawOpts {
  name: string;
  selected?: boolean;
  tooTall?: boolean;
  pxPerMm: number;
  /** A preset or a custom "#rrggbb"; when left out the tint comes from the name, so the same bin keeps its color. */
  tint?: Tint;
  /** Prefix for the clip-path ids, when two drawings of the same rect share one page. */
  id?: string;
  /** Draw the rim, half strips, dividers and label band even below 0.9 px/mm (no text or chips): small plans (I-19). */
  lines?: boolean;
  /** T183 (Plan): the size ("2 × 1") goes big in the middle and only the label text goes in the label band. */
  size?: string;
  /** T183: the bin's own label text, shown in the band when size is set (empty: the band stays blank). */
  labelText?: string;
}

// ---- constants (spec layer 5; named so they are easy to change) --------------------------------
export const BIN_PER_CELL_MM = 51.75;  // outer size per cell at the rim
export const VISUAL_GAP_MM = 0.4;      // inset per side, so neighbors read as separate parts
export const CHAMFER_MM = 7;           // 45 degree corner cut (not rounded)
const RIM_MM = 1.5, FLOOR_MM = 2.75;   // rim inner inset, floor inset
const SHADOW = { low: { dx: 1, dy: 2, a: 0.14 }, tall: { dx: 1.6, dy: 3.2, a: 0.2 } };
const TALL_FROM_MM = 90;               // "H >= 90" in the spec: H95 bins and custom heights from 90 mm up
const INNER_SHADOW = { low: 4.5, tall: 7 };
const RING_MM = 24, RING_WALL_MM = 1.5, RING_R_MM = 5.5; // base ring, same as the floor lattice
const HATCH_STEP_MM = 4;

export const TINT_NAMES = ["blue", "orange", "green", "purple", "yellow", "gray"] as const;
export type TintName = (typeof TINT_NAMES)[number];
/** Six neutral, low-saturation tints (A11: no brand colors). bg body/floor, bd outline, dk rim, fr label band. */
export const TINTS: Record<TintName, { bg: string; bd: string; dk: string; fr: string }> = {
  blue: { bg: "#DCE8FF", bd: "#5B7FD6", dk: "#B7CBF5", fr: "#9DB5EA" },
  orange: { bg: "#FFE4C7", bd: "#D08A3C", dk: "#F5C893", fr: "#E8B57C" },
  green: { bg: "#D8F0E0", bd: "#4F9A6B", dk: "#AEDDBE", fr: "#93CBA6" },
  purple: { bg: "#EEDDF6", bd: "#9563B0", dk: "#D6B7E8", fr: "#C29DD8" },
  yellow: { bg: "#FFF1B3", bd: "#B9962A", dk: "#F2DC7A", fr: "#E0C766" },
  gray: { bg: "#E6E9EE", bd: "#7D8796", dk: "#CBD1DA", fr: "#B4BCC8" },
};

/** A preset name, or any color picked with the Custom swatch as "#rrggbb" (A30). */
export type Tint = TintName | `#${string}`;
// Strict: a tint from a share link ends up unescaped in style and fill attributes.
const HEX = /^#[0-9a-f]{6}$/i;
export const isCustomTint = (t: Tint): t is `#${string}` => HEX.test(t);

/** The tint a library bin shows everywhere (plan, 3D, export rows, thumbnails). */
export const binTint = (b: { name: string; tint?: string }): Tint => {
  const t = typeof b.tint === "string" ? b.tint : "";
  if (HEX.test(t)) return t.toLowerCase() as Tint;
  return (TINT_NAMES as readonly string[]).includes(t) ? (t as TintName) : tintFor(b.name);
};

export const tintFor = (name: string): TintName => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINT_NAMES[h % TINT_NAMES.length]!;
};

// ---- tint colors (A30) ------------------------------------------------------------------------------
const INK = "#18202E", WHITE = "#FFFFFF";
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** WCAG relative luminance. */
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
export const contrast = (a: string, b: string) => {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi! + 0.05) / (lo! + 0.05);
};
/** Dark or white text, whichever reads better on `fill`. */
export const inkOn = (fill: string) => (contrast(fill, WHITE) > contrast(fill, INK) ? WHITE : INK);
const mix = (a: string, b: string, t: number) => {
  const to = channels(b);
  return "#" + channels(a).map((c, i) => Math.round(c + (to[i]! - c) * t).toString(16).padStart(2, "0")).join("");
};

/** bg body/floor, bd outline, dk rim, fr label band; ink = text color on bg, frInk = on the label band. */
export function tintColors(tint: Tint): { bg: string; bd: string; dk: string; fr: string; ink: string; frInk: string } {
  if (!isCustomTint(tint)) return { ...TINTS[tint], ink: INK, frInk: "#2A3140" };
  // A pick too dark to darken gets lighter lines and bands, so the outline and dividers stay visible.
  const toward = luminance(tint) < 0.06 ? WHITE : "#000000";
  const fr = mix(tint, toward, 0.28);
  return { bg: tint, bd: mix(tint, toward, 0.45), dk: mix(tint, toward, 0.16), fr, ink: inkOn(tint), frInk: inkOn(fr) };
}

const GREEN = "#2E7D4F", GREEN_FILL = "#E3F3E9", RED = "#B42318", RED_FILL = "#FDE7E4";

// ---- small helpers --------------------------------------------------------------------------------
const f = (n: number) => String(+n.toFixed(2));
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Rectangle with 45 degree corner cuts of size c (clamped to half the short side). */
export function chamferPath(x: number, y: number, w: number, h: number, c: number = CHAMFER_MM): string {
  c = Math.min(c, w / 2, h / 2);
  return `M${f(x + c)} ${f(y)}H${f(x + w - c)}L${f(x + w)} ${f(y + c)}V${f(y + h - c)}L${f(x + w - c)} ${f(y + h)}H${f(x + c)}L${f(x)} ${f(y + h - c)}V${f(y + c)}Z`;
}

/** The drawn outline of a bin inside its cell rect: 51.75 mm per cell, centered, then 0.4 mm in per side. */
export function outlineOf(rect: MmRect): MmRect {
  const cw = (rect.w / CELL_MM) * BIN_PER_CELL_MM, ch = (rect.h / CELL_MM) * BIN_PER_CELL_MM;
  return {
    x: rect.x + (rect.w - cw) / 2 + VISUAL_GAP_MM,
    y: rect.y + (rect.h - ch) / 2 + VISUAL_GAP_MM,
    w: cw - 2 * VISUAL_GAP_MM,
    h: ch - 2 * VISUAL_GAP_MM,
  };
}

/** Point (u, v) of an unrotated w x h box (y down) after turning the bin counter-clockwise by rot on screen. */
function turn(u: number, v: number, w: number, h: number, rot: Rot): [number, number] {
  switch (rot) {
    case 90: return [v, w - u];
    case 180: return [w - u, h - v];
    case 270: return [h - v, u];
    default: return [u, v];
  }
}

// ---- base rings and the half strip (spec layer 6) -----------------------------------------------
const frac = (n: number) => n - Math.floor(n + 0.001);

/**
 * Where the base rings of a bin sit, as offsets in mm from the top-left of its cell rect (screen,
 * after rotating). Mirrors base_cutout in sortimo_bin.scad: floor(size) + 1 ring columns/rows,
 * starting at the full-cell part's edge. A half cell is always on +X / +Y of the unrotated bin,
 * i.e. on the right (X) and the back = top of the screen (Y), and carries no ring column.
 */
export function landingRings(spec: Pick<BinSpec, "footprintX" | "footprintY">, rot: Rot): { x: number; y: number }[] {
  const fx = spec.footprintX, fy = spec.footprintY;
  const w0 = fx * CELL_MM, h0 = fy * CELL_MM;
  const nx = Math.floor(fx + 0.001) + 1, ny = Math.floor(fy + 0.001) + 1;
  const v0 = frac(fy) * CELL_MM; // the half strip along the back (top) takes the first v0 mm
  const out: { x: number; y: number }[] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const [x, y] = turn(i * CELL_MM, v0 + j * CELL_MM, w0, h0, rot);
    out.push({ x: +x.toFixed(3), y: +y.toFixed(3) });
  }
  return out.sort((a, b) => a.y - b.y || a.x - b.x);
}

/**
 * T270 (A76): the same rings from the generator's PLAN `base_rings` ([u lines, v lines] in cells from the
 * -X / -Y edge of the built bin; the half strip of a .5 size is on +X / +Y). Y is up in the built bin, down on
 * screen, so a v line sits (footprintY - v) cells below the top before turning. Same list as landingRings.
 */
export function ringsFromPlan(baseRings: readonly [readonly number[], readonly number[]], spec: Pick<BinSpec, "footprintX" | "footprintY">, rot: Rot): { x: number; y: number }[] {
  const w0 = spec.footprintX * CELL_MM, h0 = spec.footprintY * CELL_MM;
  const out: { x: number; y: number }[] = [];
  for (const v of baseRings[1]) for (const u of baseRings[0]) {
    const [x, y] = turn(u * CELL_MM, h0 - v * CELL_MM, w0, h0, rot);
    out.push({ x: +x.toFixed(3), y: +y.toFixed(3) });
  }
  return out.sort((a, b) => a.y - b.y || a.x - b.x);
}

/** Screen edges (back = hinge/top, front = handle/bottom) along which a 1.5 / 2.5 bin has its half strip. */
export { halfStripSides };

/** A base ring as an SVG rounded square outline centered on (cx, cy). */
const ringEl = (cx: number, cy: number, color: string, width = RING_WALL_MM) => {
  const s = RING_MM - RING_WALL_MM;
  return `<rect x="${f(cx - s / 2)}" y="${f(cy - s / 2)}" width="${s}" height="${s}" rx="${RING_R_MM - RING_WALL_MM / 2}" fill="none" stroke="${color}" stroke-width="${f(width)}"/>`;
};

// ---- drawing --------------------------------------------------------------------------------------
/** 45 degree hatch lines over a rect, one path (clip it to the shape it belongs to). */
const hatch = (x: number, y: number, w: number, h: number, color: string, opacity: number, sw: number) => {
  let d = "";
  for (let k = HATCH_STEP_MM; k < w + h; k += HATCH_STEP_MM) {
    const x1 = Math.min(k, w), y1 = k - x1, y2 = Math.min(k, h), x2 = k - y2;
    d += `M${f(x + x1)} ${f(y + y1)}L${f(x + x2)} ${f(y + y2)}`;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${f(sw)}"/>`;
};

/** Divider segments from the zone ratios, as [x1, y1, x2, y2] in the floor rect (rotated like the bin). */
function dividerLines(spec: BinSpec, rot: Rot, fl: MmRect): [number, number, number, number][] {
  const cuts = (z: string) => {
    const w = zoneRatios(z).values.map((r) => Math.max(1, r)); // the generator weighs every zone at least 1
    const total = w.reduce((a, b) => a + b, 0);
    return w.slice(0, -1).map((_, k) => w.slice(0, k + 1).reduce((a, b) => a + b, 0) / total);
  };
  // Unrotated unit box: a runs along X from the left, b along Y from the front (bottom), so screen v = 1 - b.
  const segs: [number, number, number, number][] = [
    ...cuts(spec.zonesX).map((a): [number, number, number, number] => [a, 0, a, 1]),
    ...cuts(spec.zonesY).map((b): [number, number, number, number] => [0, 1 - b, 1, 1 - b]),
  ];
  return segs.map(([u1, v1, u2, v2]) => {
    const [x1, y1] = turn(u1, v1, 1, 1, rot), [x2, y2] = turn(u2, v2, 1, 1, rot);
    return [fl.x + x1 * fl.w, fl.y + y1 * fl.h, fl.x + x2 * fl.w, fl.y + y2 * fl.h];
  });
}

/** The band for an edge of a rect (inset by `ins` on all sides, `depth` mm thick). */
function band(r: MmRect, edge: Edge, depth: number): MmRect {
  switch (edge) {
    case "back": return { x: r.x, y: r.y, w: r.w, h: depth };
    case "front": return { x: r.x, y: r.y + r.h - depth, w: r.w, h: depth };
    case "left": return { x: r.x, y: r.y, w: depth, h: r.h };
    case "right": return { x: r.x + r.w - depth, y: r.y, w: depth, h: r.h };
  }
}
const inset = (r: MmRect, d: number): MmRect => ({ x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d });

/** The label band as drawn (mm, plan coordinates), or null when the bin has no label. Tags on the plan keep clear of it. */
export function labelBand(spec: Pick<BinSpec, "label" | "labelEdge" | "labelHeight" | "labels">, rect: MmRect, rot: Rot): MmRect | null {
  if (spec.labels !== undefined) { // T248: a list bin's band is its first whole-side label's
    const w = wholeLabels(spec)[0];
    return w ? labelBand({ label: true, labelEdge: w.face, labelHeight: spec.labelHeight }, rect, rot) : null;
  }
  if (!spec.label) return null;
  const rim = inset(outlineOf(rect), RIM_MM);
  return band(rim, rotatedEdge(spec.labelEdge, rot), Math.max(4, Math.min(spec.labelHeight, Math.min(rim.w, rim.h) / 2)));
}

/**
 * One bin. rect = its cell rectangle (after rotation), rot = the placement's rotation.
 * Level of detail by pxPerMm: >= 1.6 adds the label text; >= 0.9 adds the name and the height chip;
 * below 0.9 only the shadow, body and outline (thumbnails and the lid map).
 */
export function binSvg(spec: BinSpec, rect: MmRect, rot: Rot, opts: BinDrawOpts): string {
  const sc = opts.pxPerMm, px = (n: number) => n / sc;
  const t = tintColors(opts.tint ?? tintFor(opts.name));
  const hMm = heightMm(spec.height);
  const tall = hMm >= TALL_FROM_MM;
  const o = outlineOf(rect);
  const id = `${opts.id ?? "bin"}-${Math.round(rect.x * 10)}-${Math.round(rect.y * 10)}`;
  const outline = chamferPath(o.x, o.y, o.w, o.h);
  const sh = tall ? SHADOW.tall : SHADOW.low;
  let s = `<g class="bin-draw">`;
  s += `<path d="${chamferPath(o.x + sh.dx, o.y + sh.dy, o.w, o.h)}" fill="#18202E" fill-opacity="${sh.a}"/>`;
  s += `<path d="${outline}" fill="${t.bg}" stroke="${t.bd}" stroke-width="${f(px(1.5))}"/>`;

  if (sc >= 0.9 || opts.lines) {
    const rim = inset(o, RIM_MM), fl = inset(o, FLOOR_MM);
    const rimPath = chamferPath(rim.x, rim.y, rim.w, rim.h, CHAMFER_MM - 0.6);
    const floorPath = chamferPath(fl.x, fl.y, fl.w, fl.h, CHAMFER_MM - 1.2);
    s += `<path d="${rimPath}" fill="${t.dk}" fill-opacity="0.55" stroke="${t.bd}" stroke-opacity="0.45" stroke-width="${f(px(1))}"/>`;
    s += `<clipPath id="${id}-f"><path d="${floorPath}"/></clipPath><path d="${floorPath}" fill="${t.bg}"/>`;
    const is = tall ? INNER_SHADOW.tall : INNER_SHADOW.low; // inner shadow on the hinge and left sides
    s += `<g clip-path="url(#${id}-f)"><rect x="${f(o.x)}" y="${f(o.y)}" width="${f(o.w)}" height="${is}" fill="#18202E" fill-opacity="0.08"/>`;
    s += `<rect x="${f(o.x)}" y="${f(o.y)}" width="${is}" height="${f(o.h)}" fill="#18202E" fill-opacity="0.06"/></g>`;

    // half strip of a 1.5 / 2.5 bin: hatch + dashed line at the half boundary
    const halves = halfStripSides(spec, rot);
    if (halves.length) {
      const hw = (CELL_MM / 2 / CELL_MM) * BIN_PER_CELL_MM; // 0.5 cell at the bin's scale
      s += `<clipPath id="${id}-o"><path d="${outline}"/></clipPath><g clip-path="url(#${id}-o)">`;
      for (const e of halves) {
        const b = band(o, e, hw);
        s += hatch(b.x, b.y, b.w, b.h, t.bd, 0.35, px(1));
        const [x1, y1, x2, y2] = e === "back" ? [o.x + 3, b.y + hw, o.x + o.w - 3, b.y + hw]
          : e === "front" ? [o.x + 3, b.y, o.x + o.w - 3, b.y]
          : e === "left" ? [b.x + hw, o.y + 3, b.x + hw, o.y + o.h - 3]
          : [b.x, o.y + 3, b.x, o.y + o.h - 3];
        s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${t.bd}" stroke-width="${f(px(1))}" stroke-dasharray="${f(px(3))} ${f(px(3))}"/>`;
      }
      s += `</g>`;
    }

    // dividers from the zone ratios, inside the floor outline
    for (const [x1, y1, x2, y2] of dividerLines(spec, rot, fl))
      s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${t.bd}" stroke-width="${f(px(1.5))}"/>`;

    // label band on the rotated label edge, inside the rim
    const edge = rotatedEdge(wholeLabels(spec)[0]?.face ?? spec.labelEdge, rot);
    const lb = labelBand(spec, rect, rot);
    const more = wholeLabels(spec).slice(1).map((w) => labelBand({ label: true, labelEdge: w.face, labelHeight: spec.labelHeight }, rect, rot)!);
    for (const m of more) s += `<rect x="${f(m.x)}" y="${f(m.y)}" width="${f(m.w)}" height="${f(m.h)}" fill="${t.fr}" stroke="${t.bd}" stroke-width="${f(px(1))}"/>`;
    if (lb) {
      s += `<clipPath id="${id}-r"><path d="${rimPath}"/></clipPath>`;
      s += `<rect clip-path="url(#${id}-r)" x="${f(lb.x)}" y="${f(lb.y)}" width="${f(lb.w)}" height="${f(lb.h)}" fill="${t.fr}" stroke="${t.bd}" stroke-width="${f(px(1))}"/>`;
    }
    const caps = (opts.size !== undefined ? opts.labelText ?? "" : opts.name).toUpperCase();
    if (sc < 0.9) return s + (opts.selected ? selectionSvg(rect, sc) : "") + `</g>`; // lines only: no text or chips
    // K-21: the name goes in the label band whenever the band is at least 10 px thick (L-15)
    const inBand = !!lb && (edge === "left" || edge === "right" ? lb.w : lb.h) * sc >= 10;
    if (lb && inBand && caps) {
      const cx = lb.x + lb.w / 2, cy = lb.y + lb.h / 2, vert = edge === "left" || edge === "right";
      const room = (vert ? lb.h : lb.w) * sc, maxCh = Math.max(1, Math.floor(room / 6.5)); // ~6.5 px per cap letter at 9 px
      const shown = caps.length > maxCh ? caps.slice(0, Math.max(1, maxCh - 1)) + "…" : caps;
      s += `<text x="${f(cx)}" y="${f(cy)}" font-size="${f(px(9))}" font-weight="600" fill="${t.frInk}" text-anchor="middle" dominant-baseline="central"${vert ? ` transform="rotate(-90 ${f(cx)} ${f(cy)})"` : ""}>${esc(shown)}</text>`;
    }
    // T183: the size in the middle of the floor clear of the band, as big as fits (16 px down to 8 px), above the
    // height chip on short bins. When tight it drops the spaces, then writes halves as "½" ("½×½"); when even that
    // only fits over the chip row, the size wins and the height chip is left out.
    let chip = true;
    if (opts.size) {
      let ax = o.x, ay = o.y, aw = o.w, ah = o.h;
      if (lb) { if (edge === "left") { ax = lb.x + lb.w; aw = o.x + o.w - ax; } else if (edge === "right") aw = lb.x - o.x;
        else if (edge === "back") { ay = lb.y + lb.h; ah = o.y + o.h - ay; } else ah = lb.y - o.y; }
      const fit = (str: string, h: number) => Math.min(16, (aw * sc - 6) / ((str.length + 0.6 * (str.split("½").length - 1)) * 0.62), h * sc * 0.7);
      const forms = [opts.size, opts.size.replace(/ /g, ""), opts.size.replace(/(\d*)\.5/g, (_, n) => (n === "0" ? "" : n) + "½").replace(/ /g, "")];
      const pick = (h: number) => { for (const str of forms) { const fs = fit(str, h); if (fs >= 11 || str === forms[2]) return { str, fs }; } return { str: forms[2], fs: fit(forms[2], h) }; };
      const short = ah * sc < 64, rowH = short ? ah - px(22) : ah;
      let p = pick(rowH), h = rowH;
      if (short && p.fs < 8) { const q = pick(ah); if (q.fs >= 8) { p = q; h = ah; chip = false; } }
      if (p.fs >= 8) s += `<text class="bin-size" x="${f(ax + aw / 2)}" y="${f(ay + h / 2)}" font-size="${f(px(p.fs))}" font-weight="700" fill="${t.ink}" text-anchor="middle" dominant-baseline="central">${esc(p.str)}</text>`;
    }
    // name in the middle when the label band does not carry it
    else if (opts.name && !inBand && Math.min(rect.w, rect.h) >= CELL_MM && o.w * sc > 70) {
      const maxCh = Math.max(1, Math.floor((o.w * sc - 16) / 7));
      const shown = opts.name.length > maxCh ? opts.name.slice(0, Math.max(1, maxCh - 1)) + "…" : opts.name;
      s += `<text x="${f(o.x + o.w / 2)}" y="${f(o.y + o.h / 2)}" font-size="${f(px(12))}" font-weight="600" fill="${t.ink}" text-anchor="middle" dominant-baseline="central">${esc(shown)}</text>`;
    }

    // height chip, bottom-right; clear of the label band when that sits on the bottom or right
    if (chip) {
    const cw = px(opts.tooTall ? 36 : 26), ch = px(15), m = px(5);
    const lift = lb && edge === "front" ? lb.h : 0, shift = lb && edge === "right" ? lb.w : 0;
    const cx = o.x + o.w - cw - m - shift, cy = o.y + o.h - ch - m - lift;
    const label = `${opts.tooTall ? "⚠ " : ""}${Math.floor(hMm)}`; // K-21: 63 / 95, not 63.5 / 95.5
    s += `<rect x="${f(cx)}" y="${f(cy)}" width="${f(cw)}" height="${f(ch)}" rx="${f(ch / 2)}" fill="${opts.tooTall ? RED : "#fff"}" fill-opacity="${opts.tooTall ? 1 : 0.85}" stroke="${opts.tooTall ? RED : t.bd}" stroke-width="${f(px(1))}"/>`;
    s += `<text x="${f(cx + cw / 2)}" y="${f(cy + ch / 2)}" font-size="${f(px(10))}" font-weight="600" fill="${opts.tooTall ? "#fff" : "#18202E"}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`;
    }
  }
  if (opts.selected) s += selectionSvg(rect, sc);
  return s + `</g>`;
}

/**
 * Drag ghost: the bin outline dashed 6/4 px, 2 px wide. Valid = green on a light green fill, with the
 * base rings it will sit on drawn green. Blocked = red with a red hatch and no rings.
 */
export function ghostSvg(spec: Pick<BinSpec, "footprintX" | "footprintY">, rect: MmRect, rot: Rot, valid: boolean, pxPerMm = 1.6, baseRings?: readonly [readonly number[], readonly number[]]): string {
  const px = (n: number) => n / pxPerMm, o = outlineOf(rect);
  const d = chamferPath(o.x, o.y, o.w, o.h), color = valid ? GREEN : RED;
  let s = `<g class="bin-ghost ${valid ? "valid" : "blocked"}">`;
  s += `<path d="${d}" fill="${valid ? GREEN_FILL : RED_FILL}" fill-opacity="0.75" stroke="${color}" stroke-width="${f(px(2))}" stroke-dasharray="${f(px(6))} ${f(px(4))}"/>`;
  const id = `ghost-${Math.round(rect.x * 10)}-${Math.round(rect.y * 10)}`;
  if (valid) { // K-22: thin, faint rings, clipped to the ghost so they stay off the walls and the neighbors
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" opacity="0.4">`;
    for (const r of baseRings ? ringsFromPlan(baseRings, spec, rot) : landingRings(spec, rot)) s += ringEl(rect.x + r.x, rect.y + r.y, GREEN, px(1.5));
    s += `</g>`;
  } else {
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${hatch(o.x, o.y, o.w, o.h, RED, 0.45, px(1.5))}</g>`;
  }
  return s + `</g>`;
}

/** Selection: the outline grown 1.6 mm, 2.5 px blue. (T206: the square corner marks are gone; the Plan draws round grips.) */
export function selectionSvg(rect: MmRect, pxPerMm: number): string {
  const px = (n: number) => n / pxPerMm, o = outlineOf(rect), g = 1.6;
  const x = o.x - g, y = o.y - g, w = o.w + 2 * g, h = o.h + 2 * g;
  // T224: a light ring under the outline (--sel-halo, then --sel), so it shows on a light bin and on the dark case.
  const d = chamferPath(x, y, w, h, CHAMFER_MM + g * 0.4);
  return `<g class="bin-selection"><path class="sel-halo" d="${d}" style="fill:none;stroke:var(--sel-halo)" stroke-width="${f(px(6.5))}"/><path d="${d}" style="fill:none;stroke:var(--sel)" stroke-width="${f(px(2.5))}"/></g>`;
}
