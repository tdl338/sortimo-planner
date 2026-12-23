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
