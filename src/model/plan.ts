// T217 (T211 step 3): the generator's own answer for a bin. The rules entry sortimo_rules.scad (generator e7ac984,
// T216; no BOSL2, no geometry) and the bin entry with plan_echo=true both echo one `PLAN = [[name, value], ...]` line
// made by sortimo_bin_plan(), the same function the bin module builds from. This file reads that line and turns it
// into what the planner shows: holder verdicts, card counts and the generator's issues. Nothing here decides fit.
import { CARD_LENGTHS, checkBin, EDGE_LABEL, heightMm, type CheckContext, LABEL_STYLE_NAME, withDefaults, type BinSpec, type CardLength, type CardNeed, type Edge, type Issue, holderCardText } from "./bin.ts";
import { parseEntries, type Holder } from "./holders.ts";
import { isWholeSide, wholeLabels } from "./labels.ts";
import { placeName } from "./label-draft.ts";

/** An OpenSCAD value as echo prints it: numbers, strings, booleans, undef (null) and lists. */
export type ScadValue = number | string | boolean | null | ScadValue[];

const VALUE_START = /[\["\d.\-uitfn]/;

/**
 * Parse one OpenSCAD value as echo prints it. Echo does not escape quotes inside strings (`"label [0, 2, "back"]
 * skipped"`), so a `"` ends a string only where what follows can continue the value: optional `]`s (no more than
 * are open), then a `,` and the start of a value, or the end of the text with every list closed.
 */
export function parseScad(text: string): ScadValue {
  let i = 0;
  const ws = () => { while (i < text.length && /\s/.test(text[i]!)) i++; };
  const closes = (q: number, depth: number): boolean => {
    let k = q + 1, shut = 0;
    for (;;) {
      while (k < text.length && /\s/.test(text[k]!)) k++;
      if (k >= text.length) return shut === depth;
      const c = text[k]!;
      if (c === "]") { if (++shut > depth) return false; k++; continue; }
      if (c !== ",") return false;
      k++;
      while (k < text.length && /\s/.test(text[k]!)) k++;
      return k < text.length && VALUE_START.test(text[k]!);
    }
  };
  const value = (depth: number): ScadValue => {
    ws();
    const c = text[i];
    if (c === "[") {
      i++;
      const out: ScadValue[] = [];
      ws();
      if (text[i] === "]") { i++; return out; }
      for (;;) {
        out.push(value(depth + 1));
        ws();
        if (text[i] === ",") { i++; continue; }
        if (text[i] === "]") { i++; return out; }
        throw new Error(`PLAN: expected , or ] at ${i}`);
      }
    }
    if (c === '"') {
      const start = ++i;
      for (let q = text.indexOf('"', start); q >= 0; q = text.indexOf('"', q + 1))
        if (closes(q, depth)) { i = q + 1; return text.slice(start, q); }
      throw new Error(`PLAN: unterminated string at ${start}`);
    }
    for (const [w, v] of [["undef", null], ["true", true], ["false", false], ["inf", Infinity], ["-inf", -Infinity], ["nan", NaN]] as const)
      if (text.startsWith(w, i) && !/[\w.]/.test(text[i + w.length] ?? "")) { i += w.length; return v; }
    const m = /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(text.slice(i, i + 40));
    if (!m) throw new Error(`PLAN: unexpected "${text.slice(i, i + 12)}" at ${i}`);
    i += m[0].length;
    return Number(m[0]);
  };
  const v = value(0);
  ws();
  if (i !== text.length) throw new Error(`PLAN: text after the value at ${i}`);
  return v;
}

/** One divider label entry as the plan reports it (`dl`). */
export interface PlanEntry { entry: ScadValue[]; ok: boolean; reason: string; x?: number; y?: number; angle?: number; top?: number; cardLength?: number; outer?: boolean; channel?: number }

/**
 * T248 (A65, generator T246): one row of PLAN `labels` or of LABEL_PROBES. Verdicts come from the generator only.
 * `entry` is [face, kind] (a whole side) or [col, row, face, kind]; an unreadable entry is a string. `code` is one of
 * Limits.labelCodes ("" when placed; old mode "fallback" for an edge label built as a text shelf). Numbers are
 * echoed to 6 significant digits: compare with a tolerance. Probe rows carry only entry, ok, reason, code, size and
 * minTotalHeight.
 */
export interface LabelRow {
  entry: ScadValue; ok: boolean; reason: string; code: string; kind: string;
  x: number; y: number; angle: number; top: number; size: number; outer: boolean; channel: number; clear: number;
  /** whole sides: the least total height this kind needs; 0 for compartment faces */
  minTotalHeight: number;
}

/** A label entry as the planner stores it: a whole side (`face`) or one compartment face (`col`,`row`,`face`), a kind and a text. */
export type LabelKind = "shelf" | "slot" | "vslot" | "cullenect";
export interface LabelEntry { col?: number; row?: number; face: Edge; kind: LabelKind; text?: string }

/** The fields of PLAN the planner reads (the rest stay in `raw`). */
export interface Plan {
  raw: Map<string, ScadValue>;
  height: number;          // body height (lip excluded), after the raise to the minimum
  totalHeight: number;     // what the bin is printed at
  minTotalHeight: number;  // the least these options allow
  wantSlot: boolean; slot: boolean; wantVslot: boolean; vslot: boolean;
  cardMax: number;         // longest card the label edge takes (slot); vslot: vmax
  vmax: number;
  card: number[];          // slot card [length, depth, thickness], zeros when no slot
  vcard: number[];
  dl: PlanEntry[];
  /** T246: true when the run used the labels list (new mode); then the old label keys above are "no edge label, no divider labels". */
  labelsOn: boolean;
  /** T246: one row per label entry, in entry order (in old mode the same answers as rows: the edge label and each divider label). */
  labels: LabelRow[];
  /** T246: the entries an old link stands for (old mode); [] in new mode. Each is [face, kind] or [col, row, face, kind]. */
  labelsMap: ScadValue[][];
  /** T246: LABEL_PROBES rows echoed inside PLAN (`label_probes`); empty unless probe_labels was asked. */
  labelProbes: LabelRow[];
  /** T246: the top of each divider with a lowered height, in the generator's order. */
  divTops2: number[];
  /** T270 (A76): ring lines of the base in cells from the -X/-Y edge of the built bin, [u lines, v lines]. */
  baseRings: [number[], number[]];
  /** T270 (A76): extra node lines the bin needs to stand; [[], []] = none. */
  baseSupport: [number[], number[]];
  /** per scoop, in the generator's order (front, back, left, right; only those asked for): radius before and after the T178 cap */
  scoops: { r0: number; r: number }[];
  messages: string[];
}

const num = (v: ScadValue | undefined): number => (typeof v === "number" ? v : NaN);
const bool = (v: ScadValue | undefined): boolean => v === true;
const list = (v: ScadValue | undefined): ScadValue[] => (Array.isArray(v) ? v : []);
const pair = (v: ScadValue | undefined): [number[], number[]] => { const p = list(v); return [list(p[0]).map(num), list(p[1]).map(num)]; };

/** One `labels` / `label_probes` row; a row that is not a list reads as a refused one. */
export function labelRowOf(r: ScadValue): LabelRow {
  const e = list(r);
  return {
    entry: e[0] ?? null, ok: e[1] === true, reason: String(e[2] ?? ""), code: String(e[3] ?? ""), kind: String(e[4] ?? ""),
    x: num(e[5]), y: num(e[6]), angle: num(e[7]), top: num(e[8]), size: num(e[9]), outer: e[10] === true, channel: num(e[11]), clear: num(e[12]),
    minTotalHeight: num(e[13]),
  };
}
/** A LABEL_PROBES row is [entry, ok, reason, code, size, min_total_height]. */
export function probeRowOf(r: ScadValue): LabelRow {
  const e = list(r);
  return { ...labelRowOf([e[0] ?? null, e[1] ?? false, e[2] ?? "", e[3] ?? ""]), size: num(e[4]), minTotalHeight: num(e[5]) };
}

/** The PLAN line's value, or null when the logs have none. */
export function planFromLogs(logs: readonly string[]): Plan | null {
  const line = logs.find((l) => l.startsWith("ECHO: PLAN = "));
  return line ? planOf(parseScad(line.slice("ECHO: PLAN = ".length))) : null;
}

export function planOf(v: ScadValue): Plan {
  const raw = new Map<string, ScadValue>();
  for (const kv of list(v)) if (Array.isArray(kv) && typeof kv[0] === "string") raw.set(kv[0], kv[1] ?? null);
  const g = (k: string) => raw.get(k);
  const r0 = list(g("scoop_r0")), rs = list(g("scoop_rs"));
  return {
    raw,
    height: num(g("height")), totalHeight: num(g("total_height")), minTotalHeight: num(g("min_total_height")),
    wantSlot: bool(g("want_slot")), slot: bool(g("slot")), wantVslot: bool(g("want_vslot")), vslot: bool(g("vslot")),
    cardMax: num(g("card_max")), vmax: num(g("vmax")),
    card: list(g("card")).map(num), vcard: list(g("vcard")).map(num),
    dl: list(g("dl")).map((d) => {
      const e = list(d);
      return e[1] === true
        ? { entry: list(e[0]), ok: true, reason: "", x: num(e[3]), y: num(e[4]), angle: num(e[5]), top: num(e[6]), cardLength: num(e[7]), outer: e[8] === true, channel: num(e[9]) }
        : { entry: list(e[0]), ok: false, reason: String(e[2] ?? "") };
    }),
    labelsOn: bool(g("labels_on")),
    labels: list(g("labels")).map(labelRowOf),
    labelsMap: list(g("labels_map")).map(list),
    labelProbes: list(g("label_probes")).map(probeRowOf),
    divTops2: list(g("div_tops2")).map(num),
    baseRings: pair(g("base_rings")), baseSupport: pair(g("base_support")),
    scoops: r0.map((r, k) => ({ r0: num(r), r: num(rs[k]) })),
    messages: list(g("messages")).map(String),
  };
}

/** The scoop edges in the order the generator lists them (sortimo_scoops: front, back, left, right). */
const scoopEdgesOf = (s: BinSpec): Edge[] => (["front", "back", "left", "right"] as Edge[]).filter((e) => ({ front: s.scoopFront, back: s.scoopBack, left: s.scoopLeft, right: s.scoopRight })[e]);

/**
 * Holder verdicts from the plan, one per divider label entry, keyed as the planner keys them ("col,row,face").
 * The plan lists entries in the order the text has them (the generator's own parse), so they pair up by position.
 */
export function holdersOf(spec: BinSpec, plan: Plan): Holder[] {
  const ents = parseEntries(withDefaults(spec).dividerLabels);
  return plan.dl.map((d, k) => {
    const e = ents[k];
    const entry = e ? (e[0] === undefined || e[1] === undefined ? String(e[2]) : `${e[0]},${e[1]},${e[2]}`)
      : typeof d.entry[0] === "number" && typeof d.entry[1] === "number" ? `${d.entry[0]},${d.entry[1]},${d.entry[2]}` : String(d.entry[2] ?? "");
    return d.ok
      ? { entry, ok: true, reason: "", cardLength: d.cardLength, x: d.x, y: d.y, angle: d.angle, top: d.top, outer: d.outer, ...(d.channel ? { channel: d.channel } : {}) }
      : { entry, ok: false, reason: d.reason };
  });
}

export type CardNeedList = CardNeed[];

/** The divider label entries of a spec, keyed as holders are ("col,row,face"; a malformed entry is its own text). */
export const entryKeys = (spec: BinSpec): string[] =>
  parseEntries(withDefaults(spec).dividerLabels).map((e) => (e[0] === undefined || e[1] === undefined ? String(e[2]) : `${e[0]},${e[1]},${e[2]}`));

/** The printed cards this bin needs, from the plan: the label slot's card, and one per holder the generator builds. */
export function cardsFromPlan(spec: BinSpec, plan: Plan): CardNeed[] {
  const s = withDefaults(spec), out: CardNeed[] = [];
  const add = (text: string, length: CardLength, source: CardNeed["source"]) => {
    const hit = out.find((c) => c.text === text && c.length === length && c.source === source);
    if (hit) hit.count++; else out.push({ text, length, size: s.cardTextSize, count: 1, source });
  };
  if (s.labels !== undefined) { // T248: one card per placed slot or vertical slot (never a Cullenect socket)
    s.labels.forEach((e, k) => {
      const r = plan.labels[k];
      if (r?.ok && (e.kind === "slot" || e.kind === "vslot") && r.size > 0)
        add(e.text?.trim() || s.cardText.trim() || "Label", r.size as CardLength, isWholeSide(e) ? "slot" : "holder");
    });
    return out;
  }
  const slotLen = plan.slot ? plan.card[0] : plan.vslot ? plan.vcard[0] : 0;
  if (slotLen) add(s.labelText.trim() || s.cardText.trim() || "Label", slotLen as CardLength, "slot");
  for (const h of holdersOf(s, plan)) if (h.ok && h.cardLength) add(holderCardText(s, h.entry), h.cardLength as CardLength, "holder");
  return out;
}

const r1 = (x: number) => Math.round(x * 10) / 10;

/**
 * The issue codes that come only from the generator's answer (planIssues, or its refusal); the workshop keeps the last
 * ones while the next answer is out. T218: card-depth too (its planner copy is gone). Wall, divider and text facing are
 * not here: checkBin's LIMITS form checks say those at once.
 */
export const PLAN_CODES: ReadonlySet<string> = new Set(["min-height", "slot-no-fit", "scoop-room", "label-refused", "divider-label", "divider-under-label", "card-depth", "generator"]);

/**
 * The generator's verdicts as planner issues, with the codes and levels checkBin has always used (T217 changes where
 * the answer comes from, not what the person sees): min-height, slot-no-fit, scoop-room, divider-label, and the
 * divider-under-label warning. The generator's asserts stop its run: refusalIssue names those; wall, divider and text
 * facing are also form checks from the generator's LIMITS (bin.ts formChecks).
 */
export function planIssues(spec: BinSpec, plan: Plan): Issue[] {
  const s = withDefaults(spec), out: Issue[] = [];
  const block = (code: string, message: string) => out.push({ level: "block", code, message });
  const edge = s.labelEdge;
  const hmm = heightMm(s.height), min = Math.round(plan.minTotalHeight * 1e6) / 1e6;
  // OpenSCAD prints 6 digits: a minimum of 20.9000001 echoes as 20.9, so the generator's own WARNING line decides too.
  const said = (re: RegExp) => plan.messages.some((m) => re.test(m));
  const list = s.labels, whole = wholeLabels(s);
  if (hmm < min || said(/^WARNING: bin height .* is below the minimum/))
    if (list !== undefined) block("min-height", `Height ${hmm} mm is below the minimum ${min} mm for this floor${whole.length ? ", labels" : ""}${s.stackingLip ? " and stacking lip" : ""}.`);
    else block("min-height", `Height ${hmm} mm is below the minimum ${min} mm for this floor${s.label ? ", label" : ""}${s.label && s.labelStyle !== "shelf" ? `, ${LABEL_STYLE_NAME[s.labelStyle].toLowerCase()}` : ""}${s.stackingLip ? " and stacking lip" : ""}.`);
  list?.forEach((e, k) => { // T248: a refused label row, with the generator's reason
    const r = plan.labels[k];
    if (r && !r.ok) block("label-refused", `Label "${isWholeSide(e) ? `whole ${EDGE_LABEL[e.face]} side` : placeName(s, { i: e.col!, j: e.row!, f: e.face })}" can't be placed: ${r.reason}.`);
  });
  if ((plan.wantSlot && !plan.slot) || (plan.wantVslot && !plan.vslot)) {
    const max = plan.wantVslot ? Math.floor(plan.vmax) : plan.cardMax;
    block("slot-no-fit", `No label card fits the ${EDGE_LABEL[edge]} edge: it leaves ${max} mm and the shortest card is ${Math.min(...CARD_LENGTHS)} mm. Put the label on a longer edge or use the shelf style.`);
  }
  const edges = scoopEdgesOf(s);
  plan.scoops.forEach((sc, k) => {
    const e = edges[k]!;
    if (!(sc.r >= 3) || said(new RegExp(`^WARNING: no room for a scoop on the ${e} wall`)))
      block("scoop-room", `No room for a scoop on the ${EDGE_LABEL[e]} wall: at this height its radius would be ${r1(sc.r) >= 3 ? "just under 3 mm" : `${r1(sc.r)} mm`} (3 mm is the least). Make the bin taller${(list === undefined ? s.label && e === edge : whole.some((l) => l.face === e)) ? ", move the label" : ""} or drop that scoop.`);
  });
  for (const h of list === undefined ? holdersOf(s, plan) : [])
    if (!h.ok) block("divider-label", `Divider label "${h.entry}" can't be placed: ${h.reason}.`);
  if (list !== undefined) {
    for (const m of plan.messages) {
      const w = /^WARNING: divider at .* (stands in front of|sits under) the (back|front|left|right) label /.exec(m);
      if (!w) continue;
      const card = w[1] === "stands in front of", side = EDGE_LABEL[w[2] as Edge];
      const message = card ? `A divider stands in front of the ${side} label card and can hide part of it; use fewer dividers on that side or change their spacing.`
        : `A divider sits under the ${side} label shelf and leaves a sliver zone; use fewer dividers on that side or change their spacing.`;
      if (!out.some((i) => i.message === message)) out.push({ level: "warn", code: "divider-under-label", message });
    }
    return out;
  }
  const under = plan.messages.some((m) => /^WARNING: divider at .* (stands in front of|sits under) the /.test(m));
  if (under)
    out.push({ level: "warn", code: "divider-under-label", message: plan.vslot
      ? `A divider stands in front of the ${edge} label card and can hide part of it; use fewer dividers on that side or change their spacing.`
      : `A divider sits under the ${edge} label shelf and leaves a sliver zone; use fewer dividers on that side or change their spacing.` });
  return out;
}

/** A scoop's radius as the generator cuts it (after its height and opposite-scoop caps); 0 when there is none. */
export function scoopRadiusOf(spec: BinSpec, plan: Plan, edge: Edge): number {
  const k = scoopEdgesOf(withDefaults(spec)).indexOf(edge);
  return k < 0 ? 0 : Math.max(0, plan.scoops[k]?.r ?? 0);
}

/**
 * How far the label shelf reaches over the cavity, from the cavity edge (mm): the cavity's half size along the label
 * axis (drawing geometry, planOf) less the shelf's front face, which the generator places at shelf_y0 - lh.
 */
export function shelfOverlap(plan: Plan, cavity: number): number {
  const y0 = num(plan.raw.get("shelf_y0")), lh = num(plan.raw.get("lh"));
  return Number.isFinite(y0) && Number.isFinite(lh) ? Math.max(0, cavity / 2 - (y0 - lh)) : 0;
}

/** One face of PROBE: the verdict for a holder there, if it were added after the bin's own entries. */
export interface ProbeFace { ok: boolean; reason: string; cardLength?: number }

/**
 * T218 (T211 step 4): the rules entry with probe_faces=true also echoes `PROBE = [[[col, row, face], ok, reason,
 * card length], ...]`: every face of every compartment that is not an entry yet, each checked by the generator's own
 * holder rule with that face added after the entries (the label picker's "does a card fit here?"). Keyed "col,row,face".
 */
export function probesOf(v: ScadValue): Map<string, ProbeFace> {
  const out = new Map<string, ProbeFace>();
  for (const p of list(v)) {
    const e = list(p), at = list(e[0]);
    if (typeof at[0] !== "number" || typeof at[1] !== "number" || typeof at[2] !== "string") continue;
    out.set(`${at[0]},${at[1]},${at[2]}`, e[1] === true ? { ok: true, reason: "", cardLength: num(e[3]) } : { ok: false, reason: String(e[2] ?? "") });
  }
  return out;
}

/** The PROBE line's value, or null when the logs have none (a run without probe_faces). */
export function probesFromLogs(logs: readonly string[]): Map<string, ProbeFace> | null {
  const line = logs.find((l) => l.startsWith("ECHO: PROBE = "));
  return line ? probesOf(parseScad(line.slice("ECHO: PROBE = ".length))) : null;
}

/**
 * The generator's answer for a bin: its plan (with the face probes when it was asked for them), or why it refused the
 * bin (an assert; the form checks say it first).
 */
export type PlanAnswer = { plan: Plan; probes?: Map<string, ProbeFace>; fit?: FitRow[]; error?: undefined } | { plan?: undefined; probes?: undefined; fit?: undefined; error: string };

/** What the screens with no render ask: the answer for a spec now, or undefined while it is being asked (checking). */
export interface Answers {
  plan(spec: BinSpec): PlanAnswer | undefined;
  /** Same, with the face probes (a longer run: only the label picker, the dialog and the Top drawing ask it). While
   *  the probes are asked this may be the answer without them (no `probes`): read the free faces as checking. */
  probe(spec: BinSpec): PlanAnswer | undefined;
  /** T248: the answer with the label probes (plan.labelProbes); undefined while asked. Only the Add label dialog asks. */
  labels(spec: BinSpec): PlanAnswer | undefined;
}

/**
 * Every issue of a bin with the generator's verdicts from its answer (checkBin's app rules and form checks, plus
 * planIssues). Null while the answer is not in yet: the caller keeps showing the last one, marked as checking.
 */
export function issuesFrom(spec: BinSpec, ctx: CheckContext, a: PlanAnswer | undefined): Issue[] | null {
  if (!a) return null;
  if (a.plan) return checkBin(spec, ctx, planIssues(spec, a.plan));
  const local = checkBin(spec, ctx, []);
  return local.some((i) => i.level === "block") ? local : local.concat(refusalIssue(spec, a.error));
}

/**
 * The generator's refusal (an assert) as an issue. The asserts a form field answers get their field's code (the form
 * shows it there): card depth with the numbers the generator gave; the rest say what the generator said.
 */
export function refusalIssue(spec: BinSpec, error: string): Issue {
  const m = /^card depth ([\d.]+) mm needs label_height >= ([\d.]+)/.exec(error);
  if (m) return { level: "block", code: "card-depth", message: `A ${m[1]} mm deep card needs a label height of at least ${Math.round(Number(m[2]) * 10) / 10} mm (now ${withDefaults(spec).labelHeight} mm).` };
  const code = /^wall_thickness /.test(error) ? "wall-thickness" : /^divider_thickness /.test(error) ? "divider-thickness"
    : /^label_text_facing /.test(error) ? "text-facing" : "generator";
  return { level: "block", code, message: `The generator refused this bin: ${error}` };
}

/**
 * T218 (Q64): the generator's form limits, echoed by the rules entry on every run as `LIMITS = [[name, value], ...]`
 * (lib/rules.scad sortimo_limits(); its asserts read the same constants). Read once per generator commit. The forms
 * take their min/max and the text-facing choices from here; per-spec verdicts still come from PLAN.
 */
export interface Limits {
  wall: { min: number; max: number };
  divider: { min: number; max: number };
  /** A card needs a label height of at least its depth plus this. */
  cardDepthMargin: number;
  labelEdges: Edge[];
  /** Per label edge: the text facings the generator takes ("auto" first). */
  textFacing: Map<Edge, string[]>;
  dividerLabelStyles: string[];
  /** T246: the label kinds the labels list takes, in the generator's order (shelf, slot, vslot, cullenect); [] before T246. */
  labelKinds: LabelKind[];
  /** T246: every reason code a label row can carry. A code not in this list shows the row's text in full. */
  labelCodes: string[];
}

export function limitsOf(v: ScadValue): Limits | null {
  const m = new Map<string, ScadValue>();
  for (const e of list(v)) { const p = list(e); if (typeof p[0] === "string") m.set(p[0], p[1] ?? null); }
  const range = (k: string) => { const r = list(m.get(k) ?? null); return typeof r[0] === "number" && typeof r[1] === "number" ? { min: r[0], max: r[1] } : null; };
  const strs = (x: ScadValue | undefined) => list(x ?? null).filter((s): s is string => typeof s === "string");
  const wall = range("wall_thickness"), divider = range("divider_thickness"), margin = m.get("card_depth_margin");
  if (!wall || !divider || typeof margin !== "number") return null;
  const textFacing = new Map<Edge, string[]>();
  for (const e of list(m.get("text_facing") ?? null)) { const p = list(e); if (typeof p[0] === "string") textFacing.set(p[0] as Edge, strs(p[1])); }
  return { wall, divider, cardDepthMargin: margin, labelEdges: strs(m.get("label_edges")) as Edge[], textFacing, dividerLabelStyles: strs(m.get("divider_label_styles")),
    labelKinds: strs(m.get("label_kinds")) as LabelKind[], labelCodes: strs(m.get("label_codes")) };
}

/** The LIMITS line's value, or null when the logs have none (a generator before befc3ed). */
export function limitsFromLogs(logs: readonly string[]): Limits | null {
  const line = logs.find((l) => l.startsWith("ECHO: LIMITS = "));
  return line ? limitsOf(parseScad(line.slice("ECHO: LIMITS = ".length))) : null;
}

/** T246: the LABEL_PROBES line (probe_labels=true): one row per place and kind that is not already an entry. */
export function labelProbesFromLogs(logs: readonly string[]): LabelRow[] | null {
  const line = logs.find((l) => l.startsWith("ECHO: LABEL_PROBES = "));
  return line ? list(parseScad(line.slice("ECHO: LABEL_PROBES = ".length))).map(probeRowOf) : null;
}

/** One row of FIT: whether the bin's label style fits a bin this long along its label edge (in cells). */
export interface FitRow { length: number; fits: boolean; cardLength: number }

/**
 * T218 (Q64): the rules entry with fit_table=true echoes `FIT = [[length, fits, card length], ...]` for every length
 * along the label edge (0.5 to 8 cells): the generator's verdict for the run's label style and edge, everything else
 * as asked. New bins read it to start on the shelf when the saved card style has no room.
 */
export function fitOf(v: ScadValue): FitRow[] {
  return list(v).map((r) => list(r)).filter((r) => typeof r[0] === "number" && typeof r[1] === "boolean")
    .map((r) => ({ length: r[0] as number, fits: r[1] as boolean, cardLength: num(r[2]) }));
}

export function fitFromLogs(logs: readonly string[]): FitRow[] | null {
  const line = logs.find((l) => l.startsWith("ECHO: FIT = "));
  return line ? fitOf(parseScad(line.slice("ECHO: FIT = ".length))) : null;
}

/** The FIT row for a length, or undefined when the table has none (a length it was not asked for). */
export const fitAt = (rows: readonly FitRow[], length: number): FitRow | undefined => rows.find((r) => Math.abs(r.length - length) < 1e-9);
