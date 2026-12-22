// Project document (S-01 save/share). schemaVersion first: share links and
// saved files outlive the code, so every load goes through migrate() (schema 3 only, Q47).
import { withDefaults, type BinSpec } from "./bin.ts";
import type { CaseKind } from "./cases.ts";

/**
 * 3 (Lane O, Q47): a placement is linked (binId + version) or loose (its own spec); every
 * placement has an id. Older files and links are refused, not migrated.
 */
export const SCHEMA_VERSION = 3;

export interface BinVersion { n: number; note?: string; spec: BinSpec; createdAt: string }
export interface LibraryBin { id: string; name: string; versions: BinVersion[]; /** PL-06: one of the six preset tints, or a custom "#rrggbb" (A30); left out = picked from the name. */ tint?: string }
export type Rot = 0 | 90 | 180 | 270;
/** id: points at one placed bin (Workshop, step 3, Undo); made on place and on load, not written to the link. */
interface Spot { id: string; x: number; y: number; rot: Rot }
export interface LinkedBin extends Spot { binId: string; version: number; spec?: undefined; name?: undefined; tint?: undefined }
export interface LooseBin extends Spot { spec: BinSpec; name?: string; tint?: string; binId?: undefined; version?: undefined }
export type Placement = LinkedBin | LooseBin;
export const isLoose = (q: Placement): q is LooseBin => !!q.spec;
/**
 * Lid spots: a 320/330 has two, a 120 one (T144: a 120 on a 120). Each holds a 120's case id or null.
 */
export interface CaseInstance { id: string; kind: CaseKind; placements: Placement[]; lidSpots?: (string | null)[] }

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
  if (typeof d.schemaVersion === "number" && d.schemaVersion < SCHEMA_VERSION) throw new Error(OLD_PROJECT);
  throw new Error(`Unsupported project schemaVersion ${d.schemaVersion}.`);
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
  if (Array.isArray(p.library))
    for (const b of p.library)
      if (Array.isArray(b?.versions))
        for (const v of b.versions)
          if (v?.spec && typeof v.spec === "object") v.spec = withDefaults(v.spec);
  if (Array.isArray(p.cases))
    for (const c of p.cases)
      if (Array.isArray(c?.placements))
        for (const q of c.placements) if (q?.spec && typeof q.spec === "object") q.spec = withDefaults(q.spec);
  return p;
}
