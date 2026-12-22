// BinSpec mirrors the customizer header of sortimo_bin_v1.3.scad on the
// generator branch pinned in vendor/sortimo. See docs/architecture.md §3.
import { CASES, CELL_MM, type CaseKind } from "./cases.ts";
import { dividerHolders, dividerTops, parseEntries, type Holder } from "./holders.ts";

export type Edge = "back" | "front" | "left" | "right";
/** What the person sees for an edge (planner-grid-spec: hinge / handle / left / right). Stored values stay back/front. */
export const EDGE_LABEL: Record<Edge, string> = { back: "hinge", front: "handle", left: "left", right: "right" };
export type Height = "H63" | "H95" | number; // number = custom mm
export type LabelStyle = "shelf" | "slot" | "vslot";
/** What the person sees for a label style. "slot" lies flat on the shelf; "vslot" stands the card on the label wall. */
export const LABEL_STYLE_NAME: Record<LabelStyle, string> = { shelf: "Shelf", slot: "Horizontal slot", vslot: "Vertical slot" };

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
  // Added with generator f706921 (T37). Every default equals the generator's own, so a spec
  // without them renders exactly as before and toDefines leaves them out.
  scoopFront: boolean;
  scoopBack: boolean;
  scoopLeft: boolean;
  scoopRight: boolean;
  scoopRadius: number;       // mm, 5..30
  stackingLip: boolean;
  lipHeight: number;         // mm, 1..4; counts inside the chosen height (Q31)
  labelStyle: LabelStyle;
  cardDepth: number;         // mm, 6..10
  cardThickness: number;     // mm, 0.3..1
  dividerLabels: string;     // "col,row,face; ..." as the generator parses it
  // T137/T138: the walls grow inward only (footprint and outside stay), dividers are D thick. 1.5 is v1.3's output.
  wallThickness: number;     // mm, 1..2.5, generator wall_thickness
  dividerThickness: number;  // mm, 0.8..2.5, generator divider_thickness
  // Label cards (I-14, I-15). App-only: the generator draws no text on a holder or slot (card_text is read only for
  // part = "card"), so none of these reach toDefines and the bin's STL does not depend on them.
  holderTexts: [face: string, text: string][]; // card text per divider holder, keyed "col,row,face", sorted by key; never mutate, replace
  cardText: string;          // card text of a holder that has none of its own
  cardTextSize: number;      // mm, 2..6
  cardsInExport: boolean;    // the cards this bin calls for are also in the Export queue
}

export const DEFAULT_BIN: BinSpec = {
  footprintX: 1, footprintY: 1, height: "H63",
  zonesX: "1", zonesY: "1", dividerHeight: 100,
  label: true, labelEdge: "back", labelTextFacing: "auto", labelHeight: 10,
  labelText: "", textSize: 8, magnets: true,
  scoopFront: false, scoopBack: false, scoopLeft: false, scoopRight: false, scoopRadius: 15,
  stackingLip: false, lipHeight: 2.5,
  labelStyle: "shelf", cardDepth: 8, cardThickness: 0.5, dividerLabels: "",
  holderTexts: [], cardText: "Label", cardTextSize: 4, cardsInExport: false,
  wallThickness: 1.5, dividerThickness: 1.5, // T138: last, the share link's field order (share-bin.ts SPEC_KEYS)
};

/** T137 ranges (generator Customizer): wall_thickness [1:0.1:2.5], divider_thickness [0.8:0.1:2.5]. */
export const WALL_RANGE = { min: 1, max: 2.5 } as const, DIVIDER_RANGE = { min: 0.8, max: 2.5 } as const;
/** A thickness as the controls keep it: inside the range, on 0.1 mm; the default when it can't be read. */
export const thicknessIn = (v: number, r: { min: number; max: number }, dflt = 1.5) =>
  Number.isFinite(v) ? Math.round(Math.min(r.max, Math.max(r.min, v)) * 10) / 10 : dflt;

export const PRESET_HEIGHT_MM = { H63: 63.5, H95: 95.5 } as const;
export const BIN_FLOOR_MM = 4; // lib/dimensions.scad bin_floor

export const heightMm = (h: Height): number => (typeof h === "number" ? h : PRESET_HEIGHT_MM[h]);

const SLOT_DROP_EXTRA_MM = 1.1; // sortimo_bin_v1.3.scad: card_thickness + 1.1 (0.3 pocket clearance + 0.8 top frame)

type HeightFields = Pick<BinSpec, "label" | "labelHeight"> & Partial<Pick<BinSpec, "labelStyle" | "cardDepth" | "cardThickness" | "stackingLip" | "lipHeight">>;

/**
 * Mirrors the entry's sortimo_min_height(label, label_height, slot drop) + lip_height; for "vslot" the label height
 * it takes is at least the card holder's (card depth + thickness + 2.4).
 * This is the total height (the lip counts inside the chosen height, Q31).
 */
export const minHeightMm = (s: HeightFields): number => {
  const d = DEFAULT_BIN;
  const style = s.labelStyle ?? d.labelStyle, thick = s.cardThickness ?? d.cardThickness;
  const drop = style === "slot" ? thick + SLOT_DROP_EXTRA_MM : 0;
  const lh = style === "vslot" ? Math.max(s.labelHeight, (s.cardDepth ?? d.cardDepth) + thick + 2.4) : s.labelHeight;
  return Math.max(15, s.label ? BIN_FLOOR_MM + 5 + lh + 1 + drop : 0) + (s.stackingLip ? (s.lipHeight ?? d.lipHeight) : 0);
};

const q = (s: string) => JSON.stringify(s);

/** A spec with every field present: missing ones (old saves, links) take the defaults. */
export const withDefaults = (s: Partial<BinSpec>): BinSpec => ({ ...DEFAULT_BIN, ...s });

/** Defines for fields added in T37, in this order, emitted only when they differ from the generator default. */
const EXTRA_DEFINES: [define: string, key: keyof BinSpec, quote?: true][] = [
  ["scoop_front", "scoopFront"], ["scoop_back", "scoopBack"], ["scoop_left", "scoopLeft"], ["scoop_right", "scoopRight"],
  ["scoop_radius", "scoopRadius"],
  ["stacking_lip", "stackingLip"], ["lip_height", "lipHeight"],
  ["label_style", "labelStyle", true], ["card_depth", "cardDepth"], ["card_thickness", "cardThickness"],
  ["divider_labels", "dividerLabels", true],
  ["wall_thickness", "wallThickness"], ["divider_thickness", "dividerThickness"],
];

/**
 * BinSpec -> OpenSCAD `-D name=value` arguments (each value one argv entry).
 * The first 13 (14 with a custom height) are always emitted, as before T37. The newer ones only when they
 * differ from the generator's defaults, so an old spec gives the same arguments.
 */
/** T228: a bin with no dividers hides the Divider height field, and the field then does nothing, except that the generator hangs
 * an outer-wall holder from the divider top (div_top). So with no dividers the height counts as 100%, in the defines and in the rules. */
export const dividerHeightOf = (s: BinSpec): number =>
  zoneRatios(s.zonesX).values.length > 1 || zoneRatios(s.zonesY).values.length > 1 ? s.dividerHeight : 100;

export function toDefines(spec: BinSpec): string[] {
  const s = withDefaults(spec);
  const h = s.height;
  const pairs: [string, string | number | boolean][] = [
    ["footprint_x", s.footprintX],
    ["footprint_y", s.footprintY],
    ["bin_height", h === "H63" ? 0 : h === "H95" ? 1 : 2],
    ...(typeof h === "number" ? [["custom_height", h] as [string, number]] : []),
    ["zone_ratios_x", q(s.zonesX)],
    ["zone_ratios_y", q(s.zonesY)],
    ["divider_height", dividerHeightOf(s)],
    ["label", s.label],
    ["label_edge", q(s.labelEdge)],
    ["label_text_facing", q(s.labelTextFacing)],
    ["label_height", s.labelHeight],
    ["label_text", q(s.labelText)],
    ["text_size", s.textSize],
    ["magnets", s.magnets],
    ...EXTRA_DEFINES.filter(([, k]) => s[k] !== DEFAULT_BIN[k]).map(([d, k, quote]) => [d, quote ? q(String(s[k])) : (s[k] as number | boolean)] as [string, string | number | boolean]),
  ];
  return pairs.flatMap(([k, v]) => ["-D", `${k}=${v}`]);
}

export const CARD_LENGTHS = [30, 20] as const; // Q30; the generator's card_lengths default
export type CardLength = (typeof CARD_LENGTHS)[number];

/**
 * Defines for `part = "card"`: the printable label card for the slots (G-15).
 * The card reads card_depth and card_thickness, so pass the bin's when they are not the defaults.
 */
export function cardDefines(text: string, length: CardLength, textSize: number, dims: Partial<Pick<BinSpec, "cardDepth" | "cardThickness">> = {}): string[] {
  const d = withDefaults(dims);
  const pairs: [string, string | number][] = [
    ["part", q("card")],
    ["card_text", q(text)],
    ["card_length", length],
    ["card_text_size", textSize],
    ...(d.cardDepth !== DEFAULT_BIN.cardDepth ? [["card_depth", d.cardDepth] as [string, number]] : []),
    ...(d.cardThickness !== DEFAULT_BIN.cardThickness ? [["card_thickness", d.cardThickness] as [string, number]] : []),
  ];
  return pairs.flatMap(([k, v]) => ["-D", `${k}=${v}`]);
}

export interface Issue { level: "block" | "warn"; code: string; message: string }

export interface CheckContext { caseKind?: CaseKind; bedX?: number; bedY?: number }

// ---- A port of the generator's own checks (lib/sortimo_bin.scad, lib/divider_layout.scad) ----
// Every block below stands for an assert or a WARNING there. The arithmetic keeps the generator's
// operand order so the edge cases (a card exactly at its limit) land on the same side.
const TAPER = 2.5, FLOOR = BIN_FLOOR_MM;
/** A grid unit's outer size at the rim, mm (dimensions.scad `top`). */
export const TOP = 51.75;
const OPPOSITE: Record<Edge, Edge> = { back: "front", front: "back", left: "right", right: "left" };
const EDGES: Edge[] = ["front", "back", "left", "right"];
const strip = (t: string) => t.replace(/^ +| +$/g, ""); // str_strip(t, " ") only strips spaces

/** BOSL2 parse_num for the shapes a zone ratio can take: "2", "1.5", "3/4", "1e1". NaN when it can't be read. */
function parseNum(t: string): number {
  const f = /^([+-]?\d+)\/(\d+)$/.exec(t);
  if (f) return Number(f[1]) / Number(f[2]);
  return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : NaN;
}

/** parse_zone_ratios: the numbers, and the tokens the generator would WARN about and replace by 1. */
export function zoneRatios(s: string): { values: number[]; bad: string[] } {
  if (strip(s).length === 0) return { values: [1], bad: [] };
  const toks = strip(s).replace(/:/g, ",").split(",").map(strip);
  const nums = toks.map(parseNum);
  return { values: nums.map((v) => (v > 0 ? v : 1)), bad: toks.filter((_, i) => !(nums[i]! > 0)) };
}

/** _divider_centers: divider positions along one axis of the cavity (weights are max(1, ratio), as in the generator). */
export function dividerCenters(zones: string, cavity: number, D = DEFAULT_BIN.dividerThickness): number[] {
  const w = zoneRatios(zones).values.map((r) => Math.max(1, r));
  if (w.length < 2) return [];
  const clear = cavity - (w.length - 1) * D, total = w.reduce((a, b) => a + b, 0);
  return w.slice(1).map((_, k) => -cavity / 2 + (clear * w.slice(0, k + 1).reduce((a, b) => a + b, 0)) / total + (k + 0.5) * D);
}

export interface Geometry {
  total: number;      // chosen height (lip included)
  body: number;       // the generator's `height`: total minus the lip
  cavityAt: (z: number) => [number, number];
  slot: boolean;      // a card frame is actually built
  vslot: boolean;     // the vertical card holder is built (label_style vslot and a card fits)
  cardMax: number;    // longest card the label edge could take
  drop: number;       // how far the shelf is lowered (0 unless the slot is built)
  labelRoom: number;  // what the label takes off a scoop's height cap on its edge (0 without a label)
  shelfDepth: number; // label shelf: how far it reaches in from the label wall (generator label_height; 0 without a label)
  shelfTop: number;   // label shelf: z of its top face, 1 mm under the rim (and lowered by drop for a slot); the generator's height - 1 - drop
  divTop: number;
  wall: number;       // wall_thickness (the wall grows inward)
  divider: number;    // divider_thickness
}

export function geometry(s: BinSpec): Geometry {
  const total = Math.max(heightMm(s.height), minHeightMm(s));
  const W = s.wallThickness ?? DEFAULT_BIN.wallThickness, WALLS = 2 * W; // old specs may lack the T138 fields
  const body = s.stackingLip ? total - s.lipHeight : total;
  const along = s.labelEdge === "back" || s.labelEdge === "front" ? s.footprintX : s.footprintY;
  // vslot: the card must clear the corner chamfers at the pocket floor, 1 mm + card depth + 0.3 under the body top.
  const vzp = body - 1 - s.cardDepth - 0.3;
  const cardMax = s.labelStyle === "vslot"
    ? Math.floor(TOP * along - TAPER - WALLS + (TAPER * (vzp - FLOOR)) / (body - FLOOR) - 14 - 0.6)
    : Math.floor(TOP * along - WALLS - 16);
  const fits = s.label && CARD_LENGTHS.some((l) => l <= cardMax);
  const slot = fits && s.labelStyle === "slot", vslot = fits && s.labelStyle === "vslot";
  const drop = slot ? s.cardThickness + 0.3 + 0.8 : 0;
  return {
    total, body, cardMax, slot, vslot, wall: W, divider: s.dividerThickness ?? DEFAULT_BIN.dividerThickness,
    drop,
    labelRoom: s.label ? (vslot ? s.cardDepth + s.cardThickness + 3.4 : s.labelHeight + 1 + drop) : 0,
    shelfDepth: s.label ? s.labelHeight : 0,
    shelfTop: body - 1 - drop,
    divTop: s.label ? Math.min((body * dividerHeightOf(s)) / 100, body - 1) : (body * dividerHeightOf(s)) / 100,
    cavityAt: (z) => [
      TOP * s.footprintX - TAPER - WALLS + (TAPER * (z - FLOOR)) / (body - FLOOR),
      TOP * s.footprintY - TAPER - WALLS + (TAPER * (z - FLOOR)) / (body - FLOOR),
    ],
  };
}

/** One divider label entry as the generator handles it (holders.ts): ok with the holder's place, or skipped with the reason. */
export type DividerLabelResult = Holder;

const r1 = (x: number) => Math.round(x * 10) / 10;

/**
 * _divider_holders: what the generator does with each divider label entry. An entry it skips
 * (it only WARNs and renders the bin without that holder) comes back with ok = false and the reason.
 */
export function checkDividerLabels(spec: BinSpec): DividerLabelResult[] {
  const s = withDefaults(spec);
  const g = geometry(s);
  const scoops = EDGES.filter((e) => ({ front: s.scoopFront, back: s.scoopBack, left: s.scoopLeft, right: s.scoopRight })[e]);
  const fp: [number, number] = [s.footprintX, s.footprintY];
  const tops = dividerTops({ footprint: fp, zonesX: s.zonesX, zonesY: s.zonesY, height: g.body, divTop: g.divTop,
    label: s.label, labelEdge: s.labelEdge, labelH: s.labelHeight, drop: g.drop,
    vslot: g.vslot, wt: g.wall, dt: g.divider });
  return dividerHolders({
    footprint: fp, zonesX: s.zonesX, zonesY: s.zonesY, height: g.body, divTop: g.divTop, wallTop: s.label ? g.body - 1 : g.body, // T230
    lens: [...CARD_LENGTHS].sort((a, b) => b - a), cardDepth: s.cardDepth, cardThickness: s.cardThickness,
    labelEdge: s.label ? s.labelEdge : "", labelH: s.labelHeight, scoops, scoopR: s.scoopRadius, lip: s.stackingLip, tops,
    vslot: g.vslot, wt: g.wall, dt: g.divider,
  }, parseEntries(s.dividerLabels));
}

/** Checks the generator can't do (it doesn't know the case or the printer), plus its own asserts and WARNINGs. */
/** Largest bin is 8 x 6 cells (G-05): the short side may be at most 6. */
export const MAX_SHORT_CELLS = 6;

/**
 * T217: `fromGenerator` = the generator's own verdicts for this spec (plan.ts planIssues on its PLAN: min height, card
 * fit, scoop room, divider labels). Given, the copies of those rules below are not used; only the app's rules (case,
 * printer, footprint) and the form checks for the generator's asserts (thickness ranges, text facing, card depth) run here.
 */
export function checkBin(spec: BinSpec, ctx: CheckContext = {}, fromGenerator?: Issue[]): Issue[] {
  const s = withDefaults(spec);
  const out: Issue[] = [];
  const half = (n: number) => Number.isInteger(n * 2);
  for (const [axis, v] of [["X", s.footprintX], ["Y", s.footprintY]] as const) {
    if (!(v >= 0.5 && v <= 8 && half(v)))
      out.push({ level: "block", code: "footprint", message: `Footprint ${axis} must be 0.5 to 8 in 0.5 steps (got ${v}).` });
  }
  if (Math.min(s.footprintX, s.footprintY) > MAX_SHORT_CELLS)
    out.push({ level: "block", code: "footprint-cap", message: `Footprint ${s.footprintX} x ${s.footprintY} is too big: one side must be ${MAX_SHORT_CELLS} cells or less; the largest bin is 8 x 6.` });
  const hmm = heightMm(s.height);
  const min = Math.round(minHeightMm(s) * 1e6) / 1e6; // 23.2, not 23.200000000000003: a typed height at the minimum passes
  if (!fromGenerator && hmm < min)
    out.push({ level: "block", code: "min-height", message: `Height ${hmm} mm is below the minimum ${min} mm for this floor${s.label ? ", label" : ""}${s.label && s.labelStyle !== "shelf" ? `, ${LABEL_STYLE_NAME[s.labelStyle].toLowerCase()}` : ""}${s.stackingLip ? " and stacking lip" : ""}.` });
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
  return fromGenerator ? out.concat(checkGenerator(s, true), fromGenerator) : out.concat(checkGenerator(s));
}

/** formOnly: just the generator's asserts (its run stops on them, so there is no PLAN to ask) and the zone text warning. */
function checkGenerator(s: BinSpec, formOnly = false): Issue[] {
  const out: Issue[] = [];
  const block = (code: string, message: string) => out.push({ level: "block", code, message });
  const g = geometry(s);
  const edgeName = s.labelEdge;

  // T137 Customizer ranges (a link or an old save could carry anything)
  if (!(g.wall >= WALL_RANGE.min && g.wall <= WALL_RANGE.max))
    block("wall-thickness", `Wall thickness must be ${WALL_RANGE.min} to ${WALL_RANGE.max} mm (now ${g.wall} mm).`);
  if (!(g.divider >= DIVIDER_RANGE.min && g.divider <= DIVIDER_RANGE.max))
    block("divider-thickness", `Divider thickness must be ${DIVIDER_RANGE.min} to ${DIVIDER_RANGE.max} mm (now ${g.divider} mm).`);

  // assert: label_text_facing must be auto, the label's edge or the side across from it
  if (s.labelTextFacing !== "auto" && s.labelTextFacing !== edgeName && s.labelTextFacing !== OPPOSITE[edgeName])
    block("text-facing", `Label text can't face the ${EDGE_LABEL[s.labelTextFacing]} side on a ${EDGE_LABEL[edgeName]} label: choose auto, ${EDGE_LABEL[edgeName]} or ${EDGE_LABEL[OPPOSITE[edgeName]]}.`);

  // label_style slot and vslot: WARNING "no label card fits the edge" (the generator falls back to the shelf);
  // slot only: assert on card depth
  if (s.label && s.labelStyle !== "shelf") {
    if (!g.slot && !g.vslot) {
      if (!formOnly) block("slot-no-fit", `No label card fits the ${EDGE_LABEL[edgeName]} edge: it leaves ${g.cardMax} mm and the shortest card is ${Math.min(...CARD_LENGTHS)} mm. Put the label on a longer edge or use the shelf style.`);
    } else if (g.slot && !(s.cardDepth + 0.3 + 1 <= s.labelHeight))
      block("card-depth", `A ${s.cardDepth} mm deep card needs a label height of at least ${r1(s.cardDepth + 1.3)} mm (now ${s.labelHeight} mm).`);
  }

  // scoops: WARNING "no room for a scoop" when the radius, capped by the height, falls under 3 mm
  for (const e of formOnly ? [] : EDGES) {
    if (!({ front: s.scoopFront, back: s.scoopBack, left: s.scoopLeft, right: s.scoopRight })[e]) continue;
    const r = Math.min(s.scoopRadius, g.body - FLOOR - 2 - (e === edgeName ? g.labelRoom : 0));
    if (!(r >= 3))
      block("scoop-room", `No room for a scoop on the ${EDGE_LABEL[e as Edge]} wall: at this height its radius would be ${r1(r)} mm (3 mm is the least). Make the bin taller${s.label && e === edgeName ? ", move the label" : ""} or drop that scoop.`);
  }

  // divider labels: each entry the generator would skip with a WARNING
  for (const r of formOnly ? [] : checkDividerLabels(s))
    if (!r.ok) block("divider-label", `Divider label "${r.entry}" can't be placed: ${r.reason}.`);

  // Warnings that exist since v1.3 and still render: they stay warnings here so saved bins stay exportable.
  for (const [axis, text] of [["X", s.zonesX], ["Y", s.zonesY]] as const) {
    const { bad } = zoneRatios(text);
    if (bad.length) out.push({ level: "warn", code: "zones", message: `Zones ${axis}: ${bad.map((b) => `"${b}"`).join(", ")} ${bad.length > 1 ? "are" : "is"} not a positive number; the generator uses 1.` });
  }
  if (s.label && !formOnly) {
    const alongX = edgeName === "back" || edgeName === "front";
    const side = alongX ? 1 : 0;
    const sgn = edgeName === "back" || edgeName === "right" ? 1 : -1;
    const fpY = alongX ? s.footprintY : s.footprintX;
    const shelfY0 = (TOP * fpY) / 2 - g.wall;
    const c0 = g.cavityAt(FLOOR);
    const ds = dividerCenters(side === 1 ? s.zonesY : s.zonesX, c0[side]!, g.divider);
    if (ds.some((d) => sgn * d + g.divider / 2 > shelfY0 - s.labelHeight))
      out.push({ level: "warn", code: "divider-under-label", message: g.vslot
        ? `A divider stands in front of the ${edgeName} label card and can hide part of it; use fewer or smaller zones on that side.`
        : `A divider sits under the ${edgeName} label shelf and leaves a sliver zone; use fewer or smaller zones on that side.` });
  }
  return out;
}

// ---- Label cards a bin calls for (I-14, I-15) ----

export const holderTextOf = (s: Pick<BinSpec, "holderTexts">, key: string): string =>
  (Array.isArray(s.holderTexts) ? s.holderTexts : []).find((p) => p?.[0] === key)?.[1] ?? "";

/** The texts with `key` set to `text` (removed when blank), sorted by key so equal specs compare equal. */
export const withHolderText = (list: BinSpec["holderTexts"], key: string, text: string): BinSpec["holderTexts"] =>
  [...(Array.isArray(list) ? list : []).filter((p) => p[0] !== key), ...(text.trim() ? [[key, text] as [string, string]] : [])].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

/** The card a divider holder gets: its own text, else the bin's default card text. */
export const holderCardText = (s: BinSpec, key: string): string => holderTextOf(s, key).trim() || s.cardText.trim() || "Label";

export interface CardNeed { text: string; length: CardLength; size: number; count: number; source: "holder" | "slot" }

/**
 * The printed cards this bin needs: one per divider holder the generator builds (the longest card that fits,
 * as checkDividerLabels says), plus one for the label slot. Same text and length are one entry with a count.
 */
export function cardsOf(spec: BinSpec): CardNeed[] {
  const s = withDefaults(spec), out: CardNeed[] = [];
  const add = (text: string, length: CardLength, source: CardNeed["source"]) => {
    const hit = out.find((c) => c.text === text && c.length === length && c.source === source);
    if (hit) hit.count++; else out.push({ text, length, size: s.cardTextSize, count: 1, source });
  };
  const g = geometry(s);
  if (g.slot || g.vslot) add(s.labelText.trim() || s.cardText.trim() || "Label", ([...CARD_LENGTHS].sort((a, b) => b - a).find((l) => l <= g.cardMax) ?? 20) as CardLength, "slot");
  for (const r of checkDividerLabels(s)) if (r.ok && r.cardLength) add(holderCardText(s, r.entry), r.cardLength as CardLength, "holder");
  return out;
}
