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
import { fitFromLogs, limitsFromLogs, planFromLogs, probesFromLogs, type Answers, type FitRow, type Limits, type PlanAnswer } from "../model/plan.ts";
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
type Stored = { line: string; probe?: string; fit?: string } | { error: string };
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
    if (s.fit !== undefined) { const fit = fitFromLogs([s.fit]); return fit ? { plan, fit } : undefined; }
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
/** T218 (Q64): the card-fit table for new bins is asked with this one (the rules entry then echoes FIT). */
const FIT_DEFINES = ["-D", "fit_table=true"];
/** T248: the label probes (every free place and kind) are asked with this one; their rows come inside PLAN (label_probes). */
const LABEL_DEFINES = ["-D", "probe_labels=true"];
type Kind = "plan" | "probe" | "fit" | "labels";
const definesOf = (spec: BinSpec, kind: Kind | boolean) => {
  const k: Kind = kind === true ? "probe" : kind === false ? "plan" : kind;
  const extra = { plan: [], probe: PROBE_DEFINES, fit: FIT_DEFINES, labels: LABEL_DEFINES }[k];
  return [...toDefines(spec), ...extra];
};

/** The answer if it is in memory now (no waiting); undefined while it is still being asked. */
export function planNow(spec: BinSpec): PlanAnswer | undefined {
  return generator ? memGet(memKey(generator, definesOf(spec, false))) : undefined;
}
/** planNow with the face probes (T218): undefined until a probe run for this spec has answered. */
export function probeNow(spec: BinSpec): PlanAnswer | undefined {
  return generator ? memGet(memKey(generator, definesOf(spec, true))) : undefined;
}

/** T218 (Q64): the FIT table for this spec if it is in memory now; undefined until a fit run has answered. */
export function fitNow(spec: BinSpec): FitRow[] | undefined {
  return generator ? memGet(memKey(generator, definesOf(spec, "fit")))?.fit : undefined;
}

/** T248: planNow with the label probes (plan.labelProbes). */
export function labelsNow(spec: BinSpec): PlanAnswer | undefined {
  return generator ? memGet(memKey(generator, definesOf(spec, "labels"))) : undefined;
}

// ---- LIMITS: one per generator commit, from any rules run (the entry echoes it on every run), kept in IndexedDB ----
let limits: Limits | null = null, limitsGen = "", limitsAsked = false;
const LIMITS_KEY = (gen: string) => gen + "|limits";
function takeLimits(gen: string, lines: readonly string[]) {
  if (limits && limitsGen === gen) return;
  const line = lines.find((l) => l.startsWith("ECHO: LIMITS = "));
  const v = line ? limitsFromLogs([line]) : null;
  if (!line || !v) return;
  limits = v; limitsGen = gen;
  void idb("readwrite", (st) => st.put(line, LIMITS_KEY(gen)));
  landed();
}
/**
 * T218 (Q64): the generator's form limits (wall and divider ranges, card depth margin, text facings), or null until
 * they are known: from IndexedDB on a warm load, else from the first rules run (the preload). onPlan fires when they land.
 */
export function limitsNow(): Limits | null {
  if (generator && limitsGen === generator) return limits;
  if (!limitsAsked) {
    limitsAsked = true;
    void generatorCommit().then(async (gen) => {
      const line = gen ? await idb<string>("readonly", (st) => st.get(LIMITS_KEY(gen)) as IDBRequest<string>) : undefined;
      if (line && !(limits && limitsGen === gen)) { const v = limitsFromLogs([line]); if (v) { limits = v; limitsGen = gen; landed(); } }
    });
  }
  return null;
}

/** T218: what the lead asked to see: the first answer after load (ms from navigation start) and each run's time. */
export const planStats = { firstAnswerAt: 0, runs: [] as { kind: Kind; ms: number; setupMs: number; wall: number }[] };

const latestJob: Record<Kind, Job | null> = { plan: null, probe: null, fit: null, labels: null };
let busy = 0; // our runs not finished yet
function ask(spec: BinSpec, latest: boolean, kind: Kind): Promise<PlanAnswer | undefined> {
  const defines = definesOf(spec, kind), probe = kind === "probe", fit = kind === "fit";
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
      planStats.runs.push({ kind, ms: Math.round(r.ms), setupMs: Math.round(r.setupMs), wall: Math.round(performance.now() - t0) });
      const lines = (r.echo ?? "").split("\n");
      takeLimits(gen, lines);
      // Not an answer: the engine did not load or the run broke without the generator saying why. Nothing is kept,
      // so the next ask runs again (the bin stays "checking", never blocked by a network failure).
      if (!r.ok && !/^ERROR:/m.test(r.logs.concat(lines).join("\n"))) return undefined; // no landed(): listeners would ask again at once and loop on a dead engine
      let a: PlanAnswer | undefined;
      try {
        const plan = r.ok ? planFromLogs(lines) : null, probes = plan && probe ? probesFromLogs(lines) : null, rows = plan && fit ? fitFromLogs(lines) : null;
        a = !plan ? { error: errorOf(r.logs.concat(lines)) }
          : probe ? (probes ? { plan, probes } : { error: "the generator did not echo PROBE" })
          : fit ? (rows ? { plan, fit: rows } : { error: "the generator did not echo FIT" }) : { plan };
      } catch (e) { a = { error: String(e) }; }
      memPut(mk, a);
      const line = lines.find((l) => l.startsWith("ECHO: PLAN = ")), pline = lines.find((l) => l.startsWith("ECHO: PROBE = ")),
        fline = lines.find((l) => l.startsWith("ECHO: FIT = "));
      // Only the generator's own verdicts are kept; a worker that failed to load (no answer at all) is asked again.
      if (line) void store(gen, defines, probe && pline ? { line, probe: pline } : fit && fline ? { line, fit: fline } : { line });
      else if (!r.ok) void store(gen, defines, { error: a.error! });
      // A probe or fit run's PLAN (or refusal) is also the plain answer for this spec: the Workshop never asks it again.
      if (probe || fit || kind === "labels") {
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
export const planFor = (spec: BinSpec, latest = false) => ask(spec, latest, "plan");
/** planFor with the face probes (T218: the label picker, the dialog and the Top drawing). */
export const probeFor = (spec: BinSpec, latest = false) => ask(spec, latest, "probe");
/** T218 (Q64): planFor with the FIT table (new bins: does the saved card style fit this length?). */
export const fitFor = (spec: BinSpec) => ask(spec, false, "fit");
/** T248: planFor with the label probes (the Add label dialog; about 250 ms, so not asked on every change). */
export const labelsFor = (spec: BinSpec, latest = false) => ask(spec, latest, "labels");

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
  labels: (spec) => labelsNow(spec) ?? (void labelsFor(spec).catch(() => undefined), undefined),
};

/**
 * T218 (lead): start the rules engine at load, so the first check does not pay for the worker, the WASM download and
 * compile. Q64: the run asks the FIT table of the saved defaults (`spec`: defaults.ts fitSpec()), which is also the PLAN
 * of the bin a new project starts with, and its LIMITS. Cached like any other answer.
 */
export function preloadRules(spec: BinSpec) { void fitFor(spec).catch(() => undefined); }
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
  if (plan.labelProbes.length) memPut(memKey(generator, definesOf(spec, "labels")), { plan });
}
