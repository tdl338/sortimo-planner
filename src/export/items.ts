// What the Export tab offers: one row per distinct bin spec. Placed bins come
// first (checked, with how many are placed); unplaced library bins follow so
// they can be picked too. Versions with identical specs render once.
import { DEFAULT_BIN, cardDefines, checkBin, toDefines, type BinSpec } from "../model/bin.ts";
import { cardsFromPlan, issuesFrom, type PlanAnswer } from "../model/plan.ts";
import { binOf, designBin, type Placement, type Project } from "../model/project.ts";
import { caseLabel, placed as resolve, placedSpec, rectOf, turnedToFit } from "../model/layout.ts";
import { planPlace, type CaseKind } from "../model/cases.ts";
import { safeName } from "./zip.ts";

/** The same STL: equal generator arguments. Fields the generator never sees (card texts) do not tell bins apart. */
export const sameBin = (a: BinSpec, b: BinSpec) => JSON.stringify(toDefines(a)) === JSON.stringify(toDefines(b));

/** J-05: the row key a placed copy renders under. A bin turned to fit the 120's half column is its own STL (its label
 * edge turns back so the label stays on the set edge as placed), keyed binId@version@turn<rot>. */
export function placementKey(kind: CaseKind, spec: BinSpec | undefined, q: Pick<Placement, "bin" | "ref" | "rot" | "id">): string {
  // O-13: a loose bin has no type; it keys by `loose` + its generator arguments, so a finished file survives a reorder
  // and identical loose bins share a row.
  return `${q.ref ? `${q.ref.id}@${q.ref.version}` : `loose|${spec ? JSON.stringify(toDefines(spec)) : q.id}`}${spec && turnedToFit(kind, spec, q.rot) ? `@turn${q.rot}` : ""}`;
}

export interface ExportItem {
  /** "card": a printed label card (I-15), rendered with `defines`; its `spec` is a placeholder. Absent = a bin. */
  kind?: "card";
  defines?: string[];
  key: string;            // stable row id: binId@version of the first match
  name: string;           // "Screws v2", or every bin of the same shape: "Screws v2, Nails v1" (I-05)
  file: string;           // "Screws_v2", "Ferrules", "2x3" (no extension); a repeat gets _2, _3 (O-13)
  /** O-13: where the first copy sits, "320 #1, A–C, 1–2"; absent when not placed. */
  place?: string;
  spec: BinSpec;
  placed: number;         // copies placed across all cases
  cases: string[];        // ids of the cases that use it, in project order (EX-02); empty = not placed
  blocked: string | null; // a checkBin block message, or null
  /** T217: the generator's answer for this spec is not in yet: `blocked` has only the app and form rules, and cards are missing. */
  checking?: true;
  bedWarn: string | null; // does not fit the project's print bed (G-06)
}

/** `answer`: the generator's answer for a spec when it is known (plan-client planNow); blocks and cards come from it (T217). */
/** T234: `extra` is a bin that is not in the project (the Workshop's own "Export this bin"): it gets a row of its own when no row has its spec yet. */
export function exportItems(p: Project, answer: (s: BinSpec) => PlanAnswer | undefined = () => undefined, extra?: { name: string; spec: BinSpec }): ExportItem[] {
  const placed = new Map<string, number>();
  const inCases = new Map<string, string[]>();
  const firstAt = new Map<string, string>();
    for (const c of p.cases) for (const q of c.placements) {
    const k = placementKey(c.kind, binOf(p, q)?.spec, q);
    placed.set(k, (placed.get(k) ?? 0) + 1);
    const ids = inCases.get(k) ?? [];
    if (!ids.includes(c.id)) inCases.set(k, [...ids, c.id]);
    const r = firstAt.has(k) ? undefined : rectOf(p.library, q);
    if (r) firstAt.set(k, `${caseLabel(p, c)}, ${planPlace(c.kind, r)}`);
  }
  const rows: ExportItem[] = [];
  const covers = new Map<ExportItem, Map<string, number[]>>(); // bin name -> versions each row covers
  const add = (binName: string, k: string, n: number, spec: BinSpec, count: number, turned = false) => {
    const ids = inCases.get(k) ?? [];
    // I-15: a bin whose "Add to export" is on brings its label cards, once per distinct card.
    const a = answer(spec);
    if (spec.cardsInExport) for (const c of a?.plan ? cardsFromPlan(spec, a.plan) : []) {
      const ckey = `card|${c.text}|${c.length}|${c.size}|${spec.cardDepth}|${spec.cardThickness}`;
      const n = c.count * Math.max(1, count), hit = rows.find((r) => r.key === ckey);
      if (hit) hit.placed += n;
      else rows.push({ kind: "card", defines: cardDefines(c.text, c.length, c.size, spec), key: ckey, name: `Card “${c.text}” ${c.length} mm`, file: `card_${c.length}mm_${safeName(c.text)}`, spec: DEFAULT_BIN, placed: n, cases: [], blocked: null, bedWarn: null });
    }
    const same = rows.find((r) => r.kind !== "card" && sameBin(r.spec, spec));
    if (same) {
      // I-05: a row names every bin it covers ("2x3 v1, 2x3 (2) v1"; "Screws v1, v2"), not just the first.
      const vs = covers.get(same)!, list = vs.get(binName) ?? [];
      if (!list.includes(n)) vs.set(binName, [...list, n]);
      // A loose bin (n 0) has no version: "Screws v1, v2", "Holder".
      same.name = [...vs].map(([b, ns]) => { const v = ns.filter((x) => x > 0).map((x) => `v${x}`).join(", "); return v ? `${b} ${v}` : b; }).join(", ");
      same.placed += count;
      same.cases = p.cases.map((c) => c.id).filter((id) => same.cases.includes(id) || ids.includes(id));
      return;
    }
    const known = issuesFrom(spec, p.settings, a), issues = known ?? checkBin(spec, p.settings, []);
    const block = issues.find((i) => i.level === "block");
    const bed = issues.find((i) => i.code === "bed");
    const ver = n > 0 ? ` v${n}` : "";
    const row: ExportItem = { key: k, name: `${binName}${ver}${turned ? " (turned to fit)" : ""}`, file: `${safeName(binName.replace(/ × /g, "x"))}${n > 0 ? `_v${n}` : ""}${turned ? "_turned" : ""}`, spec, placed: count, cases: ids, blocked: block?.message ?? null, bedWarn: bed?.message ?? null, ...(known ? {} : { checking: true as const }), ...(firstAt.has(k) ? { place: firstAt.get(k)! } : {}) };
    rows.push(row);
    covers.set(row, new Map([[binName, [n]]]));
  };
  for (const b of p.library) for (const v of b.versions) {
    const k = `${b.id}@${v.n}`;
    if (placed.has(k)) add(designBin(b).name, k, v.n, v.bin.spec, placed.get(k)!);
    // J-05: copies turned to fit render from the spec with the label edge turned back (any 120 does: same rule).
    for (const rot of [90, 180, 270] as const)
      if (placed.has(`${k}@turn${rot}`)) add(designBin(b).name, `${k}@turn${rot}`, v.n, placedSpec("120", v.bin.spec, rot), placed.get(`${k}@turn${rot}`)!, true);
  }
  // O-01: loose bins, in case order; each is its own spec (n 0 = no version).
  const seen = new Set<string>();
  for (const c of p.cases) for (const q of c.placements) {
    if (!q.bin) continue;
    const k = placementKey(c.kind, q.bin.spec, q), r = resolve(p, q)!;
    if (seen.has(k)) continue; // the same arguments: one row, counted once
    seen.add(k);
    const turned = k.includes("@turn");
    add(r.name, k, 0, turned ? placedSpec("120", q.bin.spec, q.rot) : q.bin.spec, placed.get(k)!, turned);
  }
  for (const b of p.library) {
    const v = b.versions[b.versions.length - 1];
    if (v && !placed.has(`${b.id}@${v.n}`) && ![...placed.keys()].some((k) => k.startsWith(b.id + "@"))) add(designBin(b).name, `${b.id}@${v.n}`, v.n, v.bin.spec, 0);
  }
  if (extra && !rows.some((r) => r.kind !== "card" && sameBin(r.spec, extra.spec))) add(extra.name, "this|workshop", 0, extra.spec, 0);
  // O-13: a file name already used in this export gets _2, _3.
  const used = new Map<string, number>();
  for (const r of rows) {
    const n = (used.get(r.file.toLowerCase()) ?? 0) + 1;
    used.set(r.file.toLowerCase(), n);
    if (n > 1) r.file = `${r.file}_${n}`;
  }
  return rows;
}

/** Cache key: same generator + entry + defines means the same STL bytes. */
export const cacheKey = (generator: string, entry: string, defines: string[]) =>
  `${generator}|${entry}|${JSON.stringify(defines)}`;
