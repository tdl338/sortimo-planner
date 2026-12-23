// EX-05, EX-06: the run controls (Pause / Resume, By case / Small first) and the Files panel (STL zip
// any time, 3MF per case when all are done, print bed with Edit, magnets) that both views of the export queue
// draw: the guided Export step (GU-06, ids "gx-…") and the Export tab (ids "export-…"). The markup is
// built here with an id prefix; each view keeps its own redraw and click handling. Nothing in here
// imports the queue, so it stays free of a cycle with export.ts.
import { saveFile } from "./save-file.ts";
import { holdersOf } from "../model/plan.ts";
import { planFor, planNow } from "../render/plan-client.ts";
import { store } from "../state.ts";
import { bedFieldHtml } from "./bed-field.ts";
import type { QueueRow } from "./export.ts";

export interface RunFlags { running: boolean; paused: boolean; order: "case" | "small"; copies: boolean }
export type PackedFile = { blob: Blob; name: string; note: string } | null;

/** Pause while a run is on, Resume while it is held. Disabled with no run. */
export const pauseButtonHtml = (p: string, f: RunFlags) =>
  `<button type="button" class="ghost" id="${p}-pause" aria-pressed="${f.paused}" ${f.running ? "" : "disabled"}>${f.paused ? "Resume" : "Pause"}</button>`;

/** The order of the waiting bins: by case, or the smallest footprint first. */
export const orderSegHtml = (f: RunFlags) => `
      <span class="seg" role="group" aria-label="Order">
        <button type="button" data-order="case" aria-pressed="${f.order === "case"}">By case</button>
        <button type="button" data-order="small" aria-pressed="${f.order === "small"}">Small first</button>
      </span>`;

/** The two file rows: the zip with "n ready" from the first finished bin on, the 3MF once every bin is done. */
export function filesRowsHtml(p: string, todo: QueueRow[], f: RunFlags): string {
  const ready = todo.filter((r) => r.status === "done" && r.stl).length;
  const all = todo.length > 0 && ready === todo.length;
  return `
      <div class="file-row"><button type="button" class="primary" id="${p}-zip" ${ready ? "" : "disabled"}>STL per bin (.zip)</button><span class="muted" id="${p}-zip-note">${ready} ready</span></div>
      <div class="file-row"><button type="button" class="primary" id="${p}-3mf" ${all ? "" : "disabled"}>One 3MF per case</button><span class="muted" id="${p}-3mf-note">${all ? "ready" : todo.length ? `unlocks when all are done · ${ready} of ${todo.length}` : "no bins"}</span></div>
      <label class="sub"><input type="checkbox" id="${p}-copies" ${f.copies ? "checked" : ""}> In the 3MF, one copy per placed bin</label>`;
}

/** "Print bed 256 × 256 · Edit", or the two fields and Done while it is being edited. */
export function bedLineHtml(p: string, editing: boolean): string {
  const { bedX, bedY } = store.project.settings;
  return editing
    ? `${bedFieldHtml(`${p}-bed-field`)} <button type="button" class="ghost" id="${p}-bed-ok">Done</button>`
    : `Print bed ${bedX} × ${bedY} · <button type="button" class="ghost" id="${p}-bed-edit">Edit</button>`;
}

export function magnetsLine(all: QueueRow[]): string {
  const rows = all.filter((r) => r.item.kind !== "card");
  if (!rows.length) return "Magnet holes: on";
  const on = rows.filter((r) => r.item.spec.magnets).length;
  return on === rows.length ? "Magnet holes: on" : on === 0 ? "Magnet holes: off" : `Magnet holes: on for ${on} of ${rows.length} bins`;
}

/** Label cards the bins call for: one per card slot, one per divider holder the generator builds (from its PLAN, T217).
 *  `checking`: some bin's answer is not in yet (it is asked for; the caller redraws on onPlan). */
export function labelCards(rows: QueueRow[]): { slots: number; dividers: number; checking: boolean } {
  let slots = 0, dividers = 0, checking = false;
  for (const r of rows) {
    if (r.item.kind === "card") continue;
    const a = planNow(r.item.spec);
    if (!a) { checking = true; void planFor(r.item.spec); continue; }
    if (!a.plan) continue; // the generator refuses it: the row is blocked
    const n = Math.max(1, r.item.placed);
    if (a.plan.slot || a.plan.vslot) slots += n;
    dividers += (r.item.spec.labels ? r.item.spec.labels.filter((e, k) => e.col !== undefined && a.plan!.labels[k]?.ok).length : holdersOf(r.item.spec, a.plan).filter((d) => d.ok).length) * n;
  }
  return { slots, dividers, checking };
}

/** Packs what is finished and hands it to the browser; `msg` says how it went. */
export async function downloadPacked(pack: (format: "zip" | "3mf") => Promise<PackedFile>, format: "zip" | "3mf", msg: (text: string) => void) {
  msg("Packing…");
  try {
    const file = await pack(format);
    if (!file) { msg("Nothing is ready yet."); return; }
    saveFile(file.blob, file.name);
    msg(`${file.name}: ${file.note}`);
  } catch (e) { msg(`Could not build the file: ${(e as Error).message}`); }
}
