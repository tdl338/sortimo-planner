// Library bins with auto-numbered versions (W-01, W-02). Placements point at
// one version; saving a new version never moves them unless asked to.
import { withDefaults, type BinSpec } from "./bin.ts";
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

export function updatePlacements(p: Project, binId: string, n: number): number {
  let moved = 0;
  for (const c of p.cases) for (const q of c.placements) if (q.binId === binId && q.version !== n) { q.version = n; moved++; }
  return moved;
}

export const placementCount = (p: Project, binId: string) =>
  p.cases.reduce((sum, c) => sum + c.placements.filter((q) => q.binId === binId).length, 0);

/** Removes a library bin only when nothing is placed from it. */
export function removeBin(p: Project, binId: string): boolean {
  if (placementCount(p, binId)) return false;
  p.library = p.library.filter((b) => b.id !== binId);
  return true;
}
