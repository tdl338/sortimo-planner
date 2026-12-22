// Project document (S-01 save/share). schemaVersion first: share links and
// saved files outlive the code, so every load goes through migrate().
import { withDefaults, type BinSpec } from "./bin.ts";
import type { CaseKind } from "./cases.ts";
import { footprint, specOf } from "./layout.ts";

/**
 * 1: 320/330 drawn portrait (6 x 8 cells). 2: landscape (8 x 6): migrate() turns a version 1
 * layout 90 degrees so every bin keeps its place in the case.
 */
export const SCHEMA_VERSION = 2;

export interface BinVersion { n: number; note?: string; spec: BinSpec; createdAt: string }
export interface LibraryBin { id: string; name: string; versions: BinVersion[]; /** PL-06: one of the six preset tints, or a custom "#rrggbb" (A30); left out = picked from the name. */ tint?: string }
export interface Placement { binId: string; version: number; x: number; y: number; rot: 0 | 90 | 180 | 270 }
export interface CaseInstance { id: string; kind: CaseKind; placements: Placement[]; lidSpots?: [string | null, string | null] }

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

/** Cells across and deep of a 320/330 in schema 1 (portrait). */
const V1_DEPTH = 8;

/**
 * Schema 1 -> 2: the 320/330 turned from portrait (6 x 8) to landscape (8 x 6). The whole layout
 * is turned 90 degrees counter-clockwise, like turning the case on the table: each placement
 * (x, y, w x h) becomes (8 - y - h, x, h x w) with rot + 90, so bins keep their place, their
 * label edge and their neighbors. The two lid spots swap places (what was at the front is now
 * on the right). 120s are not changed. Returns a new project; the input is left alone.
 */
function v1ToV2(d: Record<string, unknown>): Project {
  const lib = Array.isArray(d.library) ? (d.library as LibraryBin[]) : [];
  const cases = Array.isArray(d.cases) ? (d.cases as CaseInstance[]) : [];
  const turned = cases.map((c) => {
    if (!c || (c.kind !== "320" && c.kind !== "330") || !Array.isArray(c.placements)) return c;
    const out: CaseInstance = {
      ...c,
      placements: c.placements.map((q) => {
        const s = q && specOf(lib, q);
        if (!s || typeof q.x !== "number" || typeof q.y !== "number" || ![0, 90, 180, 270].includes(q.rot)) return q; // checkShape / the layout checks report it
        const h = footprint(s, q.rot).h;
        return { ...q, x: V1_DEPTH - q.y - h, y: q.x, rot: ((q.rot + 90) % 360) as Placement["rot"] };
      }),
    };
    if (Array.isArray(c.lidSpots)) out.lidSpots = [c.lidSpots[1] ?? null, c.lidSpots[0] ?? null];
    return out;
  });
  return { ...d, schemaVersion: SCHEMA_VERSION, cases: turned } as unknown as Project;
}

export function migrate(doc: unknown): Project {
  const d = doc as { schemaVersion?: number };
  if (!d || typeof d !== "object") throw new Error("Not a project file.");
  if (d.schemaVersion === SCHEMA_VERSION) return fillSpecs(d as Project);
  if (d.schemaVersion === 1) return fillSpecs(v1ToV2(d as Record<string, unknown>));
  throw new Error(`Unsupported project schemaVersion ${d.schemaVersion}.`);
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
  return p;
}
