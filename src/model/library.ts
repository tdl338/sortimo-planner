// Library bins with auto-numbered versions (W-01, W-02). Placements point at
// one version; saving a new version never moves them unless asked to.
import { EDGE_LABEL, heightMm, withDefaults, type BinSpec } from "./bin.ts";
import { CASES, type CaseKind } from "./cases.ts";
import { footprint } from "./layout.ts";
import type { LibraryBin, Project } from "./project.ts";

export const latest = (b: LibraryBin) => b.versions[b.versions.length - 1]!;

const entries = (s: BinSpec) => JSON.stringify(Object.entries(withDefaults(s)).sort());
/** Equal specs, where a field a spec lacks (an old save) counts as its default. */
export const sameSpec = (a: BinSpec, b: BinSpec) => entries(a) === entries(b);

const mm = (n: number) => String(Math.round(n * 100) / 100);
const yn = (b: boolean) => (b ? "on" : "off");
const edge = (e: string) => EDGE_LABEL[e as keyof typeof EDGE_LABEL] ?? e;
const q = (t: string) => (t ? `"${t}"` : "none");

/** The changes between two specs as short phrases ("height 63.5 → 68 mm"); empty when they are the same (VR-01). */
export function specChanges(from: BinSpec, to: BinSpec): string[] {
  const a = withDefaults(from), b = withDefaults(to), out: string[] = [];
  if (a.footprintX !== b.footprintX || a.footprintY !== b.footprintY)
    out.push(`footprint ${a.footprintX} × ${a.footprintY} → ${b.footprintX} × ${b.footprintY} cells`);
  if (heightMm(a.height) !== heightMm(b.height)) out.push(`height ${mm(heightMm(a.height))} → ${mm(heightMm(b.height))} mm`);
  if (a.zonesX !== b.zonesX) out.push(`zones X ${q(a.zonesX)} → ${q(b.zonesX)}`);
  if (a.zonesY !== b.zonesY) out.push(`zones Y ${q(a.zonesY)} → ${q(b.zonesY)}`);
  if (a.dividerHeight !== b.dividerHeight) out.push(`divider height ${a.dividerHeight}% → ${b.dividerHeight}%`);
  if (a.dividerLabels !== b.dividerLabels) out.push(`divider labels ${q(a.dividerLabels)} → ${q(b.dividerLabels)}`);
  if (a.label !== b.label) out.push(`label ${yn(a.label)} → ${yn(b.label)}`);
  if (a.labelStyle !== b.labelStyle) out.push(`label style ${a.labelStyle === "slot" ? "card slot" : "text shelf"} → ${b.labelStyle === "slot" ? "card slot" : "text shelf"}`);
  if (a.labelEdge !== b.labelEdge) out.push(`label edge ${edge(a.labelEdge)} → ${edge(b.labelEdge)}`);
  if (a.labelTextFacing !== b.labelTextFacing) out.push(`label text facing ${a.labelTextFacing === "auto" ? "auto" : edge(a.labelTextFacing)} → ${b.labelTextFacing === "auto" ? "auto" : edge(b.labelTextFacing)}`);
  if (a.labelText !== b.labelText) out.push(`label text ${q(a.labelText)} → ${q(b.labelText)}`);
  if (a.labelHeight !== b.labelHeight) out.push(`label height ${mm(a.labelHeight)} → ${mm(b.labelHeight)} mm`);
  if (a.textSize !== b.textSize) out.push(`text size ${mm(a.textSize)} → ${mm(b.textSize)}`);
  if (a.cardDepth !== b.cardDepth) out.push(`card depth ${mm(a.cardDepth)} → ${mm(b.cardDepth)} mm`);
  if (a.cardThickness !== b.cardThickness) out.push(`card thickness ${mm(a.cardThickness)} → ${mm(b.cardThickness)} mm`);
  if (a.magnets !== b.magnets) out.push(`magnets ${yn(a.magnets)} → ${yn(b.magnets)}`);
  const walls = (s: BinSpec) => (["Front", "Back", "Left", "Right"] as const).filter((w) => s[`scoop${w}`]).map((w) => w.toLowerCase()).join(", ") || "none";
  if (walls(a) !== walls(b)) out.push(`scoops ${walls(a)} → ${walls(b)}`);
  if (a.scoopRadius !== b.scoopRadius) out.push(`scoop radius ${mm(a.scoopRadius)} → ${mm(b.scoopRadius)} mm`);
  if (a.stackingLip !== b.stackingLip) out.push(`stacking lip ${yn(a.stackingLip)} → ${yn(b.stackingLip)}`);
  if (a.lipHeight !== b.lipHeight) out.push(`lip height ${mm(a.lipHeight)} → ${mm(b.lipHeight)} mm`);
  const ht = (s: BinSpec) => s.holderTexts.map(([k, t]) => `${k} “${t}”`).join(", ") || "none";
  if (ht(a) !== ht(b)) out.push(`holder card texts ${ht(a)} → ${ht(b)}`);
  if (a.cardText !== b.cardText) out.push(`card text ${q(a.cardText)} → ${q(b.cardText)}`);
  if (a.cardTextSize !== b.cardTextSize) out.push(`card text size ${mm(a.cardTextSize)} → ${mm(b.cardTextSize)}`);
  if (a.cardsInExport !== b.cardsInExport) out.push(`cards in export ${yn(a.cardsInExport)} → ${yn(b.cardsInExport)}`);
  return out;
}

/** "Name (2)", the first free number after the name's own, for a separate bin saved from an existing one. */
export function copyName(name: string, taken: readonly string[]): string {
  const base = name.replace(/ \(\d+\)$/, "");
  const used = new Set(taken);
  for (let i = 2; ; i++) if (!used.has(`${base} (${i})`)) return `${base} (${i})`;
}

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
