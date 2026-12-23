// Library bins with auto-numbered versions (W-01, W-02). Placements point at
// one version; saving a new version never moves them unless asked to.
import { EDGE_LABEL, heightMm, withDefaults, type BinSpec, LABEL_STYLE_NAME } from "./bin.ts";
import { CASES, planPlace, type CaseKind } from "./cases.ts";
import { footprint } from "./layout.ts";
import { newBinSpec } from "./defaults.ts";
import { placeKey } from "./labels.ts";
import { designBin, type CaseInstance, type LibraryBin, type Project } from "./project.ts";

export const latest = (b: LibraryBin) => b.versions[b.versions.length - 1]!;
/** The design's name and tint are its latest version's. */
export const nameOfDesign = (b: LibraryBin) => designBin(b).name;
export const tintOfDesign = (b: LibraryBin) => designBin(b).tint;
export function renameDesign(b: LibraryBin, name: string) { designBin(b).name = name; }
/** undefined = picked from the name. */
export function tintDesign(b: LibraryBin, tint: string | undefined) { const bin = designBin(b); if (tint === undefined) delete bin.tint; else bin.tint = tint; }

const entries = (s: BinSpec) => JSON.stringify(Object.entries(withDefaults(s)).sort());
/** Equal specs, where a field a spec lacks (an old save) counts as its default. */
export const sameSpec = (a: BinSpec, b: BinSpec) => entries(a) === entries(b);

const mm = (n: number) => String(Math.round(n * 100) / 100);
const yn = (b: boolean) => (b ? "on" : "off");
const edge = (e: string) => EDGE_LABEL[e as keyof typeof EDGE_LABEL] ?? e;
const q = (t: string) => (t ? `"${t}"` : "none");
const LABEL_NAME = { shelf: "shelf", slot: "horizontal slot", vslot: "vertical slot", cullenect: "Cullenect" };

/** The changes between two specs as short phrases ("height 63.5 → 68 mm"); empty when they are the same (VR-01). */
export function specChanges(from: BinSpec, to: BinSpec): string[] {
  const a = withDefaults(from), b = withDefaults(to), out: string[] = [];
  if (a.footprintX !== b.footprintX || a.footprintY !== b.footprintY)
    out.push(`footprint ${a.footprintX} × ${a.footprintY} → ${b.footprintX} × ${b.footprintY} cells`);
  if (heightMm(a.height) !== heightMm(b.height)) out.push(`height ${mm(heightMm(a.height))} → ${mm(heightMm(b.height))} mm`);
  // T265: counted as dividers (the ratios are one per compartment); the same number moved is a spacing change.
  for (const [name, was, now] of [["across", a.zonesX, b.zonesX], ["front to back", a.zonesY, b.zonesY]] as const) {
    if (was === now) continue;
    const n = was.split(",").length - 1, m = now.split(",").length - 1;
    out.push(n === m ? `divider spacing ${name} changed` : `dividers ${name} ${n} → ${m}`);
  }
  if (a.dividerHeight !== b.dividerHeight) out.push(`divider height ${a.dividerHeight}% → ${b.dividerHeight}%`);
  if (a.dividerLabels !== b.dividerLabels) out.push(`divider labels ${q(a.dividerLabels)} → ${q(b.dividerLabels)}`);
  const ls = (s: BinSpec) => (s.labels === undefined ? "the old fields" : s.labels.map((e) => `${e.col === undefined ? edge(e.face) : placeKey(e)} ${LABEL_NAME[e.kind]}${e.text ? ` “${e.text}”` : ""}`).join(", ") || "none");
  if (JSON.stringify(a.labels) !== JSON.stringify(b.labels)) out.push(`labels ${ls(a)} → ${ls(b)}`);
  if (a.cullenectWidth !== b.cullenectWidth) out.push(`Cullenect width ${a.cullenectWidth ? mm(a.cullenectWidth) : "auto"} → ${b.cullenectWidth ? `${mm(b.cullenectWidth)} mm` : "auto"}`);
  if (a.label !== b.label) out.push(`label ${yn(a.label)} → ${yn(b.label)}`);
  if (a.labelStyle !== b.labelStyle) out.push(`label style ${LABEL_STYLE_NAME[a.labelStyle].toLowerCase()} → ${LABEL_STYLE_NAME[b.labelStyle].toLowerCase()}`);
  if (a.labelEdge !== b.labelEdge) out.push(`label edge ${edge(a.labelEdge)} → ${edge(b.labelEdge)}`);
  if (a.labelTextFacing !== b.labelTextFacing) out.push(`label text facing ${a.labelTextFacing === "auto" ? "auto" : edge(a.labelTextFacing)} → ${b.labelTextFacing === "auto" ? "auto" : edge(b.labelTextFacing)}`);
  if (a.labelText !== b.labelText) out.push(`label text ${q(a.labelText)} → ${q(b.labelText)}`);
  if (a.labelHeight !== b.labelHeight) out.push(`label height ${mm(a.labelHeight)} → ${mm(b.labelHeight)} mm`);
  if (a.textSize !== b.textSize) out.push(`text size ${mm(a.textSize)} → ${mm(b.textSize)}`);
  if (a.cardDepth !== b.cardDepth) out.push(`card depth ${mm(a.cardDepth)} → ${mm(b.cardDepth)} mm`);
  if (a.cardThickness !== b.cardThickness) out.push(`card thickness ${mm(a.cardThickness)} → ${mm(b.cardThickness)} mm`);
  const wt = (s: BinSpec) => s.wallThickness ?? 1.5, dt = (s: BinSpec) => s.dividerThickness ?? 1.5; // T138; older saves lack them
  if (wt(a) !== wt(b)) out.push(`wall thickness ${mm(wt(a))} → ${mm(wt(b))} mm`);
  if (dt(a) !== dt(b)) out.push(`divider thickness ${mm(dt(a))} → ${mm(dt(b))} mm`);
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

/** A60 (Q72), "this project only": this project takes its own copy of a saved bin, every version under a new id, and
 *  its placements use the copy; other projects keep the original. */
export function ownCopy(p: Project, binId: string, id: string): LibraryBin {
  const copy: LibraryBin = { id, versions: structuredClone(p.library.find((b) => b.id === binId)!.versions) };
  p.library.push(copy);
  for (const c of p.cases) for (const q of c.placements) if (q.ref?.id === binId) q.ref.id = id;
  return copy;
}

export function addBin(p: Project, id: string, name: string, spec: BinSpec, note?: string, tint?: string): LibraryBin {
  const bin: LibraryBin = { id, versions: [{ n: 1, createdAt: new Date().toISOString(), ...(note ? { note } : {}), bin: { spec: { ...spec }, name: name.trim() || "Bin", ...(tint ? { tint } : {}) } }] };
  p.library.push(bin);
  return bin;
}

/** A new library bin of a preset size (PL-03 chips, guided step 2 swaps): "2x3", then "2x3 (2)" ... */
export function addSizeBin(p: Project, id: string, x: number, y: number): LibraryBin {
  const same = p.library.filter((b) => nameOfDesign(b).startsWith(`${x}x${y}`)).length;
  return addBin(p, id, `${x}x${y}${same ? ` (${same + 1})` : ""}`, newBinSpec(x, y));
}

/** Appends v(n+1) and returns its number. */
export function addVersion(p: Project, binId: string, spec: BinSpec, note?: string): number {
  const bin = p.library.find((b) => b.id === binId);
  if (!bin) throw new Error(`No library bin ${binId}`);
  const n = latest(bin).n + 1;
  const now = designBin(bin); // the new version keeps the design's name and tint
  bin.versions.push({ n, createdAt: new Date().toISOString(), ...(note ? { note } : {}), bin: { spec: { ...spec }, name: now.name, ...(now.tint !== undefined ? { tint: now.tint } : {}) } });
  return n;
}

/** Placements of binId that are on a version other than n. */
export function placementsBehind(p: Project, binId: string, n: number): number {
  return p.cases.reduce((sum, c) => sum + c.placements.filter((q) => q.ref?.id === binId && q.ref.version !== n).length, 0);
}

/** Moves placements of binId to version n. `only` limits it to those copies ("caseId:index"); none given = all. */
export function updatePlacements(p: Project, binId: string, n: number, only?: ReadonlySet<string>): number {
  let moved = 0;
  for (const c of p.cases) c.placements.forEach((q, i) => {
    if (q.ref?.id === binId && q.ref.version !== n && (!only || only.has(`${c.id}:${i}`))) { q.ref.version = n; moved++; }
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
  /** Where it sits, in the plan's own labels: "A–B, 1–2" (I-04). */
  place: string;
  /** Height of v(n) against the case limit. */
  fits: boolean;
  maxMm: number;
}

/** Copies of binId still on a version other than n, with their place and whether v(n) fits the case's height limit. */
export function copiesBehind(p: Project, binId: string, n: number): BehindCopy[] {
  const bin = p.library.find((b) => b.id === binId);
  const next = bin?.versions.find((v) => v.n === n)?.bin.spec;
  const out: BehindCopy[] = [];
  for (const c of p.cases) c.placements.forEach((q, i) => {
    if (q.ref?.id !== binId || q.ref.version === n) return;
    const old = bin?.versions.find((v) => v.n === q.ref!.version)?.bin.spec ?? next;
    const maxMm = CASES[c.kind].maxBinHeightMm;
    out.push({
      key: `${c.id}:${i}`, caseId: c.id, caseKind: c.kind, version: q.ref.version,
      place: planPlace(c.kind, { x: q.x, y: q.y, ...footprint(next ?? old!, q.rot) }),
      fits: !next || heightMm(next.height) <= maxMm + 1e-6, maxMm,
    });
  });
  return out;
}

export const placementCount = (p: Project, binId: string) =>
  p.cases.reduce((sum, c) => sum + c.placements.filter((q) => q.ref?.id === binId).length, 0);

/** Removes a library bin only when nothing is placed from it. */
export function removeBin(p: Project, binId: string): boolean {
  if (placementCount(p, binId)) return false;
  p.library = p.library.filter((b) => b.id !== binId);
  return true;
}

/** What an Undo keeps: the cases, and only the saved bins its action changes. The library is shared with other projects, so it is never put back whole (A60). */
/** `added`: saved bins the action made (A60: this project's own copy of one), which Undo takes away again. */
export interface Before { cases: CaseInstance[]; bins: LibraryBin[]; added?: string[] }
export const keepBefore = (p: Project, binIds: readonly string[]): Before => structuredClone({ cases: p.cases, bins: p.library.filter((b) => binIds.includes(b.id)) });
export function putBack(p: Project, before: Before) {
  const { cases, bins, added } = structuredClone(before);
  p.cases = cases;
  if (added) p.library = p.library.filter((b) => !added.includes(b.id));
  for (const bin of bins) {
    const i = p.library.findIndex((b) => b.id === bin.id);
    if (i < 0) p.library.push(bin);
    else p.library[i] = bin;
  }
}
