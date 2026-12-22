// I-10: guided step 2's right panel for the selected bin: the four label-edge picture cards (edge-picker.ts), the
// "Rotated to fit" note, and chips of the sizes (and library bins) that fit the selected spot, e.g. "Fits the 1.5 column".
// A card on a loose bin changes it at once; on a linked bin it asks: new version, update vN, or only this bin (O-11); a chip swaps the bin for one of that size.
import { CASES, CELL_MM, type CaseKind } from "../model/cases.ts";
import { shape } from "../model/resize.ts";
import { footprint, halfStripSides, hasXStrip, inside, landsOk, overlaps, placed, placedSpec, rectOf, specOf, tooTallFor, turnOrder, type Rot } from "../model/layout.ts";
import { addVersion, latest, specChanges } from "../model/library.ts";
import type { BinSpec, Edge } from "../model/bin.ts";
import type { Project } from "../model/project.ts";
import { store } from "../state.ts";
import { binSvg, binTint, type Tint } from "./bin-draw.ts";
import { offerUndo, onPlannerRender, selection, SIZES, snapFor } from "./planner.ts";
import { edgePickerHtml, rotatedNote } from "./edge-picker.ts";

const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
type Foot = Pick<BinSpec, "footprintX" | "footprintY">;

/** The turn at which a bin of this footprint sits on the selected bin's corner (x, y) with the others in place, or null. */
function fitAt(p: Project, caseId: string, index: number, foot: Foot): Rot | null {
  const inst = p.cases.find((c) => c.id === caseId), pl = inst?.placements[index];
  if (!inst || !pl) return null;
  const others = inst.placements.flatMap((q, i) => (i === index ? [] : [rectOf(p.library, q)].filter((r): r is NonNullable<typeof r> => !!r)));
  for (const rot of turnOrder(inst.kind, foot)) {
    const f = footprint(foot, rot), r = { x: pl.x, y: pl.y, ...f };
    if (inside(r, inst.kind) && landsOk(inst.kind, foot, rot, pl.x, pl.y) && !others.some((o) => overlaps(r, o))) return rot;
  }
  return null;
}

/** K-14: an edge card shows the bin itself, turned as it sits, with its label band on that edge (lines only, under 0.9 px/mm). */
function edgePicture(kind: CaseKind, spec: BinSpec, rot: Rot, e: Edge, tint: Tint): string {
  const f = footprint(spec, rot), w = f.w * CELL_MM, h = f.h * CELL_MM, pad = 3;
  const ppm = Math.min(0.89, 84 / Math.max(w, h));
  return `<svg class="ep-mini ep-pic" viewBox="${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}" width="${(w + 2 * pad) * ppm}" height="${(h + 2 * pad) * ppm}" aria-hidden="true">` +
    binSvg(placedSpec(kind, { ...spec, labelEdge: e }, rot), { x: 0, y: 0, w, h }, rot, { name: "", pxPerMm: ppm, tint, lines: true, id: `gle-${e}` }) + `</svg>`;
}

export function mountStepEditor(box: HTMLElement) {
  const render = () => {
    const sel = selection(), p = store.project;
    const inst = sel && p.cases.find((c) => c.id === sel.caseId), pl = inst?.placements[sel!.index];
    const spec = pl && specOf(p.library, pl), bin = pl && p.library.find((b) => b.id === pl.binId), rp = pl && placed(p, pl);
    if (!inst || !pl || !spec || !rp) { box.innerHTML = ""; box.hidden = true; return; }
    // O-11: a loose bin has its own name and color; its label edge changes only this bin.
    const name = rp.name, tint = binTint({ name: rp.name, tint: rp.tint });
    const rotated = pl.spec ? (inst.kind === "120" && halfStripSides(spec, pl.rot).includes("left") ? `The 120's half column is on the left, so this bin is turned ${pl.rot}°.` : "") : rotatedNote(p, bin!.id, spec);
    const copies = bin ? p.cases.reduce((n, c) => n + c.placements.filter((q) => q.binId === bin.id).length, 0) : 1;
    box.hidden = false;
    const f = footprint(spec, pl.rot), halfCol = inst.kind === "120" && hasXStrip(spec, pl.rot) && pl.x === 0;
    const sizes = (halfCol ? Array.from({ length: CASES[inst.kind].cellsY }, (_, i) => [f.w, i + 1] as const) : SIZES)
      .filter(([x, y]) => fitAt(p, inst.id, sel!.index, { footprintX: x, footprintY: y }) !== null);
    const lib = p.library.filter((b) => b.id !== pl.binId && !tooTallFor(inst.kind, latest(b).spec) && fitAt(p, inst.id, sel!.index, latest(b).spec) !== null);
    const title = halfCol ? `Fits the ${f.w} column` : "Fits this spot";
    box.innerHTML = `<h3 id="gl-edit-title">${esc(name)} · ${spec.footprintX} × ${spec.footprintY} ${spec.footprintX % 1 || spec.footprintY % 1 ? "half bin" : "bin"}</h3>
      <h4>Label edge</h4>
      ${edgePickerHtml("gl-edge", spec.labelEdge, { disabled: !spec.label, rotated })}
      <p class="muted small">${spec.label ? `Any edge works on any bin. ${bin ? `Applies to ${esc(name)}${copies > 1 ? " and its copies" : ""}.` : "Applies to this bin."}` : "The label shelf is off: turn it on in step 3."}</p>
      <h4 id="gl-fits-title">${esc(title)}</h4>
      <div class="gl-fits" role="group" aria-labelledby="gl-fits-title">${sizes.map(([x, y]) => `<button type="button" class="chip fit" data-swap-size="${x}x${y}" title="Make this bin ${x} × ${y}">${x} × ${y}</button>`).join("")}${lib.map((b) => `<button type="button" class="chip fit lib" data-swap-bin="${b.id}" title="Swap in ${esc(b.name)}">From library: ${esc(b.name)}</button>`).join("")}${sizes.length || lib.length ? "" : `<span class="muted small">Nothing else fits here.</span>`}</div>`;
    box.querySelector(".edge-picker")!.before(box.querySelector("h4")!); // the rotated note comes first, then "Label edge"
    for (const card of box.querySelectorAll<HTMLElement>(".ep-card"))
      card.querySelector("svg.ep-mini")!.outerHTML = edgePicture(inst.kind, spec, pl.rot, card.dataset.edge as Edge, tint);
  };
  // Delegated, so the redraws above do not drop the handlers.
  box.addEventListener("change", (ev) => {
    const e = (ev.target as HTMLInputElement).closest<HTMLInputElement>('input[name="gl-edge"]'), sel = selection();
    if (!e || !sel) return;
    store.update((p) => {
      const pl = p.cases.find((c) => c.id === sel.caseId)?.placements[sel.index], from = pl && specOf(p.library, pl);
      if (!pl || !from || from.labelEdge === e.value) return;
      if (pl.spec) { pl.spec = { ...pl.spec, labelEdge: e.value as Edge }; return; } // O-11: loose: this bin only
    });
    // O-11: a linked bin asks first (the three choices, as in the Workshop); Cancel puts the edge back.
    const p = store.project, pl = p.cases.find((c) => c.id === sel.caseId)?.placements[sel.index];
    if (pl?.binId && pl.version !== undefined && specOf(p.library, pl)?.labelEdge !== e.value) askEdge(sel.caseId, pl.id, e.value as Edge);
  });
  const askEdge = (caseId: string, id: string, edge: Edge) => {
    const p = store.project, pl = p.cases.find((c) => c.id === caseId)?.placements.find((q) => q.id === id);
    const bin = pl?.binId ? p.library.find((b) => b.id === pl.binId) : undefined;
    if (!pl || !bin || pl.version === undefined) return;
    const n = pl.version, k = p.cases.reduce((m, c) => m + c.placements.filter((q) => q.binId === bin.id && q.version === n).length, 0);
    let dlg = document.getElementById("gl-save") as HTMLDialogElement | null;
    if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "gl-save"; dlg.className = "gl-save"; dlg.setAttribute("aria-labelledby", "gl-save-title"); document.body.append(dlg); }
    dlg.innerHTML = `<h3 id="gl-save-title">Label edge of ${esc(bin.name)}</h3>
      <p class="muted small">This bin is linked to ${esc(bin.name)} v${n}. Where should the new edge go?</p>
      <div class="gl-save-choices">
        <button type="button" data-ch="new" id="gl-ch-new"><b>New version v${latest(bin).n + 1}</b><span class="muted small">This bin moves to it. The other bins stay on their version.</span></button>
        <button type="button" data-ch="update" id="gl-ch-update"><b>Update v${n} for all ${k} bin${k === 1 ? "" : "s"}</b><span class="muted small">Every bin on v${n} changes.</span></button>
        <button type="button" data-ch="this" id="gl-ch-this"><b>Only this bin</b><span class="muted small">It becomes loose with the new edge; the type does not change.</span></button>
      </div>
      <div class="gl-save-foot"><button type="button" data-ch="cancel" id="gl-ch-cancel">Cancel</button></div>`;
    const d = dlg;
    d.onclick = (ev) => {
      const ch = (ev.target as Element).closest<HTMLElement>("[data-ch]")?.dataset.ch;
      if (!ch) return;
      d.close();
      if (ch !== "cancel") store.update((p) => {
        const q = p.cases.find((c) => c.id === caseId)?.placements.find((x) => x.id === id), b = p.library.find((x) => x.id === bin.id);
        const from = q && specOf(p.library, q);
        if (!q || !b || !from) return;
        const to = { ...from, labelEdge: edge };
        if (ch === "new") q.version = addVersion(p, b.id, to, specChanges(from, to).join(", "));
        else if (ch === "update") b.versions.find((v) => v.n === n)!.spec = to;
        else { const rp = placed(p, q)!; const i = p.cases.find((c) => c.id === caseId)!.placements.indexOf(q); p.cases.find((c) => c.id === caseId)!.placements[i] = { id, spec: structuredClone(to), name: rp.name, tint: rp.tint ?? b.tint, x: q.x, y: q.y, rot: q.rot }; }
      });
      render(); // Cancel: the radio goes back to the saved edge
    };
    d.oncancel = () => queueMicrotask(render);
    d.showModal();
  };
  box.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("[data-swap-size],[data-swap-bin]"), sel = selection();
    if (!b || !sel) return;
    const pl0 = store.project.cases.find((c) => c.id === sel.caseId)?.placements[sel.index];
    if (!pl0) return;
    // O-05b: a loose bin is in no library; swapping it out offers Undo.
    const sn = pl0.spec ? snapFor(store.project, sel.caseId, pl0.id) : null, f0 = pl0.spec && footprint(pl0.spec, pl0.rot);
    let done = false, unlinked = "";
    const snapLinked = pl0.spec ? null : snapFor(store.project, sel.caseId, pl0.id);
    store.update((p) => {
      const inst = p.cases.find((c) => c.id === sel.caseId), pl = inst?.placements[sel.index];
      if (!inst || !pl) return;
      const binId = b.dataset.swapBin, nb = binId ? p.library.find((l) => l.id === binId) : undefined;
      if (!nb) {
        // O-11: a size chip resizes this bin and keeps its settings (dividers scale with it); a linked bin unlinks (O-05).
        const [x, y] = b.dataset.swapSize!.split("x").map(Number), cur = specOf(p.library, pl), rp = placed(p, pl);
        if (!cur || !rp) return;
        const turned = pl.rot % 180 !== 0, others = inst.placements.flatMap((q, i) => { const r = i !== sel.index && rectOf(p.library, q); return r ? [r] : []; });
        let res = shape(inst.kind, cur, pl.rot, { x: pl.x, y: pl.y, w: turned ? y! : x!, h: turned ? x! : y! }, others, true);
        if (!res) { const rot = fitAt(p, inst.id, sel.index, { footprintX: x!, footprintY: y! }); if (rot !== null) res = { spec: { ...cur, footprintX: x!, footprintY: y! }, x: pl.x, y: pl.y, rot }; }
        if (!res) return;
        if (!pl.spec) unlinked = `${rp.name} v${pl.version}`;
        inst.placements[sel.index] = { id: pl.id, spec: structuredClone(res.spec), name: pl.spec ? pl.name : rp.name, tint: rp.tint ?? pl.tint, x: res.x, y: res.y, rot: res.rot };
        return;
      }
      const rot = fitAt(p, inst.id, sel.index, latest(nb).spec);
      if (rot === null || rot === undefined) return;
      inst.placements[sel.index] = { id: pl.id, x: pl.x, y: pl.y, rot, binId: nb.id, version: latest(nb).n };
      done = true;
    });
    if (unlinked) offerUndo(`Unlinked from ${unlinked}. This bin is now loose; the library type did not change.`, sel.caseId, pl0.id, snapLinked!);
    else if (done && sn && f0) offerUndo(`Removed ${f0.w} × ${f0.h}.`, sel.caseId, pl0.id, sn);
  });
  const off = onPlannerRender(() => { if (!box.isConnected) return off(); render(); });
  render();
}
