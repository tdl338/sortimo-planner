// T202 (A52): starting values for new bins, kept in this browser. Each bin stores its own values, so
// DEFAULT_BIN and withDefaults() stay the generator's defaults (files and share links depend on them).
import { DEFAULT_BIN, DIVIDER_RANGE, WALL_RANGE, geometry, type BinSpec } from "./bin.ts";

export const DEFAULTS_KEY = "sortimo-planner/defaults";

type NumberRule = { min: number; max: number; step: number };
type Rule = NumberRule | readonly string[] | "bool";

/** What can be a default, with the values each takes (the Workshop's own ranges). Height and label height are not. */
export const DEFAULT_RULES = {
  wallThickness: { ...WALL_RANGE, step: 0.1 },
  dividerThickness: { ...DIVIDER_RANGE, step: 0.1 },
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

/** The deepest card a horizontal slot takes at the standard label height (depth + 1.3 must fit), on the 0.5 step. */
export const SLOT_CARD_DEPTH_MAX = Math.floor((DEFAULT_BIN.labelHeight - 1.3) * 2 + 1e-9) / 2;

function valid(v: unknown, rule: Rule): unknown {
  if (rule === "bool") return typeof v === "boolean" ? v : undefined;
  if (Array.isArray(rule)) return (rule as readonly unknown[]).includes(v) ? v : undefined;
  const { min, max, step } = rule as NumberRule;
  if (typeof v !== "number" || !Number.isFinite(v)) return undefined;
  return Math.round(Math.round(Math.min(max, Math.max(min, v)) / step) * step * 10) / 10;
}

/** Keeps what differs from standard: unknown and unreadable entries go, numbers come into range. */
export function sanitizeDefaults(raw: unknown): Defaults {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== "object") return out;
  const from = raw as Record<string, unknown>;
  for (const [k, rule] of Object.entries(DEFAULT_RULES) as [DefaultKey, Rule][]) {
    let v = valid(from[k], rule);
    if (k === "cardDepth" && from.labelStyle === "slot" && typeof v === "number") v = Math.min(v, SLOT_CARD_DEPTH_MAX);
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

export function saveDefaults(patch: Defaults) {
  saved = sanitizeDefaults({ ...saved, ...patch });
  try {
    if (Object.keys(saved).length) localStorage.setItem(DEFAULTS_KEY, JSON.stringify(saved));
    else localStorage.removeItem(DEFAULTS_KEY);
  } catch { /* storage blocked */ }
}

/** The spec a new bin starts with: the generator's defaults, the saved ones, then its size. */
export function newBinSpec(x: number = DEFAULT_BIN.footprintX, y: number = DEFAULT_BIN.footprintY): BinSpec {
  const s: BinSpec = { ...DEFAULT_BIN, ...saved, footprintX: x, footprintY: y };
  // A saved slot style with no card that fits this bin's label edge would block it: the shelf instead.
  if (s.labelStyle !== "shelf") {
    const g = geometry({ ...s, label: true }); // also with the label off, so turning it on doesn't block
    if (!g.slot && !g.vslot) s.labelStyle = "shelf";
  }
  return s;
}
