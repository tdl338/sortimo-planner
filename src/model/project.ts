// Project document (S-01 save/share). schemaVersion first: share links and
// saved files outlive the code, so every load goes through migrate().
import { withDefaults, type BinSpec } from "./bin.ts";
import type { CaseKind } from "./cases.ts";

export const SCHEMA_VERSION = 1;

export interface BinVersion { n: number; note?: string; spec: BinSpec; createdAt: string }
export interface LibraryBin { id: string; name: string; versions: BinVersion[] }
export interface Placement { binId: string; version: number; x: number; y: number; rot: 0 | 90 | 180 | 270 }
export interface CaseInstance { id: string; kind: CaseKind; placements: Placement[]; lidSpots?: [string | null, string | null] }

export interface Project {
  schemaVersion: typeof SCHEMA_VERSION;
  name: string;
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

export function migrate(doc: unknown): Project {
  const d = doc as { schemaVersion?: number };
  if (!d || typeof d !== "object") throw new Error("Not a project file.");
  if (d.schemaVersion === SCHEMA_VERSION) return fillSpecs(d as Project);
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
