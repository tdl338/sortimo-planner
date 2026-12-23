import { icon } from "./icons.ts";
// Export tab (E-01, E-02): renders the chosen bins through the shared
// RenderClient queue with per-bin status, elapsed time and cancel, then
// packs them as STL files in a zip or as one 3MF per case. The run lives at module
// level so it keeps going when the person switches tabs.
import type { JobStatus, RenderClient } from "../render/client.ts";
import { toDefines, type BinSpec } from "../model/bin.ts";
import { saveFile } from "./save-file.ts";
import { store } from "../state.ts";
import { designBin, type CaseInstance, type Project } from "../model/project.ts";
import { wireBedField } from "./bed-field.ts";
import { bedLineHtml, downloadPacked, filesRowsHtml, magnetsLine, orderSegHtml, pauseButtonHtml } from "./export-files.ts";
import { binTint, tintColors } from "./bin-draw.ts";
import { heightTag } from "./assembly-plan.ts";
import { CASES } from "../model/cases.ts";
import { caseLabel, placed, placedSpec, specOf } from "../model/layout.ts";
import { cacheKey, exportItems, placementKey, sameBin, type ExportItem } from "../export/items.ts";
import { onPlan, planFor, planNow, planSoon } from "../render/plan-client.ts";
import { evictOtherGenerators, getStl, putStl } from "../export/cache.ts";
import { safeName, uniqueNames, zip } from "../export/zip.ts";
import { estimateMs, fmtApprox, remainingMs } from "../export/estimate.ts";
import "./export-k13.css";

const ENTRY = "sortimo_bin_v1.3.scad";

/** The queue rows a case holds, with how many copies of each it has. */
export function rowsOfCase(p: Project, c: CaseInstance, rows: Row[]): { row: Row; n: number }[] {
  const out: { row: Row; n: number }[] = [];
  for (const pl of c.placements) {
    const spec = specOf(p.library, pl);
    const ps = spec && placedSpec(c.kind, spec, pl.rot);
    const row = rows.find((r) => r.item.key === placementKey(c.kind, spec, pl)) ?? (ps && rows.find((r) => r.item.kind !== "card" && sameBin(r.item.spec, ps)));
    if (!row) continue;
    const hit = out.find((o) => o.row === row);
    if (hit) hit.n++; else out.push({ row, n: 1 });
  }
  return out;
}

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
  copies: true,
  running: false,
  paused: false,           // EX-05: hold back the next bin; the one that renders now finishes
  order: "case" as "case" | "small", // EX-05: which waiting bin goes next
  starting: false,         // a run was started and the engine is not ready yet
};
let redraw: (() => void) | null = null;
/** SH-01: views that are not the one on screen (the top-bar pill) hear about every change of the queue. */
const listeners = new Set<() => void>();
const changed = () => { redraw?.(); for (const fn of listeners) fn(); };

const FINISHED = new Set<RowStatus>(["done", "failed", "cancelled"]);
const toRender = () => state.rows.filter((r) => r.picked && !r.item.blocked);
/** EX-01: what a row still costs (nothing once it is finished or was not picked), in ms. */
const rowMs = (r: Row) => r.picked && !r.item.blocked && (r.status === "idle" || r.status === "queued" || r.status === "rendering") ? estimateMs(r.item.spec) : 0;

/**
 * Where the run stands, for every view of it (EX-01, SH-01). `n` is the bin being worked on: the finished
 * count plus one, so "Exporting 1 of 3" while the first renders. `etaMs` is the time left while a run is on
 * (queued bins in full, the rendering one less what it used), else what rendering the picked bins would take.
 */
function progress() {
  const rows = toRender();
  const finished = rows.filter((r) => FINISHED.has(r.status)).length;
  const etaMs = state.running
    ? remainingMs(rows.map((r) => ({ spec: r.item.spec, status: r.status, started: r.started })), performance.now())
    : rows.filter((r) => r.status !== "done").reduce((t, r) => t + estimateMs(r.item.spec), 0);
  return { running: state.running && !stale, paused: state.paused, starting: state.starting && !stale, finished, total: rows.length, n: Math.min(rows.length, finished + 1), etaMs };
}
/** "≈ 8 s left" during a run, "≈ 8 s to render" before one, "" when nothing is left to render. */
const etaText = () => { const p = progress(); return p.etaMs > 0 || p.running ? `${fmtApprox(p.etaMs)} ${p.running ? "left" : "to render"}` : ""; };

/**
 * T234: the Workshop's "Export this bin" hands over the bin it shows (saved or not, placed or not). The Export page
 * lists it (one row, only when no row has that spec yet) and picks just that row; it renders through the same path as
 * every other row. `adhoc` lives for one visit of the page.
 */
let handedOver: { name: string; spec: BinSpec } | null = null;
let adhoc: { name: string; spec: BinSpec } | null = null;
export function exportThisBin(name: string, spec: BinSpec) { handedOver = { name, spec: { ...spec } }; }

/** Rebuilds rows from the project, keeping picks and finished STLs of unchanged bins. */
function syncRows() {
  if (state.running) return;
  const old = state.rows;
  // T217: blocks and cards come from the generator's answer; a spec still being checked is asked for here, and the
  // rows are rebuilt when its answer lands (onPlan in the mount).
  const items = exportItems(store.project, planNow, adhoc ?? undefined);
  for (const it of items) if (it.checking) void planFor(it.spec);
  state.rows = items.map((item) => {
    const prev = old.find((r) => r.item.key === item.key && sameBin(r.item.spec, item.spec));
    const row: Row = { item, picked: prev ? prev.picked : item.placed > 0 && !item.blocked, status: "idle" };
    if (prev?.status === "done" && prev.stl) Object.assign(row, { status: "done", stl: prev.stl, ms: prev.ms, cached: prev.cached });
    if (item.blocked) row.picked = false;
    return row;
  });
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
  const i = store.project.cases.findIndex((c) => c.placements.some((q) => placementKey(c.kind, specOf(store.project.library, q), q) === r.item.key));
  return i < 0 ? Infinity : i;
}

let wake: (() => void) | null = null;
const nudge = () => { const w = wake; wake = null; w?.(); };
let runClient: RenderClient | null = null; // the client of the run that is on
let stale = false; // that run is for a project that is no longer open

/** Renders `only` (default: every picked bin that is not done), one at a time, honoring pause and order. Files are packed on request (the Files panel), not at the end. */
let prechecking = false;
async function runExport(client: RenderClient, only?: Row[]) {
  // T217: a bin the generator has not answered for yet is asked first (its PLAN may block it); capped, so a dead
  // engine never holds the queue (the render itself then says what failed).
  const unknown = (only ?? state.rows).filter((r) => r.picked && r.item.checking);
  if (unknown.length && !state.running) {
    if (prechecking) return;
    prechecking = true;
    try { await Promise.all(unknown.map((r) => planSoon(r.item.spec))); }
    finally { prechecking = false; }
    const keys = only?.map((r) => r.item.key);
    syncRows();
    if (keys) only = state.rows.filter((r) => keys.includes(r.item.key));
    changed();
  }
  const todo = (only ?? state.rows).filter((r) => r.picked && !r.item.blocked);
  if (!todo.length || state.running) return;
  state.running = true;
  runClient = client;
  state.paused = false;
  state.starting = true;
  for (const r of todo) if (!(r.status === "done" && r.stl)) Object.assign(r, { status: "queued", jobId: undefined, error: undefined, ms: undefined, cached: false, started: undefined });
  changed();

  const off = client.onChange((id: number, st: JobStatus) => {
    const r = state.rows.find((x) => x.jobId === id);
    if (r && st === "rendering" && r.status !== "rendering") { r.status = "rendering"; r.started = performance.now(); changed(); }
  });
  try {
    if (client.setupError) client.restart(); // J-04: a failed engine load is tried again, not repeated
    const generator = await waitForEngine(client);
    state.starting = false;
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
    state.starting = false;
    runClient = null;
  }
  if (stale) { stale = false; syncRows(); }
  changed();
}

async function renderRow(client: RenderClient, generator: string, r: Row) {
  const defines = r.item.defines ?? toDefines(r.item.spec);
  const key = cacheKey(generator, ENTRY, defines);
  const hit = await getStl(key);
  if (r.status !== "queued") return; // cancelled while reading the cache
  if (hit) { Object.assign(r, { status: "done", stl: hit, cached: true }); changed(); return; }
  const job = client.render(ENTRY, defines);
  r.jobId = job.id;
  // An idle client starts the job inside render(), before the id above was set, so onChange missed it.
  if (job.status === "rendering" && r.status === "queued") { r.status = "rendering"; r.started = performance.now(); changed(); }
  const res = await job.result;
  if (res.ok && res.stl) {
    Object.assign(r, { status: "done", stl: res.stl, ms: res.ms });
    void putStl(key, res.stl);
  } else if (res.exitCode === "cancelled") {
    r.status = "cancelled";
  } else {
    Object.assign(r, { status: "failed", error: String(res.exitCode) });
  }
  changed();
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
  changed();
}

// A60: the queue belongs to one project: another one stops the run and starts from its own bins.
store.onSwitch(() => {
  if (runClient) { stale = true; cancel(runClient, state.rows); }
  state.rows = []; // the views rebuild them (syncRows), after the stopped run too
  handedOver = null; adhoc = null; // T234: the Workshop bin handed over belongs to the project it was made in
  changed();
});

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
    // X-6 "One 3MF per case": each case's bins in their own 3MF, with that case's copies. Bins
    // picked but not placed go in one more file. With a single group it is one .3mf as before;
    // with more, the 3MFs come in one zip, since a click can only start one download.
    const { parseStl, threeMf } = await import("../export/threemf.ts");
    const p = store.project;
    const groups = p.cases.map((c) => ({ title: caseLabel(p, c), objs: rowsOfCase(p, c, done) })).filter((g) => g.objs.length);
    const loose = done.filter((r) => !groups.some((g) => g.objs.some((o) => o.row === r)));
    if (loose.length) groups.push({ title: "not placed", objs: loose.map((row) => ({ row, n: Math.max(1, row.item.placed) })) });
    const mf = (objs: { row: Row; n: number }[], title: string) => threeMf(objs.map((o) => ({
      name: o.row.item.name,
      mesh: parseStl(o.row.stl!),
      copies: state.copies ? o.n : 1,
    })), title);
    if (groups.length === 1) {
      blob = await mf(groups[0]!.objs, p.name);
      name = base + ".3mf";
    } else {
      const names = uniqueNames(groups.map((g) => `${safeName(p.name)}_${safeName(g.title)}.3mf`));
      const files = await Promise.all(groups.map(async (g, i) => ({ name: names[i]!, data: new Uint8Array(await (await mf(g.objs, `${p.name} · ${g.title}`)).arrayBuffer()) })));
      blob = await zip(files);
      name = `${base}_3mf.zip`;
      const parts = [`${groups.length} 3MF files (${groups.map((g) => g.title).join(", ")})`, `${done.length} bin${done.length > 1 ? "s" : ""}`, `${(blob.size / 1024).toFixed(0)} KB`];
      return { blob, name, note: parts.join(", ") + "." };
    }
  }
  const parts = [`${done.length} bin${done.length > 1 ? "s" : ""}`, `${(blob.size / 1024).toFixed(0)} KB`];
  const note = parts.join(", ") + "."
    + (missing.length ? ` Missing (not rendered): ${missing.join(", ")}.` : "")
    + (skipped.length ? ` Skipped (can't render): ${skipped.join(", ")}.` : "");
  return { blob, name, note };
}

const esc = (s: string) => s.replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** PL-06: the bin's tint as a small swatch before its name. key = binId@version, or binId@version@turn<rot> (M-05). */
const swatch = (key: string) => {
  // O-13: a loose bin's key is loose|<generator arguments>; its tint is the first such bin's own (or from its name).
  const id = key.split("@")[0]!, pr = store.project;
  let lp: ReturnType<typeof placed> | undefined;
  if (key.startsWith("loose|")) for (const c of pr.cases) { const q = c.placements.find((x) => x.bin && placementKey(c.kind, x.bin.spec, x) === key); if (q) { lp = placed(pr, q); break; } }
  const d = pr.library.find((x) => x.id === id), b = lp ? { name: lp.name, tint: lp.tint } : d && designBin(d);
  const t = b && tintColors(binTint(b));
  return t ? `<span class="swatch" style="background:${t.bg};border-color:${t.bd}"></span>` : "";
};

/** EX-02: the rows under a case heading. Each bin renders once, so it sits under the first case that
 *  holds it; a later case lists it as a reference row ("rendered under 320 #1"). */
interface Group { id: string; title: string; count: number; rows: Row[]; shared: Row[] }
function groups(): Group[] {
  const p = store.project;
  const out: Group[] = [];
  for (const c of p.cases) {
    const mine = state.rows.filter((r) => r.item.cases.includes(c.id));
    if (!mine.length) continue;
    out.push({
      id: c.id,
      title: `${caseLabel(p, c)} · ${CASES[c.kind].name}`,
      count: mine.length,
      rows: mine.filter((r) => r.item.cases[0] === c.id),
      shared: mine.filter((r) => r.item.cases[0] !== c.id),
    });
  }
  const loose = state.rows.filter((r) => !r.item.cases.length);
  if (loose.length) out.push({ id: "unplaced", title: "Not placed in a case", count: loose.length, rows: loose, shared: [] });
  return out;
}

/** EX-01: what the bins a case group renders still cost. */
const groupMs = (g: Group) => g.rows.reduce((t, r) => t + rowMs(r), 0);

const caseTitle = (id: string) => { const c = store.project.cases.find((x) => x.id === id); return c ? caseLabel(store.project, c) : id; };

/** EX-03: a bar per row. Empty while it waits, moving while it renders (the engine gives no percent), full when done. */
function rowProgress(r: Row): string {
  if (r.item.blocked) return "";
  const label = `${r.item.name}: ${statusText(r) || "not started"}`;
  if (r.status === "rendering") return `<progress class="row-progress" aria-label="${esc(label)}"></progress>`;
  return `<progress class="row-progress" max="1" value="${r.status === "done" ? 1 : 0}" aria-label="${esc(label)}"></progress>`;
}

/** L-04: "4 × 3 · H95"; a label card has no footprint. */
const sizeText = (r: Row) => r.item.kind === "card" ? "card" : `${r.item.spec.footprintX} × ${r.item.spec.footprintY} · ${heightTag(r.item.spec)}${turned(r) ? ` <span class="chip rot-chip" title="Turned to fit the 120's half column">rotated</span>` : ""}`;
/** M-05: a copy turned to fit renders as its own row; the name drops the "(turned to fit)" and a chip says it instead. */
const turned = (r: Row) => /@turn\d+$/.test(r.item.key);
const shownName = (r: Row) => r.item.name.replace(/ \(turned to fit\)$/, "");
/** The name column: tint swatch, name, and a small second line when there is something to add. */
const nameCell = (r: Row, copies: number, note: string) => `<td class="nm" title="${esc(r.item.name)}">${swatch(r.item.key)}<span class="nm-text"><span class="nm-line">${esc(shownName(r))}${copies > 1 ? ` × ${copies}` : ""}</span>${note ? `<span class="muted also">${esc(note)}</span>` : ""}</span></td>`;

function rowHtml(r: Row): string {
  const others = r.item.cases.slice(1);
  // O-13: line 2 is where the first copy sits, then the other cases.
  const note = !r.item.placed ? "not placed" : [r.item.place, others.length ? `also in ${others.map(caseTitle).join(", ")}` : ""].filter(Boolean).join(" · ");
  return `
        <tr data-row="${esc(r.item.key)}" data-status="${r.item.blocked ? "blocked" : r.status}">
          <td class="pick"><input type="checkbox" data-pick="${esc(r.item.key)}" ${r.picked ? "checked" : ""} ${r.item.blocked || state.running ? "disabled" : ""} aria-label="Export ${esc(r.item.name)}"></td>
          ${nameCell(r, r.item.placed, note)}
          <td class="sz muted">${sizeText(r)}</td>
          <td class="pg">${rowProgress(r)}</td>
          <td class="est muted">${rowMs(r) ? fmtApprox(rowMs(r)) : ""}</td>
          <td class="stc">${rowChip(r)}</td>
          <td class="acts">${r.status === "queued" || r.status === "rendering" ? `<button type="button" class="ghost ico-btn" data-cancel="${esc(r.item.key)}" aria-label="Cancel ${esc(r.item.file)}" title="Cancel">${icon("x")}</button>` : ""}${r.status === "failed" ? `<button type="button" class="ghost ico-btn" data-retry="${esc(r.item.key)}" aria-label="Retry ${esc(r.item.file)}" title="Retry">${icon("retry")}</button>` : ""}${rowDownload(r)}</td>${r.item.bedWarn ? `
          <td class="bw bed-warn warn">${esc(r.item.bedWarn)}</td>` : ""}
        </tr>`;
}

/** A bin already listed under an earlier case: it shows that row's dot, bar, chip and download, since it is the same render. */
const sharedHtml = (r: Row, caseId: string) => `
        <tr class="shared" data-shared="${esc(r.item.key)}" data-in="${esc(caseId)}" data-status="${r.item.blocked ? "blocked" : r.status}">
          <td class="pick"></td>
          ${nameCell(r, 1, `rendered once, under ${caseTitle(r.item.cases[0]!)}`)}
          <td class="sz muted">${sizeText(r)}</td>
          <td class="pg">${rowProgress(r)}</td>
          <td class="est muted"></td>
          <td class="stc">${rowChip(r)}</td>
          <td class="acts">${rowDownload(r)}</td>
        </tr>`;

/** I-16: the status chip of a row, the same on the Export tab and in the guided step. An unpicked row says so. */
const rowChip = (r: Row) => `<span class="st rchip ${r.status}${r.item.blocked ? " block" : ""}">${esc(r.picked || r.item.blocked ? statusText(r) : "Not exported")}</span>`;
/** I-16: the download button of a finished row (its STL), nothing before that. */
const rowDownload = (r: Row) => r.status === "done" && r.stl ? `<button type="button" class="ghost ico-btn" data-dl="${esc(r.item.key)}" aria-label="Download ${esc(r.item.file)}.stl" title="Download">${icon("down")}</button>` : "";

/** EX-04: one line per failed bin; the queue goes on without it. */
function failedBanner(): string {
  const failed = state.rows.filter((r) => r.status === "failed" && !r.item.blocked);
  if (!failed.length) return "";
  return `<div class="banner bad" id="export-banner" role="alert">${failed.map((r) =>
    `<p data-banner="${esc(r.item.key)}"><strong>${esc(r.item.name)} did not render.</strong> Retry it, or carry on.${state.running ? " The rest of the queue keeps going." : ""} <span class="muted">(${esc(String(r.error))})</span></p>`).join("")}</div>`;
}

/** EX-03: hand over one finished bin's STL. */
function downloadRow(r: Row) {
  if (!r.stl) return;
  saveFile(new Blob([r.stl], { type: "model/stl" }), `${r.item.file}.stl`);
}

/** EX-04: render a failed bin again. Mid-run it goes back into the live queue; after a run it renders alone and the file is rebuilt. */
function retryOne(client: RenderClient, key: string) {
  const r = state.rows.find((x) => x.item.key === key);
  if (!r || r.status !== "failed" || r.item.blocked) return;
  if (state.running) { Object.assign(r, { status: "queued", error: undefined, jobId: undefined }); nudge(); changed(); }
  else void runExport(client, [r]);
}

let onPage = () => false;

function statusText(r: Row): string {
  if (r.item.blocked) return `Can't render: ${r.item.blocked}`;
  if (r.item.checking && r.status === "idle") return "Checking…"; // T217: the generator's answer is on its way
  switch (r.status) {
    case "idle": return "Not started";
    case "queued": return "Waiting";
    case "rendering": return onPage() ? "Rendering… page may pause" : `Rendering ${Math.round((performance.now() - (r.started ?? performance.now())) / 1000)} s`;
    case "done": return r.cached ? "Done (cached)" : `Done in ${((r.ms ?? 0) / 1000).toFixed(1)} s`;
    case "failed": return `Failed (${r.error})`;
    case "cancelled": return "Cancelled";
  }
}

export function mountExport(el: HTMLElement, client: RenderClient) {
  onPage = () => client.onPage;
  adhoc = handedOver; handedOver = null;
  syncRows();
  if (adhoc) { // T234: only the bin that was handed over is picked
    const mine = state.rows.find((r) => r.item.kind !== "card" && sameBin(r.item.spec, adhoc!.spec));
    for (const r of state.rows) r.picked = r === mine && !r.item.blocked;
  }
  const root = el.appendChild(document.createElement("section"));
  root.className = "export";

  let editingBed = false;
  let fileMsg = ""; // what the last download said; kept here because draw() rebuilds the panel
  const setMsg = (text: string) => { fileMsg = text; const el = root.querySelector("#export-note"); if (el) el.textContent = text; };

  const draw = () => {
    if (!root.isConnected) return;
    const picked = state.rows.filter((r) => r.picked && !r.item.blocked);
    const finished = picked.filter((r) => r.status === "done" || r.status === "failed" || r.status === "cancelled").length;
    const f = exportQueue.flags();
    const allDone = !state.running && picked.length > 0 && picked.every((r) => r.status === "done"); // M-05
    const eta = allDone ? "All done" : etaText();
    root.innerHTML = `
      ${state.rows.length ? `
      <h2 class="sr-only">Export</h2>
      <div class="export-grid">
        <div class="queue-col">
          <div class="queue-head">
            <h3>Queue · one bin at a time in this tab</h3>
            <div class="actions">
              <button class="primary" id="export-start" ${state.running || !picked.length ? "disabled" : ""}${allDone ? " hidden" : ""}>Render and export ${picked.length} bin${picked.length === 1 ? "" : "s"}</button>
              ${pauseButtonHtml("export", f)}
              ${state.running ? `<button class="ghost" id="export-cancel">Cancel all</button>` : ""}
            </div>
          </div>
          <div class="export-scroll"><table class="export-table">
            ${groups().map((g) => `
            <tr class="case-group" data-group="${esc(g.id)}"><th colspan="7" scope="colgroup">${esc(g.title)} <span class="muted group-count">${g.count} bin${g.count === 1 ? "" : "s"}</span>${groupMs(g) ? ` <span class="muted group-est">· ${fmtApprox(groupMs(g))}</span>` : ""}</th></tr>
            ${g.rows.map(rowHtml).join("")}
            ${g.shared.map((r) => sharedHtml(r, g.id)).join("")}`).join("")}
          </table></div>
        </div>
        <div class="side-col">
          <div class="side-card" id="export-time">
            <span id="export-eta" class="time-big">${eta}</span>
            <progress id="export-progress" max="${picked.length || 1}" value="${finished}" aria-label="Export progress"></progress>
            <span id="export-count" class="muted" role="status">${state.paused ? "Paused · " : ""}${finished} of ${picked.length} finished</span>
          </div>
          ${failedBanner()}
          <div class="side-card"><h3>Order</h3>${orderSegHtml(f)}</div>
          <aside class="files panel side-card" aria-label="Files">
            <h3>Files</h3>
            <div id="export-files">${filesRowsHtml("export", picked, f)}</div>
            <p class="muted" id="export-note" role="status">${esc(fileMsg)}</p>
            <p class="bed-line" id="export-bed">${bedLineHtml("export", editingBed)}</p>
            <p class="muted" id="export-magnets">${magnetsLine(picked)}</p>
          </aside>
        </div>
      </div>
      ` : `<h2>Export</h2><p class="muted" id="export-empty">No bins yet. Make bins in the Bin workshop or the Planner first.</p>`}`;
  };

  wireBedField(root);
  root.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.pick) {
      const r = state.rows.find((x) => x.item.key === t.dataset.pick);
      if (r) r.picked = t.checked;
    } else if (t.id === "export-copies") {
      state.copies = t.checked;
    }
    draw();
  });
  root.addEventListener("click", (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("button");
    if (!t) return;
    if (t.id === "export-start") void runExport(client);
    else if (t.id === "export-pause") exportQueue.setPaused(!state.paused);
    else if (t.dataset.order) exportQueue.setOrder(t.dataset.order as "case" | "small");
    else if (t.id === "export-zip") void downloadPacked(packFile, "zip", setMsg);
    else if (t.id === "export-3mf") void downloadPacked(packFile, "3mf", setMsg);
    else if (t.id === "export-bed-edit") { editingBed = true; draw(); root.querySelector<HTMLInputElement>("[data-bed=x]")?.focus(); }
    else if (t.id === "export-bed-ok") { editingBed = false; draw(); }
    else if (t.id === "export-cancel") cancel(client, state.rows);
    else if (t.dataset.retry) retryOne(client, t.dataset.retry);
    else if (t.dataset.dl) { const r = state.rows.find((x) => x.item.key === t.dataset.dl); if (r) downloadRow(r); }
    else if (t.dataset.cancel) cancel(client, state.rows.filter((r) => r.item.key === t.dataset.cancel));
  });

  redraw = draw;
  const offStore = store.subscribe(() => { syncRows(); fileMsg = ""; draw(); });
  const offPlan = onPlan(() => { if (root.isConnected && !state.running && state.rows.some((r) => r.item.checking)) { syncRows(); draw(); } });
  const tick = setInterval(() => {
    if (!root.isConnected) return;
    for (const r of state.rows) if (r.status === "rendering") {
      const k = CSS.escape(r.item.key);
      for (const cell of root.querySelectorAll(`tr[data-row="${k}"] .st, tr[data-shared="${k}"] .st`)) cell.textContent = statusText(r);
    }
    const eta = root.querySelector("#export-eta");
    if (eta && state.running) eta.textContent = etaText();
  }, 500);
  new MutationObserver((_, obs) => {
    if (root.isConnected) return;
    obs.disconnect();
    clearInterval(tick);
    offStore();
    offPlan();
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
  flags: () => ({ running: state.running, paused: state.paused, order: state.order, copies: state.copies }),
  statusText: (r: Row) => statusText(r),
  /** I-16: the pieces of a row (tint dot, bar, status chip, download button) and the download itself, shared by both screens. */
  dot: (key: string) => swatch(key),
  bar: rowProgress,
  chip: rowChip,
  downloadButton: rowDownload,
  download: (key: string) => { const r = state.rows.find((x) => x.item.key === key); if (r) downloadRow(r); },
  /** EX-01: ms one row still costs, and the "≈ 8 s left" / "≈ 8 s to render" line. */
  rowMs,
  etaText,
  /** SH-01: the run as the top bar shows it, and a hook that fires on every change of it. */
  progress,
  subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  bind(fn: () => void) { redraw = fn; return () => { if (redraw === fn) redraw = null; }; },
  /** Renders every picked bin that is not done yet. The files are packed on request, not at the end. */
  start(client: RenderClient) { onPage = () => client.onPage; return runExport(client); },
  retry(client: RenderClient, key: string) {
    const r = state.rows.find((x) => x.item.key === key);
    if (!r || r.status !== "failed" && r.status !== "cancelled") return;
    if (state.running) { Object.assign(r, { status: "queued", error: undefined, jobId: undefined }); nudge(); changed(); }
    else void runExport(client, [r]);
  },
  cancelAll(client: RenderClient) { cancel(client, state.rows); },
  setPaused(on: boolean) { state.paused = on && state.running; if (!on) nudge(); changed(); },
  setOrder(o: "case" | "small") { state.order = o; changed(); },
  copies(on: boolean) { state.copies = on; changed(); },
  pack: packFile,
};
