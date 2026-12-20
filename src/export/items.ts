// What the Export tab offers: one row per distinct bin spec. Placed bins come
// first (checked, with how many are placed); unplaced library bins follow so
// they can be picked too. Versions with identical specs render once.
import { checkBin, type BinSpec } from "../model/bin.ts";
import { sameSpec } from "../model/library.ts";
import type { Project } from "../model/project.ts";
import { safeName } from "./zip.ts";

export interface ExportItem {
  key: string;            // stable row id: binId@version of the first match
  name: string;           // "Screws v2"
  file: string;           // "Screws_v2" (no extension)
  spec: BinSpec;
  placed: number;         // copies placed across all cases
  blocked: string | null; // a checkBin block message, or null
  bedWarn: string | null; // does not fit the project's print bed (G-06)
}

export function exportItems(p: Project): ExportItem[] {
  const placed = new Map<string, number>();
  for (const c of p.cases) for (const q of c.placements) {
    const k = `${q.binId}@${q.version}`;
    placed.set(k, (placed.get(k) ?? 0) + 1);
  }
  const rows: ExportItem[] = [];
  const add = (binName: string, k: string, n: number, spec: BinSpec, count: number) => {
    const same = rows.find((r) => sameSpec(r.spec, spec));
    if (same) { same.placed += count; return; }
    const issues = checkBin(spec, p.settings);
    const block = issues.find((i) => i.level === "block");
    const bed = issues.find((i) => i.code === "bed");
    rows.push({ key: k, name: `${binName} v${n}`, file: `${safeName(binName)}_v${n}`, spec, placed: count, blocked: block?.message ?? null, bedWarn: bed?.message ?? null });
  };
  for (const b of p.library) for (const v of b.versions) {
    const k = `${b.id}@${v.n}`;
    if (placed.has(k)) add(b.name, k, v.n, v.spec, placed.get(k)!);
  }
  for (const b of p.library) {
    const v = b.versions[b.versions.length - 1];
    if (v && !placed.has(`${b.id}@${v.n}`) && ![...placed.keys()].some((k) => k.startsWith(b.id + "@"))) add(b.name, `${b.id}@${v.n}`, v.n, v.spec, 0);
  }
  return rows;
}

/** Cache key: same generator + entry + defines means the same STL bytes. */
export const cacheKey = (generator: string, entry: string, defines: string[]) =>
  `${generator}|${entry}|${JSON.stringify(defines)}`;
