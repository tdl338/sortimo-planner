// GU-05 / O-12: guided step 3, Bins. One chip per placed bin, loose or linked, grouped by case (done = green check,
// the bin being edited = blue; a name that repeats in a case adds its place, `1 × 1 · A3`), a top view of the bin and a
// mini plan of where it sits, the common controls (dividers, label edge and text, height) and "More in the Workshop".
// A loose bin changes at once ("Next bin"; "Save to library…" opens O-08). A linked bin is a draft: "Save and next bin"
// opens the three choices (three-choices.ts) when something changed.
import { followLimits, limitAttrs } from "./limit-inputs.ts";
import { CASES, CELL_MM, planPlace } from "../model/cases.ts";
import { currentLimits, heightMm, thicknessIn, withDefaults, zoneRatios, type BinSpec, type Edge } from "../model/bin.ts";
/** A38: divider thickness only shows when the bin has a divider. */
const hasDividers = (s: BinSpec) => zoneRatios(s.zonesX).values.length > 1 || zoneRatios(s.zonesY).values.length > 1;
import { caseLabel, halfStripSides, placed, placedSpec, rectOf, specOf, type Placed } from "../model/layout.ts";
import { sameSpec, specChanges } from "../model/library.ts";
import { withIds, type CaseInstance, type Placement, type Project } from "../model/project.ts";
import { store } from "../state.ts";
import { EDGE_LABEL } from "../model/bin.ts";
import { binSvg, binTint } from "./bin-draw.ts";
import { caseGeom, caseLayersSvg } from "./case-draw.ts";
import { openInWorkshop, openLooseInWorkshop } from "./workshop.ts";
import { GUIDED_HASH, setStepTail } from "./guided.ts";
import { rotatedNote } from "./edge-picker.ts";
import { askThree } from "./three-choices.ts";
import { onPlan } from "../render/plan-client.ts";
import { dividerBarHtml, dividerBlocksHtml, narrowWarnings, openDivState, topSvg, updateDividerBlocks, wireDividerBlocks, type DivChange, type DivState, type TopOpts } from "./divider-control.ts";
import { wireDividerBar, wireTopDrag } from "./divider-drag.ts";
import type { Axis } from "../model/dividers.ts";

const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
/** L-15: the label edge is one segment, Hinge · Handle · Left · Right. */
const EDGES: Edge[] = ["back", "front", "left", "right"];
/** The mini plan of the case, in px wide (its CSS max-width). */
const MINI_PX = 180;

let current: string | null = null; // placement id (O-12)
const done = new Set<string>(); // placement ids
let draft: BinSpec | null = null; // a linked bin's edits
let draftFrom: BinSpec | null = null; // the bin as the draft started: the edits are what differs from this, whatever was saved since
const edited = () => !!draft && !!draftFrom && !sameSpec(draft, draftFrom);
// L-15: the footer's Next drives the open bin's save. Set on each render.
let lastBin = false; // the open bin is the last one: the footer says "Next: export"
let openLoose = false; // the open bin is loose: the footer says "Next bin"
let pendingSave = false; // the open bin has changes to save
let exportAfter = false; // save, then go on to export
let saveNext: (() => void) | null = null;
// N-09: the divider control's screen state for the open bin (Equal / Custom per direction), its selected divider and the note.
let dv: DivState | null = null, dvFor: string | null = null, dvSel: { a: Axis; k: number } | null = null, dvNote = "";
let rendering = false; // replacing innerHTML blurs a focused field, whose change must not re-enter

// A60: the open bin and its edits belong to one project.
store.onSwitch(() => {
  current = draft = saveNext = dv = dvFor = dvSel = null;
  done.clear();
  pendingSave = exportAfter = false;
  dvNote = "";
});
// Another tab changed the project or a saved bin: with nothing edited here, take what is saved now.
store.onPrune(() => { if (!edited()) draft = dvFor = null; });

/** The linked bin whose edits are not saved (a switch asks before it drops them), or null. */
export function guidedUnsaved(): string | null {
  const it = edited() ? items(store.project).find((x) => x.q.id === current) : undefined;
  return it && !it.q.bin ? it.rp.name : null;
}

interface Item { c: CaseInstance; q: Placement; rp: Placed }
/** Every placed bin that resolves, in case order. */
function items(p: Project): Item[] {
  if (p.cases.some((c) => c.placements.some((q) => !q.id))) withIds(p); // ids are invisible; a bin placed by script may lack one
  return p.cases.flatMap((c) => c.placements.flatMap((q) => { const rp = placed(p, q); return rp && q.id ? [{ c, q, rp }] : []; }));
}
/** `A3` for one cell, else the plan's `A–B, 1–2`. */
function placeOf(p: Project, it: Item): string {
  const r = rectOf(p.library, it.q)!, s = planPlace(it.c.kind, r), m = /^([^,–]+), ([^,–]+)$/.exec(s);
  return m ? `${m[1]}${m[2]}` : s;
}
/** The chip's text: the name, plus the size and place when the name repeats in its case. */
function chipText(p: Project, it: Item, all: Item[]): string {
  const twin = all.some((o) => o !== it && o.c === it.c && o.rp.name === it.rp.name);
  return twin ? `${it.rp.name} · ${it.rp.spec.footprintX} × ${it.rp.spec.footprintY} · ${placeOf(p, it)}` : it.rp.name;
}

/** Step 3's Height choice: H63/H95, or Custom mm (15 to 150, as the Workshop; it starts at the current height in mm). */
function heightOf(sel: FormDataEntryValue | null, mm: FormDataEntryValue | null, cur: BinSpec["height"]): BinSpec["height"] {
  if (sel === "H63" || sel === "H95") return sel;
  if (sel !== "custom") return cur;
  const v = mm === null ? (typeof cur === "number" ? cur : heightMm(cur)) : Number(mm);
  return Number.isFinite(v) && mm !== "" ? Math.min(150, Math.max(15, v)) : typeof cur === "number" ? cur : heightMm(cur);
}

/** The footer's Next label on step 3 (L-15, O-12): "Next: export" on the last bin, else "Next bin" (loose) or "Save and next bin" (linked). */
export const binsNextLabel = () => (lastBin ? "Next: export" : openLoose ? "Next bin" : "Save and next bin");

/** The footer's Next on step 3: save the open bin (the dialog if it changed) and move on. False: the footer goes on by itself (last bin, nothing to save). */
export function binsAdvance(): boolean {
  if (!saveNext) return false;
  if (lastBin && !pendingSave) return false;
  exportAfter = lastBin;
  saveNext();
  return true;
}

export function mountBinsStep(el: HTMLElement) {
  if (rendering) return;
  rendering = true;
  try { renderStep(el); } finally { rendering = false; }
}

function renderStep(el: HTMLElement) {
  const p = store.project, all = items(p);
  if (!all.length) {
    setStepTail(el, null);
    el.innerHTML = `<section class="step-bins"><h2>Bins</h2><p class="muted">No bins placed yet. Go back to Layout and place some, then shape them here.</p></section>`;
    return;
  }
  let it = all.find((x) => x.q.id === current);
  if (!it) { it = all.find((x) => !done.has(x.q.id!)) ?? all[0]!; current = it.q.id!; draft = null; }
  const { c: inst, q, rp } = it, id = q.id!, loose = !!q.bin, bin = rp.type;
  setStepTail(el, `bin ${all.indexOf(it) + 1} of ${all.length}`);
  const base = rp.spec;
  // An untouched draft follows its bin: the Plan or another tab may have changed it, and saving the old one would undo that.
  if (loose) draft = null;
  else if (draft && !edited() && !sameSpec(draft, base)) draft = dvFor = null;
  if (!loose && !draft) { draft = { ...base }; draftFrom = structuredClone(base); }
  const spec = loose ? base : draft!;
  if (dvFor !== id || !dv) { dv = openDivState(spec); dvFor = id; dvSel = null; dvNote = ""; }
  const custom = dv.mode.x === "custom" || dv.mode.y === "custom";
  const name = rp.name, tint = binTint({ name: rp.name, tint: rp.tint });
  const groups = p.cases.map((c) => ({ c, its: all.filter((x) => x.c === c) })).filter((g) => g.its.length);
  const chips = groups.map((g) => `<div class="bin-group"><h3>${esc(caseLabel(p, g.c))} · ${g.its.length}</h3><div class="chips">${g.its.map((x) => {
    const here = x === it, ok = done.has(x.q.id!);
    const st = here ? "current" : ok ? "done" : "";
    return `<button type="button" class="chip bin-chip ${st}" data-pl="${x.q.id}" data-case="${g.c.id}"${here ? ' aria-current="true"' : ""}>${ok ? "✓ " : ""}${esc(chipText(p, x, all))}</button>`;
  }).join("")}</div></div>`).join("");

  // The mini plan of its case.
  // N-09: the Workshop's Top drawing, same knobs and drag.
  const top = `<div class="dv-top-box" id="gdv-top-box" data-testid="dv-top"></div><p class="dv-note muted" id="gdv-note" data-testid="dv-note" role="status">${esc(dvNote)}</p><p class="gb-cap muted">mm, inside, at the floor</p>`;
  const { W, H, gx, gy } = caseGeom(inst.kind), cy = CASES[inst.kind].cellsY;
  // L-15: the case drawn like the plan. Every other bin is gray; this bin is in its own tint with a thin accent outline.
  const mini = MINI_PX / W;
  const bins = inst.placements.map((o, i) => {
    const r = rectOf(p.library, o), s = o === q ? spec : specOf(p.library, o);
    if (!r || !s) return "";
    const here = o === q;
    const rect = { x: r.x * CELL_MM, y: (cy - r.y - r.h) * CELL_MM, w: r.w * CELL_MM, h: r.h * CELL_MM };
    const drawn = binSvg(placedSpec(inst.kind, s, o.rot), rect, o.rot, { name: "", pxPerMm: mini, tint: here ? tint : "gray", id: `gw${i}`, lines: true });
    const outline = here ? `<rect class="gb-here" x="${rect.x + 1}" y="${rect.y + 1}" width="${rect.w - 2}" height="${rect.h - 2}" rx="4"/>` : "";
    return drawn + outline;
  }).join("");
  const plan = `<svg class="mini-plan" viewBox="0 0 ${W} ${H}" role="img" aria-label="Where ${esc(name)} sits in ${esc(caseLabel(p, inst))}"><g class="gb-case-gray">${caseLayersSvg(inst.kind, mini)}</g><g class="bins" transform="translate(${gx} ${gy})">${bins}</g></svg>`;

  const changes = loose ? [] : specChanges(base, spec);
  const usedIn = bin ? p.cases.filter((c) => c.placements.some((o) => o.ref?.id === bin.id)) : [];
  const rotNote = loose ? (inst.kind === "120" && halfStripSides(spec, q.rot).includes("left") ? `The 120's half column is on the left, so this bin is turned ${q.rot}°.` : "") : rotatedNote(p, bin!.id, spec);
  const status = loose ? "Not linked. Changes apply to this bin at once." : changes.length ? `Changed from v${rp.version}: ${changes.join(", ")}` : `No changes from v${rp.version}.`;
  el.innerHTML = `<section class="step-bins">
    <div class="gb-left">
      <h2>Shape your bins</h2>
      <div class="bin-groups">${chips}</div>
    </div>
    <div class="bin-edit${custom ? " dv-custom" : ""}">
      <div class="gb-view">
        <figure class="gb-bin"><figcaption><b>${esc(name)}</b> ${loose ? '<span class="chip ver loose">not linked</span>' : `<span class="chip ver">v${rp.version}</span>`} <span class="chip">${spec.footprintX} × ${spec.footprintY} · ${typeof spec.height === "number" ? `${spec.height} mm` : spec.height}</span>${loose ? ' <button type="button" class="ghost link-btn" id="gb-save-type">Save to library…</button>' : ""}</figcaption><div class="gb-card">${top}</div></figure>
        <figure class="gb-where"><figcaption>Where it sits · ${esc(caseLabel(p, inst))}</figcaption>${plan}</figure>
      </div>
      <div class="gb-side">
      <form id="gb-form" class="gb-form">
        <fieldset><legend>Dividers</legend>
          <div class="dv-blocks" id="gdv-blocks">${dividerBlocksHtml(spec, dv, "gdv")}</div>
          <div class="dv-dbar" id="gdv-dbar" data-testid="dv-dbar" hidden></div><div class="dv-warn" id="gdv-warn" data-testid="dv-warn" role="status" hidden></div></fieldset>
        <fieldset><legend>Label</legend>
          ${spec.labels ? `<p class="muted small" id="gb-labels">${spec.labels.length} label${spec.labels.length === 1 ? "" : "s"}. Edit them in the Workshop.</p>` : `<label class="check switch"><input name="label" type="checkbox"${spec.label ? " checked" : ""}> Label on the bin edge</label>
          <div class="seg gb-edge" role="radiogroup" aria-label="Label edge"${spec.label ? "" : " hidden"}>${EDGES.map((e) => `<label><input type="radio" name="edge" value="${e}"${spec.labelEdge === e ? " checked" : ""}><span>${EDGE_LABEL[e].replace(/^./, (c) => c.toUpperCase())}</span></label>`).join("")}</div>
          ${spec.label && rotNote ? `<p class="ep-rotated" role="note"><b>Rotated to fit.</b> ${rotNote} The label edge is your choice, separate from the rotation.</p>` : ""}
          <label${spec.label ? "" : " hidden"}>Text <input name="text" value="${esc(spec.labelText)}" placeholder="${esc(name)}"></label>`}</fieldset>
        <fieldset><legend>Height</legend>
          <div class="seg" role="radiogroup" aria-label="Height">${(["H63", "H95", "custom"] as const).map((h) => `<label><input type="radio" name="h" value="${h}"${(typeof spec.height === "number" ? "custom" : spec.height) === h ? " checked" : ""}><span>${h === "custom" ? "Custom mm" : h}</span></label>`).join("")}</div>
          ${typeof spec.height === "number" ? `<label>Custom height (mm) <input name="hmm" type="number" min="15" max="150" step="0.5" value="${spec.height}"></label>` : ""}</fieldset>
        <fieldset><legend>Walls</legend>
          <label>Wall thickness (mm) <input name="wt" type="number" ${limitAttrs("wall")} step="0.1" value="${withDefaults(spec).wallThickness}"></label>
          <label${hasDividers(spec) ? "" : " hidden"}>Divider thickness (mm) <input name="dt" type="number" ${limitAttrs("divider")} step="0.1" value="${withDefaults(spec).dividerThickness}"></label>
          <small class="muted">The outside stays the same; thicker walls make the inside smaller.</small></fieldset>
      </form>
        <p class="gb-more"><button type="button" class="ghost" id="gb-more">More in the Workshop</button> <span class="muted">scoops, stacking lip, label holders</span></p>
        ${usedIn.length > 1 ? `<p class="notice" id="gb-multi">${esc(name)} is used in ${usedIn.length} cases (${usedIn.map((c) => esc(caseLabel(p, c))).join(", ")}). Saving asks which bins change.</p>` : ""}
        <div class="gb-actions"><p class="gb-status muted" id="gb-status">${esc(status)}</p></div>
      </div>
    </div>
  </section>`;
  followLimits(el); // T218 (Q64): wall and divider ranges from the generator's LIMITS

  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const form = $<HTMLFormElement>("#gb-form");
  form.addEventListener("change", () => {
    if (rendering) return;
    const f = new FormData(form);
    const next: BinSpec = {
      ...spec,
      ...(spec.labels ? {} : { label: f.has("label") }), labelEdge: (f.get("edge") as Edge | null) ?? spec.labelEdge, labelText: String(f.get("text") ?? spec.labelText),
      height: heightOf(f.get("h"), f.get("hmm"), spec.height),
      wallThickness: thicknessIn(Number(f.get("wt")), currentLimits()?.wall),
      dividerThickness: thicknessIn(Number(f.get("dt")), currentLimits()?.divider),
    };
    commit(next);
  });
  // A linked bin's edits go to the draft; a loose bin changes at once (O-12).
  function commit(next: BinSpec) {
    if (!loose) { draft = next; mountBinsStep(el); return; }
    store.update((pr) => { const o = pr.cases.find((c) => c.id === inst.id)?.placements.find((x) => x.id === id); if (o?.bin) o.bin.spec = next; });
    mountBinsStep(el);
  }
  // N-09: the Lane N control, as in the Workshop. Each change re-renders the step.
  let topWait: (() => void) | null = null;
  const drawTop = (s: BinSpec = spec, o: Partial<TopOpts> = {}): number => {
    const box = $("#gdv-top-box"), w = box.getBoundingClientRect().width || 340;
    const t = topSvg(s, tint, { idp: "gdv", maxW: Math.max(240, w), maxH: Math.max(240, Math.min(440, window.innerHeight - 510)), modes: dv!.mode, sel: dvSel, ...o });
    box.innerHTML = t.html;
    // T218: scoops, holders and the warnings wait for the generator's PLAN; draw again once it lands (not mid-drag).
    if (t.checking && !o.drag && !topWait) topWait = onPlan(() => { topWait?.(); topWait = null; if (box.isConnected) drawTop(); });
    if (!o.drag) { // N-05b: the bar and the warnings change only on release
      const bar = $("#gdv-dbar"), h = dividerBarHtml(s, dvSel);
      bar.innerHTML = h; bar.hidden = !h;
      const wl = narrowWarnings(s).lines, wb = $("#gdv-warn");
      wb.innerHTML = wl.map((l) => `<p>${esc(l)}</p>`).join(""); wb.hidden = !wl.length;
    }
    return t.scale;
  };
  const applyDiv = (c: DivChange) => {
    const d = c.holders?.dropped ?? 0;
    dvNote = d ? `${d} ${spec.labels ? "label" : "card holder"}${d === 1 ? "" : "s"} went with the divider.` : "";
    commit({ ...spec, ...(c.zonesX !== undefined ? { zonesX: c.zonesX } : {}), ...(c.zonesY !== undefined ? { zonesY: c.zonesY } : {}),
      ...(c.holders ? { dividerLabels: c.holders.dividerLabels, holderTexts: c.holders.holderTexts, ...(c.holders.labels ? { labels: c.holders.labels } : {}) } : {}) });
  };
  const selDiv = (s: { a: Axis; k: number } | null) => { dvSel = s; drawTop(); };
  // T193: a change made on the drawing or the divider bar switches that direction to Custom, before commit() rebuilds the step from dv.
  const toCustom = (a: Axis) => { dv!.mode[a] = "custom"; };
  wireTopDrag($("#gdv-top-box"), { spec: () => spec, draw: drawTop, apply: applyDiv, select: selDiv, custom: toCustom });
  wireDividerBar($("#gdv-dbar"), { spec: () => spec, sel: () => dvSel, apply: applyDiv, select: selDiv, custom: toCustom });
  wireDividerBlocks($("#gdv-blocks"), { spec: () => spec, state: () => dv!, apply: applyDiv, refresh: () => { updateDividerBlocks(el, spec, dv!); mountBinsStep(el); } });
  drawTop();
  el.querySelector(".bin-groups")!.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("[data-pl]");
    if (!b || b.dataset.pl === current) return;
    const to = all.find((x) => x.q.id === b.dataset.pl);
    // Another copy of the same linked type and version keeps the edits.
    if (!to || loose || to.q.bin || to.q.ref?.id !== q.ref?.id || to.q.ref?.version !== q.ref?.version) draft = null;
    current = b.dataset.pl!; mountBinsStep(el);
  });
  $("#gb-more").onclick = () => {
    if (loose) openLooseInWorkshop(inst.id, id); else openInWorkshop(q.ref!.id, q.ref!.version, { caseId: inst.id, id });
    location.hash = "#workshop";
  };
  if (loose) $("#gb-save-type").onclick = () => { openLooseInWorkshop(inst.id, id, { save: true }); location.hash = "#workshop"; };
  const moveOn = () => {
    done.add(id);
    // The next bin not done after this one, in case order, then from the top.
    const after = items(store.project), at = after.findIndex((x) => x.q.id === id);
    const order = [...after.slice(at + 1), ...after.slice(0, Math.max(0, at))];
    current = order.find((x) => !done.has(x.q.id!))?.q.id ?? null; draft = null;
  };
  // L-15: the footer's Next (#guided-next) runs this through binsAdvance().
  lastBin = all.indexOf(it) === all.length - 1;
  openLoose = loose;
  pendingSave = changes.length > 0;
  saveNext = () => {
    const toExport = exportAfter;
    exportAfter = false;
    if (!changes.length) { moveOn(); mountBinsStep(el); return; }
    askThree(inst.id, id, spec, "Changes", (ch) => {
      if (!ch) return;
      moveOn();
      if (toExport) { location.hash = `${GUIDED_HASH}/export`; return; }
      if (el.isConnected) mountBinsStep(el);
    });
  };
  const footerNext = document.querySelector<HTMLButtonElement>("#guided-next");
  if (footerNext) footerNext.textContent = binsNextLabel();
}
