// T217 (T211 step 3): the generator's PLAN for a bin, asked of its rules entry sortimo_rules.scad (T216: no BOSL2, no
// geometry; 19-40 ms a run in the WASM, against 350-700 ms for the bin entry's echo) in a worker of its own, so the
// Workshop render and the Export queue never wait on it. Answers are cached by the generator commit and the defines:
// in memory (most recent 300) and in IndexedDB (key = generator commit + SHA-256 of the defines), so Undo, reopening a
// bin and the Export tab answer at once. A generator update can't serve stale answers: its commit is in the key, and
// entries of any other commit are dropped when the first answer of this one is stored.
// The Workshop's own render (the bin entry, with plan_echo=true) echoes the same PLAN; it fills the cache too (putLogs).
import { RenderClient, type Job } from "./client.ts";
import { assetUrl } from "../assets.ts";
import { toDefines, type BinSpec } from "../model/bin.ts";
import { planFromLogs, type PlanAnswer } from "../model/plan.ts";
export type { PlanAnswer };

export const RULES_ENTRY = "sortimo_rules.scad";
export const RULES_FILES = [RULES_ENTRY, "lib/rules.scad", "lib/strings.scad", "lib/dimensions.scad", "lib/divider_layout.scad"];


const MEM_MAX = 300;
const mem = new Map<string, PlanAnswer>();
const memKey = (generator: string, defines: string[]) => generator + "\n" + defines.join("\n");
function memGet(k: string): PlanAnswer | undefined {
  const v = mem.get(k);
  if (v) { mem.delete(k); mem.set(k, v); }
  return v;
}
function memPut(k: string, a: PlanAnswer) {
  mem.delete(k);
  mem.set(k, a);
  while (mem.size > MEM_MAX) mem.delete(mem.keys().next().value!);
}

// ---- the generator commit (scad/manifest.json; the same file the render engine reads) ----
let generator: string | null = null;
let generatorP: Promise<string> | null = null;
export function generatorCommit(): Promise<string> {
  return (generatorP ??= fetch(assetUrl("scad/manifest.json")).then((r) => r.json()).then((m: { generator: { commit: string } }) => (generator = m.generator.commit))
    .catch(() => { generatorP = null; return ""; }));
}

// ---- IndexedDB: the PLAN line (or the error) per key; best effort, as the STL cache ----
const DB = "sortimo-planner-plan", STORE = "plan";
let dbp: Promise<IDBDatabase | null> | null = null;
function db(): Promise<IDBDatabase | null> {
  return (dbp ??= new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  }));
}
function idb<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  return db().then((d) => new Promise<T | undefined>((resolve) => {
    if (!d) return resolve(undefined);
    try {
      const tx = d.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => resolve(undefined);
    } catch { resolve(undefined); }
  }));
}
async function dbKey(gen: string, defines: string[]): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(defines.join("\n"))));
  return gen + "|" + [...h].map((b) => b.toString(16).padStart(2, "0")).join("");
}
type Stored = { line: string } | { error: string };
let evicted = false;
async function store(gen: string, defines: string[], s: Stored) {
  if (!evicted) {
    evicted = true;
    const keys = (await idb<IDBValidKey[]>("readonly", (st) => st.getAllKeys())) ?? [];
    const stale = keys.filter((k) => typeof k !== "string" || !k.startsWith(gen + "|"));
    if (stale.length) await idb("readwrite", (st) => { let r!: IDBRequest; for (const k of stale) r = st.delete(k); return r; });
  }
  const k = await dbKey(gen, defines);
  await idb("readwrite", (st) => st.put(s, k));
}
const answerOf = (s: Stored): PlanAnswer | undefined => {
  if ("error" in s) return { error: s.error };
  try { const plan = planFromLogs([s.line]); return plan ? { plan } : undefined; } catch { return undefined; }
};

// ---- running the rules entry ----
let own: RenderClient | null = null;
const client = () => (own ??= new RenderClient());
const flight = new Map<string, Promise<PlanAnswer | undefined>>();
const listeners = new Set<() => void>();
/** Called whenever a new answer lands (from a run, IndexedDB or a render's logs). */
export function onPlan(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn); }
const landed = () => listeners.forEach((fn) => fn());

const errorOf = (logs: string[]) =>
  logs.find((l) => /^ERROR: Assertion/.test(l))?.replace(/^ERROR: Assertion '.*' failed: /, "").replace(/^"|"( in file .*)?$/g, "")
  ?? logs.find((l) => /^ERROR:/.test(l)) ?? "the generator could not check this bin";

/** The answer if it is in memory now (no waiting); undefined while it is still being asked. */
export function planNow(spec: BinSpec): PlanAnswer | undefined {
  return generator ? memGet(memKey(generator, toDefines(spec))) : undefined;
}

let latestJob: Job | null = null;
let busy = 0; // our runs not finished yet
/**
 * The generator's answer for this bin: memory, then IndexedDB, then a run of the rules entry. `latest`: a newer
 * latest ask drops an older one that has not started (typing in the Workshop), so the queue never fills with
 * specs nobody looks at any more. Resolves undefined only when such an ask was dropped.
 */
export function planFor(spec: BinSpec, latest = false): Promise<PlanAnswer | undefined> {
  const defines = toDefines(spec);
  return generatorCommit().then(async (gen) => {
    const mk = memKey(gen, defines);
    const hit = memGet(mk);
    if (hit) return hit;
    const going = flight.get(mk);
    if (going) return going;
    const p = (async (): Promise<PlanAnswer | undefined> => {
      const dk = await dbKey(gen, defines);
      const st = await idb<Stored>("readonly", (s) => s.get(dk) as IDBRequest<Stored>);
      const fromDb = st ? answerOf(st) : undefined;
      if (fromDb) { memPut(mk, fromDb); landed(); return fromDb; }
      if (latest && latestJob && latestJob.status === "queued") client().cancel(latestJob.id);
      // J-04: the engine did not load last time: start it again, once nothing of ours is running on it.
      if (own?.setupError && busy === 0) own.restart();
      const j = client().render(RULES_ENTRY, defines, "manifold", "echo", RULES_FILES);
      if (latest) latestJob = j;
      busy++;
      const r = await j.result.finally(() => busy--);
      if (r.exitCode === "cancelled") return undefined;
      const lines = (r.echo ?? "").split("\n");
      // Not an answer: the engine did not load or the run broke without the generator saying why. Nothing is kept,
      // so the next ask runs again (the bin stays "checking", never blocked by a network failure).
      if (!r.ok && !/^ERROR:/m.test(r.logs.concat(lines).join("\n"))) return undefined; // no landed(): listeners would ask again at once and loop on a dead engine
      let a: PlanAnswer | undefined;
      try { const plan = r.ok ? planFromLogs(lines) : null; a = plan ? { plan } : { error: errorOf(r.logs.concat(lines)) }; }
      catch (e) { a = { error: String(e) }; }
      memPut(mk, a);
      const line = lines.find((l) => l.startsWith("ECHO: PLAN = "));
      // Only the generator's own verdicts are kept; a worker that failed to load (no answer at all) is asked again.
      if (line) void store(gen, defines, { line });
      else if (!r.ok) void store(gen, defines, { error: a.error! });
      landed();
      return a;
    })();
    flight.set(mk, p);
    try { return await p; } finally { flight.delete(mk); }
  });
}

/** planFor, but gives up waiting after `ms` (a dead engine never holds a Render or an Export start). */
export const planSoon = (spec: BinSpec, ms = 15_000): Promise<PlanAnswer | undefined> =>
  Promise.race([planFor(spec), new Promise<undefined>((ok) => setTimeout(() => ok(undefined), ms))]);

/** A render of the bin entry with plan_echo=true has the same PLAN in its logs: keep it (no second run). */
export function putLogs(spec: BinSpec, logs: readonly string[]) {
  const line = logs.find((l) => l.startsWith("ECHO: PLAN = "));
  if (!line || !generator) return;
  const defines = toDefines(spec), mk = memKey(generator, defines);
  if (mem.has(mk)) return;
  const a = answerOf({ line });
  if (!a) return;
  memPut(mk, a);
  void store(generator, defines, { line });
  landed();
}
