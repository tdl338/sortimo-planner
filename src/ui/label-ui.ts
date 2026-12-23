// A65 (T248): what the Labels view and the Add label dialog share: places (a whole outer side or one compartment
// face), who has a place, each place's state and short reason, and the whole-side bar. No fit rule lives here: a
// verdict is always a row of the generator's PLAN or probes. The one rule of the UI's own is the spec's occupancy
// (A65 s2): a side with a label on one of its faces refuses the whole-side bar, which the generator would not.
import { EDGE_LABEL, heightMm, withDefaults, type BinSpec, type Edge } from "../model/bin.ts";
import { applyLabel, placeName } from "../model/label-draft.ts";
import { placeKey } from "../model/labels.ts";
import { FACES, planOf, type Face } from "../model/label-picker.ts";
import type { Answers, LabelEntry, LabelKind, LabelRow, ScadValue } from "../model/plan.ts";
import { uiWords } from "./label-picker.ts";

export const SIDES: readonly Edge[] = ["back", "front", "left", "right"];
export const KINDS: { kind: LabelKind; name: string }[] = [
  { kind: "shelf", name: "Shelf" }, { kind: "slot", name: "Horizontal slot" },
  { kind: "vslot", name: "Vertical slot" }, { kind: "cullenect", name: "Cullenect" },
];
export const kindName = (k: LabelKind) => KINDS.find((x) => x.kind === k)?.name ?? k;
export const pictureOf = (k: LabelKind) => `${import.meta.env.BASE_URL}label-types/${k}.svg`;
export const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export interface Place { face: Edge; col?: number; row?: number }
export const isSide = (p: Place) => p.col === undefined;
export const entryAt = (p: Place, kind: LabelKind, text = ""): LabelEntry =>
  ({ ...(isSide(p) ? {} : { col: p.col!, row: p.row! }), face: p.face, kind, ...(text.trim() ? { text } : {}) });
/** "back" or "col,row,face" (placeKey of the model), back to a place. */
export function placeOfKey(key: string): Place {
  const p = key.split(",");
  return p.length === 3 ? { col: Number(p[0]), row: Number(p[1]), face: p[2] as Face } : { face: key as Edge };
}

type Grid = { nx: number; ny: number };
/** Whether a compartment face is on the outer wall of that name. */
export const isOuterFace = (g: Grid, p: Place) =>
  (p.face === "left" && p.col === 0) || (p.face === "right" && p.col === g.nx - 1) || (p.face === "front" && p.row === 0) || (p.face === "back" && p.row === g.ny - 1);
/** Every compartment face of the bin. */
export const facePlaces = (spec: BinSpec): Place[] => planOf(spec).cells.flatMap((c) => FACES.map((f) => ({ col: c.i, row: c.j, face: f })));

/** "Whole hinge side" / "Left column, hinge row · right divider". */
export const placeLabel = (spec: BinSpec, p: Place) =>
  isSide(p) ? `Whole ${EDGE_LABEL[p.face]} side` : placeName(spec, { i: p.col!, j: p.row!, f: p.face });
/** The entry's place exists on this bin (a stale one is listed, not drawn). */
export const onBin = (spec: BinSpec, p: Place) => { const g = planOf(spec); return isSide(p) || (p.col! < g.nx && p.row! < g.ny); };

export type State = "free" | "held" | "bad" | "checking";
export interface PlaceState {
  state: State;
  /** bad: the short reason; checking: nothing. */
  reason: string;
  code: string;
  /** held: the index (in the list) of the label that has it. */
  index?: number;
}

/**
 * Who has this place: the entry on it, or for a face on an outer wall the whole-side label of that wall. A side with
 * a label on one of its faces is refused (A65 s2). `skip`: the entry being edited.
 */
export function occupied(spec: BinSpec, list: readonly LabelEntry[], p: Place, skip: number | null = null): PlaceState | null {
  const g = planOf(spec), key = placeKey(entryAt(p, "shelf"));
  const at = (k: number) => k !== skip;
  let n = list.findIndex((e, k) => at(k) && placeKey(e) === key);
  if (n < 0 && !isSide(p) && isOuterFace(g, p)) n = list.findIndex((e, k) => at(k) && e.col === undefined && e.face === p.face);
  if (n >= 0) return { state: "held", reason: "", code: "", index: n };
  if (isSide(p)) {
    const inner = list.find((e, k) => at(k) && e.col !== undefined && e.face === p.face && isOuterFace(g, e));
    if (inner) return { state: "bad", code: "face_taken", reason: `A label is already on this side: ${placeLabel(spec, inner)}` };
  }
  return null;
}

/** The generator's row as a short phrase; numbers come from its text, a code it did not list shows in full. */
export function shortWhy(row: Pick<LabelRow, "code" | "reason">, p: Place, kind: LabelKind): string {
  const { code, reason } = row;
  const needs = () => /(?:needs|label_height >=) (?:a )?([\d.]+)/.exec(reason)?.[1];
  switch (code) {
    case "face_taken": return "A label is already on this side";
    case "notch": return "A vertical slot is behind this divider";
    case "too_low": { const n = needs(); return n ? `Too low: needs ${n} mm` : uiWords(reason); }
    case "span": {
      const m = /has ([\d.]+) mm clear;.*needs ([\d.]+) mm/.exec(reason);
      if (!m) return uiWords(reason);
      return kind === "cullenect" ? `No Cullenect label fits: ${m[1]} mm clear, needs ${m[2]}`
        : kind === "shelf" ? `Too narrow for a shelf: ${m[1]} mm, needs ${m[2]}` : `Too narrow for a card: ${m[1]} mm, needs ${m[2]}`;
    }
    case "depth": return "The shelf would cover this compartment";
    case "card_depth": { const n = needs(); return n ? `Label height too low for this card depth: needs ${n} mm` : uiWords(reason); }
    case "side_card": return kind === "cullenect" ? "No Cullenect label fits this side" : "No card fits this side";
    case "no_compartment": return "No such compartment";
    case "bad_kind": case "unreadable": return "Can't read this label";
    case "scoop": return "A finger scoop is in the way";
    default: return cap(uiWords(reason).replace(/\[\d+, \d+\]/g, "").replace(/\s+/g, " ").trim()) || (isSide(p) ? "This side takes no label" : "This face takes no label");
  }
}

/** A probe row's entry, [face, kind] or [col, row, face, kind], as "place|kind". */
const probeId = (e: ScadValue) => (Array.isArray(e) ? `${e.slice(0, -1).join(",")}|${e[e.length - 1]}` : "");
const idOf = (p: Place, kind: LabelKind) => `${placeKey(entryAt(p, kind))}|${kind}`;

export type Shared = Partial<Pick<BinSpec, "labelHeight" | "cardDepth" | "cardThickness" | "labelTextFacing" | "textSize" | "cullenectWidth">>;

/**
 * The state of each free place for each kind, from the probes of the bin without the edited entry (with the dialog's
 * changed shared fields). A whole side that needs a taller bin is asked of the PLAN of the raised draft instead.
 */
export function placeStates(spec: BinSpec, list: readonly LabelEntry[], skip: number | null, fields: Shared, ans: Answers) {
  const base: BinSpec = { ...spec, ...fields, labels: list.filter((_, k) => k !== skip) };
  const got = ans.labels(base);
  const rows = new Map((got?.plan?.labelProbes ?? []).map((r) => [probeId(r.entry), r]));
  return (p: Place, kind: LabelKind): PlaceState => {
    const taken = occupied(spec, list, p, skip);
    if (taken) return taken;
    if (got?.error !== undefined) return { state: "bad", code: "", reason: uiWords(`The generator refused this bin: ${got.error}`) };
    const r = rows.get(idOf(p, kind));
    if (!r) return { state: "checking", reason: "", code: "" };
    if (r.ok) return { state: "free", reason: "", code: "" };
    if (isSide(p) && r.minTotalHeight > heightMm(withDefaults(spec).height)) {
      const a = ans.plan(applyLabel(base, { entry: entryAt(p, kind) }, null));
      if (!a) return { state: "checking", reason: "", code: "" };
      const own = a.plan?.labels.find((x) => probeId(x.entry) === idOf(p, kind));
      if (own) return own.ok ? { state: "free", reason: "", code: "" } : { state: "bad", code: own.code, reason: shortWhy(own, p, kind) };
    }
    return { state: "bad", code: r.code, reason: shortWhy(r, p, kind) };
  };
}

/** The whole-side bar: a button outside the plan, "WHOLE HINGE SIDE", or only "HINGE" where the side is short (CSS). */
export function barHtml(side: Edge, cls: string, attrs = ""): string {
  const short = EDGE_LABEL[side].toUpperCase();
  return `<button type="button" class="lb-bar ${cls}" data-side="${side}" ${attrs}><span class="lb-long">WHOLE ${short} SIDE</span><span class="lb-short">${short}</span></button>`;
}
