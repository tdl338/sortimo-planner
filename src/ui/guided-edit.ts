// I-10: guided step 2's right panel for the selected bin: the four label-edge picture cards (edge-picker.ts), the
// "Rotated to fit" note, and chips of the sizes (and library bins) that fit the selected spot, e.g. "Fits the 1.5 column".
// A card on a loose bin changes it at once; on a linked bin it asks: new version, update vN, or only this bin (O-11); a chip swaps the bin for one of that size.
import { edgeOf, withEdge } from "../model/labels.ts";
import { CASES, CELL_MM, type CaseKind } from "../model/cases.ts";
import { shape } from "../model/resize.ts";
import { footprint, halfStripSides, hasXStrip, inside, landsOk, overlaps, placed, placedSpec, rectOf, specOf, tooTallFor, turnOrder, type Rot } from "../model/layout.ts";
import { latest } from "../model/library.ts";
import { askThree } from "./three-choices.ts";
import type { BinSpec, Edge } from "../model/bin.ts";
import { designBin, type Project } from "../model/project.ts";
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
    binSvg(placedSpec(kind, withEdge(spec, e), rot), { x: 0, y: 0, w, h }, rot, { name: "", pxPerMm: ppm, tint, lines: true, id: `gle-${e}` }) + `</svg>`;
}

export function mountStepEditor(box: HTMLElement) {
  const render = () => {
    const sel = selection(), p = store.project;
    const inst = sel && p.cases.find((c) => c.id === sel.caseId), pl = inst?.placements[sel!.index];
    const spec = pl && specOf(p.library, pl), bin = pl && p.library.find((b) => b.id === pl.ref?.id), rp = pl && placed(p, pl);
    if (!inst || !pl || !spec || !rp) { box.innerHTML = ""; box.hidden = true; return; }
    // O-11: a loose bin has its own name and color; its label edge changes only this bin.
    const name = rp.name, tint = binTint({ name: rp.name, tint: rp.tint });
    const rotated = pl.bin ? (inst.kind === "120" && halfStripSides(spec, pl.rot).includes("left") ? `The 120's half column is on the left, so this bin is turned ${pl.rot}°.` : "") : rotatedNote(p, bin!.id, spec);
    const copies = bin ? p.cases.reduce((n, c) => n + c.placements.filter((q) => q.ref?.id === bin.id).length, 0) : 1;
    box.hidden = false;
    const f = footprint(spec, pl.rot), halfCol = inst.kind === "120" && hasXStrip(spec, pl.rot) && pl.x === 0;
    const sizes = (halfCol ? Array.from({ length: CASES[inst.kind].cellsY }, (_, i) => [f.w, i + 1] as const) : SIZES)
      .filter(([x, y]) => fitAt(p, inst.id, sel!.index, { footprintX: x, footprintY: y }) !== null);
    const lib = p.library.filter((b) => b.id !== pl.ref?.id && !tooTallFor(inst.kind, latest(b).bin.spec) && fitAt(p, inst.id, sel!.index, latest(b).bin.spec) !== null);
    const title = halfCol ? `Fits the ${f.w} column` : "Fits this spot";
    // T157 O-8: Across / Front to back − / +, the same resize as a size chip; off when that size has no room here.
    const turned = pl.rot % 180 !== 0, others = inst.placements.flatMap((q, i) => { const r = i !== sel!.index && rectOf(p.library, q); return r ? [r] : []; });
    const stepTo = (a: "x" | "y", d: number): [number, number] | null => {
      const st = f.w % 1 || f.h % 1 ? 0.5 : 1, w = a === "x" ? f.w + d * st : f.w, h = a === "y" ? f.h + d * st : f.h;
      if (w < 0.5 || h < 0.5) return null;
      const sx = turned ? h : w, sy = turned ? w : h;
      const ok = shape(inst.kind, spec, pl.rot, { x: pl.x, y: pl.y, w, h }, others, true) || fitAt(p, inst.id, sel!.index, { footprintX: sx, footprintY: sy }) !== null;
      return ok ? [sx, sy] : null;
    };
    const stepRow = (["x", "y"] as const).map((a) => { const name = a === "x" ? "Across" : "Front to back", m = stepTo(a, -1), pz = stepTo(a, 1);
      const btn = (t: [number, number] | null, sign: string, what: string) => `<button type="button" class="ghost"${t ? ` data-swap-size="${t[0]}x${t[1]}"` : " disabled"} aria-label="${name}: ${what}">${sign}</button>`;
      return `<div class="sz-axis"><span class="lbl" id="gl-sz-name-${a}">${name}</span><div class="step-row">${btn(m, "−", "smaller")}<output id="gl-sz-${a}" aria-labelledby="gl-sz-name-${a}">${a === "x" ? f.w : f.h}</output>${btn(pz, "+", "bigger")}</div></div>`; }).join("");
    box.innerHTML = `<h3 id="gl-edit-title">${esc(name)} · ${spec.footprintX} × ${spec.footprintY} ${spec.footprintX % 1 || spec.footprintY % 1 ? "half bin" : "bin"}</h3>
      <div class="sel-size gl-size" id="gl-size">${stepRow}</div>${pl.ref ? '<p class="muted small" id="gl-sz-loose">A new size unlinks this bin from its saved bin.</p>' : ""}
      <h4>Label edge</h4>
      ${edgePickerHtml("gl-edge", edgeOf(spec) ?? spec.labelEdge, { disabled: !edgeOf(spec), rotated })}
      <p class="muted small">${edgeOf(spec) ? `Any edge works on any bin. ${bin ? `Applies to ${esc(name)}${copies > 1 ? " and its copies" : ""}.` : "Changes this bin only."}` : spec.labels ? "Move this bin's labels in the Workshop." : "The label shelf is off: turn it on in step 3."}</p>
      <h4 id="gl-fits-title">${esc(title)}</h4>
      <div class="gl-fits" role="group" aria-labelledby="gl-fits-title">${sizes.map(([x, y]) => `<button type="button" class="chip fit" data-swap-size="${x}x${y}" title="Make this bin ${x} × ${y}">${x} × ${y}</button>`).join("")}${lib.map((b) => `<button type="button" class="chip fit lib" data-swap-bin="${b.id}" title="Swap in ${esc(designBin(b).name)}">From library: ${esc(designBin(b).name)}</button>`).join("")}${sizes.length || lib.length ? "" : `<span class="muted small">Nothing else fits here.</span>`}</div>${sizes.length ? `<p class="muted small" id="gl-fits-note">A size keeps this bin's settings.</p>` : ""}`;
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
      if (!pl || !from || edgeOf(from) === e.value) return;
      if (pl.bin) { pl.bin.spec = withEdge(pl.bin.spec, e.value as Edge); return; } // O-11: loose: this bin only
    });
    // O-11: a linked bin asks first (the three choices, as in the Workshop); Cancel puts the edge back.
    const p = store.project, pl = p.cases.find((c) => c.id === sel.caseId)?.placements[sel.index];
    if (pl?.ref && edgeOf(specOf(p.library, pl)!) !== e.value) askEdge(sel.caseId, pl.id, e.value as Edge);
  });
  const askEdge = (caseId: string, id: string, edge: Edge) => {
    const p = store.project, pl = p.cases.find((c) => c.id === caseId)?.placements.find((q) => q.id === id), from = pl && specOf(p.library, pl);
    if (from) askThree(caseId, id, withEdge(from, edge), "Label edge", () => render()); // Cancel: the radio goes back
  };
  box.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("[data-swap-size],[data-swap-bin]"), sel = selection();
    if (!b || !sel) return;
    const pl0 = store.project.cases.find((c) => c.id === sel.caseId)?.placements[sel.index];
    if (!pl0) return;
    // O-05b: a loose bin is in no library; swapping it out offers Undo.
    const sn = pl0.bin ? snapFor(store.project, sel.caseId, pl0.id) : null, f0 = pl0.bin && footprint(pl0.bin.spec, pl0.rot);
    let done = false, unlinked = "";
    const snapLinked = pl0.bin ? null : snapFor(store.project, sel.caseId, pl0.id);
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
        if (pl.ref) unlinked = `${rp.name} v${pl.ref.version}`;
        { const tint = rp.tint ?? pl.bin?.tint; inst.placements[sel.index] = { id: pl.id, bin: { spec: structuredClone(res.spec), name: pl.bin ? pl.bin.name : rp.name, ...(tint !== undefined ? { tint } : {}) }, x: res.x, y: res.y, rot: res.rot }; }
        return;
      }
      const rot = fitAt(p, inst.id, sel.index, latest(nb).bin.spec);
      if (rot === null || rot === undefined) return;
      inst.placements[sel.index] = { id: pl.id, x: pl.x, y: pl.y, rot, ref: { id: nb.id, version: latest(nb).n } };
      done = true;
    });
    if (unlinked) offerUndo(`Unlinked from ${unlinked}. Only this bin changed; the saved bin did not.`, sel.caseId, pl0.id, snapLinked!);
    else if (done && sn && f0) offerUndo(`Removed ${f0.w} × ${f0.h}.`, sel.caseId, pl0.id, sn);
  });
  const off = onPlannerRender(() => { if (!box.isConnected) return off(); render(); });
  render();
}
