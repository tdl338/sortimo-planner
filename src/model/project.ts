// Project document (S-01 save/share). schemaVersion first: share links and
// saved files outlive the code, so every load goes through migrate() (schema 3 and 4, Q47).
import { withDefaults, type BinSpec } from "./bin.ts";
import { cleanLabelFields } from "./labels.ts";
import type { CaseKind } from "./cases.ts";

/**
 * 4 (T192, A49): one Bin type holds a bin's data (spec, name, tint) wherever it lives: a placement's own `bin`, or
 * a library design's version. A placement holds exactly one of `bin` (loose) or `ref` (a design and a version).
 * 3 (Lane O, Q47): linked (binId + version) or loose (spec, name, tint on the placement); read by migrate().
 * Older files and links are refused, not migrated.
 */
export const SCHEMA_VERSION = 4;

/** A bin's data. `name` "" = not named; the display name is binTitle(). `tint`: one of the six presets or a custom "#rrggbb" (A30); left out = picked from the name. */
export interface Bin { spec: BinSpec; name: string; tint?: string }
/** A design's version. The design's own name and tint are those of its latest version's bin. */
export interface BinVersion { n: number; note?: string; createdAt: string; bin: Bin }
export interface LibraryBin { id: string; versions: BinVersion[] }
export type Rot = 0 | 90 | 180 | 270;
/** id: points at one placed bin (Workshop, step 3, Undo); made on place and on load, not written to the link. */
interface Spot { id: string; x: number; y: number; rot: Rot }
export interface BinRef { id: string; version: number }
/** Exactly one of `bin` (loose) or `ref` (linked); tsc enforces it. */
export type Placement = Spot & ({ bin: Bin; ref?: never } | { ref: BinRef; bin?: never });

/** The design's current bin: its latest version's. */
export const designBin = (b: LibraryBin): Bin => b.versions[b.versions.length - 1]!.bin;

/** The display name: the name, else the label text, else the size ("2 × 3"). Not stored, so it follows the label text. */
export const binTitle = (bin: Bin): string => bin.name.trim() || (bin.spec.label && bin.spec.labelText.trim()) || `${bin.spec.footprintX} × ${bin.spec.footprintY}`;

/**
 * The one resolver for a placed bin. Loose: its own bin. Linked: that version's spec with the design's
 * current name and tint (a placement on an older version shows the current ones). Undefined when the
 * design or the version is missing.
 */
export function binOf(p: Pick<Project, "library">, q: Pick<Placement, "bin" | "ref">): Bin | undefined {
  if (q.bin) return q.bin;
  const d = p.library.find((b) => b.id === q.ref!.id), v = d?.versions.find((x) => x.n === q.ref!.version);
  if (!d || !v) return undefined;
  const now = designBin(d);
  return { spec: v.bin.spec, name: now.name, ...(now.tint !== undefined ? { tint: now.tint } : {}) };
}
/**
 * Lid spots: a 320/330 has two, a 120 one (T144: a 120 on a 120). Each holds a 120's case id or null.
 */
/** T264 (A74): `name` is the person's own name for the case (80 characters at most); without it the case shows its default label ("320 #1"). Additive: schema 4 stays. */
export interface CaseInstance { id: string; kind: CaseKind; placements: Placement[]; lidSpots?: (string | null)[]; name?: string }
export const CASE_NAME_MAX = 80;

export interface Project {
  schemaVersion: typeof SCHEMA_VERSION;
  name: string;
  /** ms since epoch of the last edit; stamped by the store (ON-02). */
  edited?: number;
  settings: { bedX: number; bedY: number };
  library: LibraryBin[];
  cases: CaseInstance[];
}

export const newProject = (): Project => ({
  schemaVersion: SCHEMA_VERSION,
  name: "Untitled",
  settings: { bedX: 256, bedY: 256 },
  library: [],
  cases: [],
});

let seq = 0;
/** A placement id, unique within the page. */
export const newPlacementId = () => `q${Date.now().toString(36)}${(seq++).toString(36)}`;

export const OLD_PROJECT = "This project was made with an older version of the planner and can't be opened.";

export function migrate(doc: unknown): Project {
  const d = doc as { schemaVersion?: number };
  if (!d || typeof d !== "object") throw new Error("Not a project file.");
  if (d.schemaVersion === SCHEMA_VERSION) return withIds(fillSpecs(d as Project));
  if (d.schemaVersion === 3) return withIds(fillSpecs(from3(d)));
  if (typeof d.schemaVersion === "number" && d.schemaVersion < 3) throw new Error(OLD_PROJECT);
  throw new Error(`Unsupported project schemaVersion ${d.schemaVersion}.`);
}

/** Schema 3 -> 4: name and tint move from the type and the loose placement into the bin. Safe on damaged input: checkShape reports it. */
function from3(d: object): Project {
  const o = d as Record<string, any>;
  const bin = (spec: unknown, name: unknown, tint: unknown): Bin => ({ spec: spec as BinSpec, name: typeof name === "string" ? name : "", ...(typeof tint === "string" ? { tint } : {}) });
  const library = Array.isArray(o.library) ? o.library.map((t: any) => !t || typeof t !== "object" || !Array.isArray(t.versions) ? t : ({
    id: t.id,
    versions: t.versions.map((v: any) => !v || typeof v !== "object" ? v : ({ n: v.n, ...(v.note !== undefined ? { note: v.note } : {}), createdAt: v.createdAt, bin: bin(v.spec, t.name, t.tint) })),
  })) : o.library;
  const cases = Array.isArray(o.cases) ? o.cases.map((c: any) => !c || typeof c !== "object" || !Array.isArray(c.placements) ? c : ({
    ...c,
    placements: c.placements.map((q: any) => {
      if (!q || typeof q !== "object") return q;
      const { spec, name, tint, binId, version, ...spot } = q;
      return spec !== undefined ? { ...spot, bin: bin(spec, name, tint) } : { ...spot, ref: { id: binId, version } };
    }),
  })) : o.cases;
  return { ...o, schemaVersion: SCHEMA_VERSION, library, cases } as Project;
}

/** Every placement gets an id (links leave them out). */
export function withIds(p: Project): Project {
  const seen = new Set<string>();
  for (const c of Array.isArray(p.cases) ? p.cases : [])
    for (const q of Array.isArray(c?.placements) ? c.placements : [])
      if (q && typeof q === "object") {
        if (typeof q.id !== "string" || seen.has(q.id)) q.id = newPlacementId();
        seen.add(q.id);
      }
  return p;
}

/**
 * Bins saved before a BinSpec field existed lack it. Every way in (file, share link, autosave) goes
 * through migrate(), so the missing fields get the generator defaults here, once.
 */
function fillSpecs(p: Project): Project {
  const fill = (b: unknown) => { const x = b as Bin | undefined; if (x && typeof x === "object" && x.spec && typeof x.spec === "object") { x.spec = cleanLabelFields(withDefaults(x.spec)); if (typeof x.name !== "string") x.name = ""; } };
  if (Array.isArray(p.library))
    for (const t of p.library)
      if (Array.isArray(t?.versions)) for (const v of t.versions) fill(v?.bin);
  if (Array.isArray(p.cases))
    for (const c of p.cases)
      if (Array.isArray(c?.placements)) for (const q of c.placements) fill(q?.bin);
  // T264: a case name is a short trimmed string; an empty one (or a non-string) is dropped, so the case shows its default label.
  if (Array.isArray(p.cases))
    for (const c of p.cases)
      if (c && typeof c === "object" && "name" in c) {
        const n = typeof c.name === "string" ? c.name.trim().slice(0, CASE_NAME_MAX) : "";
        if (n) c.name = n; else delete c.name;
      }
  return p;
}
