// Library bins with auto-numbered versions (W-01, W-02). Placements point at
// one version; saving a new version never moves them unless asked to.
import { heightMm, withDefaults, type BinSpec } from "./bin.ts";
import { CASES, type CaseKind } from "./cases.ts";
import { footprint } from "./layout.ts";
import type { LibraryBin, Project } from "./project.ts";

export const latest = (b: LibraryBin) => b.versions[b.versions.length - 1]!;

const entries = (s: BinSpec) => JSON.stringify(Object.entries(withDefaults(s)).sort());
/** Equal specs, where a field a spec lacks (an old save) counts as its default. */
export const sameSpec = (a: BinSpec, b: BinSpec) => entries(a) === entries(b);

export function addBin(p: Project, id: string, name: string, spec: BinSpec, note?: string): LibraryBin {
  const bin: LibraryBin = { id, name: name.trim() || "Bin", versions: [{ n: 1, spec: { ...spec }, createdAt: new Date().toISOString(), ...(note ? { note } : {}) }] };
  p.library.push(bin);
  return bin;
}

/** Appends v(n+1) and returns its number. */
export function addVersion(p: Project, binId: string, spec: BinSpec, note?: string): number {
  const bin = p.library.find((b) => b.id === binId);
  if (!bin) throw new Error(`No library bin ${binId}`);
  const n = latest(bin).n + 1;
  bin.versions.push({ n, spec: { ...spec }, createdAt: new Date().toISOString(), ...(note ? { note } : {}) });
  return n;
}

/** Placements of binId that are on a version other than n. */
export function placementsBehind(p: Project, binId: string, n: number): number {
  return p.cases.reduce((sum, c) => sum + c.placements.filter((q) => q.binId === binId && q.version !== n).length, 0);
}

/** Moves placements of binId to version n. `only` limits it to those copies ("caseId:index"); none given = all. */
export function updatePlacements(p: Project, binId: string, n: number, only?: ReadonlySet<string>): number {
  let moved = 0;
  for (const c of p.cases) c.placements.forEach((q, i) => {
    if (q.binId === binId && q.version !== n && (!only || only.has(`${c.id}:${i}`))) { q.version = n; moved++; }
  });
  return moved;
}

export interface BehindCopy {
  /** "caseId:index", the key updatePlacements takes. */
  key: string;
  caseId: string;
  caseKind: CaseKind;
  /** Version the copy uses now. */
  version: number;
  /** Where it sits: "rows 4–6, cols 3–4" (1-based cells it covers). */
  place: string;
  /** Height of v(n) against the case limit. */
  fits: boolean;
  maxMm: number;
}

/** "rows 4–6, cols 3–4": the cells a rect covers, 1-based; a half cell counts as the cell it enters. */
export function placeText(r: { x: number; y: number; w: number; h: number }): string {
  const span = (a: number, len: number) => {
    const lo = Math.floor(a + 1e-6) + 1, hi = Math.ceil(a + len - 1e-6);
    return lo >= hi ? `${lo}` : `${lo}\u2013${hi}`;
  };
  const rows = span(r.y, r.h), cols = span(r.x, r.w);
  return `${/\u2013/.test(rows) ? "rows" : "row"} ${rows}, ${/\u2013/.test(cols) ? "cols" : "col"} ${cols}`;
}

/** Copies of binId still on a version other than n, with their place and whether v(n) fits the case's height limit. */
export function copiesBehind(p: Project, binId: string, n: number): BehindCopy[] {
  const bin = p.library.find((b) => b.id === binId);
  const next = bin?.versions.find((v) => v.n === n)?.spec;
  const out: BehindCopy[] = [];
  for (const c of p.cases) c.placements.forEach((q, i) => {
    if (q.binId !== binId || q.version === n) return;
    const old = bin?.versions.find((v) => v.n === q.version)?.spec ?? next;
    const maxMm = CASES[c.kind].maxBinHeightMm;
    out.push({
      key: `${c.id}:${i}`, caseId: c.id, caseKind: c.kind, version: q.version,
      place: placeText({ x: q.x, y: q.y, ...footprint(next ?? old!, q.rot) }),
      fits: !next || heightMm(next.height) <= maxMm + 1e-6, maxMm,
    });
  });
  return out;
}

export const placementCount = (p: Project, binId: string) =>
  p.cases.reduce((sum, c) => sum + c.placements.filter((q) => q.binId === binId).length, 0);

/** Removes a library bin only when nothing is placed from it. */
export function removeBin(p: Project, binId: string): boolean {
  if (placementCount(p, binId)) return false;
  p.library = p.library.filter((b) => b.id !== binId);
  return true;
}
