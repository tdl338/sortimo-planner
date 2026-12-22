// T113: the Workshop sketch draws the generator's real shapes, built with CSG (three-bvh-csg, MIT):
// - the label shelf as the generator's printable wedge (top 1 mm under the rim, underside at 45 degrees down
//   to the wall), clipped to the outer wall so it never pokes through the 7 mm corner chamfers;
// - the slot style's card frame (shelf dropped by the frame, a pocket open to the cavity, a window with 1.2 mm lips);
// - the base: the floor with the grid rings and arms (2.5 mm deep) and the magnet recesses (2 mm) cut into it.
// Numbers and placement follow lib/sortimo_bin.scad and lib/native.scad (generator c500814); see
// spikes/scad/shape_review/T113-notes.md. The generator's bin is centered on the origin; the sketch's origin is
// its front-left corner, so everything here is built centered and moved by (w / 2, d / 2).
import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Brush, Evaluator, INTERSECTION, SUBTRACTION } from "three-bvh-csg";
import { geometry, withDefaults, type BinSpec, type Geometry } from "../model/bin.ts";
import { binShape, type BinShape } from "./bin-preview-shape.ts";

// lib/dimensions.scad
const SPACING = 52, TAPER = 2.5, TOP = 49.25 + TAPER, FLOOR = 4; // the wall is g.wall (T138)
const RING = 24, RING_R = 5.5, GROOVE = 2.25, CUT_DEPTH = 2.5, RING_FN = 72;
const MAG_D1 = 28, MAG_D2 = 26, MAG_H = 2, CARD_LIP = 1.2;

export interface BinParts {
  /** Floor slab with the base grid and magnet recesses cut in (no edge lines: CSG output has T-junctions). */
  floor: THREE.BufferGeometry;
  /** The label shelf wedge, clipped to the outer wall; null without a label. */
  shelf: THREE.BufferGeometry | null;
  /** Slot style: the card frame (pocket and window cut), clipped to the outer wall. */
  frame: THREE.BufferGeometry | null;
  /** Slot style: the card, in its pocket. */
  card: THREE.BufferGeometry | null;
}

const evaluator = new Evaluator();
evaluator.attributes = ["position", "normal"];
evaluator.useGroups = false;

const strip = (g: THREE.BufferGeometry) => {
  for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
  const n = g.index ? g.toNonIndexed() : g;
  if (n !== g) g.dispose();
  n.clearGroups();
  return n;
};
const brush = (g: THREE.BufferGeometry) => { const b = new Brush(strip(g)); b.updateMatrixWorld(); return b; };
const boxAt = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) =>
  new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const prism = (pts: [number, number][], z0: number, z1: number, holes: [number, number][][] = []) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, z0);
};
/** Rounded square of side s, corner radius r, centered (native.scad _rr_ring). */
const rrRing = (s: number, r: number, fn = RING_FN): [number, number][] => {
  const n = fn / 4, c = s / 2 - r, out: [number, number][] = [];
  [[-c, -c], [c, -c], [c, c], [-c, c]].forEach(([cx, cy], k) => {
    const a0 = Math.PI + (Math.PI / 2) * k;
    for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2) * (i / n); out.push([cx! + r * Math.cos(a), cy! + r * Math.sin(a)]); }
  });
  return out;
};
const chamfered = (w: number, d: number, c = 7): [number, number][] =>
  [[-w / 2 + c, -d / 2], [w / 2 - c, -d / 2], [w / 2, -d / 2 + c], [w / 2, d / 2 - c], [w / 2 - c, d / 2], [-w / 2 + c, d / 2], [-w / 2, d / 2 - c], [-w / 2, -d / 2 + c]];
const frac = (v: number) => v - Math.floor(v + 0.001);

/**
 * One base tile: a 52 x 52 slab of floor centered on a magnet spot, with the grid rings (centered on its corners),
 * their arms and the magnet recess cut in. The generator puts magnets at +frac * 26 and rings at -frac * 26, so
 * ring centers always sit halfway between magnet spots: the tiles repeat exactly. Cut once per magnets setting.
 */
const tiles = new Map<boolean, THREE.BufferGeometry>();
function baseTile(magnets: boolean): THREE.BufferGeometry {
  const hit = tiles.get(magnets);
  if (hit) return hit;
  const h = SPACING / 2, arm = SPACING - RING;
  const outer = rrRing(RING, RING_R), inner = rrRing(RING - 2 * GROOVE, Math.max(0, RING_R - GROOVE)).reverse();
  const rings: THREE.BufferGeometry[] = [], arms: THREE.BufferGeometry[] = [];
  for (const x of [-h, h]) for (const y of [-h, h]) {
    rings.push(prism(outer, -0.01, CUT_DEPTH, [inner]).translate(x, y, 0));
    for (const dd of [-5.5, 5.5]) {
      arms.push(boxAt(x + RING / 2 - 0.01, y + dd - GROOVE / 2, -0.01, x + RING / 2 + arm + 0.01, y + dd + GROOVE / 2, CUT_DEPTH));
      arms.push(boxAt(x + dd - GROOVE / 2, y + RING / 2 - 0.01, -0.01, x + dd + GROOVE / 2, y + RING / 2 + arm + 0.01, CUT_DEPTH));
    }
  }
  // Arms of the same direction never overlap; the two directions cross only outside the tile, so two sets.
  const armsX = arms.filter((_, i) => i % 2 === 0), armsY = arms.filter((_, i) => i % 2 === 1);
  const sets = [rings, armsX, armsY];
  if (magnets) sets.push([new THREE.CylinderGeometry(MAG_D2 / 2, MAG_D1 / 2, MAG_H + 0.01, 64).rotateX(Math.PI / 2).translate(0, 0, (MAG_H - 0.01) / 2)]);
  const cutters = sets.map((l) => mergeGeometries(l.map(strip)));
  const tile = subtractAll(brush(boxAt(-h, -h, 0, h, h, FLOOR)), cutters).geometry;
  cutters.forEach((c) => c.dispose());
  tiles.set(magnets, tile);
  return tile;
}

/** Subtract a list of cutters one at a time (overlapping cutters are fine). */
function subtractAll(base: Brush, cutters: THREE.BufferGeometry[]): Brush {
  let cur = base;
  for (const c of cutters) {
    const next = evaluator.evaluate(cur, brush(c), SUBTRACTION);
    if (cur !== base) cur.geometry.dispose();
    cur = next;
  }
  return cur;
}

let lastFloor: { key: string; floor: THREE.BufferGeometry } | null = null;

/** The floor slab with the base cut in, centered on the bin; w, d the sketch's outer size, outline its corners. */
function buildFloor(s: BinSpec, w: number, d: number, outline: [number, number][]) {
  // Floor and base: one cut tile per magnet spot; tiles that cross the outline are trimmed to it.
  const tile = baseTile(s.magnets);
  const mx = Math.ceil(s.footprintX), my = Math.ceil(s.footprintY);
  const px = (frac(s.footprintX) * SPACING) / 2, py = (frac(s.footprintY) * SPACING) / 2;
  const floorParts: THREE.BufferGeometry[] = [];
  const outlineB = brush(prism(outline, -1, FLOOR + 1));
  const inside = (x: number, y: number) => {
    // Fully inside the chamfered outline: inside the rectangle and on the inner side of all four chamfer lines.
    const h = SPACING / 2, X = w / 2, Y = d / 2;
    if (Math.abs(x) + h > X || Math.abs(y) + h > Y) return false;
    return Math.abs(x) + h + Math.abs(y) + h <= X + Y - 7;
  };
  // Tiles in the same column class (first, middle, last) and row class are trimmed the same way: trim each kind
  // once, in the tile's own coordinates, and copy it.
  const kinds = new Map<string, THREE.BufferGeometry | null>();
  const cls = (k: number, n: number) => (n === 1 ? "o" : k === 0 ? "a" : k === n - 1 ? "z" : "m");
  for (let i = 0; i < mx; i++) for (let j = 0; j < my; j++) {
    const x = px + (i - (mx - 1) / 2) * SPACING, y = py + (j - (my - 1) / 2) * SPACING;
    const key = inside(x, y) ? "in" : cls(i, mx) + cls(j, my);
    if (!kinds.has(key)) {
      let gm = tile.clone().translate(x, y, 0);
      if (key !== "in") { const b = brush(gm); gm = evaluator.evaluate(b, outlineB, INTERSECTION).geometry; b.geometry.dispose(); }
      if (gm.getAttribute("position").count === 0) kinds.set(key, null);
      else kinds.set(key, gm.translate(-x, -y, 0));
    }
    const k = kinds.get(key);
    if (!k) continue;
    floorParts.push(k.clone().translate(x, y, 0));
  }
  const floor = mergeGeometries(floorParts);
  floorParts.forEach((g) => g.dispose());
  for (const k of kinds.values()) k?.dispose();
  outlineB.geometry.dispose();
  return { floor };
}

/**
 * label_style "vslot": native.scad divider_card_holder on the label wall's inner face. A plate with the card pocket
 * (open at the top) and a window with 1.2 mm lips on the sides and bottom. Drawn upright: the generator tilts it a
 * few degrees to follow the wall's taper, and chamfers its underside.
 */
function vslotParts(s: BinSpec, g: Geometry, sh: BinShape, cx: number, cy: number) {
  const along = s.labelEdge === "back" || s.labelEdge === "front";
  const angle = { back: 0, left: 90, front: 180, right: 270 }[s.labelEdge] * (Math.PI / 180);
  const fpy = along ? s.footprintY : s.footprintX;
  const cardLen = Math.max(...[30, 20].filter((l) => l <= g.cardMax));
  const pk = s.cardThickness + 0.3, T = pk + 0.8, zp = g.body - 1 - s.cardDepth - 0.3, zt = g.body - 3;
  // The wall's inner face at the card's mid height, in the label's frame (label wall at +y).
  const wall = g.cavityAt(g.body - 1 - s.cardDepth / 2)[along ? 1 : 0] / 2;
  const half = cardLen / 2 + 0.3 + CARD_LIP;
  // The back of the plate ends a little inside the bin wall, so no face fights the wall's inner face for depth.
  const plate = brush(boxAt(-half, wall - T, zp - 1, half, Math.min(wall + 0.2, (TOP * fpy) / 2), zt));
  const cut = subtractAll(plate, [
    boxAt(-cardLen / 2 - 0.3, wall - pk, zp, cardLen / 2 + 0.3, wall, zt + 1),
    boxAt(-cardLen / 2 + CARD_LIP, wall - T - 1, zp + CARD_LIP, cardLen / 2 - CARD_LIP, wall - pk + 0.01, zt + 1),
  ]);
  const rot = new THREE.Matrix4().makeRotationZ(angle);
  const frame = cut.geometry.applyMatrix4(rot).translate(cx, cy, 0);
  const card = strip(boxAt(-cardLen / 2, wall - s.cardThickness - 0.05, zp, cardLen / 2, wall - 0.05, zp + s.cardDepth)).applyMatrix4(rot).translate(cx, cy, 0);
  return { frame, card };
}

export function binParts(input: Partial<BinSpec>): BinParts {
  const s = withDefaults(input);
  const sh = binShape(s);
  const g = geometry(s);
  const cx = sh.w / 2, cy = sh.d / 2;
  const outline = chamfered(sh.w, sh.d);

  // The floor depends only on the footprint and the magnets: keep the last one (about 130 ms for 8 x 6), hand out copies.
  const fkey = `${s.footprintX}x${s.footprintY}:${s.magnets}`;
  if (!lastFloor || lastFloor.key !== fkey) { lastFloor?.floor.dispose(); lastFloor = { key: fkey, ...buildFloor(s, sh.w, sh.d, outline) }; }
  const floor = lastFloor.floor.clone().translate(cx, cy, 0);

  let shelf: THREE.BufferGeometry | null = null, frame: THREE.BufferGeometry | null = null, card: THREE.BufferGeometry | null = null;
  if (s.label && g.vslot) {
    ({ frame, card } = vslotParts(s, g, sh, cx, cy));
  } else if (s.label) {
    const angle = { back: 0, left: 90, front: 180, right: 270 }[s.labelEdge] * (Math.PI / 180);
    const along = s.labelEdge === "back" || s.labelEdge === "front";
    const fpx = along ? s.footprintX : s.footprintY, fpy = along ? s.footprintY : s.footprintX;
    const L = TOP * fpx, wdt = s.labelHeight, back = (TOP * fpy) / 2 - g.wall, zt = g.shelfTop;
    // The wedge (BOSL2 prismoid, anchor TOP + BACK, shift [0, -w/2]): top face full width, back corners cut 7 mm;
    // its bottom is a line along the wall, w lower, w / 2 shorter at each end.
    const b = (L - 2 * g.wall - wdt) / 2;
    const pts = [
      [-L / 2, back - wdt, zt], [L / 2, back - wdt, zt], [L / 2, back - 7, zt], [L / 2 - 7, back, zt], [-L / 2 + 7, back, zt], [-L / 2, back - 7, zt],
      [-b, back - 0.1, zt - wdt], [b, back - 0.1, zt - wdt], [-b, back, zt - wdt], [b, back, zt - wdt],
    ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
    // The clip: the outer wall (in the shelf's frame: the outline turned back by the edge angle).
    const rot = new THREE.Matrix4().makeRotationZ(angle);
    // Clipped half a wall inside the outer face: the parts end inside the wall (touching its inner face) and never
    // show on the outside, where a face on the wall's own plane would fight it for depth.
    const k = g.wall / 2, clipOutline = chamfered(sh.w - 2 * k, sh.d - 2 * k, 7 - k * (Math.SQRT2 - 1));
    const clipGeo = prism(clipOutline, FLOOR, g.total + 1).applyMatrix4(new THREE.Matrix4().makeRotationZ(-angle));
    const clip = brush(clipGeo);
    const wedge = evaluator.evaluate(brush(new ConvexGeometry(pts)), clip, INTERSECTION);
    shelf = wedge.geometry.applyMatrix4(rot).translate(cx, cy, 0);
    if (g.slot) {
      // native.scad card_frame: the frame plate from the shelf's front edge to the outer face, the card pocket
      // (open to the cavity) and the window over the card, which leaves 1.2 mm lips.
      const cardLen = Math.max(...[30, 20].filter((l) => l <= g.cardMax));
      const yf = back - wdt, z0 = zt, t = g.drop, cd = s.cardDepth, ct = s.cardThickness;
      const plate = brush(boxAt(-L / 2, yf, z0, L / 2, (TOP * fpy) / 2, z0 + t));
      const cut = subtractAll(plate, [
        boxAt(-cardLen / 2 - 0.3, yf - 1, z0 - 0.01, cardLen / 2 + 0.3, yf + cd + 0.3, z0 + ct + 0.3),
        boxAt(-cardLen / 2 + CARD_LIP, yf - 1, z0 - 0.01, cardLen / 2 - CARD_LIP, yf + cd - CARD_LIP, z0 + t + 1),
      ]);
      const clipped = evaluator.evaluate(cut, clip, INTERSECTION);
      frame = clipped.geometry.applyMatrix4(rot).translate(cx, cy, 0);
      card = strip(boxAt(-cardLen / 2, yf + 0.15, z0 + 0.05, cardLen / 2, yf + cd + 0.15, z0 + 0.05 + ct)).applyMatrix4(rot).translate(cx, cy, 0);
    }
    clipGeo.dispose();
  }
  return { floor, shelf, frame, card };
}
