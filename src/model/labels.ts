// T248 (A65): the labels list. One normal form for an entry (every way in uses it), the generator's `labels` string, and
// the conversion of an old bin from the generator's own `labels_map` (no planner copy of the rule). No fit rule lives here.
import type { BinSpec, Edge } from "./bin.ts";
import type { LabelEntry, LabelKind, LabelRow, Plan, ScadValue } from "./plan.ts";

export const LABEL_KINDS: readonly LabelKind[] = ["shelf", "slot", "vslot", "cullenect"];
const SIDES: readonly string[] = ["back", "front", "left", "right"];

/** An entry's place: "back" (a whole side) or "col,row,face" (one compartment face). */
export const placeKey = (e: Pick<LabelEntry, "col" | "row" | "face">): string => (e.col === undefined ? e.face : `${e.col},${e.row},${e.face}`);
export const isWholeSide = (e: Pick<LabelEntry, "col">): boolean => e.col === undefined;

/**
 * An entry as stored: fixed key order, no key with nothing in it, no `;` or line break in a text (`;` ends an entry in the
 * generator's string). Undefined when it is not an entry at all; a compartment the bin no longer has is still an entry.
 */
export function labelEntry(v: unknown): LabelEntry | undefined {
  if (!v || typeof v !== "object") return undefined;
  const { col, row, face, kind, text } = v as Record<string, unknown>;
  if (!SIDES.includes(face as string) || !LABEL_KINDS.includes(kind as LabelKind)) return undefined;
  const cell = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  const whole = col === undefined && row === undefined;
  if (!whole && !(cell(col) && cell(row))) return undefined;
  const t = typeof text === "string" ? text.replace(/[;\r\n]+/g, " ") : "";
  return { ...(whole ? {} : { col: col as number, row: row as number }), face: face as Edge, kind: kind as LabelKind, ...(t.trim() ? { text: t } : {}) };
}

/** A stored list with its broken entries left out. */
export const labelList = (v: readonly unknown[]): LabelEntry[] => v.flatMap((e) => labelEntry(e) ?? []);

/** The spec with its new-mode fields in the normal form (a file or link may hold anything). */
export function cleanLabelFields(s: BinSpec): BinSpec {
  const out: BinSpec & Record<string, unknown> = { ...s } as never;
  if ("labels" in out) { if (Array.isArray(out.labels)) out.labels = labelList(out.labels); else delete out.labels; }
  if ("cullenectWidth" in out) { const w = out.cullenectWidth; if (!(typeof w === "number" && Number.isFinite(w) && w > 0)) delete out.cullenectWidth; }
  return out;
}

/** The generator's `labels` string: "face,kind[,text]; col,row,face,kind[,text]". Only a shelf sends its text. */
export const labelsString = (list: readonly LabelEntry[]): string =>
  labelList(list).map((e) => `${placeKey(e)},${e.kind}${e.kind === "shelf" && e.text ? `,${e.text}` : ""}`).join("; ");

/** The place and kind of a PLAN row's or labels_map's entry ([face, kind] or [col, row, face, kind]). */
export function entryOfScad(v: ScadValue): LabelEntry | undefined {
  if (!Array.isArray(v)) return undefined;
  return v.length === 2 ? labelEntry({ face: v[0], kind: v[1] }) : labelEntry({ col: v[0], row: v[1], face: v[2], kind: v[3] });
}

/**
 * The list an old bin stands for: the generator's labels_map, with the planner's texts on it (the edge label's text on
 * the whole side; each holder's own card text on its face; a bin's default card text stays a default, so nothing is copied).
 */
export function labelsFromMap(map: readonly ScadValue[], spec: BinSpec): LabelEntry[] {
  const holders = new Map(Array.isArray(spec.holderTexts) ? spec.holderTexts : []);
  return map.flatMap((v) => {
    const e = entryOfScad(v);
    if (!e) return [];
    return labelEntry({ ...e, text: isWholeSide(e) ? spec.labelText : holders.get(placeKey(e)) }) ?? [];
  });
}

/** Every label of a bin: its list, or what an old bin stands for. `plan`: the plan of THIS spec; undefined until it is in. */
export function listLabels(spec: BinSpec, plan?: Plan): LabelEntry[] | undefined {
  if (spec.labels !== undefined) return spec.labels;
  return plan ? labelsFromMap(plan.labelsMap, spec) : undefined;
}

/** Each label with the generator's row for it. A list bin pairs by position; an old one by place. */
export function labelRows(spec: BinSpec, plan: Plan): { entry: LabelEntry; row: LabelRow | undefined }[] {
  const list = listLabels(spec, plan)!;
  if (spec.labels !== undefined) return list.map((entry, k) => ({ entry, row: plan.labels[k] }));
  return list.map((entry) => ({ entry, row: plan.labels.find((r) => { const e = entryOfScad(r.entry); return !!e && placeKey(e) === placeKey(entry); }) }));
}

// ---- what the drawings, the layout and the titles read ----

/** A Cullenect shelf's depth (generator dimensions.scad shelf_depth; drawing and minimum height). */
export const cullenectDepth = (s: Pick<BinSpec, "labelHeight" | "stackingLip"> & Partial<Pick<BinSpec, "wallThickness">>): number =>
  Math.max(s.labelHeight, s.stackingLip ? 15 + Math.max(0, 1.5 - (s.wallThickness ?? 1.5)) : 14);

export const wholeLabels = (s: Pick<BinSpec, "labels">): LabelEntry[] => (s.labels ?? []).filter(isWholeSide);

/**
 * One old-mode spec per whole-side label, for code that draws "the edge label" (no `labels` key, so it reads as before).
 * An old bin is itself when it has a label.
 */
export function edgeViews(s: BinSpec): BinSpec[] {
  if (s.labels === undefined) return s.label ? [s] : [];
  const { labels: _, ...rest } = s;
  return wholeLabels(s).map((e) => ({
    ...rest, label: true, labelEdge: e.face, labelText: e.text ?? "",
    labelStyle: e.kind === "cullenect" ? ("shelf" as const) : e.kind, labelHeight: e.kind === "cullenect" ? cullenectDepth(s) : s.labelHeight,
  }));
}

/** The side of the one whole-side label (old bins: the edge label), or undefined when there is none or more than one. */
export function edgeOf(s: Pick<BinSpec, "labels" | "label" | "labelEdge">): Edge | undefined {
  if (s.labels === undefined) return s.label ? s.labelEdge : undefined;
  const w = wholeLabels(s);
  return w.length === 1 ? w[0]!.face : undefined;
}

/** The bin with its one edge label on another side (old bins: labelEdge). */
export function withEdge<S extends Pick<BinSpec, "labelEdge" | "labels">>(s: S, edge: Edge): S {
  if (s.labels === undefined) return { ...s, labelEdge: edge };
  return wholeLabels(s).length === 1 ? { ...s, labels: s.labels.map((e) => (isWholeSide(e) ? { ...e, face: edge } : e)) } : s;
}

/** The text a bin is called by when it has no name: the edge label's, or the first shelf text of a list (whole sides first). */
export function titleText(s: Pick<BinSpec, "labels" | "label" | "labelText">): string {
  if (s.labels === undefined) return s.label ? s.labelText.trim() : "";
  const shelves = s.labels.filter((e) => e.kind === "shelf" && e.text);
  return (shelves.find(isWholeSide) ?? shelves[0])?.text?.trim() ?? "";
}

/** True when a compartment face has a label (old bins: a divider holder). */
export const hasHolders = (s: Pick<BinSpec, "labels" | "dividerLabels">): boolean =>
  s.labels === undefined ? !!s.dividerLabels.trim() : s.labels.some((e) => !isWholeSide(e));

/** True when any label holds a card (old bins: a slot edge label or a holder). */
export const hasCards = (list: readonly LabelEntry[]): boolean => list.some((e) => e.kind === "slot" || e.kind === "vslot");

/** The LABEL_PROBES row for a place and kind, when that place and kind was probed (a place that holds it already has none). */
export function probeOf(rows: readonly LabelRow[], place: Pick<LabelEntry, "col" | "row" | "face">, kind: LabelKind): LabelRow | undefined {
  return rows.find((r) => { const e = entryOfScad(r.entry); return !!e && e.kind === kind && placeKey(e) === placeKey(place); });
}
