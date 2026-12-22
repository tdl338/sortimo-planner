// The "Add label" dialog's model (A62, T229): a draft of one label (an edge label or a holder), applied to a copy of the bin,
// and what the model says about that copy. No fit rule lives here: edge styles ask checkBin / geometry, holders ask
// checkDividerLabels (through faceStatuses), exactly as the generator mirrors do.
import { CARD_LENGTHS, EDGE_LABEL, checkBin, checkDividerLabels, geometry, withDefaults, type BinSpec, type Edge, type LabelStyle } from "./bin.ts";
import { FACES, faceKey, planOf, type Face } from "./label-picker.ts";

export type LabelKind = LabelStyle | "divider" | "wall";
export const EDGE_KINDS: readonly LabelStyle[] = ["shelf", "slot", "vslot"];
export const isEdgeKind = (k: LabelKind): k is LabelStyle => k === "shelf" || k === "slot" || k === "vslot";

export interface Draft {
  kind: LabelKind;
  /** Edge kinds: the side. */
  side?: Edge;
  /** Holder kinds: the face. */
  at?: { i: number; j: number; f: Face };
  /** The edge label's text, or the holder's card text. Empty = the defaults. */
  text: string;
  /** Edge fields, one value per bin (label height, card depth and thickness, text facing, text size). */
  fields?: Partial<Pick<BinSpec, "labelHeight" | "cardDepth" | "cardThickness" | "labelTextFacing" | "textSize">>;
}
/** What the dialog edits: nothing (Add), the edge label, or one holder entry. */
export type Editing = { edge: true } | { entry: string } | null;

export interface Fit { ok: boolean; reason: string }
export interface Verdict extends Fit {
  /** Lines to show above the footer: a moved label, a message the draft introduces. */
  notes: string[];
  /** Other holders (as place names) the draft stops fitting. */
  breaks: string[];
}

const keyOf = (a: { i: number; j: number; f: Face }) => faceKey(a.i, a.j, a.f);
const sorted = (t: [string, string][]) => [...t].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
const entriesOf = (text: string) => text.split(";").map((t) => t.trim()).filter(Boolean);

/** A face is an outer wall's when no divider stands on that side of its compartment. */
export function faceKind(spec: BinSpec, a: { i: number; j: number; f: Face }): "divider" | "wall" {
  const { nx, ny } = planOf(spec);
  const outer = a.f === "left" ? a.i === 0 : a.f === "right" ? a.i === nx - 1 : a.f === "front" ? a.j === 0 : a.j === ny - 1;
  return outer ? "wall" : "divider";
}

/** The place in words: "Left column, middle row · right divider" (never the [col, row] pair). */
export function placeName(spec: BinSpec, a: { i: number; j: number; f: Face }): string {
  const { nx, ny } = planOf(spec);
  // The screen's words (cellName in ui/label-picker.ts): the first row is the handle row, the last the hinge row.
  const col = nx === 1 ? "" : a.i === 0 ? "Left" : a.i === nx - 1 ? "Right" : nx === 3 ? "Middle" : `Column ${a.i + 1}`;
  const row = ny === 1 ? "" : a.j === 0 ? "handle" : a.j === ny - 1 ? "hinge" : ny === 3 ? "middle" : `row ${a.j + 1}`;
  const rowName = row.startsWith("row ") ? row : row && `${row} row`;
  const colName = col.startsWith("Column ") ? col : col && `${col} column`;
  const where = [colName, colName ? rowName : rowName && `${rowName[0]!.toUpperCase()}${rowName.slice(1)}`].filter(Boolean).join(", ");
  const side = faceKind(spec, a) === "wall" ? `${EDGE_LABEL[a.f]} wall` : `${EDGE_LABEL[a.f]} divider`;
  return where ? `${where} · ${side}` : `${side[0]!.toUpperCase()}${side.slice(1)}`;
}

/** The bin with the draft applied. Editing a holder replaces its entry in place (so the list order stays) and moves its text. */
const OPPOSITE_EDGE = { back: "front", front: "back", left: "right", right: "left" } as const;
export function applyDraft(spec: BinSpec, d: Draft, editing: Editing = null): BinSpec {
  const s = withDefaults(spec), old = editing && "entry" in editing ? editing.entry : null;
  if (isEdgeKind(d.kind)) {
    // Q78: Edit may turn a holder into the edge label: its entry and its text go.
    const kept = old === null ? s : { ...s, dividerLabels: entriesOf(s.dividerLabels).filter((e) => e.replace(/\s+/g, "") !== old).join("; "), holderTexts: s.holderTexts.filter(([k]) => k !== old) };
    const side = d.side ?? s.labelEdge, facing = d.fields?.labelTextFacing ?? s.labelTextFacing;
    const fits = facing === "auto" || facing === side || facing === OPPOSITE_EDGE[side];
    return { ...kept, ...d.fields, label: true, labelStyle: d.kind, labelEdge: side, labelText: d.text, labelTextFacing: fits ? facing : "auto" };
  }
  if (!d.at) return s;
  const key = keyOf(d.at);
  const list = entriesOf(s.dividerLabels);
  const at = old === null ? -1 : list.findIndex((e) => e.replace(/\s+/g, "") === old);
  if (at >= 0) list[at] = key; else if (!list.includes(key)) list.push(key);
  const texts = s.holderTexts.filter(([k]) => k !== key && k !== old);
  if (d.text.trim()) texts.push([key, d.text]);
  return { ...s, ...d.fields, ...(editing && "edge" in editing ? { label: false } : {}), dividerLabels: list.join("; "), holderTexts: sorted(texts) };
}

/** An edge style on a side: fits unless checkBin blocks it as "no card fits". */
export function edgeFit(spec: BinSpec, style: LabelStyle, side: Edge): Fit {
  const s = { ...withDefaults(spec), label: true, labelStyle: style, labelEdge: side };
  if (!checkBin(s).some((i) => i.code === "slot-no-fit")) return { ok: true, reason: "" };
  return { ok: false, reason: `Too short for a card: ${geometry(s).cardMax} mm, needs ${Math.min(...CARD_LENGTHS)}` };
}

/** The generator's reason as a short phrase (the long one stays in the Plan and in checks). */
export function shortReason(reason: string, dividerHeightLow = false): string {
  const num = (m: RegExpMatchArray | null, k = 1) => m?.[k] ?? "";
  if (/has the label shelf/.test(reason)) return "The label shelf is on this wall";
  if (/holds the label card/.test(reason)) return "The label card is on this wall";
  const low = /divider too low for a ([\d.]+) mm card \(needs a ([\d.]+) mm divider top\)/.exec(reason);
  if (low) return `Too low for a ${num(low)} mm card: needs ${num(low, 2)} mm${dividerHeightLow ? " (Divider height is set low; add a divider to change it.)" : ""}`;
  const wall = /bin too low for a ([\d.]+) mm card on the \w+ wall \(needs a ([\d.]+) mm bin body\)/.exec(reason); // T230
  if (wall) return `Bin too low for a ${num(wall)} mm card: needs a ${num(wall, 2)} mm body`;
  const left = /side has ([\d.]+) mm clear \(([\d.]+) mm left for the (front|back) holder in the same corner\); the shortest card \(\d+ mm\) needs ([\d.]+) mm/.exec(reason);
  if (left) return `The ${EDGE_LABEL[left[3] as Edge]} holder takes this corner: ${left[2]} mm left, needs ${left[4]}`;
  const clear = /side has ([\d.]+) mm clear; the shortest card \(\d+ mm\) needs ([\d.]+) mm/.exec(reason);
  if (clear) return `Too narrow: ${clear[1]} mm clear, needs ${clear[2]}`;
  if (/finger scoop/.test(reason)) return "A finger scoop is in the way";
  if (/no compartment/.test(reason)) return "No such compartment";
  return reason.replace(/\[\d+, \d+\]/g, "").replace(/\s+/g, " ").trim();
}

/** Does a holder fit at this place? In Edit, `editing` takes the holder's own entry out first (it must not count against itself). */
export function holderFit(spec: BinSpec, a: { i: number; j: number; f: Face }, editing: Editing = null): Fit & { cardLength?: number } {
  // An edge label being turned into a holder no longer takes its wall.
  const s = { ...withDefaults(spec), ...(editing && "edge" in editing ? { label: false } : {}) }, key = keyOf(a), old = editing && "entry" in editing ? editing.entry : null;
  const without = { ...s, dividerLabels: entriesOf(s.dividerLabels).filter((e) => e.replace(/\s+/g, "") !== old && e.replace(/\s+/g, "") !== key).join("; ") };
  const probe = { ...without, dividerLabels: [...entriesOf(without.dividerLabels), key].join("; ") };
  const r = checkDividerLabels(probe).find((x) => x.entry === key);
  if (r?.ok) return { ok: true, reason: "", cardLength: r.cardLength };
  const low = faceKind(s, a) === "wall" && planOf(s).nx * planOf(s).ny === 1 && s.dividerHeight < 100;
  return { ok: false, reason: shortReason(r?.reason ?? "", low) };
}

/** Holders that fit now and would not with the draft (the corner rule, a moved edge label). */
export function breaksOf(spec: BinSpec, d: Draft, editing: Editing = null): string[] {
  const before = withDefaults(spec), after = applyDraft(spec, d, editing);
  const was = new Map(checkDividerLabels(before).map((r) => [r.entry, r.ok]));
  const own = editing && "entry" in editing ? editing.entry : null;
  const out: string[] = [];
  for (const r of checkDividerLabels(after)) {
    const [i, j, f] = r.entry.split(",") as [string, string, Face];
    if (r.ok || !was.get(r.entry) || r.entry === own || !FACES.includes(f)) continue;
    out.push(placeName(after, { i: Number(i), j: Number(j), f }));
  }
  return out;
}

/** Everything the dialog shows about a draft. */
export function verdict(spec: BinSpec, d: Draft, editing: Editing = null): Verdict {
  const s = withDefaults(spec), notes: string[] = [];
  let fit: Fit;
  if (isEdgeKind(d.kind)) {
    fit = edgeFit(applyDraft(s, d, editing), d.kind, d.side ?? s.labelEdge);
    if (s.label && !(editing && "edge" in editing)) {
      const moved = d.side !== undefined && d.side !== s.labelEdge, restyled = d.kind !== s.labelStyle;
      if (moved || restyled) notes.push(`This bin has one edge label. ${moved ? `This moves it from the ${EDGE_LABEL[s.labelEdge]} side to the ${EDGE_LABEL[d.side!]} side.` : `This changes its style to ${d.kind === "shelf" ? "shelf" : d.kind === "slot" ? "horizontal slot" : "vertical slot"}.`}`);
    }
    const before = new Set(checkBin(s).map((i) => i.code + i.message));
    for (const i of checkBin(applyDraft(s, d, editing))) if (i.level === "block" && i.code !== "slot-no-fit" && !before.has(i.code + i.message)) notes.push(i.message);
  } else {
    fit = d.at ? holderFit(s, d.at, editing) : { ok: false, reason: "Choose a place" };
    if (editing && "edge" in editing && s.label) notes.push("This turns the edge label off; its text is kept.");
    if (fit.ok && d.at && faceKind(s, d.at) === "wall" && s.stackingLip) notes.push("The lip is cut over the card so it drops in.");
  }
  const breaks = fit.ok ? breaksOf(s, d, editing) : [];
  if (breaks.length) notes.push(`This stops ${breaks.length} holder${breaks.length === 1 ? "" : "s"} fitting: ${breaks.join("; ")}.`);
  return { ...fit, notes, breaks };
}
