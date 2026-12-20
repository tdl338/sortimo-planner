// Export tab (E-01, E-02): renders the chosen bins through the shared
// RenderClient queue with per-bin status, elapsed time and cancel, then
// packs them as STL files in a zip or as one 3MF. The run lives at module
// level so it keeps going when the person switches tabs.
import type { JobStatus, RenderClient } from "../render/client.ts";
import { toDefines } from "../model/bin.ts";
import { sameSpec } from "../model/library.ts";
import { store } from "../state.ts";
import { bedFieldHtml, wireBedField } from "./bed-field.ts";
import { binTint, TINTS } from "./bin-draw.ts";
import { cacheKey, exportItems, type ExportItem } from "../export/items.ts";
import { evictOtherGenerators, getStl, putStl } from "../export/cache.ts";
import { safeName, uniqueNames, zip } from "../export/zip.ts";

const ENTRY = "sortimo_bin_v1.3.scad";

type RowStatus = "idle" | "queued" | "rendering" | "done" | "failed" | "cancelled";
interface Row {
  item: ExportItem;
  picked: boolean;
  status: RowStatus;
  jobId?: number;
  started?: number;
  ms?: number;
  cached?: boolean;
  error?: string;
  stl?: ArrayBuffer;
}

const state = {
  rows: [] as Row[],
  format: "zip" as "zip" | "3mf",
  copies: true,
  running: false,
  paused: false,           // EX-05: hold back the next bin; the one that renders now finishes
  order: "case" as "case" | "small", // EX-05: which waiting bin goes next
  building: false,
  download: null as { url: string; name: string; note: string; sig: string } | null,
};
let redraw: (() => void) | null = null;

/** What a finished file was built from; any change makes it stale. */
const signature = (rows: Row[]) => JSON.stringify(rows.map((r) => [r.item.key, r.item.placed, r.item.spec]));

function dropDownload() {
  if (state.download) URL.revokeObjectURL(state.download.url);
  state.download = null;
}

/** Rebuilds rows from the project, keeping picks and finished STLs of unchanged bins. */
function syncRows() {
  if (state.running) return;
  const old = state.rows;
  const items = exportItems(store.project);
  state.rows = items.map((item) => {
    const prev = old.find((r) => r.item.key === item.key && sameSpec(r.item.spec, item.spec));
    const row: Row = { item, picked: prev ? prev.picked : item.placed > 0 && !item.blocked, status: "idle" };
    if (prev?.status === "done" && prev.stl) Object.assign(row, { status: "done", stl: prev.stl, ms: prev.ms, cached: prev.cached });
    if (item.blocked) row.picked = false;
    return row;
  });
  if (state.download && state.download.sig !== signature(state.rows)) dropDownload();
}

const waitForEngine = (client: RenderClient) => new Promise<string>((resolve, reject) => {
  const t = setInterval(() => {
    if (client.generator) { clearInterval(t); resolve(client.generator); }
    else if (client.setupError) { clearInterval(t); reject(new Error(client.setupError)); }
  }, 100);
});

/** Where a bin sits in the run order: "By case" follows the cases, "Small first" the footprint. */
function orderKey(r: Row): number {
  if (state.order === "small") return r.item.spec.footprintX * r.item.spec.footprintY;
  const i = store.project.cases.findIndex((c) => c.placements.some((q) => `${q.binId}@${q.version}` === r.item.key));
  return i < 0 ? Infinity : i;
}

let wake: (() => void) | null = null;
const nudge = () => { const w = wake; wake = null; w?.(); };

/** Renders `only` (default: every picked bin that is not done), one at a time, honoring pause and order. */
async function runExport(client: RenderClient, only?: Row[], build = true) {
  const todo = (only ?? state.rows).filter((r) => r.picked && !r.item.blocked);
  if (!todo.length || state.running) return;
  state.running = true;
  state.paused = false;
  dropDownload();
  for (const r of todo) if (!(r.status === "done" && r.stl)) Object.assign(r, { status: "queued", jobId: undefined, error: undefined, ms: undefined, cached: false, started: undefined });
  redraw?.();

  const off = client.onChange((id: number, st: JobStatus) => {
    const r = state.rows.find((x) => x.jobId === id);
    if (r && st === "rendering" && r.status !== "rendering") { r.status = "rendering"; r.started = performance.now(); redraw?.(); }
  });
  try {
    const generator = await waitForEngine(client);
    void evictOtherGenerators(generator);
    // Live rows, not `todo`: a Retry clicked during the run puts a row back to queued.
    const waiting = () => state.rows.filter((r) => r.picked && !r.item.blocked && r.status === "queued");
    for (;;) {
      while (state.paused && waiting().length) await new Promise<void>((res) => (wake = res));
      const next = waiting().sort((a, b) => orderKey(a) - orderKey(b))[0];
      if (!next) break;
      await renderRow(client, generator, next);
    }
  } catch (e) {
    for (const r of state.rows) if (r.status === "queued" || r.status === "rendering") Object.assign(r, { status: "failed", error: (e as Error).message });
  } finally {
    off();
    state.running = false;
    state.paused = false;
  }
  if (build) await buildDownload();
  else redraw?.();
}

async function renderRow(client: RenderClient, generator: string, r: Row) {
  const defines = toDefines(r.item.spec);
  const key = cacheKey(generator, ENTRY, defines);
  const hit = await getStl(key);
  if (r.status !== "queued") return; // cancelled while reading the cache
  if (hit) { Object.assign(r, { status: "done", stl: hit, cached: true }); redraw?.(); return; }
  const job = client.render(ENTRY, defines);
  r.jobId = job.id;
  // An idle client starts the job inside render(), before the id above was set, so onChange missed it.
  if (job.status === "rendering" && r.status === "queued") { r.status = "rendering"; r.started = performance.now(); redraw?.(); }
  const res = await job.result;
  if (res.ok && res.stl) {
    Object.assign(r, { status: "done", stl: res.stl, ms: res.ms });
    void putStl(key, res.stl);
  } else if (res.exitCode === "cancelled") {
    r.status = "cancelled";
  } else {
    Object.assign(r, { status: "failed", error: String(res.exitCode) });
  }
  redraw?.();
}

function cancel(client: RenderClient, rows: Row[]) {
  // Queued first: cancelling the running job first would start the next one
  // in a fresh worker only to kill it right away.
  const order = [...rows.filter((r) => r.status === "queued"), ...rows.filter((r) => r.status === "rendering")];
  for (const r of order) {
    if (r.jobId !== undefined) client.cancel(r.jobId);
    else r.status = "cancelled"; // still waiting for the engine or the cache
  }
  nudge();
  redraw?.();
}

/** Packs the finished bins of the picked rows as a zip or a 3MF. Null when nothing is finished. */
async function packFile(format: "zip" | "3mf"): Promise<{ blob: Blob; name: string; note: string } | null> {
  const done = state.rows.filter((r) => r.picked && r.status === "done" && r.stl);
  const missing = state.rows.filter((r) => r.picked && !(r.status === "done" && r.stl)).map((r) => r.item.name);
  const skipped = state.rows.filter((r) => r.item.blocked && r.item.placed > 0).map((r) => r.item.name);
  if (!done.length) return null;
  const base = `${safeName(store.project.name)}_bins`;
  let blob: Blob, name: string;
  if (format === "zip") {
    const names = uniqueNames(done.map((r) => `${r.item.file}${r.item.placed > 1 ? `_x${r.item.placed}` : ""}.stl`));
    blob = await zip(done.map((r, i) => ({ name: names[i]!, data: new Uint8Array(r.stl!) })));
    name = base + ".zip";
  } else {
    const { parseStl, threeMf } = await import("../export/threemf.ts");
    blob = await threeMf(done.map((r) => ({
      name: r.item.name,
      mesh: parseStl(r.stl!),
      copies: state.copies ? Math.max(1, r.item.placed) : 1,
    })), store.project.name);
    name = base + ".3mf";
  }
  const parts = [`${done.length} bin${done.length > 1 ? "s" : ""}`, `${(blob.size / 1024).toFixed(0)} KB`];
  const note = parts.join(", ") + "."
    + (missing.length ? ` Missing (not rendered): ${missing.join(", ")}.` : "")
    + (skipped.length ? ` Skipped (can't render): ${skipped.join(", ")}.` : "");
  return { blob, name, note };
}

async function buildDownload() {
  dropDownload();
  if (!state.rows.some((r) => r.picked && r.status === "done" && r.stl)) { redraw?.(); return; }
  state.building = true;
  redraw?.();
  try {
    const f = await packFile(state.format);
    state.download = f && { url: URL.createObjectURL(f.blob), name: f.name, note: f.note, sig: signature(state.rows) };
  } catch (e) {
    state.download = null;
    alert(`Could not build the file: ${(e as Error).message}`);
  } finally {
    state.building = false;
    redraw?.();
  }
}

const esc = (s: string) => s.replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** PL-06: the bin's tint as a small swatch before its name. key = binId@version. */
const swatch = (key: string) => {
  const b = store.project.library.find((x) => x.id === key.slice(0, key.lastIndexOf("@")));
  return b ? `<span class="swatch" style="background:${TINTS[binTint(b)].bg};border-color:${TINTS[binTint(b)].bd}"></span>` : "";
};

let onPage = () => false;

function statusText(r: Row): string {
  if (r.item.blocked) return `Can't render: ${r.item.blocked}`;
  switch (r.status) {
    case "idle": return "";
    case "queued": return "Waiting";
    case "rendering": return onPage() ? "Rendering… page may pause" : `Rendering ${Math.round((performance.now() - (r.started ?? performance.now())) / 1000)} s`;
    case "done": return r.cached ? "Done (cached)" : `Done in ${((r.ms ?? 0) / 1000).toFixed(1)} s`;
    case "failed": return `Failed (${r.error})`;
    case "cancelled": return "Cancelled";
  }
}

export function mountExport(el: HTMLElement, client: RenderClient) {
  onPage = () => client.onPage;
  syncRows();
  const root = el.appendChild(document.createElement("section"));
  root.className = "panel export";

  const draw = () => {
    if (!root.isConnected) return;
    const picked = state.rows.filter((r) => r.picked && !r.item.blocked);
    const finished = picked.filter((r) => r.status === "done" || r.status === "failed" || r.status === "cancelled").length;
    const busy = state.running || state.building;
    root.innerHTML = `
      <h2>Export</h2>
      ${state.rows.length ? `
      <p class="bed-line">${bedFieldHtml("export-bed")}</p>
      <p class="muted">Renders each bin once, in your browser, one at a time. A big bin can take about a minute.</p>
      <table class="export-table">
        <tr><th></th><th>Bin</th><th>Size</th><th>Placed</th><th>Status</th><th></th></tr>
        ${state.rows.map((r) => `
        <tr data-row="${esc(r.item.key)}" data-status="${r.item.blocked ? "blocked" : r.status}">
          <td><input type="checkbox" data-pick="${esc(r.item.key)}" ${r.picked ? "checked" : ""} ${r.item.blocked || busy ? "disabled" : ""} aria-label="Export ${esc(r.item.name)}"></td>
          <td>${swatch(r.item.key)}${esc(r.item.name)}${r.item.bedWarn ? `<div class="bed-warn warn">${esc(r.item.bedWarn)}</div>` : ""}</td>
          <td>${r.item.spec.footprintX} x ${r.item.spec.footprintY}</td>
          <td>${r.item.placed || "not placed"}</td>
          <td class="st ${r.status}${r.item.blocked ? " block" : ""}">${esc(statusText(r))}</td>
          <td>${r.status === "queued" || r.status === "rendering" ? `<button class="ghost" data-cancel="${esc(r.item.key)}">Cancel</button>` : ""}</td>
        </tr>`).join("")}
      </table>
      <fieldset class="export-format" ${busy ? "disabled" : ""}>
        <legend>Format</legend>
        <label><input type="radio" name="fmt" value="zip" ${state.format === "zip" ? "checked" : ""}> One STL per bin, in a zip</label>
        <label><input type="radio" name="fmt" value="3mf" ${state.format === "3mf" ? "checked" : ""}> One 3MF with all bins</label>
        <label class="sub"><input type="checkbox" id="export-copies" ${state.copies ? "checked" : ""} ${state.format === "3mf" ? "" : "disabled"}> In the 3MF, one copy per placed bin</label>
      </fieldset>
      <div class="actions">
        <button class="primary" id="export-start" ${busy || !picked.length ? "disabled" : ""}>Render and export ${picked.length} bin${picked.length === 1 ? "" : "s"}</button>
        ${state.running ? `<button class="ghost" id="export-cancel">Cancel all</button>` : ""}
        <progress id="export-progress" max="${picked.length || 1}" value="${finished}" ${state.running ? "" : "hidden"}></progress>
        <span id="export-count" class="muted">${state.running ? `${finished} of ${picked.length} finished` : state.building ? "Packing…" : ""}</span>
      </div>
      ${state.download ? `
      <div class="result ok" id="export-result">
        <strong>${esc(state.download.name)} is ready</strong>
        <span id="export-note">${esc(state.download.note)}</span>
        <a class="button primary" id="export-download" href="${state.download.url}" download="${esc(state.download.name)}">Download ${esc(state.download.name)}</a>
      </div>` : ""}
      ` : `<p class="muted" id="export-empty">No bins yet. Make bins in the Bin workshop or the Planner first.</p>`}`;
  };

  wireBedField(root);
  root.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.pick) {
      const r = state.rows.find((x) => x.item.key === t.dataset.pick);
      if (r) r.picked = t.checked;
    } else if (t.name === "fmt") {
      state.format = t.value as "zip" | "3mf";
      if (state.download) void buildDownload();
    } else if (t.id === "export-copies") {
      state.copies = t.checked;
      if (state.download && state.format === "3mf") void buildDownload();
    }
    draw();
  });
  root.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t.id === "export-start") void runExport(client);
    else if (t.id === "export-cancel") cancel(client, state.rows);
    else if (t.dataset.cancel) cancel(client, state.rows.filter((r) => r.item.key === t.dataset.cancel));
  });

  redraw = draw;
  const offStore = store.subscribe(() => { syncRows(); draw(); });
  const tick = setInterval(() => {
    if (!root.isConnected) return;
    for (const r of state.rows) if (r.status === "rendering") {
      const cell = root.querySelector(`tr[data-row="${CSS.escape(r.item.key)}"] .st`);
      if (cell) cell.textContent = statusText(r);
    }
  }, 500);
  new MutationObserver((_, obs) => {
    if (root.isConnected) return;
    obs.disconnect();
    clearInterval(tick);
    offStore();
    if (redraw === draw) redraw = null;
  }).observe(el, { childList: true });
  draw();
}

/**
 * The queue as the guided Export step (GU-06) drives it: the same rows, run and file packing as the
 * Export tab, so both views show one run. `bind` takes the redraw hook of the view on screen.
 */
export type { Row as QueueRow };
export const exportQueue = {
  sync: syncRows,
  rows: () => state.rows,
  flags: () => ({ running: state.running, paused: state.paused, order: state.order, building: state.building, copies: state.copies }),
  statusText: (r: Row) => statusText(r),
  bind(fn: () => void) { redraw = fn; return () => { if (redraw === fn) redraw = null; }; },
  /** Renders every picked bin that is not done yet. The files are packed on request, not at the end. */
  start(client: RenderClient) { onPage = () => client.onPage; return runExport(client, undefined, false); },
  retry(client: RenderClient, key: string) {
    const r = state.rows.find((x) => x.item.key === key);
    if (!r || r.status !== "failed" && r.status !== "cancelled") return;
    if (state.running) { Object.assign(r, { status: "queued", error: undefined, jobId: undefined }); nudge(); redraw?.(); }
    else void runExport(client, [r], false);
  },
  cancelAll(client: RenderClient) { cancel(client, state.rows); },
  setPaused(on: boolean) { state.paused = on && state.running; if (!on) nudge(); redraw?.(); },
  setOrder(o: "case" | "small") { state.order = o; redraw?.(); },
  copies(on: boolean) { state.copies = on; redraw?.(); },
  pack: packFile,
};
