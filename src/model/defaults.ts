// T202 (A52): starting values for new bins, kept in this browser. Each bin stores its own values, so
// DEFAULT_BIN and withDefaults() stay the generator's defaults (files and share links depend on them).
import { DEFAULT_BIN, currentLimits, type BinSpec } from "./bin.ts";
import { fitAt, type FitRow, type Limits } from "./plan.ts";

export const DEFAULTS_KEY = "sortimo-planner/defaults";

type NumberRule = { min: number; max: number; step: number };
/** T218 (Q64): a range the generator asserts: read from its LIMITS echo, not kept here. */
type LimitRule = { limit: "wall" | "divider"; step: number };
type Rule = NumberRule | LimitRule | readonly string[] | "bool";

/**
 * The generator's answers the defaults need (T218, Q64), set at start by the page (plan-client); none in Node tests
 * unless a test sets them. `fit`: the FIT table for a spec, undefined while it is asked. LIMITS: bin.ts currentLimits.
 */
export interface RulesSource { fit(spec: BinSpec): FitRow[] | undefined; askFit?(spec: BinSpec): Promise<unknown>; onLand?(fn: () => void): () => void }
let rules: RulesSource = { fit: () => undefined };
export function setRulesSource(r: RulesSource) { rules = r; }

/** A number rule with the generator's range filled in; a limit range is open (no min/max) until LIMITS is known. */
export function numberRule(r: NumberRule | LimitRule, lim: Limits | null = currentLimits()): { min?: number; max?: number; step: number } {
  if (!("limit" in r)) return r;
  return lim ? { ...lim[r.limit], step: r.step } : { step: r.step };
}

/** What can be a default, with the values each takes (the Workshop's own ranges). Height and label height are not. */
export const DEFAULT_RULES = {
  wallThickness: { limit: "wall", step: 0.1 },
  dividerThickness: { limit: "divider", step: 0.1 },
  label: "bool",
  labelEdge: ["back", "front", "left", "right"],
  labelStyle: ["shelf", "slot", "vslot"],
  textSize: { min: 3, max: 15, step: 0.5 },
  cardDepth: { min: 6, max: 10, step: 0.5 },
  cardThickness: { min: 0.3, max: 1, step: 0.1 },
  cardTextSize: { min: 2, max: 6, step: 0.5 },
  dividerHeight: { min: 5, max: 100, step: 5 },
  scoopFront: "bool",
  scoopBack: "bool",
  scoopLeft: "bool",
  scoopRight: "bool",
  scoopRadius: { min: 5, max: 30, step: 1 },
  magnets: "bool",
  stackingLip: "bool",
  lipHeight: { min: 1, max: 4, step: 0.5 },
} satisfies Partial<Record<keyof BinSpec, Rule>>;

export type DefaultKey = keyof typeof DEFAULT_RULES;
export type Defaults = Partial<Pick<BinSpec, DefaultKey>>;

/**
 * The deepest card a horizontal slot takes at the standard label height (depth plus the generator's card depth margin
 * must fit), on the 0.5 step; undefined until LIMITS is known.
 */
export function slotCardDepthMax(lim: Limits | null = currentLimits()): number | undefined {
  return lim ? Math.floor((DEFAULT_BIN.labelHeight - lim.cardDepthMargin) * 2 + 1e-9) / 2 : undefined;
}

function valid(v: unknown, rule: Rule, lim: Limits | null): unknown {
  if (rule === "bool") return typeof v === "boolean" ? v : undefined;
  if (Array.isArray(rule)) return (rule as readonly unknown[]).includes(v) ? v : undefined;
  const { min = -Infinity, max = Infinity, step } = numberRule(rule as NumberRule | LimitRule, lim);
  if (typeof v !== "number" || !Number.isFinite(v)) return undefined;
  return Math.round(Math.round(Math.min(max, Math.max(min, v)) / step) * step * 10) / 10;
}

/**
 * Keeps what differs from standard: unknown and unreadable entries go, numbers come into range (the generator's
 * ranges once LIMITS is known; before that they are kept, and a bin made from them shows the generator's refusal).
 */
export function sanitizeDefaults(raw: unknown, lim: Limits | null = currentLimits()): Defaults {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== "object") return out;
  const from = raw as Record<string, unknown>;
  for (const [k, rule] of Object.entries(DEFAULT_RULES) as [DefaultKey, Rule][]) {
    let v = valid(from[k], rule, lim);
    const depthMax = slotCardDepthMax(lim);
    if (k === "cardDepth" && from.labelStyle === "slot" && typeof v === "number" && depthMax !== undefined) v = Math.min(v, depthMax);
    if (v !== undefined && v !== DEFAULT_BIN[k]) out[k] = v;
  }
  return out as Defaults;
}

function load(): Defaults {
  try {
    return sanitizeDefaults(JSON.parse(localStorage.getItem(DEFAULTS_KEY) ?? "null"));
  } catch {
    return {}; // unreadable or storage blocked: standard values
  }
}

let saved: Defaults = load(); // the copy in memory: with storage blocked, changes still hold for this session

/** Every default's current value, standard where nothing is saved. */
export const currentDefaults = (): Pick<BinSpec, DefaultKey> => ({ ...DEFAULT_BIN, ...saved });

const defaultsListeners = new Set<() => void>();
/** Called after the saved defaults change (the page asks the generator's FIT table for the new ones). */
export function onDefaults(fn: () => void) { defaultsListeners.add(fn); return () => defaultsListeners.delete(fn); }

export function saveDefaults(patch: Defaults) {
  saved = sanitizeDefaults({ ...saved, ...patch });
  try {
    if (Object.keys(saved).length) localStorage.setItem(DEFAULTS_KEY, JSON.stringify(saved));
    else localStorage.removeItem(DEFAULTS_KEY);
  } catch { /* storage blocked */ }
  [...defaultsListeners].forEach((fn) => fn());
}

/**
 * T218 (Q64): stored values are read before the generator's LIMITS is known (a cold start), so out-of-range ones are
 * kept then. When LIMITS lands they come into range (saved, and the listeners told). True when anything changed.
 */
export function relimitDefaults(): boolean {
  if (!currentLimits() || JSON.stringify(sanitizeDefaults(saved)) === JSON.stringify(saved)) return false;
  saveDefaults({});
  return true;
}

/**
 * T218 (Q64): the spec the generator's FIT table is asked for: the saved defaults at the standard size, with the label
 * on (a bin whose label is turned on later must fit too). FIT varies the length along the label edge; the rest is this.
 */
export const fitSpec = (): BinSpec => ({ ...DEFAULT_BIN, ...saved, label: true });

/** Cells along the label edge: the back and front walls run along x, left and right along y. */
export const labelEdgeLength = (s: Pick<BinSpec, "labelEdge" | "footprintX" | "footprintY">) =>
  s.labelEdge === "back" || s.labelEdge === "front" ? s.footprintX : s.footprintY;

/**
 * Does the saved card style fit a new bin of this size? From the generator's FIT table for the saved defaults: true or
 * false, or undefined while the table is not in yet (the first second after load) or has no row for this length.
 */
export function newBinFits(s: BinSpec): boolean | undefined {
  if (s.labelStyle === "shelf") return true;
  const rows = rules.fit(fitSpec());
  return rows ? fitAt(rows, labelEdgeLength(s))?.fits : undefined;
}

/**
 * The spec a new bin starts with: the generator's defaults, the saved ones, then its size. A saved card style with no
 * card that fits this bin's label edge would block it: the shelf instead. Pure: while the FIT table is not in yet
 * (newBinFits undefined) it keeps the saved style, and the caller switches it when the table lands (see whenFitKnown).
 */
export function newBinSpec(x: number = DEFAULT_BIN.footprintX, y: number = DEFAULT_BIN.footprintY): BinSpec {
  const s: BinSpec = { ...DEFAULT_BIN, ...saved, footprintX: x, footprintY: y };
  if (newBinFits(s) === false) s.labelStyle = "shelf";
  return s;
}

/**
 * T218 (Q64, C): for a new bin made while the FIT table was not in yet (newBinFits undefined): asks the table and,
 * once it is in, calls `toShelf` if the saved card style has no room on this bin. The caller applies it only if the
 * bin is still as it was made (and folds it into the creation's undo step). Nothing when the answer is already known.
 */
export function whenFitKnown(made: BinSpec, toShelf: (shelf: BinSpec) => void) {
  if (newBinFits(made) !== undefined || !rules.askFit) return;
  // T271: the ask in flight may be for an earlier saved style (Settings asks each change; a refused one, e.g. card depth
  // 10 before the slot clamps it to 8.5, answers with an error). So this waits for a table that answers for the saved
  // defaults now: every landing is checked until newBinFits is known, then the listener goes.
  let off: (() => void) | undefined;
  const check = () => {
    const fits = newBinFits(made);
    if (fits === undefined) return;
    off?.();
    if (fits === false) toShelf({ ...made, labelStyle: "shelf" });
  };
  off = rules.onLand?.(check);
  void rules.askFit(fitSpec()).then(check, () => undefined);
}
