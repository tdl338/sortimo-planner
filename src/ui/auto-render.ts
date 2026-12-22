// T160 (A40, the step every Q56 option needs): the Workshop renders the real bin by itself about 250 ms after the
// last edit, in a render worker of its own, so the Export queue never waits on it. Results are kept in memory
// (10, keyed on the generator defines), so Undo or reopening a bin shows its render at once.
// A newer edit cancels a running render (T154 §1: in Chromium the newer one is ready in 497 ms that way against
// 869 ms when the old one finishes first; WebKit is about even, 1218/1674 against 1427/1528).
import { RenderClient, type Job } from "../render/client.ts";
import { toDefines, type BinSpec } from "../model/bin.ts";

export const AUTO_DELAY_MS = 250;
const CACHE_MAX = 10;

export type AutoState = "idle" | "waiting" | "rendering" | "done" | "cached" | "failed" | "blocked";

/** In-memory STL cache, most recent last; shared by every Workshop mount in this page. */
const cache = new Map<string, ArrayBuffer>();
export const renderKey = (spec: BinSpec) => toDefines(spec).join("\n");
export function cacheGet(key: string): ArrayBuffer | undefined {
  const v = cache.get(key);
  if (v) { cache.delete(key); cache.set(key, v); }
  return v;
}
export function cachePut(key: string, stl: ArrayBuffer) {
  cache.delete(key);
  cache.set(key, stl);
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!);
}
export const cacheSize = () => cache.size;

let own: RenderClient | null = null;
/** The preview's own worker, made on first use (not at page load). */
const client = () => (own ??= new RenderClient());

export interface AutoRender {
  /** The form changed: render this spec when idle. `blocked`: the form refuses it, so nothing renders. */
  want(spec: BinSpec, blocked: boolean): void;
  /** Stop any wait or render (the 3D view is hidden, or the Workshop closes). */
  stop(): void;
}

export function createAutoRender(entry: string, show: (stl: ArrayBuffer, spec: BinSpec, stale: boolean) => void, onState: (s: AutoState, key: string) => void): AutoRender {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let job: Job | null = null;
  let latest = "";
  /** The last real render shown; a blocked spec keeps showing it, marked stale, instead of dropping to the sketch. */
  let last: { stl: ArrayBuffer; spec: BinSpec } | null = null;
  const halt = () => {
    if (timer) { clearTimeout(timer); timer = null; }
    if (job) { const j = job; job = null; client().cancel(j.id); }
  };
  return {
    want(spec, blocked) {
      const key = renderKey(spec);
      if (key === latest && (timer || job)) return; // same bin already on its way (a tint or name change)
      halt();
      latest = key;
      if (blocked) { if (last) show(last.stl, last.spec, true); return onState("blocked", key); }
      const hit = cacheGet(key);
      if (hit) { last = { stl: hit, spec: structuredClone(spec) }; show(hit, spec, false); return onState("cached", key); }
      const asked = structuredClone(spec);
      onState("waiting", key);
      timer = setTimeout(async () => {
        timer = null;
        const j = client().render(entry, toDefines(asked));
        job = j;
        onState("rendering", key);
        const r = await j.result;
        if (job === j) job = null;
        if (r.exitCode === "cancelled") return;
        if (r.ok && r.stl) {
          cachePut(key, r.stl);
          if (latest === key) { last = { stl: r.stl, spec: asked }; show(r.stl, asked, false); onState("done", key); }
        } else if (latest === key) onState("failed", key);
      }, AUTO_DELAY_MS);
    },
    stop() { halt(); latest = ""; },
  };
}
