// Layout rules for bins placed in a case (D-03, D-04, G-02, G-04, P-01, P-02).
// Positions and sizes are in cells (52 mm), on a 0.5 grid. x runs left to
// right, y runs front (0) to back. A 120 is 3.5 x 5: its 1.5 column is on the
// left (D-04), which is just the first 1.5 cells of x, so no special case is
// needed beyond the 0.5 grid.
import { checkBin, heightMm, type BinSpec, type Edge } from "./bin.ts";
import { below, spotCount } from "./stack.ts";
import { CASES, nodeLines, type CaseKind } from "./cases.ts";
import { binOf, binTitle, designBin, type Bin, type CaseInstance, type LibraryBin, type Placement, type Project } from "./project.ts";

export type Rot = Placement["rot"];
export interface Rect { x: number; y: number; w: number; h: number }
export interface LayoutIssue { level: "block" | "warn"; message: string; placement?: number; caseId: string }

const EPS = 1e-9;
const EDGE_ORDER: Edge[] = ["right", "back", "left", "front"]; // counter-clockwise, seen from above

/** The edge a bin's label edge ends up on after rotating it counter-clockwise by rot (same as planner.ts's). */
export const rotatedEdge = (e: Edge, rot: Rot): Edge => EDGE_ORDER[(EDGE_ORDER.indexOf(e) + rot / 90) % 4]!;

export const onHalfGrid = (v: number) => Math.abs(v * 2 - Math.round(v * 2)) < EPS;
export const snapHalf = (v: number) => Math.round(v * 2) / 2;

export function footprint(spec: Pick<BinSpec, "footprintX" | "footprintY">, rot: Rot): { w: number; h: number } {
  return rot === 90 || rot === 270 ? { w: spec.footprintY, h: spec.footprintX } : { w: spec.footprintX, h: spec.footprintY };
}

// --- PL-01 landing rule (Q39 is open: this is its default) --------------------------
/**
 * Where a bin may sit. "nodes": its base rings land on floor nodes, so the full-cell part sits on whole
 * node lines and a 1.5/2.5 bin's half strip lies past them (PL-01). "half-cell": anywhere on the 0.5 grid.
 * Switching the whole app is this one line.
 */
export type LandingRule = "nodes" | "half-cell";
export const LANDING_RULE: LandingRule = "nodes";
/**
 * PL-01 / G-02 half-strip policy for a 120 (the case with a half column): a bin with a half strip across x
 * (1.5 / 2.5 wide as placed) lands with that strip in the half column, x 0-0.5, turned 180° when needed. Other bins
 * never sit at x 0. Every placement path (Place, palette or card drop, drag, arrows, R) and Checks go through
 * landsOk, so this is the only place the rule lives. Off: a half strip may land anywhere the nodes allow.
 */
export const HALF_STRIP_IN_HALF_COLUMN = true;
/** Arrow-key step, cells: one node pitch under "nodes". */
export const moveStep = (rule: LandingRule = LANDING_RULE) => (rule === "nodes" ? 1 : 0.5);

const frac = (v: number) => v - Math.floor(v + 1e-6);
type Foot = Pick<BinSpec, "footprintX" | "footprintY">;

/** Edges (as placed, after rot) that carry a 1.5/2.5 bin's half strip. Unrotated it is on the right and the back. */
export function halfStripSides(spec: Foot, rot: Rot): Edge[] {
  const sides: Edge[] = [];
  if (frac(spec.footprintX) > 0.01) sides.push(rotatedEdge("right", rot));
  if (frac(spec.footprintY) > 0.01) sides.push(rotatedEdge("back", rot));
  return sides;
}

/** True when the bin's width as placed has a half strip (1.5, 2.5 ... wide). */
export const hasXStrip = (spec: Foot, rot: Rot) => frac(footprint(spec, rot).w) > 0.01;

/** True when this placement is a bin turned to fit the 120's half column (the "rotated" tag; G-02). */
export const turnedToFit = (kind: CaseKind, spec: Foot, rot: Rot) =>
  rot !== 0 && !!CASES[kind].halfColumn && hasXStrip(spec, rot) && halfStripSides(spec, rot).includes("left");

/**
 * J-05 (G-02): the spec a placed copy is built from. A bin turned to fit keeps its label on the edge that is set, as
 * placed (hinge stays at the hinge), so its generator label edge turns the other way. Every other copy is the library spec.
 */
export function placedSpec<S extends Foot & Pick<BinSpec, "labelEdge" | "labelTextFacing" | "labels">>(kind: CaseKind, spec: S, rot: Rot): S {
  if (!turnedToFit(kind, spec, rot)) return spec;
  const back = ((360 - rot) % 360) as Rot;
  // T248: whole-side labels of a list turn as the edge label does; compartment labels stay, as holders always have.
  const labels = spec.labels?.map((e) => (e.col === undefined ? { ...e, face: rotatedEdge(e.face, back) } : e));
  return { ...spec, ...(labels ? { labels } : {}), labelEdge: rotatedEdge(spec.labelEdge, back), labelTextFacing: spec.labelTextFacing === "auto" ? "auto" : rotatedEdge(spec.labelTextFacing, back) };
}

/** The half-strip policy alone: false when a half-strip-across bin in a 120 is not at x 0 with its strip on the left. */
export function halfStripInColumn(kind: CaseKind, spec: Foot, rot: Rot, x: number): boolean {
  if (!HALF_STRIP_IN_HALF_COLUMN || !CASES[kind].halfColumn || !hasXStrip(spec, rot)) return true;
  return halfStripSides(spec, rot).includes("left") && Math.abs(x) < 1e-6;
}

/** True when a bin of this spec, turned rot, may sit with its front-left corner at (x, y). Ignores walls and other bins. */
export function landsOk(kind: CaseKind, spec: Foot, rot: Rot, x: number, y: number, rule: LandingRule = LANDING_RULE): boolean {
  if (!onHalfGrid(x) || !onHalfGrid(y)) return false;
  if (rule === "half-cell") return true;
  if (!halfStripInColumn(kind, spec, rot, x)) return false;
  const { w, h } = footprint(spec, rot), sides = halfStripSides(spec, rot), n = nodeLines(kind);
  const x0 = x + (sides.includes("left") ? frac(w) : 0), y0 = y + (sides.includes("front") ? frac(h) : 0);
  const on = (v: number, lines: number[]) => lines.some((l) => Math.abs(l - v) < 1e-6);
  // Every ring line of the full-cell part: x0, x0 + 1, ... and y0, y0 + 1, ...
  for (let i = 0; i <= Math.floor(w + 1e-6); i++) if (!on(x0 + i, n.xs)) return false;
  for (let j = 0; j <= Math.floor(h + 1e-6); j++) if (!on(y0 + j, n.ys)) return false;
  return true;
}

/** The valid landing nearest (x, y) inside the case, or null. Other bins are not considered (drag shows overlaps). */
export function nearestLanding(kind: CaseKind, spec: Foot, rot: Rot, x: number, y: number): { x: number; y: number } | null {
  const c = CASES[kind], { w, h } = footprint(spec, rot);
  let best: { x: number; y: number; d: number } | null = null;
  for (let yy = 0; yy + h <= c.cellsY + EPS; yy += 0.5)
    for (let xx = 0; xx + w <= c.cellsX + EPS; xx += 0.5) {
      const d = Math.hypot(xx - x, yy - y);
      if ((!best || d < best.d - EPS) && landsOk(kind, spec, rot, xx, yy)) best = { x: xx, y: yy, d };
    }
  return best && { x: best.x, y: best.y };
}

/**
 * Like nearestLanding, but when the bin as turned has no landing it may be flipped 180° (a half strip moves to the other
 * side: the 120's half column). Used by drag, arrows and R, which would otherwise leave a bin on a spot Checks reject.
 */
export function nearestLandingTurned(kind: CaseKind, spec: Foot, rot: Rot, x: number, y: number): { x: number; y: number; rot: Rot } | null {
  const a = nearestLanding(kind, spec, rot, x, y);
  if (a) return { ...a, rot };
  const flipped = ((rot + 180) % 360) as Rot, b = nearestLanding(kind, spec, flipped, x, y);
  return b && { ...b, rot: flipped };
}

/**
 * T259 (A72): the nearest landing over both turns, the one it has and the one flipped 180°. A 1.5 / 2.5 bin lands its
 * full cells on whole node lines, so as turned it sits on whole cells and flipped (strip on the other side) on half
 * cells: only trying the flip when there is no landing left a half-size bin moving in whole cells. A tie keeps the
 * current turn, so a bin that lands the same either way never flips. Used by the Plan drag; arrows and R keep
 * nearestLandingTurned (one node step at a time).
 */
export function nearestLandingEither(kind: CaseKind, spec: Foot, rot: Rot, x: number, y: number): { x: number; y: number; rot: Rot } | null {
  const a = nearestLanding(kind, spec, rot, x, y);
  const flipped = ((rot + 180) % 360) as Rot, b = nearestLanding(kind, spec, flipped, x, y);
  if (!b) return a && { ...a, rot };
  if (!a) return { ...b, rot: flipped };
  return Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) - EPS ? { ...b, rot: flipped } : { ...a, rot };
}

/**
 * The turns to try for a new bin, best first, in two tiers. In a 120 a bin that can put a half strip across x tries
 * those turns (0°/180° for a 1.5 x 3) first, so the strip goes to the half column when it can; else one tier.
 */
export function turnTiers(kind: CaseKind, spec: Foot, order: Rot[] = [0, 90, 180, 270]): Rot[][] {
  const strip = order.filter((r) => hasXStrip(spec, r));
  if (!CASES[kind].halfColumn || !HALF_STRIP_IN_HALF_COLUMN || !strip.length || strip.length === order.length) return [order];
  return [strip, order.filter((r) => !strip.includes(r))];
}
export const turnOrder = (kind: CaseKind, spec: Foot): Rot[] => turnTiers(kind, spec).flat();

/** What R does: +90°, but in a 120 a bin whose width has a half strip flips 180° so the strip crosses to the other side. */
export function nextTurn(kind: CaseKind, spec: Foot, rot: Rot): Rot {
  const flip = !!CASES[kind].halfColumn && HALF_STRIP_IN_HALF_COLUMN && hasXStrip(spec, rot);
  return ((rot + (flip ? 180 : 90)) % 360) as Rot;
}

export function specOf(lib: LibraryBin[], p: Pick<Placement, "bin" | "ref">): BinSpec | undefined {
  return binOf({ library: lib }, p)?.spec;
}

/** The size as a name: "2 × 3". */
export const sizeName = (s: Pick<BinSpec, "footprintX" | "footprintY">) => `${s.footprintX} × ${s.footprintY}`;

/** A placed bin as the screens use it: the Bin, its display name, and (linked) the design and version. */
export interface Placed { spec: BinSpec; /** The display name (binTitle). */ name: string; tint?: string; bin: Bin; type?: LibraryBin; version?: number }
/**
 * O-01 / T192: a placed bin for display: binOf() plus the display name (binTitle) and, when linked, its design and
 * version. Undefined for a linked bin whose design or version is missing.
 */
export function placed(p: Pick<Project, "library">, q: Placement): Placed | undefined {
  const bin = binOf(p, q);
  if (!bin) return undefined;
  const type = q.ref ? p.library.find((b) => b.id === q.ref!.id) : undefined;
  return { spec: bin.spec, name: binTitle(bin), ...(bin.tint !== undefined ? { tint: bin.tint } : {}), bin, ...(type ? { type, version: q.ref!.version } : {}) };
}

/** A name for a placement even when its design is missing (Checks). */
const nameOf = (p: Pick<Project, "library">, q: Placement) => placed(p, q)?.name ?? (q.ref && p.library.find((b) => b.id === q.ref!.id) ? binTitle(designBin(p.library.find((b) => b.id === q.ref!.id)!)) : q.ref?.id) ?? "a bin";

export function rectOf(lib: LibraryBin[], p: Placement): Rect | undefined {
  const s = specOf(lib, p);
  return s && { x: p.x, y: p.y, ...footprint(s, p.rot) };
}

export const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS;

export function inside(r: Rect, kind: CaseInstance["kind"]): boolean {
  const c = CASES[kind];
  return r.x >= -EPS && r.y >= -EPS && r.x + r.w <= c.cellsX + EPS && r.y + r.h <= c.cellsY + EPS;
}

/** A free spot for this spec in the case, trying 0°, 90°, 180° and 270° (180° moves a half strip across). */
export function freeSpotFor(lib: LibraryBin[], inst: CaseInstance, spec: Foot): { x: number; y: number; rot: Rot } | null {
  for (const rot of turnOrder(inst.kind, spec)) {
    const spot = findFreeSpot(lib, inst, spec, rot);
    if (spot) return { ...spot, rot };
  }
  return null;
}

/** First free valid landing for spec turned rot, scanning front-left to back-right in 0.5 steps. */
export function findFreeSpot(lib: LibraryBin[], inst: CaseInstance, spec: Foot, rot: Rot, skip = -1): { x: number; y: number } | null {
  const c = CASES[inst.kind], { w, h } = footprint(spec, rot);
  const taken = inst.placements.flatMap((p, i) => (i === skip ? [] : [rectOf(lib, p)].filter((r): r is Rect => !!r)));
  for (let y = 0; y + h <= c.cellsY + EPS; y += 0.5)
    for (let x = 0; x + w <= c.cellsX + EPS; x += 0.5) {
      const r = { x, y, w, h };
      if (landsOk(inst.kind, spec, rot, x, y) && !taken.some((t) => overlaps(r, t))) return { x, y };
    }
  return null;
}

/**
 * G-04: why this bin is too tall for this kind of case, or null when it fits under the lid. The one rule (and sentence,
 * after the bin's name) that Checks, Place, the library chip and guided step 2 share.
 */
export function tooTallFor(kind: CaseKind, spec: Pick<BinSpec, "height">): string | null {
  const mm = heightMm(spec.height), max = CASES[kind].maxBinHeightMm;
  return mm > max + EPS ? `is ${mm} mm tall; the ${CASES[kind].name} takes ${max} mm.` : null;
}

/** All problems in one case: missing bins, off-grid, outside, overlaps, too tall. */
export function caseIssues(project: Project, inst: CaseInstance): LayoutIssue[] {
  const out: LayoutIssue[] = [];
  const lib = project.library;
  const rects = inst.placements.map((p) => rectOf(lib, p));
  inst.placements.forEach((p, i) => {
    const s = specOf(lib, p);
    const name = nameOf(project, p);
    const at = { placement: i, caseId: inst.id };
    if (!s) return out.push({ level: "block", message: `${name} v${p.ref?.version ?? 0} is not in the library.`, ...at });
    const r = rects[i]!;
    if (!onHalfGrid(p.x) || !onHalfGrid(p.y)) out.push({ level: "block", message: `${name} is not on the half-cell grid.`, ...at });
    else if (LANDING_RULE === "nodes" && !halfStripInColumn(inst.kind, s, p.rot, p.x))
      out.push({ level: "block", message: `${name} has its half strip on the wrong side: in the ${CASES[inst.kind].name} it belongs in the half column (turn it 180°).`, ...at });
    else if (!landsOk(inst.kind, s, p.rot, p.x, p.y))
      out.push({ level: "block", message: `${name} is off the floor nodes: its base rings would not sit on the grid.`, ...at });
    if (!inside(r, inst.kind)) out.push({ level: "block", message: `${name} (${r.w} x ${r.h}) sticks out of the ${CASES[inst.kind].name}.`, ...at });
    for (let j = 0; j < i; j++) {
      const o = rects[j];
      if (o && overlaps(r, o)) {
        const other = nameOf(project, inst.placements[j]!);
        out.push({ level: "block", message: `${name} overlaps ${other}.`, ...at });
      }
    }
    const tall = tooTallFor(inst.kind, s);
    if (tall) out.push({ level: "warn", message: `${name} ${tall}`, ...at });
    const bed = checkBin(s, project.settings, [] /* the bed is an app rule */).find((x) => x.code === "bed");
    if (bed) out.push({ level: "warn", message: `${name}: ${bed.message}`, ...at });
  });
  return out;
}

/** P-01/P-02, T144: a 320/330 lid has two spots, a 120 one; no case sits on itself or in a loop; each spot holds a 120 case; a 120 sits on one lid spot at most. */
export function lidIssues(project: Project): LayoutIssue[] {
  const out: LayoutIssue[] = [];
  const seen = new Map<string, string>();
  for (const inst of project.cases) {
    if (!inst.lidSpots) continue;
    const name = CASES[inst.kind].name;
    if (spotCount(inst.kind) === 0) {
      if (inst.lidSpots.some(Boolean)) out.push({ level: "block", message: `A ${name} has no lid spots.`, caseId: inst.id });
      continue;
    }
    for (const id of inst.lidSpots) {
      if (!id) continue;
      const target = project.cases.find((c) => c.id === id);
      if (!target) out.push({ level: "block", message: `Lid spot on ${caseLabel(project, inst)} points at a missing case.`, caseId: inst.id });
      else if (id === inst.id) out.push({ level: "block", message: `${caseLabel(project, inst)} can't sit on itself.`, caseId: inst.id });
      else if (below(project, inst.id).some((c) => c.id === id)) out.push({ level: "block", message: `${caseLabel(project, target)} and ${caseLabel(project, inst)} sit on each other.`, caseId: inst.id });
      else if (target.kind !== "120") out.push({ level: "block", message: `Only a T-BOXX 120 hooks onto a lid; ${caseLabel(project, target)} is a ${CASES[target.kind].name}.`, caseId: inst.id });
      else if (seen.has(id)) out.push({ level: "block", message: `${caseLabel(project, target)} is on two lid spots.`, caseId: inst.id });
      else seen.set(id, inst.id);
    }
  }
  return out;
}

export function projectIssues(project: Project): LayoutIssue[] {
  return [...project.cases.flatMap((c) => caseIssues(project, c)), ...lidIssues(project)];
}

/** The default label: "320 #1", "120 #2", numbered per kind in project order. */
export function defaultCaseLabel(project: Project, inst: CaseInstance): string {
  const same = project.cases.filter((c) => c.kind === inst.kind);
  return `${inst.kind} #${same.indexOf(inst) + 1}`;
}

/** T264 (A74): what a case is called everywhere: its own name, else the default label. */
export function caseLabel(project: Project, inst: CaseInstance): string {
  return inst.name?.trim() || defaultCaseLabel(project, inst);
}

/** A case as a card or anchor title: "T-BOXX 320 #1" by default, just the name when it has one. */
export const caseTag = (project: Project, inst: CaseInstance): string => inst.name?.trim() || `T-BOXX ${defaultCaseLabel(project, inst)}`;

/** Per-bin checks from the workshop (floor guard, footprint) for the case it sits in. */
export function binIssuesInCase(spec: BinSpec, inst: CaseInstance, bed: { bedX: number; bedY: number }) {
  return checkBin(spec, { caseKind: inst.kind, ...bed });
}

// --- T128 (A27, GH #1): a bin dropped on a half space trims to fit ------------------------------
/**
 * A half space: a free 0.5-wide strip (the 120's half column, or a 0.5 gap beside a half strip) where no whole bin can
 * land under PL-01's node rule. When the point `at` (cells) lies where no valid landing of the bin as it is covers it,
 * but a copy trimmed to 0.5 across that strip lands there, this returns the trimmed footprint (unrotated, as saved),
 * where it goes and how it turns. The other axis keeps its size. Null when the bin fits as it is, or trimming doesn't help.
 * `taken` = the other bins' rects. `rots` = the turns to try for the bin as it is, best first.
 */
export function trimToFit(kind: CaseKind, spec: Foot, taken: Rect[], at: { x: number; y: number }, rots: Rot[] = [0, 180, 90, 270]):
  { footprintX: number; footprintY: number; x: number; y: number; rot: Rot } | null {
  const c = CASES[kind];
  const free = (r: Rect) => inside(r, kind) && !taken.some((t) => overlaps(r, t));
  const covers = (r: Rect) => at.x >= r.x - EPS && at.x <= r.x + r.w + EPS && at.y >= r.y - EPS && at.y <= r.y + r.h + EPS;
  if (at.x < 0 || at.y < 0 || at.x > c.cellsX || at.y > c.cellsY) return null;
  // The bin as it is: any valid landing that covers the point wins.
  for (const rot of rots) {
    const { w, h } = footprint(spec, rot);
    for (let y = Math.max(0, snapHalf(at.y - h)); y <= at.y + EPS; y += 0.5)
      for (let x = Math.max(0, snapHalf(at.x - w)); x <= at.x + EPS; x += 0.5) {
        const r = { x, y, w, h };
        if (covers(r) && free(r) && landsOk(kind, spec, rot, x, y)) return null;
      }
  }
  let best: { footprintX: number; footprintY: number; x: number; y: number; rot: Rot; d: number } | null = null;
  for (const rot of rots) {
    const { w, h } = footprint(spec, rot), turned = rot === 90 || rot === 270;
    // Across x: the strip under the point becomes the bin's width; across y: its depth.
    for (const axis of ["x", "y"] as const) {
      if ((axis === "x" ? w : h) < 1 - EPS) continue;
      const pw = axis === "x" ? 0.5 : w, ph = axis === "y" ? 0.5 : h;
      // Unrotated footprint of the trimmed copy: the placed axis maps back through the turn.
      const t = turned ? { footprintX: ph, footprintY: pw } : { footprintX: pw, footprintY: ph };
      const s0 = axis === "x" ? Math.floor(at.x * 2 + EPS) / 2 : Math.floor(at.y * 2 + EPS) / 2;
      for (const r2 of [rot, ((rot + 180) % 360) as Rot]) {
        const other = axis === "x" ? at.y - ph / 2 : at.x - pw / 2;
        for (let o = Math.max(0, snapHalf(other - 1.5)); o <= other + 1.5 + EPS; o += 0.5) {
          const x = axis === "x" ? s0 : o, y = axis === "x" ? o : s0, r = { x, y, w: pw, h: ph };
          if (!covers(r) || !free(r) || !landsOk(kind, t, r2, x, y)) continue;
          const d = Math.hypot(x + pw / 2 - at.x, y + ph / 2 - at.y) + (r2 === rot ? 0 : 0.01);
          if (!best || d < best.d - EPS) best = { ...t, x, y, rot: r2, d };
        }
      }
    }
  }
  return best && { footprintX: best.footprintX, footprintY: best.footprintY, x: best.x, y: best.y, rot: best.rot };
}
