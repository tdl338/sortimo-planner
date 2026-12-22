// Divider holders: the shape of one, as the generator's PLAN gives it (plan.ts holdersOf), and the holder code's
// parser (the generator's _parse_divider_labels). T218 (Q64): the port of _divider_holders that decided placement and
// skips here is gone; the generator's PLAN and PROBE answers say it.
// Frame: mm, bin center origin, x to the right, y toward the back (hinge).

export type Face = "back" | "front" | "left" | "right";

export interface Holder {
  entry: string;
  ok: boolean;
  /** the generator's WARNING text after "skipped: " ("" when placed) */
  reason: string;
  cardLength?: number;
  /** holder center on its face: the divider (or wall) face position and the T189-clamped middle along it */
  x?: number;
  y?: number;
  /** rotation as the generator's (back 0, front 180, right -90, left 90) */
  angle?: number;
  /** the top the holder hangs from (T179: a lowered divider's top) */
  top?: number;
  /** T184: on an outer wall's inner face (no finger notch) */
  outer?: boolean;
  /** clear span [lo, hi] along the face, and the compartment middle (cmid) the center is clamped from */
  lo?: number;
  hi?: number;
  cmid?: number;
  /** T184 with a stacking lip: width of the drop channel cut through the ledge over the card */
  channel?: number;
}

export type Entry = [number | undefined, number | undefined, string];

const strip = (s: string) => s.replace(/^ +| +$/g, "");
const int10 = (t: string) => (/^[+-]?\d+$/.test(t) ? Number(t) : NaN);   // as the planner always did: "x" is no compartment

/** _parse_divider_labels */
export function parseEntries(text: string): Entry[] {
  const out: Entry[] = [];
  for (const t of text.split(";")) {
    const p = t.split(",").map(strip);
    if (p.length === 3) out.push([int10(p[0]!), int10(p[1]!), p[2]!]);
    else if (strip(t).length > 0) out.push([undefined, undefined, t]);
  }
  return out;
}
