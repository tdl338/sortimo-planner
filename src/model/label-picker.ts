// Divider-label picker (WS-07): the plan of a bin's compartments and the edits to the
// "col,row,face; ..." code. What fits is never decided here: every answer comes from the generator itself (T218:
// its PLAN for the placed holders, its PROBE for the free faces; see plan.ts). planOf below is drawing geometry only
// (cavity and divider centers, the drag copy kept under the golden fixtures).
import { placeKey } from "./labels.ts";
import { BIN_FLOOR_MM, dividerCenters, geometry, withDefaults, type BinSpec } from "./bin.ts";
import type { Holder } from "./holders.ts";
import { entryKeys, holdersOf, type PlanAnswer } from "./plan.ts";

export type Face = "left" | "right" | "front" | "back";
/** Every side of a compartment takes a holder: a divider or an outer wall (T184). */
export const FACES: readonly Face[] = ["left", "right", "front", "back"];

export interface Cell { i: number; j: number; x0: number; x1: number; y0: number; y1: number }
export interface Plan {
  nx: number; ny: number;
  /** Cavity size in mm (x across, y front to back). */
  w: number; h: number;
  /** Compartments, column i from the left, row j from the FRONT (the handle side); y grows toward the back. */
  cells: Cell[];
  /** Divider bars, centred at the origin like the cells. */
  dividers: { x0: number; x1: number; y0: number; y1: number }[];
}

/** Top view of the compartments, in mm, from zonesX / zonesY (the same weights the generator uses). */
export function planOf(spec: BinSpec): Plan {
  const s = withDefaults(spec);
  const g = geometry(s), [w, h] = g.cavityAt(BIN_FLOOR_MM), WALL_MM = g.divider; // divider thickness, as in the generator
  const dx = dividerCenters(s.zonesX, w, WALL_MM), dy = dividerCenters(s.zonesY, h, WALL_MM);
  const nx = dx.length + 1, ny = dy.length + 1;
  const edge = (d: number[], k: number, size: number, hi: boolean) => (hi ? (k === d.length ? size / 2 : d[k]! - WALL_MM / 2) : k === 0 ? -size / 2 : d[k - 1]! + WALL_MM / 2);
  const cells: Cell[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++)
      cells.push({ i, j, x0: edge(dx, i, w, false), x1: edge(dx, i, w, true), y0: edge(dy, j, h, false), y1: edge(dy, j, h, true) });
  const dividers = [
    ...dx.map((d) => ({ x0: d - WALL_MM / 2, x1: d + WALL_MM / 2, y0: -h / 2, y1: h / 2 })),
    ...dy.map((d) => ({ x0: -w / 2, x1: w / 2, y0: d - WALL_MM / 2, y1: d + WALL_MM / 2 })),
  ];
  return { nx, ny, w, h, cells, dividers };
}

export const faceKey = (i: number, j: number, f: string) => `${i},${j},${f}`;

// The generator reads the text as entries separated by ";" and keeps an entry when it has three
// comma parts or any text (_parse_divider_labels). checkDividerLabels returns one result per kept entry, in order.
const kept = (text: string) => text.split(";").filter((t) => t.split(",").length === 3 || t.trim().length > 0);
/** Normal form of a well-formed token ("0, 1 ,right" -> "0,1,right"); the trimmed text otherwise. */
const tokenKey = (t: string) => {
  const p = t.split(",").map((x) => x.trim());
  return p.length === 3 && /^[+-]?\d+$/.test(p[0]!) && /^[+-]?\d+$/.test(p[1]!) ? faceKey(Number(p[0]), Number(p[1]), p[2]) : t.trim();
};
const join = (tokens: string[]) => tokens.map((t) => t.trim()).filter(Boolean).join("; ");

/** Add the face, or remove it when it is there. Entries the picker doesn't draw stay as typed. */
export function toggleFace(text: string, i: number, j: number, f: Face): string {
  const k = faceKey(i, j, f), tokens = kept(text);
  const rest = tokens.filter((t) => tokenKey(t) !== k);
  return join(rest.length < tokens.length ? rest : [...tokens, k]);
}

/** Drop the n-th entry (the one checkDividerLabels reports as result n). */
export function removeEntry(text: string, n: number): string {
  return join(kept(text).filter((_, k) => k !== n));
}

export interface FaceStatus {
  placed: boolean;
  /** A holder fits (or is placed and fine). */
  ok: boolean;
  reason: string;
  cardLength?: number;
  /** A placed or fitting holder's center, as the generator puts it (mm, bin center origin, y toward the back). */
  x?: number;
  y?: number;
  /** T218: the generator has not answered for this face yet (ok is false meanwhile; show "checking"). */
  checking?: boolean;
}
/** One divider label entry, as the generator placed it or refused it; `checking` while its answer is not in. */
export type EntryResult = Holder & { checking?: boolean };

/**
 * Per face: is a holder there, and does a card fit? From the generator's answer for this bin with probes
 * (plan-client probeFor): placed faces from its PLAN, free faces from its PROBE (each checked with that face added
 * after the entries, so the corner rule shows as it will be built). While the answer is not in, every face and entry
 * is `checking`; a bin the generator refused gives every face its reason.
 */
export function faceStatuses(spec: BinSpec, plan: Pick<Plan, "nx" | "ny">, answer: PlanAnswer | undefined): { results: EntryResult[]; faces: Map<string, FaceStatus>; checking: boolean } {
  const s = withDefaults(spec);
  const refused = answer?.error !== undefined ? `the generator refused this bin: ${answer.error}` : "";
  const results: EntryResult[] = answer?.plan ? holdersOf(s, answer.plan)
    : entryKeys(s).map((entry) => (refused ? { entry, ok: false, reason: refused } : { entry, ok: false, reason: "", checking: true }));
  const placed = new Map<string, EntryResult>();
  for (const r of results) if (!placed.has(r.entry)) placed.set(r.entry, r);
  // T248: a list bin's placed compartment labels come from its label rows; its free places come from the label probes
  // (the Add label dialog), so a free face here never makes the whole set "checking".
  if (s.labels !== undefined) {
    const rows: EntryResult[] = s.labels.flatMap((e, k) => {
      if (e.col === undefined) return [];
      const r = answer?.plan?.labels[k], entry = placeKey(e);
      return [r ? { entry, ok: r.ok, reason: r.reason, cardLength: r.size || undefined, x: r.x, y: r.y }
        : refused ? { entry, ok: false, reason: refused } : { entry, ok: false, reason: "", checking: true }];
    });
    const at = new Map<string, FaceStatus>([...rows].reverse().map((p) => [p.entry, { placed: true, ok: p.ok, reason: p.reason, cardLength: p.cardLength, x: p.x, y: p.y, ...(p.checking ? { checking: true } : {}) }]));
    // Every face keeps a status (callers index them all); a free one is unknown here.
    for (let j = 0; j < plan.ny; j++) for (let i = 0; i < plan.nx; i++) for (const f of FACES)
      if (!at.has(faceKey(i, j, f))) at.set(faceKey(i, j, f), { placed: false, ok: false, reason: "", checking: true });
    return { results: rows, faces: at, checking: !answer };
  }
  const probes = answer?.probes;
  const faces = new Map<string, FaceStatus>();
  let checking = !answer;
  for (let j = 0; j < plan.ny; j++)
    for (let i = 0; i < plan.nx; i++)
      for (const f of FACES) {
        const k = faceKey(i, j, f), p = placed.get(k);
        if (p) { faces.set(k, { placed: true, ok: p.ok, reason: p.reason, cardLength: p.cardLength, x: p.x, y: p.y, ...(p.checking ? { checking: true } : {}) }); continue; }
        const pr = probes?.get(k);
        if (pr) faces.set(k, { placed: false, ok: pr.ok, reason: pr.reason, cardLength: pr.cardLength });
        else if (refused) faces.set(k, { placed: false, ok: false, reason: refused });
        else { faces.set(k, { placed: false, ok: false, reason: "", checking: true }); checking = true; }
      }
  return { results, faces, checking };
}
