// Library drawer cards (PL-04): a mini-plan thumbnail, a version chip, "size · height · in 320",
// and a "fits here" / "no spot" / "too tall" chip for the open case. Reused by the workshop library (WS-04).
import { heightMm } from "../model/bin.ts";
import { CELL_MM } from "../model/cases.ts";
import { caseLabel, freeSpotFor, tooTallFor } from "../model/layout.ts";
import { latest } from "../model/library.ts";
import { designBin, type CaseInstance, type LibraryBin, type Project } from "../model/project.ts";
import { store } from "../state.ts";
import { binSvg, binTint } from "./bin-draw.ts";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** A top-view thumbnail of the bin's latest version, about 72 px on its long side. */
export function binThumb(b: LibraryBin, px = 72): string {
  const s = latest(b).bin.spec;
  const w = s.footprintX * CELL_MM, h = s.footprintY * CELL_MM, ppm = px / Math.max(w, h);
  // Lines only (dividers and label bar; L-05: no height chip or text), then scaled down by the viewBox.
  return `<svg class="thumb" viewBox="-2 -2 ${w + 4} ${h + 4}" width="${Math.round((w + 4) * ppm)}" height="${Math.round((h + 4) * ppm)}" aria-hidden="true">` +
    binSvg(s, { x: 0, y: 0, w, h }, 0, { name: "", pxPerMm: 0.85, lines: true, id: `th-${b.id}`, tint: binTint(designBin(b)) }) + `</svg>`;
}

/** Where a bin is used: "in 320 #1, 120 #1", or "not placed". */
export function usedIn(p: Project, binId: string): string {
  const where = p.cases.filter((c) => c.placements.some((q) => q.ref?.id === binId)).map((c) => caseLabel(p, c));
  return where.length ? `in ${where.join(", ")}` : "not placed";
}

/** O-06: "3 linked", or "not placed". */
export function linkedText(p: Project, binId: string): string {
  const n = p.cases.reduce((t, c) => t + c.placements.filter((q) => q.ref?.id === binId).length, 0);
  return n ? `${n} linked` : "not placed";
}

// A60: the "Used in" filter of the Library drawer and the Workshop's list: "all", "this" (the open project), another
// project's id, or "none" (used nowhere). One choice for both lists; not stored, so a reload shows all bins.
let usedChoice = "all";

export const usedFilterHtml = (id: string) => `<label class="used-in">Used in <select id="${id}"></select></label>`;

export interface Shown { only: Set<string> | null; empty: string }

/** Fills the filter and says which bins to list (null: all of them) and what to say when there are none. */
export function usedFilter(select: HTMLSelectElement, p: Project): Shown {
  const others = store.projects().flatMap((s) => (s.broken || s.id === store.id ? [] : [s])); // newest first
  if (usedChoice === store.id) usedChoice = "this";
  const other = others.find((o) => o.id === usedChoice);
  if (!other && usedChoice !== "this" && usedChoice !== "none") usedChoice = "all"; // e.g. the project was deleted
  select.innerHTML = [["all", "All bins"], ["this", "This project"], ...others.map((o) => [o.id, o.name]), ["none", "Not used"]]
    .map(([v, t]) => `<option value="${esc(v!)}">${esc(t!)}</option>`).join("");
  select.value = usedChoice;
  const here = new Set(p.cases.flatMap((c) => c.placements.flatMap((q) => (q.ref ? [q.ref.id] : []))));
  if (other) return { only: other.uses, empty: `No saved bins are used in ${other.name}.` };
  if (usedChoice === "this") return { only: here, empty: "This project uses no saved bins yet." };
  if (usedChoice === "none") return { only: new Set(p.library.map((b) => b.id).filter((id) => !here.has(id) && !others.some((o) => o.uses.has(id)))), empty: "Every saved bin is used in a project." };
  return { only: null, empty: "" };
}

export function wireUsedFilter(select: HTMLSelectElement, redraw: () => void) {
  select.onchange = () => { usedChoice = select.value; redraw(); };
}

export interface CardOpts {
  /** The open case: adds the fits-here chip and the Place button. */
  inst?: CaseInstance;
  /** The card shown as open (workshop). */
  activeId?: string;
  /** Buttons: planner shows Place / Edit / ×; the workshop shows none (the card itself opens the bin). */
  actions: boolean;
  /** Whether a bin may be removed (no copies placed). */
  removable?: (b: LibraryBin) => boolean;
  /** A60: the "Used in" filter's choice. */
  shown?: Shown;
}

export function libCardsHtml(p: Project, o: CardOpts): string {
  // O-06: the library holds saved types only; bins on the plan don't need one.
  if (p.library.length === 0) return `<li class="lib-empty muted"><svg class="art" width="170" height="112" viewBox="0 0 170 112" fill="none" stroke-width="1.5" style="stroke:var(--accent)" aria-hidden="true"><path d="M45 38 95 14l40 22-50 25zM45 38v36l40 23V61M85 97l50-26V36"/><path d="M62 30l40 22v36" stroke-dasharray="4 3"/><path d="M28 40v36M23 40h10M23 76h10M94 104l46-24M91 99l5 9M137 75l5 9" stroke-width="1"/></svg><b>No saved bins yet.</b><br>Bins on the plan don't need one. To reuse a bin, open it in the Workshop and choose Save to library.</li>`;
  const only = o.shown?.only, bins = only ? p.library.filter((b) => only.has(b.id)) : p.library;
  if (!bins.length) return `<li class="lib-empty muted">${esc(o.shown!.empty)}</li>`;
  return bins.map((b) => {
    const v = latest(b), s = v.bin.spec, nm = designBin(b).name;
    // A too-tall bin is not placeable here, free spot or not.
    const tall = o.inst ? tooTallFor(o.inst.kind, s) : null;
    const fit = o.inst && !tall ? freeSpotFor(p.library, o.inst, s) : null;
    const chip = !o.inst ? "" : tall ? `<span class="chip bad tall" title="${esc(`${nm} ${tall}`)}">too tall</span>`
      : fit ? `<span class="chip fit">fits here</span>` : `<span class="chip nospot">no spot</span>`;
    const acts = !o.actions ? "" : `<span class="row">
        <button class="ghost" data-place="${b.id}"${o.inst ? "" : " disabled"}>Place</button>
        <button class="ghost" data-edit="${b.id}">Edit</button>${o.removable?.(b) ? `<button class="x" title="Remove from library" data-del-bin="${b.id}">×</button>` : ""}</span>`;
    return `<li class="lib-card${b.id === o.activeId ? " on" : ""}${o.inst && !fit ? " nofit" : ""}"${o.actions ? ' draggable="true"' : ""} data-bin="${b.id}" data-name="${esc(nm.toLowerCase())}">
      ${binThumb(b)}
      <div class="lib-body">
        <div class="lib-name">${esc(nm)} <span class="chip ver">v${v.n}</span> ${chip}</div>
        <div class="muted lib-sub">${s.footprintX} × ${s.footprintY} · H${Math.floor(heightMm(s.height))} · ${linkedText(p, b.id)}</div>
        ${acts}
      </div></li>`;
  }).join("");
}

/** Search box: hides cards whose name does not contain the text (no re-render, so focus stays). */
export function wireLibSearch(input: HTMLInputElement, list: HTMLElement) {
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    for (const li of list.querySelectorAll<HTMLElement>("li.lib-card")) li.hidden = q !== "" && !(li.dataset.name ?? "").includes(q);
  });
}
