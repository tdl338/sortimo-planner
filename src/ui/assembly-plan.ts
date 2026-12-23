// AS-04: the right panel of the 3D assembly view. The selected case's 2D plan (drawn by the same lane A
// renderer as the Planner: case-draw.ts and bin-draw.ts), the project print list, and the export time.
import { titleText } from "../model/labels.ts";
import { CASES, CELL_MM, planPlace } from "../model/cases.ts";
import { heightMm, type BinSpec } from "../model/bin.ts";
import { rectOf, specOf, caseLabel, placedSpec, placed } from "../model/layout.ts";
import type { CaseInstance, Project } from "../model/project.ts";
import { estimateMs, fmtApprox } from "../export/estimate.ts";
import { exportItems } from "../export/items.ts";
import { planFor, planNow } from "../render/plan-client.ts";
import { binSvg, binTint } from "./bin-draw.ts";
import { caseGeom, caseLayersSvg } from "./case-draw.ts";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const num = (n: number) => String(+n.toFixed(2));

/** "H63" / "H95" for the presets (the case's height class, as everywhere else), "H70" for a custom height in mm. */
export const heightTag = (spec: Pick<BinSpec, "height">) => (typeof spec.height === "number" ? `H${num(spec.height)}` : spec.height);

export interface PrintRow { size: string; height: string; count: number }
export interface PrintList { rows: PrintRow[]; total: number; files: number; ms: number }

/**
 * Every placed bin in the project, grouped by footprint (cells) and height, biggest groups first.
 * `total` is the bins to print. `files` and `ms` are what the export renders: a bin used in several
 * places is one STL (the same grouping as the Export tab), so the time is for the distinct files.
 */
export function printList(p: Project): PrintList {
  const groups = new Map<string, PrintRow>();
  let total = 0;
  for (const c of p.cases) for (const pl of c.placements) {
    const s = specOf(p.library, pl);
    if (!s) continue;
    const size = `${s.footprintX} × ${s.footprintY}`, height = heightTag(s), k = `${size}|${height}`;
    const g = groups.get(k) ?? { size, height, count: 0 };
    g.count++; total++;
    groups.set(k, g);
  }
  const rows = [...groups.values()].sort((a, b) => b.count - a.count || a.size.localeCompare(b.size, undefined, { numeric: true }) || a.height.localeCompare(b.height, undefined, { numeric: true }));
  const items = exportItems(p, planNow).filter((i) => i.placed > 0); // T217: card files count once the generator answered
  for (const it of items) if (it.checking) void planFor(it.spec);
  return { rows, total, files: items.length, ms: items.reduce((t, i) => t + estimateMs(i.spec), 0) };
}

/** The case and its bins as one <svg>, `width` px wide (case-draw layers plus bin-draw bins, as in the Planner). */
export function planSvg(p: Project, inst: CaseInstance, width: number, picked?: number): string {
  const { W, H, gx, gy } = caseGeom(inst.kind), c = CASES[inst.kind], ppm = width / W;
  let bins = "";
  inst.placements.forEach((pl, i) => {
    const r = rectOf(p.library, pl), s = specOf(p.library, pl);
    if (!r || !s) return;
    const rect = { x: r.x * CELL_MM, y: (c.cellsY - r.y - r.h) * CELL_MM, w: r.w * CELL_MM, h: r.h * CELL_MM };
    const lb = placed(p, pl);
    // I-19: the lane A drawing with its lines (dividers, label band) at this small scale, and the picked bin's handles.
    bins += `<g class="ap-bin${i === picked ? " sel" : ""}" data-ap="${i}" style="cursor:pointer">` +
      binSvg(placedSpec(inst.kind, s, pl.rot), rect, pl.rot, { name: (s.labels ? titleText(s) : s.labelText) || lb?.name || "", pxPerMm: ppm, tint: lb ? binTint(lb) : undefined, tooTall: heightMm(s.height) > c.maxBinHeightMm + 1e-6, id: `ap${i}`, lines: true, selected: i === picked }) + `</g>`;
  });
  return `<svg class="p3-plan-svg" viewBox="0 0 ${W} ${H}" width="${width}" role="img" aria-label="Plan of ${esc(caseLabel(p, inst))}: ${inst.placements.length} bins">` +
    `${caseLayersSvg(inst.kind, ppm)}<g class="bins" transform="translate(${gx} ${gy})">${bins}</g></svg>`;
}

/** The panel's HTML for the selected case. The Export button carries `id="p3-export"`; the caller wires it. */
export function planPanelHtml(p: Project, inst: CaseInstance, width = 300, picked?: number): string {
  const c = CASES[inst.kind], n = inst.placements.length, pl = printList(p);
  const pp = picked === undefined ? undefined : inst.placements[picked], ps = pp && specOf(p.library, pp), pr = pp && rectOf(p.library, pp);
  const pickedLine = pp && ps && pr ? `<p class="hint" id="p3-picked"><b>${esc(placed(p, pp)?.name ?? "Bin")}</b>${pp.ref ? ` v${pp.ref.version}` : " · not linked"} · ${num(pr.w)} × ${num(pr.h)} · ${heightTag(ps)} · ${planPlace(inst.kind, pr)}</p>`
    : n ? `<p class="muted hint" id="p3-picked">Click a bin in the plan to select it.</p>` : "";
  const rows = pl.rows.map((r) => `<li data-print-row="${esc(r.size)}|${r.height}"><span>${r.size} · ${r.height}</span><b>× ${r.count}</b></li>`).join("");
  return `<h2>${esc(c.name)} · plan</h2>` +
    planSvg(p, inst, width, pp ? picked : undefined) + pickedLine +
    `<h3>Project print list</h3>` +
    (pl.total ? `<ul class="p3-print" id="p3-print">${rows}</ul>` +
      `<div class="p3-total"><b id="p3-total">${pl.total} bin${pl.total === 1 ? "" : "s"}</b><span class="muted" id="p3-est" title="${pl.files} STL file${pl.files === 1 ? "" : "s"}; a bin used twice is rendered once">STL export ${fmtApprox(pl.ms)}</span></div>`
      : `<p class="muted" id="p3-print-empty">No bins are placed yet. Place bins in the Planner.</p>`) +
    `<button type="button" class="primary" id="p3-export"${pl.total ? "" : " disabled"}>Export project · ${pl.total} bin${pl.total === 1 ? "" : "s"}</button>`;
}
