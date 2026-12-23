// Multiple projects with one saved-bin library (A60). Storage holds one key per project, with a copy of only the bins
// it places, and one key per saved bin. No index (a second tab could overwrite it): lists are read from the keys.
// In memory a project's `library` is the whole shared library. The storage is passed in, so the rules are unit-tested
// with a fake one; state.ts gives it localStorage.
import { parseProject } from "./codec.ts";
import { copyName, sameSpec } from "./library.ts";
import { designBin, newProject, type Bin, type BinVersion, type LibraryBin, type Project } from "./project.ts";
import { toShareBytes } from "./share-bin.ts";

export type KV = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

export const PROJECT_PREFIX = "sortimo-planner/p/";
export const BIN_PREFIX = "sortimo-planner/b/";
/** The project a new tab opens. */
export const LAST_KEY = "sortimo-planner/last";
/** Before multiple projects: the one autosave, and the project it last replaced. Moved over on the first run. */
export const OLD_KEYS = ["sortimo-planner/project-3", "sortimo-planner/recent-3"] as const;

export const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;

export const keysWith = (kv: KV, prefix: string) => Array.from({ length: kv.length }, (_, i) => kv.key(i)!).filter((k) => k.startsWith(prefix));

/** The ids of the saved bins a project places, in order of first placement. */
export const placedIds = (p: Pick<Project, "cases">) => new Set(p.cases.flatMap((c) => c.placements.flatMap((q) => (q.ref ? [q.ref.id] : []))));

/** The saved bin versions a project places, as "id@n". */
export const placedVersions = (p: Pick<Project, "cases">) => new Set(p.cases.flatMap((c) => c.placements.flatMap((q) => (q.ref ? [`${q.ref.id}@${q.ref.version}`] : []))));

/** The project with only the bins it places, in library order: what a stored project and a share link carry. */
export function withPlacedBins(p: Project): Project {
  const ids = placedIds(p);
  return { ...p, library: p.library.filter((b) => ids.has(b.id)) };
}

/** Equal for two copies of one project, whatever their ids, edit time and library order. */
export function fingerprint(p: Project): string {
  const library = [...placedIds(p)].map((id) => p.library.find((b) => b.id === id)!);
  return toShareBytes({ ...p, library }).join(",");
}

/** A saved bin from storage; null when the text is not one (its key is then left alone). */
export function parseBin(id: string, text: string | null): LibraryBin | null {
  try {
    const doc = JSON.parse(text!) as LibraryBin;
    return parseProject(JSON.stringify({ ...newProject(), library: [{ ...doc, id }] })).library[0]!;
  } catch { return null; }
}

const firstMade = (b: LibraryBin) => b.versions[0]?.createdAt ?? "";
/** The order saved bins have always had: when version 1 was made, then id (numbers as numbers: "2" before "10"). Sorts in place. */
export const sortBins = (bins: LibraryBin[]) => bins.sort((a, b) => (firstMade(a) < firstMade(b) ? -1 : firstMade(a) > firstMade(b) ? 1 : a.id.localeCompare(b.id, "en", { numeric: true })));

export const readBins = (kv: KV): LibraryBin[] =>
  sortBins(keysWith(kv, BIN_PREFIX).flatMap((k) => parseBin(k.slice(BIN_PREFIX.length), kv.getItem(k)) ?? []));

/** A version added to a saved bin takes that bin's name and tint: the latest version's are the design's. */
function asDesign(v: BinVersion, design: Bin): BinVersion {
  const { tint: _tint, ...bin } = v.bin;
  return { ...structuredClone(v), bin: { ...structuredClone(bin), name: design.name, ...(design.tint !== undefined ? { tint: design.tint } : {}) } };
}

/** Gives a saved bin the version `v` from another copy of it, when it lacks that number. True when it did. */
export function keepVersion(bin: LibraryBin, v: BinVersion): boolean {
  if (bin.versions.some((x) => x.n === v.n)) return false;
  bin.versions.push(asDesign(v, designBin(bin)));
  bin.versions.sort((a, b) => a.n - b.n);
  return true;
}

/**
 * A stored project with the shared library. A saved bin's own key wins over the project's copy; a placed bin or
 * version that has no key comes back from the copy (`restored`: the ids to write back). Null: it can't be read.
 */
export function compose(text: string | null, bins: LibraryBin[]): { project: Project; restored: string[] } | null {
  try {
    const doc = JSON.parse(text!) as Project;
    const library = structuredClone(bins), restored = new Set<string>();
    for (const c of doc.cases)
      for (const q of c.placements) {
        if (!q.ref) continue;
        const copy = doc.library.find((b) => b.id === q.ref!.id), version = copy?.versions.find((v) => v.n === q.ref!.version);
        if (!copy || !version) continue; // no copy either: the check below refuses it
        const bin = library.find((b) => b.id === copy.id);
        if (!bin) { library.push(structuredClone(copy)); restored.add(copy.id); }
        else if (keepVersion(bin, version)) restored.add(bin.id);
      }
    return { project: parseProject(JSON.stringify({ ...doc, library: sortBins(library) })), restored: [...restored] };
  } catch { return null; }
}

/** What the project panel lists. `broken`: the key can't be read; it is only ever deleted. */
export type Summary =
  | { id: string; broken?: false; name: string; cases: number; edited: number; uses: Set<string>; versions: Set<string> }
  | { id: string; broken: true };

const summaries = new Map<string, { text: string; summary: Summary }>();

/** Every stored project, newest edit first, the unreadable ones last. Parses only what changed since the last call. */
export function listProjects(kv: KV): Summary[] {
  let bins: LibraryBin[] | undefined;
  const all = keysWith(kv, PROJECT_PREFIX).map((key): Summary => {
    const id = key.slice(PROJECT_PREFIX.length), text = kv.getItem(key)!;
    const hit = summaries.get(id);
    if (hit?.text === text) return hit.summary;
    const p = compose(text, (bins ??= readBins(kv)))?.project;
    const summary: Summary = p ? { id, name: p.name, cases: p.cases.length, edited: p.edited ?? 0, uses: placedIds(p), versions: placedVersions(p) } : { id, broken: true };
    summaries.set(id, { text, summary });
    return summary;
  });
  const when = (s: Summary) => (s.broken ? -1 : s.edited);
  return all.sort((a, b) => when(b) - when(a) || a.id.localeCompare(b.id));
}

/** The first of `wanted` that is a readable stored project, else the newest one. */
export function pickProject(kv: KV, wanted: (string | null)[] = []): string | null {
  const readable = listProjects(kv).filter((s) => !s.broken);
  return wanted.find((id) => readable.some((s) => s.id === id)) ?? readable[0]?.id ?? null;
}

/** The stored projects that place a saved bin (or that version of it), other than `except`. */
export const projectsUsing = (kv: KV, binId: string, except?: string, version?: number) =>
  listProjects(kv).filter((s): s is Extract<Summary, { broken?: false }> =>
    !s.broken && s.id !== except && (version === undefined ? s.uses.has(binId) : s.versions.has(`${binId}@${version}`)));

/** "Untitled", "Untitled 2", …: the first name not taken. */
export function freeName(base: string, taken: readonly string[]): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  for (let i = 2; ; i++) if (!used.has(`${base} ${i}`)) return `${base} ${i}`;
}

// ---- writing ----

/** What this tab last read or wrote. Saving compares with it, so a tab with no change writes nothing. */
export interface Baseline {
  bins: Map<string, string>;
  /** The open project: its name, print bed and cases. (Its copy of the placed bins only changes with the cases.) */
  core: string;
  /** The project has a key, so finding none means another tab deleted it. */
  stored: boolean;
}
export const binText = (b: LibraryBin) => JSON.stringify(b);
export const coreText = (p: Project) => JSON.stringify([p.name, p.settings, p.cases]);
export const baseline = (p: Project, stored: boolean): Baseline => ({ bins: new Map(p.library.map((b) => [b.id, binText(b)])), core: coreText(p), stored });

/** A bin key that holds something that isn't a bin is never written over (projects that place it use their copy). */
const unreadable = (id: string, text: string | null) => text !== null && !parseBin(id, text);

export const writeProject = (kv: KV, id: string, p: Project) => kv.setItem(PROJECT_PREFIX + id, JSON.stringify(withPlacedBins(p)));

/**
 * Writes the saved bins that changed. A bin whose key is gone was deleted in another tab and stays deleted, unless
 * this project places it. Returns how many were written.
 */
export function saveBins(kv: KV, p: Project, base: Baseline): number {
  const placed = placedIds(p);
  let n = 0;
  for (const b of p.library) {
    const text = binText(b);
    if (base.bins.get(b.id) === text) continue;
    const there = kv.getItem(BIN_PREFIX + b.id);
    if (unreadable(b.id, there) || (there === null && base.bins.has(b.id) && !placed.has(b.id))) continue;
    kv.setItem(BIN_PREFIX + b.id, text);
    base.bins.set(b.id, text);
    n++;
  }
  return n;
}

/**
 * Writes what changed: saved bins first, then the project with its copy. A change to the library alone writes only the
 * bins: it doesn't stamp `edited` and doesn't store a project that has no key yet. "gone": the project was deleted in
 * another tab, nothing of it is written. Throws when the storage refuses; the baseline then still says what is stored.
 */
export function save(kv: KV, id: string, p: Project, base: Baseline, now = Date.now()): "saved" | "same" | "gone" {
  const bins = saveBins(kv, p, base);
  const core = coreText(p);
  if (core === base.core) return bins ? "saved" : "same";
  if (base.stored && kv.getItem(PROJECT_PREFIX + id) === null) return "gone";
  p.edited = now;
  writeProject(kv, id, p);
  Object.assign(base, { core, stored: true });
  return "saved";
}

/** Writes back the bins `compose` took from the project's copy. */
export function restoreBins(kv: KV, p: Project, ids: readonly string[]): void {
  for (const id of ids) {
    const bin = p.library.find((b) => b.id === id);
    if (bin && !unreadable(id, kv.getItem(BIN_PREFIX + id))) kv.setItem(BIN_PREFIX + id, binText(bin));
  }
}

/** Removes a saved bin's key, unless a stored project other than `open` places it (the open one is the caller's to check). */
export function deleteBin(kv: KV, id: string, open?: string): boolean {
  if (projectsUsing(kv, id, open).length) return false;
  kv.removeItem(BIN_PREFIX + id);
  return true;
}

/** Renames a stored project that isn't open, from the list. */
export function renameProject(kv: KV, id: string, name: string, now = Date.now()): boolean {
  let doc: Project | null;
  try { doc = JSON.parse(kv.getItem(PROJECT_PREFIX + id)!) as Project | null; } catch { return false; }
  if (!doc || doc.name === name) return false;
  kv.setItem(PROJECT_PREFIX + id, JSON.stringify({ ...doc, name, edited: now }));
  return true;
}

// ---- files and links ----

export interface Merged {
  /** The incoming project, pointed at the shared library after the import (its `library`). */
  project: Project;
  /** Saved bins added or given versions: the ones to write. */
  changed: LibraryBin[];
  added: number;
  /** Bins that differ from one already here and came in under a new name. */
  renamed: { from: string; to: string }[];
}

const versionOf = (b: LibraryBin, n: number) => b.versions.find((v) => v.n === n);
/** Every version both have is the same spec. */
const agrees = (mine: LibraryBin, theirs: LibraryBin) => theirs.versions.every((v) => { const m = versionOf(mine, v.n); return !m || sameSpec(m.bin.spec, v.bin.spec); });
/** `mine` already has every version of `theirs`. */
const hasAll = (mine: LibraryBin, theirs: LibraryBin) => theirs.versions.every((v) => { const m = versionOf(mine, v.n); return !!m && sameSpec(m.bin.spec, v.bin.spec); });
const stemName = (name: string) => name.replace(/ \(\d+\)$/, "");

/**
 * Brings a file's or link's bins into the library. Only bins that were there before are matched, each at most once:
 * by id (files; a link's ids 0, 1, 2 … say nothing), then by name, then by name without " (2)". An id match gains the
 * versions it lacks; a name match must already have them all; anything else is a new bin. No name, tint or version
 * already in the library ever changes.
 */
export function mergeImport(library: LibraryBin[], incoming: Project, source: "file" | "link", makeId: () => string = () => newId("bin"), taken: readonly string[] = []): Merged {
  const out = structuredClone(library), before = [...out];
  const match = new Map<LibraryBin, LibraryBin>(), claimed = new Set<LibraryBin>(), byId = new Set<LibraryBin>();
  // All-digit ids come from a link (also when they arrive in a file or an autosave later).
  const realId = (id: string) => source === "file" && !/^\d+$/.test(id);
  const pass = (find: (theirs: LibraryBin, free: LibraryBin[]) => LibraryBin | undefined) => {
    for (const theirs of incoming.library) {
      if (match.has(theirs)) continue;
      const mine = find(theirs, before.filter((b) => !claimed.has(b)));
      if (mine) { match.set(theirs, mine); claimed.add(mine); }
    }
  };
  pass((t, free) => { const m = realId(t.id) ? free.find((b) => b.id === t.id && agrees(b, t)) : undefined; if (m) byId.add(t); return m; });
  pass((t, free) => free.find((b) => designBin(b).name === designBin(t).name && hasAll(b, t)));
  pass((t, free) => free.find((b) => stemName(designBin(b).name) === stemName(designBin(t).name) && hasAll(b, t)));

  const ids = new Set([...out.map((b) => b.id), ...taken]), names = new Set(out.map((b) => designBin(b).name));
  const moved = new Map<string, string>(), changed: LibraryBin[] = [], renamed: Merged["renamed"] = [];
  const stem = makeId();
  let added = 0;
  incoming.library.forEach((theirs, i) => {
    let mine = match.get(theirs);
    if (mine) {
      const design = designBin(mine), missing = byId.has(theirs) ? theirs.versions.filter((v) => !versionOf(mine!, v.n)) : [];
      if (missing.length) {
        mine.versions.push(...missing.map((v) => asDesign(v, design)));
        mine.versions.sort((a, b) => a.n - b.n);
        changed.push(mine);
      }
    } else {
      mine = structuredClone(theirs);
      mine.id = realId(theirs.id) && !ids.has(theirs.id) ? theirs.id : `${stem}-${i}`;
      const from = designBin(theirs).name, to = names.has(from) ? copyName(from, [...names]) : from;
      if (to !== from) { for (const v of mine.versions) v.bin.name = to; renamed.push({ from, to }); }
      ids.add(mine.id); names.add(to); out.push(mine); changed.push(mine); added++;
    }
    moved.set(theirs.id, mine.id);
  });

  const project = structuredClone({ ...incoming, library: [] as LibraryBin[] });
  for (const c of project.cases) for (const q of c.placements) if (q.ref) q.ref.id = moved.get(q.ref.id) ?? q.ref.id;
  project.library = sortBins(out);
  return { project, changed, added, renamed };
}

/** A stored project identical to this one (which is composed from the current library), or null. */
export function findSame(kv: KV, project: Project): string | null {
  const want = fingerprint(project);
  const key = keysWith(kv, PROJECT_PREFIX).find((k) => { const c = compose(kv.getItem(k), project.library); return c && fingerprint(c.project) === want; });
  return key ? key.slice(PROJECT_PREFIX.length) : null;
}

/**
 * A file or link, stored at once: its bins join the library (written first) and it becomes a new project, unless an
 * identical one is stored (`existing`) or `keep` is false (then only the bins stay).
 */
export function importProject(kv: KV, incoming: Project, source: "file" | "link", { now = Date.now(), keep = true } = {}): Merged & { id: string | null; existing: boolean } {
  // every bin key's id is taken, also one that can't be read
  const merged = mergeImport(readBins(kv), incoming, source, undefined, keysWith(kv, BIN_PREFIX).map((k) => k.slice(BIN_PREFIX.length)));
  for (const b of merged.changed) kv.setItem(BIN_PREFIX + b.id, binText(b));
  if (!keep) return { ...merged, id: null, existing: false };
  const same = findSame(kv, merged.project);
  if (same) return { ...merged, id: same, existing: true };
  const id = newId("p");
  writeProject(kv, id, { ...merged.project, edited: merged.project.edited ?? now });
  return { ...merged, id, existing: false };
}

/** A project is worth keeping when it has work in it or a name of its own. */
const worthKeeping = (p: Project) => p.cases.length > 0 || p.name !== "Untitled";

/**
 * The first run with multiple projects: the autosave's saved bins get keys as they are, then the project it last
 * replaced comes in by the file rules. The old keys go only after every write succeeded; one that can't be read stays.
 * Safe to run again (a tab still on the old app writes project-3 back): once any new key exists, both old ones are
 * treated as opened files. `failed`: it could not be written; this is the old project, to keep working on.
 */
export function moveOld(kv: KV, now = Date.now()): { failed?: Project } {
  const read = (key: string) => { try { const text = kv.getItem(key); return text === null ? null : parseProject(text); } catch { return null; } };
  const [main, recent] = OLD_KEYS.map(read);
  if (!main && !recent) return {};
  try {
    const fresh = !keysWith(kv, PROJECT_PREFIX).length && !keysWith(kv, BIN_PREFIX).length;
    let open: string | null = null;
    if (main && fresh) {
      for (const b of main.library) kv.setItem(BIN_PREFIX + b.id, binText(b));
      if (worthKeeping(main)) { open = newId("p"); writeProject(kv, open, { ...main, edited: main.edited ?? now }); }
    } else if (main) importProject(kv, main, "file", { now, keep: worthKeeping(main) });
    if (recent) importProject(kv, recent, "file", { now: now - 1, keep: worthKeeping(recent) });
    if (open) kv.setItem(LAST_KEY, open);
    OLD_KEYS.forEach((key, i) => { if ([main, recent][i]) kv.removeItem(key); });
    return {};
  } catch (e) {
    console.warn("moving the old autosave failed", e);
    return { failed: (main ?? recent)! };
  }
}
