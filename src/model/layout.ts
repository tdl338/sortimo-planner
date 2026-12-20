// Layout rules for bins placed in a case (D-03, D-04, G-02, G-04, P-01, P-02).
// Positions and sizes are in cells (52 mm), on a 0.5 grid. x runs left to
// right, y runs front (0) to back. A 120 is 3.5 x 5: its 1.5 column is on the
// left (D-04), which is just the first 1.5 cells of x, so no special case is
// needed beyond the 0.5 grid.
import { checkBin, heightMm, type BinSpec, type Edge } from "./bin.ts";
import { CASES } from "./cases.ts";
import type { CaseInstance, LibraryBin, Placement, Project } from "./project.ts";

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

export function specOf(lib: LibraryBin[], p: Pick<Placement, "binId" | "version">): BinSpec | undefined {
  return lib.find((b) => b.id === p.binId)?.versions.find((v) => v.n === p.version)?.spec;
}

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

/** A free spot for this spec in the case, trying 0° then 90°. */
export function freeSpotFor(lib: LibraryBin[], inst: CaseInstance, spec: BinSpec): { x: number; y: number; rot: Rot } | null {
  for (const rot of [0, 90] as Rot[]) {
    const f = footprint(spec, rot);
    const spot = findFreeSpot(lib, inst, f.w, f.h);
    if (spot) return { ...spot, rot };
  }
  return null;
}

/** First free spot for a w x h rect, scanning front-left to back-right in 0.5 steps. */
export function findFreeSpot(lib: LibraryBin[], inst: CaseInstance, w: number, h: number, skip = -1): { x: number; y: number } | null {
  const c = CASES[inst.kind];
  const taken = inst.placements.flatMap((p, i) => (i === skip ? [] : [rectOf(lib, p)].filter((r): r is Rect => !!r)));
  for (let y = 0; y + h <= c.cellsY + EPS; y += 0.5)
    for (let x = 0; x + w <= c.cellsX + EPS; x += 0.5) {
      const r = { x, y, w, h };
      if (!taken.some((t) => overlaps(r, t))) return { x, y };
    }
  return null;
}

/** All problems in one case: missing bins, off-grid, outside, overlaps, too tall. */
export function caseIssues(project: Project, inst: CaseInstance): LayoutIssue[] {
  const out: LayoutIssue[] = [];
  const lib = project.library;
  const rects = inst.placements.map((p) => rectOf(lib, p));
  inst.placements.forEach((p, i) => {
    const s = specOf(lib, p);
    const name = lib.find((b) => b.id === p.binId)?.name ?? p.binId;
    const at = { placement: i, caseId: inst.id };
    if (!s) return out.push({ level: "block", message: `${name} v${p.version} is not in the library.`, ...at });
    const r = rects[i]!;
    if (!onHalfGrid(p.x) || !onHalfGrid(p.y)) out.push({ level: "block", message: `${name} is not on the half-cell grid.`, ...at });
    if (!inside(r, inst.kind)) out.push({ level: "block", message: `${name} (${r.w} x ${r.h}) sticks out of the ${CASES[inst.kind].name}.`, ...at });
    for (let j = 0; j < i; j++) {
      const o = rects[j];
      if (o && overlaps(r, o)) {
        const other = lib.find((b) => b.id === inst.placements[j]!.binId)?.name ?? "another bin";
        out.push({ level: "block", message: `${name} overlaps ${other}.`, ...at });
      }
    }
    const max = CASES[inst.kind].maxBinHeightMm;
    if (heightMm(s.height) > max + EPS)
      out.push({ level: "warn", message: `${name} is ${heightMm(s.height)} mm tall; the ${CASES[inst.kind].name} takes ${max} mm.`, ...at });    const bed = checkBin(s, project.settings).find((x) => x.code === "bed");
    if (bed) out.push({ level: "warn", message: `${name}: ${bed.message}`, ...at });
  });
  return out;
}

/** P-01/P-02: only 320/330 have lid spots; each spot holds a 120 case; a 120 sits on one lid spot at most. */
export function lidIssues(project: Project): LayoutIssue[] {
  const out: LayoutIssue[] = [];
  const seen = new Map<string, string>();
  for (const inst of project.cases) {
    if (!inst.lidSpots) continue;
    const name = CASES[inst.kind].name;
    if (CASES[inst.kind].lidSpots === 0) {
      if (inst.lidSpots.some(Boolean)) out.push({ level: "block", message: `A ${name} has no lid spots.`, caseId: inst.id });
      continue;
    }
    for (const id of inst.lidSpots) {
      if (!id) continue;
      const target = project.cases.find((c) => c.id === id);
      if (!target) out.push({ level: "block", message: `Lid spot on ${caseLabel(project, inst)} points at a missing case.`, caseId: inst.id });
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

/** "320 #1", "120 #2": numbered per kind in project order. */
export function caseLabel(project: Project, inst: CaseInstance): string {
  const same = project.cases.filter((c) => c.kind === inst.kind);
  return `${inst.kind} #${same.indexOf(inst) + 1}`;
}

/** Per-bin checks from the workshop (floor guard, footprint) for the case it sits in. */
export function binIssuesInCase(spec: BinSpec, inst: CaseInstance, bed: { bedX: number; bedY: number }) {
  return checkBin(spec, { caseKind: inst.kind, ...bed });
}
