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
import { planFromLogs, probesFromLogs, type Answers, type PlanAnswer } from "../model/plan.ts";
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
  return (generatorP ??= Promise.resolve().then(() => fetch(assetUrl("scad/manifest.json"))).then((r) => r.json()).then((m: { generator: { commit: string } }) => (generator = m.generator.commit))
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
type Stored = { line: string; probe?: string } | { error: string };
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
  try {
    const plan = planFromLogs([s.line]);
    if (!plan) return undefined;
    if (s.probe === undefined) return { plan };
    const probes = probesFromLogs([s.probe]);
    return probes ? { plan, probes } : undefined;
  } catch { return undefined; }
};

// ---- running the rules entry ----
let own: RenderClient | null = null;
const client = () => (own ??= new RenderClient({ lazy: true }));
const flight = new Map<string, Promise<PlanAnswer | undefined>>();
const listeners = new Set<() => void>();
/** Called whenever a new answer lands (from a run, IndexedDB or a render's logs). */
export function onPlan(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn); }
// A snapshot: a listener that subscribes again while it runs (the top view still waiting) is called on the next answer,
// not again in this loop (Set.forEach visits added entries: an endless loop).
const landed = () => [...listeners].forEach((fn) => fn());

const errorOf = (logs: string[]) =>
  logs.find((l) => /^ERROR: Assertion/.test(l))?.replace(/^ERROR: Assertion '.*' failed: /, "").replace(/^"|"( in file .*)?$/g, "")
  ?? logs.find((l) => /^ERROR:/.test(l)) ?? "the generator could not check this bin";

/** T218: the face probes are asked with this define added (the rules entry then echoes PROBE after PLAN). */
const PROBE_DEFINES = ["-D", "probe_faces=true"];
const definesOf = (spec: BinSpec, probe: boolean) => (probe ? [...toDefines(spec), ...PROBE_DEFINES] : toDefines(spec));

/** The answer if it is in memory now (no waiting); undefined while it is still being asked. */
export function planNow(spec: BinSpec): PlanAnswer | undefined {
  return generator ? memGet(memKey(generator, definesOf(spec, false))) : undefined;
}
/** planNow with the face probes (T218): undefined until a probe run for this spec has answered. */
export function probeNow(spec: BinSpec): PlanAnswer | undefined {
  return generator ? memGet(memKey(generator, definesOf(spec, true))) : undefined;
}

/** T218: what the lead asked to see: the first answer after load (ms from navigation start) and each run's time. */
export const planStats = { firstAnswerAt: 0, runs: [] as { probe: boolean; ms: number; setupMs: number; wall: number }[] };

const latestJob: Record<"plan" | "probe", Job | null> = { plan: null, probe: null };
let busy = 0; // our runs not finished yet
function ask(spec: BinSpec, latest: boolean, probe: boolean): Promise<PlanAnswer | undefined> {
  const defines = definesOf(spec, probe), kind = probe ? "probe" : "plan";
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
      if (fromDb) { memPut(mk, fromDb); first(); landed(); return fromDb; }
      const lj = latestJob[kind];
      if (latest && lj && lj.status === "queued") client().cancel(lj.id);
      // J-04: the engine did not load last time: start it again, once nothing of ours is running on it.
      if (own?.setupError && busy === 0) own.restart();
      const t0 = performance.now();
      const j = client().render(RULES_ENTRY, defines, "manifold", "echo", RULES_FILES);
      if (latest) latestJob[kind] = j;
      busy++;
      const r = await j.result.finally(() => busy--);
      if (r.exitCode === "cancelled") return undefined;
      planStats.runs.push({ probe, ms: Math.round(r.ms), setupMs: Math.round(r.setupMs), wall: Math.round(performance.now() - t0) });
      const lines = (r.echo ?? "").split("\n");
      // Not an answer: the engine did not load or the run broke without the generator saying why. Nothing is kept,
      // so the next ask runs again (the bin stays "checking", never blocked by a network failure).
      if (!r.ok && !/^ERROR:/m.test(r.logs.concat(lines).join("\n"))) return undefined; // no landed(): listeners would ask again at once and loop on a dead engine
      let a: PlanAnswer | undefined;
      try {
        const plan = r.ok ? planFromLogs(lines) : null, probes = plan && probe ? probesFromLogs(lines) : null;
        a = plan ? (probe ? (probes ? { plan, probes } : { error: "the generator did not echo PROBE" }) : { plan }) : { error: errorOf(r.logs.concat(lines)) };
      } catch (e) { a = { error: String(e) }; }
      memPut(mk, a);
      const line = lines.find((l) => l.startsWith("ECHO: PLAN = ")), pline = lines.find((l) => l.startsWith("ECHO: PROBE = "));
      // Only the generator's own verdicts are kept; a worker that failed to load (no answer at all) is asked again.
      if (line) void store(gen, defines, probe && pline ? { line, probe: pline } : { line });
      else if (!r.ok) void store(gen, defines, { error: a.error! });
      // A probe run's PLAN (or refusal) is also the plain answer for this spec: the Workshop never asks it again.
      if (probe) {
        const plain = definesOf(spec, false), pk = memKey(gen, plain);
        if (!mem.has(pk)) {
          if (a.plan) { memPut(pk, { plan: a.plan }); if (line) void store(gen, plain, { line }); }
          else if (!r.ok) { memPut(pk, { error: a.error! }); void store(gen, plain, { error: a.error! }); }
        }
      }
      first();
      landed();
      return a;
    })();
    flight.set(mk, p);
    try { return await p; } finally { flight.delete(mk); }
  });
}
const first = () => { if (!planStats.firstAnswerAt) planStats.firstAnswerAt = Math.round(performance.now()); };

/**
 * The generator's answer for this bin: memory, then IndexedDB, then a run of the rules entry. `latest`: a newer
 * latest ask drops an older one that has not started (typing in the Workshop), so the queue never fills with
 * specs nobody looks at any more. Resolves undefined only when such an ask was dropped.
 */
export const planFor = (spec: BinSpec, latest = false) => ask(spec, latest, false);
/** planFor with the face probes (T218: the label picker, the dialog and the Top drawing). */
export const probeFor = (spec: BinSpec, latest = false) => ask(spec, latest, true);

/** planFor, but gives up waiting after `ms` (a dead engine never holds a Render or an Export start). */
export const planSoon = (spec: BinSpec, ms = 15_000): Promise<PlanAnswer | undefined> =>
  Promise.race([planFor(spec), new Promise<undefined>((ok) => setTimeout(() => ok(undefined), ms))]);

/**
 * For the screens that draw from the answers (picker, dialog, Top drawing): the answer now, or undefined while it is
 * asked (the caller shows "checking" and redraws on onPlan). An ask that failed to run is asked again on the next draw.
 */
export const answers: Answers = {
  plan: (spec) => planNow(spec) ?? probeNow(spec) ?? (void planFor(spec).catch(() => undefined), undefined),
  // While the probes are asked, the plain answer (if any) already gives the placed holders; free faces show checking.
  probe: (spec) => probeNow(spec) ?? (void probeFor(spec).catch(() => undefined), planNow(spec)),
};

/**
 * T218 (lead): start the rules engine at load, so the first check does not pay for the worker, the WASM download and
 * compile. Asks the bin a new project starts with; its answer is cached like any other.
 */
export function preloadRules(spec: BinSpec) { void planFor(spec); }
/** For tests: is the rules engine on the page thread (the WebKit fallback) rather than in its worker? */
export const rulesOnPage = () => own?.onPage ?? false;

/** A render of the bin entry with plan_echo=true has the same PLAN in its logs: keep it (no second run). The bin
 *  entry has no probe_faces, so it never fills the probe answers. */
export function putLogs(spec: BinSpec, logs: readonly string[]) {
  const line = logs.find((l) => l.startsWith("ECHO: PLAN = "));
  if (!line || !generator) return;
  const defines = toDefines(spec), mk = memKey(generator, defines);
  if (mem.has(mk)) return;
  const a = answerOf({ line });
  if (!a) return;
  memPut(mk, a);
  void store(generator, defines, { line });
  first();
  landed();
}

/**
 * Unit tests (Node: no worker, no fetch): put the rules entry's answer for a spec in memory, as a run would.
 * `logs`: its PLAN line, and its PROBE line when it was asked with probe_faces=true; or `{ error }` for a refusal.
 */
export function seedAnswer(spec: BinSpec, logs: readonly string[] | { error: string }, gen = generator ?? "seed") {
  generator ??= gen;
  generatorP ??= Promise.resolve(generator);
  if (!Array.isArray(logs)) {
    const e = { error: (logs as { error: string }).error };
    memPut(memKey(generator, definesOf(spec, false)), e); memPut(memKey(generator, definesOf(spec, true)), e);
    return;
  }
  const plan = planFromLogs(logs), probes = probesFromLogs(logs);
  if (!plan) throw new Error("seedAnswer: no PLAN line");
  memPut(memKey(generator, definesOf(spec, false)), { plan });
  if (probes) memPut(memKey(generator, definesOf(spec, true)), { plan, probes });
}
