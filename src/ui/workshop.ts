// Bin workshop: edit one BinSpec, run the checks, render it with OpenSCAD
// WASM and download the STL. Saves to the project library as a new bin or a
// new version (W-01, W-02); placed bins update only if the person says so.
import { hasCards, hasHolders, titleText } from "../model/labels.ts";
import { followLimits, limitAttrs } from "./limit-inputs.ts";
import { designBin, newPlacementId, type CaseInstance, type Placement } from "../model/project.ts";
import { libCardsHtml, usedFilter, usedFilterHtml, wireUsedFilter } from "./lib-cards.ts";
import { askScope, binFor, nextCopyName, type Scope } from "./ask-scope.ts";
import { estimateMs, fmtApprox } from "../export/estimate.ts";
import { exportThisBin } from "./export.ts";
import { icon } from "./icons.ts";
import { DEFAULT_BIN, currentLimits, thicknessIn, EDGE_LABEL, zoneRatios, checkBin, heightMm, withDefaults, withHolderText, type BinSpec, type Edge, LABEL_STYLE_NAME, type LabelStyle } from "../model/bin.ts";
import { newBinFits, newBinSpec, whenFitKnown } from "../model/defaults.ts";
import { CASES, CELL_MM, type CaseKind } from "../model/cases.ts";
import type { RenderClient } from "../render/client.ts";
import { caseLabel, footprint, freeSpotFor, overlaps, placed, rectOf, specOf, tooTallFor, type Rot } from "../model/layout.ts";
import { fitFor, fitLinked, flipInside, type Shaped } from "../model/resize.ts";
import { offerUndo } from "./planner.ts";
import { planPlace } from "../model/cases.ts";
import { addBin, addVersion, keepBefore, latest, copiesBehind, copyName, renameDesign, sameSpec, specChanges, tintDesign, updatePlacements } from "../model/library.ts";
import { newId, store } from "../state.ts";
import { createBinPreview, type BinPreview, type PreviewView } from "./bin-preview.ts";
import { createAutoRender, renderKey } from "./auto-render.ts";
import { PLAN_CODES, cardsFromPlan, entryKeys, issuesFrom, type CardNeedList } from "../model/plan.ts";
import { onPlan, planFor, planNow } from "../render/plan-client.ts";
import { tintColors, binTint, tintFor } from "./bin-draw.ts";
import { issueText, labelPickerHtml, mountLabelPicker, type LabelPicker } from "./label-picker.ts";
import { rotatedNote } from "./edge-picker.ts";
import { dividerBarHtml, dividerBlocksHtml, narrowWarnings, noFitLines, openDivState, topSvg, touchUi, updateDividerBlocks, wireDividerBlocks, type DivChange, type DivState, type TopOpts } from "./divider-control.ts";
import { wireDividerBar, wireTopDrag } from "./divider-drag.ts";
import type { Axis } from "../model/dividers.ts";

let preview: BinPreview | null = null;

// OpenSCAD WASM always prints this; it only means translations are not bundled.
const ENTRY = "sortimo_bin_v1.3.scad";
/** The new-bin draft as newBinSpec made it (null once another bin is open): "untouched" is spec equal to this. */
let draftMade: BinSpec | null = null;
const newDraft = () => (draftMade = newBinSpec());
let spec: BinSpec = newDraft(); // T202: the Settings defaults
/**
 * T218 (Q64, C): a draft made before the generator's FIT table was in keeps the saved card style; once the table says
 * that style has no room on this bin, the untouched draft takes the shelf (as newBinSpec would have). True if it did.
 */
function settleDraft(): boolean {
  if (!draftMade || editing || loose || JSON.stringify(spec) !== JSON.stringify(draftMade) || newBinFits(spec) !== false) return false;
  spec = draftMade = { ...spec, labelStyle: "shelf" };
  return true;
}
/** T157 O-5 (lead R18): no Case select. The case is the open loose bin's; for a type, the shortest case it sits in,
 * else the shortest case in the project (320 if none), so "fits" is never wrong. */
function wsCaseKind(): CaseKind {
  const cs = store.project.cases;
  const loc = loose ? cs.find((c) => c.id === loose!.caseId) : null;
  if (loc) return loc.kind;
  const short = (list: typeof cs) => list.map((c) => c.kind).sort((a, b) => CASES[a].maxBinHeightMm - CASES[b].maxBinHeightMm)[0];
  const id = editing?.binId;
  return (id && short(cs.filter((c) => c.placements.some((q) => q.ref?.id === id)))) || short(cs) || "320";
}
/** The library bin + version loaded in the form, or null for a new, unsaved bin. */
let editing: { binId: string; version: number } | null = null;
/** O-07: the loose placed bin open in the form. Every change applies to it at once; there is no Save.
 *  start: the bin as it was opened, for Undo changes. */
let loose: { caseId: string; id: string; start: { spec: BinSpec; x: number; y: number; rot: Rot; name?: string } } | null = null;
/** O-09: the placed linked bin the type was opened from (the Plan's Edit), for "Only this bin". */
let from: { caseId: string; id: string } | null = null;
/** I-13: what the centre column shows. Picked by the person; a bin that already has card holders opens on them. */
type WsView = "holders" | PreviewView;
let wsView: WsView = "3d";
/** N-02: Equal · Custom per direction, screen state read from the ratios when a bin is opened. */
let dv: DivState | null = null;

// A60: another project: only a never-saved new bin's draft stays.
store.onSwitch(() => {
  if (editing || loose) spec = newBinSpec(); // else the last project's bin would show as a new draft
  editing = loose = from = null;
  dv = null;
  saveOnMount = false;
});
// Another tab: a saved bin or bin placement that is gone there is let go here.
store.onPrune(() => { followSaved(); if (loose && !looseNow()) loose = null; });

/** The open version's spec when the form last matched it: the form is unsaved when it differs from this, not from what the Plan or another tab did to the version since. */
let loaded: BinSpec | null = null;
/** Brings the form up to the open version: it may have changed, or gone, since the form last matched it. Edits made here stay. */
function followSaved() {
  if (!editing) return;
  const b = store.project.library.find((x) => x.id === editing!.binId);
  if (!b) { editing = null; return; }
  const clean = !!loaded && sameSpec(spec, loaded);
  let v = b.versions.find((x) => x.n === editing!.version);
  if (!v) { v = latest(b); editing = { binId: b.id, version: v.n }; }
  if (clean && !sameSpec(spec, v.bin.spec)) { spec = withDefaults(v.bin.spec); dv = null; }
  if (sameSpec(spec, v.bin.spec)) loaded = structuredClone(spec);
}
/** The saved bin whose form was changed and not saved (a switch asks before it drops that), or null. A typed name alone doesn't count. */
export function workshopUnsaved(): string | null {
  const b = editing && store.project.library.find((x) => x.id === editing!.binId);
  return b && loaded && !sameSpec(spec, loaded) ? designBin(b).name : null;
}

/** Load a library bin version into the workshop (used by the planner). */
export function openInWorkshop(binId: string, version?: number, placement?: { caseId: string; id: string }) {
  from = placement ?? null;
  const b = store.project.library.find((x) => x.id === binId);
  if (!b) return;
  const v = b.versions.find((x) => x.n === version) ?? latest(b);
  editing = { binId, version: v.n };
  loose = null;
  spec = withDefaults(v.bin.spec);
  loaded = structuredClone(spec);
  wsView = hasHolders(spec) ? "holders" : "3d";
  dv = null;
}

/** Start a new, unsaved bin from the defaults (WS-04 "New bin", planner "New bin in Workshop"). */
export function newInWorkshop() {
  from = null;
  editing = null;
  loose = null;
  spec = newDraft();
  wsView = "3d";
  dv = null;
}

/** T202: after a change in Settings, the new-bin draft takes it, but only while nobody has touched it. `before` is what a new bin was. */
export function refreshDraft(before: BinSpec) {
  if (editing || loose) return;
  const keys = Object.keys(before) as (keyof BinSpec)[];
  if (!keys.every((k) => JSON.stringify(spec[k]) === JSON.stringify(before[k]))) return;
  spec = newDraft();
  dv = null;
}

/** O-12: step 3's "Save as type…" opens the Workshop with the save dialog up. */
let saveOnMount = false;
/** O-07: open a loose placed bin (from the Plan or step 3). */
export function openLooseInWorkshop(caseId: string, id: string, opts?: { save?: boolean }) {
  saveOnMount = !!opts?.save;
  const c = store.project.cases.find((x) => x.id === caseId), q = c?.placements.find((x) => x.id === id);
  if (!c || !q?.bin) return;
  editing = null;
  from = null;
  spec = withDefaults(q.bin?.spec);
  loose = { caseId, id, start: { spec: structuredClone(spec), x: q.x, y: q.y, rot: q.rot, name: q.bin?.name } };
  wsView = hasHolders(spec) ? "holders" : "3d";
  dv = null;
}
/** The open loose bin, while it is still placed. */
const looseNow = () => {
  if (!loose) return null;
  const c = store.project.cases.find((x) => x.id === loose!.caseId), q = c?.placements.find((x) => x.id === loose!.id);
  return c && q?.bin ? { c, q } : null;
};
/** O-07a: the bin at its own size fx x fy, one corner kept (fitFor), or what is in the way. */
function looseFit(fx: number, fy: number) {
  const L = looseNow();
  if (!L) return null;
  const { c, q } = L, p = store.project, turned = q.rot % 180 !== 0, w = turned ? fy : fx, h = turned ? fx : fy;
  const idx: number[] = [], others = c.placements.flatMap((o, j) => { const r = o.id !== q.id && rectOf(p.library, o); if (r) idx.push(j); return r ? [r] : []; });
  const res = fitFor(c.kind, { spec: { ...spec, footprintX: q.bin?.spec!.footprintX, footprintY: q.bin?.spec!.footprintY }, x: q.x, y: q.y, rot: q.rot }, w, h, others);
  if (res) return { res, why: "" };
  const R = q.x + footprint(q.bin?.spec!, q.rot).w, T = q.y + footprint(q.bin?.spec!, q.rot).h;
  const hit = others.findIndex((o) => overlaps({ x: q.x, y: T - h, w, h }, o) || overlaps({ x: R - w, y: q.y, w, h }, o));
  const nb = hit >= 0 ? c.placements[idx[hit]!] : undefined;
  return { res: null, why: `No room for ${fx} × ${fy}: ${nb ? `${placed(p, nb)?.name ?? "a bin"} is next to it` : "it would reach past the case wall"}.` };
}

const cap = (t: string) => t.replace(/^./, (c) => c.toUpperCase());
const escH = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Customizer ranges (the generator does not check them): out-of-range or empty becomes the nearest end, or the default. */
const clamp = (v: number, lo: number, hi: number, dflt: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt);

/** Number field with -/+ buttons (0.5 cell steps). */
const stepper = (name: string, label: string, v: number) =>
  `<div class="stepper"><span class="lbl">${label}</span><div class="step-row"><button type="button" class="ghost" data-step="${name}" data-d="-0.5" aria-label="${label} minus">−</button><input name="${name}" type="number" min="0.5" max="8" step="0.5" value="${v}" aria-label="${label}"><button type="button" class="ghost" data-step="${name}" data-d="0.5" aria-label="${label} plus">+</button></div></div>`;

const looseName = () => { const L = looseNow(); return L ? placed(store.project, L.q)?.name ?? "" : ""; };

export function mountWorkshop(el: HTMLElement, client: RenderClient) {
  const lib = store.project.library;
  // O-07: a bin removed meanwhile: the Workshop keeps its settings as a new, unplaced bin. A loose bin takes every
  // change at once, so the form always starts from the placed bin; a saved one follows its version (followSaved).
  const L = looseNow();
  if (L) spec = withDefaults(L.q.bin!.spec);
  else loose = null;
  followSaved();
  settleDraft(); // the FIT table landed while the Workshop was closed
  const eb = editing ? lib.find((b) => b.id === editing!.binId)! : null;
  const custom = typeof spec.height === "number";
  el.innerHTML = `
  <section class="panel workshop">
    <dialog id="save-dialog" class="upd sv"><form method="dialog" id="sv-form">
      <h3 id="sv-title">Save to the library</h3>
      <div id="sv-summary" class="sv-summary" aria-label="What changed"></div>
      <fieldset class="sv-mode" id="sv-modes">
        <legend>Save as</legend>
        <label class="sv-card"><input type="radio" name="svMode" value="version" checked> <span class="sv-card-text"><span id="sv-ver-text"></span><small class="muted" id="sv-ver-sub"></small></span></label>
        <label class="sv-card" id="sv-upd-card"><input type="radio" name="svMode" value="update"> <span class="sv-card-text"><span id="sv-upd-text"></span><small class="muted" id="sv-upd-sub"></small></span></label>
        <label class="sv-card" id="sv-this-card"><input type="radio" name="svMode" value="this"> <span class="sv-card-text"><span>Only this bin</span><small class="muted" id="sv-this-sub"></small></span></label>
        <label class="sv-card" id="sv-new-card"><input type="radio" name="svMode" value="new"> <span class="sv-card-text"><span id="sv-new-text"></span><small class="muted" id="sv-new-sub">A new library bin at v1. Nothing placed changes.</small></span></label>
      </fieldset>
      <div id="sv-type" class="sv-type" hidden>
        <label>Name<input id="sv-name" autocomplete="off"></label>
        <p class="muted small" id="sv-name-note" hidden></p>
        <label class="check" id="sv-link-row"><input type="checkbox" id="sv-link" checked> <span id="sv-link-text"></span></label>
        <ul class="muted small sv-link-list" id="sv-link-list"></ul>
      </div>
      <label class="sv-note">Version note (optional)<input id="ver-note"></label>
      <ul id="sv-warn" class="issues sv-warn"></ul>
      <div class="row">
        <button type="button" class="ghost" id="sv-cancel">Cancel</button>
        <button type="button" class="primary" id="sv-go">Save</button>
      </div>
    </form></dialog>
    <dialog id="upd-dialog" class="upd"><form method="dialog">
      <h3 id="upd-title">Update placed copies?</h3>
      <p id="upd-text"></p>
      <div class="upd-bar"><button type="button" class="ghost" id="upd-all">Select all</button><button type="button" class="ghost" id="upd-none">Select none</button></div>
      <div id="upd-list" class="upd-list"></div>
      <div class="row">
        <button class="ghost" value="keep" id="upd-no">Keep all</button>
        <button class="ghost" value="all" id="upd-yes-all">Update all</button>
        <button class="primary" value="selected" id="upd-yes">Update selected</button>
      </div>
    </form></dialog>
    <div class="ws-cols"><aside class="ws-lib" aria-label="Library">
      <button class="ghost" id="ws-new">New bin</button>
      ${usedFilterHtml("ws-used")}
      <ul class="lib-cards" id="ws-lib-list"></ul>
    </aside><div class="ws-main">
      <div class="ws-head">
        <h2 class="sr-h2">Workshop</h2>
        <input id="bin-name" class="ws-title" aria-label="Bin name" value="${escH((eb && designBin(eb).name) ?? looseName())}" placeholder="Name this bin">
        <span class="ws-chip" id="ws-chip" data-testid="ws-chip"></span><button type="button" class="ghost" id="ws-undo" hidden>Undo changes</button>
        <div class="ws-tabs">
        <div class="seg" role="radiogroup" aria-label="Centre view" id="ws-view">${([["3d", "3D"], ["top", "Top"], ["section", "Section"], ["holders", "Labels"]] as const).map(([v, t]) => `<label><input type="radio" name="wsView" value="${v}"${v === wsView ? " checked" : ""}><span>${t}</span></label>`).join("")}</div>
        <span class="muted ws-hint" id="ws-view-hint"></span>
        </div>
      </div>
      <ul class="issues" id="issues"></ul>
      <div class="ws-pane" id="pane-holders" data-pane="holders"${wsView === "holders" ? "" : " hidden"}><div id="label-picker" data-testid="label-picker">${labelPickerHtml(spec, { rotated: eb ? rotatedNote(store.project, eb.id, spec) : "" })}</div></div>
      <div class="ws-pane" id="pane-top" data-pane="top"${wsView === "top" ? "" : " hidden"}><figure class="dv-top" id="dv-top" data-testid="dv-top"><div class="dv-top-box" id="dv-top-box"></div><div class="dv-dbar" id="dv-dbar" data-testid="dv-dbar" hidden></div><div class="dv-warn" id="dv-warn" data-testid="dv-warn" role="status" hidden></div><div class="dv-nofit" id="dv-nofit" data-testid="dv-nofit" role="status" hidden></div><p class="dv-note muted" id="dv-note" data-testid="dv-note" role="status"></p><figcaption class="muted">mm, inside, at the floor</figcaption></figure></div>
      <div class="ws-pane" id="pane-3d" data-pane="3d"${wsView === "holders" || wsView === "top" ? " hidden" : ""}>
        <figure class="bin-preview"><div class="viewer" id="bin-preview" data-testid="bin-preview"></div>
          <figcaption class="muted" id="bin-preview-cap">outer size only · rendering the bin…</figcaption></figure>
      </div>
      <div class="ws-foot">
        <div class="place-bar" id="place-bar">
          <span id="place-text"><strong id="place-head"></strong><span class="pt-sep"> · </span><span id="place-sub" class="muted"></span></span>
          <button type="button" class="primary" id="place-btn" hidden></button>
          <a class="button ghost" id="export-btn" href="#export">Export this bin</a>
        </div>
      </div>
    </div><div class="ws-side">
    <form class="bin grouped" id="bin-form">
      <fieldset class="grp"><legend>Size <span class="muted size-hint">up to 6 × 8</span></legend>
        <div class="fp-pair">${stepper("footprintX", "Across (cells)", spec.footprintX)}${stepper("footprintY", "Front to back (cells)", spec.footprintY)}</div>
        <p class="size-line" id="size-line"><span id="size-mm"></span></p>
        <p class="muted ws-size-why" id="ws-size-why" hidden></p>
        <label>Wall thickness (mm)<input name="wallThickness" type="number" ${limitAttrs("wall")} step="0.1" value="${spec.wallThickness ?? DEFAULT_BIN.wallThickness}">
          <small>The outside stays the same; thicker walls make the inside smaller.</small></label>
      </fieldset>
      <fieldset class="grp"><legend>Height</legend>
        <div class="seg" role="radiogroup" aria-label="Height">${(["H63", "H95", "custom"] as const).map((h) => `<label><input type="radio" name="heightSel" value="${h}"${(custom ? "custom" : String(spec.height)) === h ? " checked" : ""}><span>${h === "custom" ? "Custom mm" : h}</span></label>`).join("")}</div>
        <label data-custom>Custom height (mm)<input name="customHeight" type="number" min="15" max="150" step="0.5" value="${custom ? spec.height : 45}"></label>
      </fieldset>
      <fieldset class="grp grp-div"><legend>Dividers</legend>
        <div class="dv-blocks wide" id="dv-blocks">${dividerBlocksHtml(spec, (dv ??= openDivState(spec)))}</div>
        <label class="range-line" data-needs="dividers"><span class="range-head">Divider height <output id="divh-out">${spec.dividerHeight}%</output></span><input name="dividerHeight" type="range" min="5" max="100" step="5" value="${spec.dividerHeight}"></label>
        <label data-needs="dividers">Divider thickness (mm)<input name="dividerThickness" type="number" ${limitAttrs("divider")} step="0.1" value="${spec.dividerThickness ?? DEFAULT_BIN.dividerThickness}"></label>
        <!-- T188: the ratios are storage only (spec and links); the divider control writes them here for read(). -->
        <input type="hidden" name="zonesX" value="${escH(spec.zonesX)}"><input type="hidden" name="zonesY" value="${escH(spec.zonesY)}">
      </fieldset>
      <fieldset class="grp"><legend>Scoops <span class="muted size-hint">finger scoops, per wall</span></legend>
        <div class="wide chips" role="group" aria-label="Scoop walls">${(["Front", "Back", "Left", "Right"] as const).map((w) => `<label class="chip-check"><input name="scoop${w}" type="checkbox"${spec[`scoop${w}`] ? " checked" : ""} aria-label="Scoop ${EDGE_LABEL[w.toLowerCase() as Edge]} wall"><span>${cap(EDGE_LABEL[w.toLowerCase() as Edge])}</span></label>`).join("")}</div>
        <label data-needs="scoop">Scoop radius (mm)<input name="scoopRadius" type="number" min="5" max="30" step="1" value="${spec.scoopRadius}"></label>
      </fieldset>
      <fieldset class="grp"><legend>Base</legend>
        <label class="check"><input name="magnets" type="checkbox"${spec.magnets ? " checked" : ""}> Magnet holes</label>
        <label class="check"><input name="stackingLip" type="checkbox"${spec.stackingLip ? " checked" : ""}> Stacking lip</label>
        <label data-needs="lip">Lip height (mm)<input name="lipHeight" type="number" min="1" max="4" step="0.5" value="${spec.lipHeight}">
          <small>Counts inside the chosen height.</small></label>
      </fieldset>
    </form>
    <div class="lib-bar ws-save">
      <label${eb ? "" : " hidden"}>Version<select id="ver-pick">
        ${(eb?.versions ?? []).map((v) => `<option value="${v.n}"${v.n === editing?.version ? " selected" : ""}>v${v.n}${v.note ? ` · ${escH(v.note)}` : ""}</option>`).join("")}</select></label>
      <div class="lib-actions">
        <button class="primary" id="save-open" aria-haspopup="dialog">${icon("save")}${loose ? "Save to library…" : "Save…"}</button>
        <span class="muted" id="lib-state"></span>
      </div>
    </div>
    </div></div>
  </section>`;
  followLimits(el); // T218 (Q64): wall and divider ranges from the generator's LIMITS

  const form = el.querySelector<HTMLFormElement>("#bin-form")!;
  (form.elements.namedItem("labelText") as HTMLInputElement).value = spec.labelText;
  (form.elements.namedItem("cardText") as HTMLInputElement).value = spec.cardText;
  const $ = <T extends HTMLElement>(id: string) => el.querySelector<T>("#" + id)!;
  // T180 (Q56): the caption says what the 3D view shows: the real render, the last one dimmed while the next comes,
  // or the plain first-view box.
  let autoState = "idle";
  function previewCaption() {
    const cap = el.querySelector("#bin-preview-cap");
    if (!cap || !preview) return;
    const blocked = autoState === "blocked", failed = autoState === "failed";
    cap.textContent = preview.source() === "box"
      ? blocked ? "outer size only · these settings cannot be made, see the notes" : failed ? "outer size only · the render failed" : "outer size only · rendering the bin…"
      : !preview.dimmed() ? "real render (OpenSCAD)"
      : blocked ? "last real render · these settings cannot be made, see the notes" : failed ? "last real render · the new render failed" : "last real render · updating…";
  }
  const issuesEl = $("issues");
  let renderBlocked = false; // a "block" issue is on: the bin cannot be made, so Place/Export wait

  // T218 (Q64, C): the table lands while the draft shows: the style radios follow, then one read() as for any change.
  if (draftMade && !editing && !loose) whenFitKnown(spec, () => {
    if (!form.isConnected || !settleDraft()) return;
    for (const r of form.elements.namedItem("labelStyle") as unknown as HTMLInputElement[]) r.checked = r.value === "shelf";
    read();
  });
  // Labels view (WS-07, A45). `spec` holds the holder code.
  const setLabels = (t: string) => { spec = { ...spec, dividerLabels: t.trim() }; };
  const picker: LabelPicker = mountLabelPicker($("label-picker"), {
    form,
    getText: () => spec.dividerLabels,
    setText: (t) => { setLabels(t); read(); },
    read: () => read(),
    // T229: the Add label dialog's result. The holder code and texts go into `spec` first (read() keeps only texts whose entry
    // is still in the code), then the hidden label fields the form reads, then one read().
    apply: (next) => {
      spec = { ...spec, dividerLabels: next.dividerLabels, holderTexts: next.holderTexts };
      const put = (name: string, v: string | number | boolean) => {
        const el = form.elements.namedItem(name);
        if (el instanceof RadioNodeList) { for (const r of el as unknown as HTMLInputElement[]) r.checked = r.value === String(v); return; }
        const i = el as HTMLInputElement | HTMLSelectElement | null;
        if (!i) return;
        if (i instanceof HTMLInputElement && i.type === "checkbox") i.checked = !!v; else i.value = String(v);
      };
      const facing = form.elements.namedItem("labelTextFacing") as HTMLSelectElement;
      if (![...facing.options].some((o) => o.value === next.labelTextFacing)) facing.add(new Option(next.labelTextFacing, next.labelTextFacing));
      put("label", next.label); put("labelEdge", next.labelEdge); put("labelStyle", next.labelStyle); put("labelText", next.labelText);
      put("textSize", next.textSize); put("labelTextFacing", next.labelTextFacing); put("labelHeight", next.labelHeight);
      put("cardDepth", next.cardDepth); put("cardThickness", next.cardThickness);
      read();
    },
    // K-20: the picker is filled with the bin's tint (the same one the preview uses).
    getTint: () => { const L = looseNow(); return eb ? binTint(designBin(eb)) : L ? binTint({ name: placed(store.project, L.q)?.name ?? "", tint: L.q.bin?.tint }) : tintFor($<HTMLInputElement>("bin-name").value.trim() || `${spec.footprintX}x${spec.footprintY}`); },
    setHolderText: (k, t) => { spec = { ...spec, holderTexts: withHolderText(spec.holderTexts, k, t) }; read(); },
  });

  // I-13: the centre column shows the holder picker or the 3D preview. Both stay in the page (hidden), so
  // the picker keeps its selection and the preview keeps its size; the 3D view resizes itself when it shows.
  // N-04: Top is a flat drawing from planOf(), not the 3D camera.
  let dvSel: { a: Axis; k: number } | null = null, topWait: (() => void) | null = null;
  // T236: a PLAN that lands while a finger or mouse is down on the Top drawing must not redraw it under the drag (the
  // release draws again and asks again if the answer is still missing).
  let topDown = false;
  $("dv-top-box").addEventListener("pointerdown", () => { topDown = true; }, true);
  for (const t of ["pointerup", "pointercancel"]) window.addEventListener(t, () => { topDown = false; }, true);
  // T237: a redraw from a late PLAN must not take the keyboard focus off the divider or + that has it: the handle is
  // looked up again by its tag, classes and data-* values.
  function keepFocus(box: HTMLElement, redraw: () => void) {
    const el = document.activeElement as (HTMLElement | SVGElement) | null;
    let sel = "";
    if (el && el !== box && box.contains(el)) {
      sel = el.tagName.toLowerCase() + [...el.classList].map((c) => `.${CSS.escape(c)}`).join("")
        + Object.entries(el.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}="${CSS.escape(v ?? "")}"]`).join("");
    }
    redraw();
    if (sel) box.querySelector<HTMLElement | SVGElement>(sel)?.focus();
  }
  function drawTop(s: BinSpec = spec, o: Partial<TopOpts> = {}): number {
    const box = $("dv-top-box"), r = box.getBoundingClientRect();
    const t = topSvg(s, wsTint(), { maxW: Math.max(280, r.width || 520), maxH: Math.max(280, Math.min(560, window.innerHeight - (touchUi() ? 260 : 375))), modes: dv?.mode, sel: dvSel, ...o });
    box.innerHTML = t.html;
    box.dataset.checking = String(t.checking); // T236: "true" until the generator's PLAN is drawn in (specs wait for "false")
    // T218: scoops, holders and the warnings wait for the generator's PLAN; draw again once it lands (not mid-drag:
    // the release draws anyway).
    if (t.checking && !o.drag && !topWait) topWait = onPlan(() => { topWait?.(); topWait = null; if (box.isConnected && wsView === "top" && !topDown) keepFocus(box, () => drawTop()); });
    const bar = $("dv-dbar"), h = dividerBarHtml(s, dvSel);
    if (!o.drag) { // N-05b: the bar and the warnings change only on release
      bar.innerHTML = h; bar.hidden = !h;
      const wl = narrowWarnings(s).lines, wb = $("dv-warn");
      wb.innerHTML = wl.map((l) => `<p>${escH(l)}</p>`).join(""); wb.hidden = !wl.length;
      const nf = noFitLines(s), nb = $("dv-nofit");
      nb.innerHTML = nf.map((l) => `<p>${escH(l)}</p>`).join(""); nb.hidden = !nf.length;
    }
    return t.scale;
  }
  // N-03: the divider control writes the ratio fields (and renumbers holders with them), then read().
  const applyDiv = (c: DivChange) => {
    if (c.zonesX !== undefined) (form.elements.namedItem("zonesX") as HTMLInputElement).value = c.zonesX;
    if (c.zonesY !== undefined) (form.elements.namedItem("zonesY") as HTMLInputElement).value = c.zonesY;
    if (c.holders) { setLabels(c.holders.dividerLabels); spec = { ...spec, holderTexts: c.holders.holderTexts, ...(c.holders.labels ? { labels: c.holders.labels } : {}) }; }
    // N-07: say it once under the drawing when holders went with a divider.
    const d = c.holders?.dropped ?? 0;
    $("dv-note").textContent = d ? `${d} ${c.holders?.labels ? "label" : "card holder"}${d === 1 ? "" : "s"} went with the divider.` : "";
    read();
  };
  // N-05: drag a Custom divider in the Top drawing.
  const selDiv = (q: { a: Axis; k: number } | null) => { dvSel = q; if (!q && wsView === "top") drawTop(); };
  // T193: a change made on the drawing or the divider bar switches that direction to Custom (read() updates the switch).
  const toCustom = (a: Axis) => { if (dv) dv.mode[a] = "custom"; };
  wireTopDrag($("dv-top-box"), { spec: () => spec, draw: drawTop, apply: applyDiv, select: selDiv, custom: toCustom });
  wireDividerBar($("dv-dbar"), { spec: () => spec, sel: () => dvSel, apply: applyDiv, select: selDiv, custom: toCustom });
  wireDividerBlocks($("dv-blocks"), {
    spec: () => spec,
    state: () => dv!,
    apply: applyDiv,
    refresh: () => updateDividerBlocks(form, spec, dv!),
    onMode: (_a, m) => { if (m === "custom") showView("top"); },
  });

  let lastIssues: ReturnType<typeof checkBin> = [];
  // T217: the generator's own verdicts (its PLAN, from the rules entry in a worker, cached). Until this spec's answer is
  // in, the last one stays, marked "Checking…".
  let checking = false, lastCards: CardNeedList = [];
  // N-07a: while Top shows, the red box under the drawing replaces checkBin's own no-room holder lines.
  const showIssues = () => {
    const shown = wsView === "top" && noFitLines(spec).length ? lastIssues.filter((i) => !(i.code === "divider-label" && / mm clear/.test(i.message))) : lastIssues;
    issuesEl.replaceChildren(...shown.map((i) => Object.assign(document.createElement("li"), { className: i.level, textContent: issueText(spec, i.message) })),
      ...(checking ? [Object.assign(document.createElement("li"), { className: "checking", textContent: "Checking with the generator…" })] : []));
    issuesEl.dataset.checking = checking ? "1" : "";
  };
  /** Issues and cards from the generator's answer for this spec; asks for it when it is not in yet. */
  const showChecks = () => {
    const a = planNow(spec);
    const { bedX, bedY } = store.project.settings;
    const ctx = { caseKind: wsCaseKind(), bedX, bedY };
    const issues = issuesFrom(spec, ctx, a);
    checking = !issues;
    // Checking: the app and form rules apply at once (a footprint too big never auto-renders); the generator's own
    // verdicts stay as last answered until this spec's answer is in.
    lastIssues = issues ?? [...checkBin(spec, ctx, []), ...lastIssues.filter((i) => PLAN_CODES.has(i.code))];
    if (a?.plan) lastCards = cardsFromPlan(spec, a.plan);
    else if (a) lastCards = [];
    const cards = lastCards, nCards = cards.reduce((t, c) => t + c.count, 0);
    $("cards-n").textContent = `${nCards} ${nCards === 1 ? "card" : "cards"}`;
    $("cards-list").textContent = cards.length ? cards.map((c) => `${c.count} × “${c.text}” ${c.length} mm${c.source === "slot" ? " (label slot)" : ""}`).join(" · ") : "No cards: add card holders on the dividers, or use a slot label style.";
    showIssues();
    renderBlocked = lastIssues.some((i) => i.level === "block"); // while checking: the last answer's (a 20-40 ms wait)
    form.dataset.blocked = String(renderBlocked); // tests read this: the bin cannot be made while a "block" issue is on
    if (!a) {
      const asked = renderKey(spec);
      void planFor(spec, true).then((got) => { if (got && el.isConnected && renderKey(spec) === asked) { showChecks(); placeBar(); autoWant(); } });
    }
  };
  // T160: the real render comes by itself when the form rests, while the 3D view shows.
  const auto = createAutoRender(ENTRY, (r, asked, stale) => {
    if (!el.isConnected || !preview || (!stale && renderKey(asked) !== renderKey(spec))) return;
    if (stale) return previewCaption(); // T180: the last render already stays, dimmed
    try { preview.showRender(r.data, asked, r.format); } catch { return; /* the last picture stays */ }
    previewCaption();
  }, (st) => { autoState = st; const h = document.getElementById("bin-preview"); if (h) h.dataset.auto = st; previewCaption(); });
  const autoWant = () => {
    if (!el.isConnected) return auto.stop();
    if (wsView === "holders" || wsView === "top") return auto.stop();
    auto.want(spec, lastIssues.some((i) => i.level === "block"));
  };
  const showView = (v: WsView) => {
    wsView = v;
    // K-05: one segment, 3D · Top · Section · Card holders; the first three are views of the 3D pane.
    const pane = v === "holders" || v === "top" ? v : "3d";
    el.querySelectorAll<HTMLElement>("[data-pane]").forEach((p) => (p.hidden = p.dataset.pane !== pane));
    if (v === "3d" || v === "section") preview?.setView(v);
    if (v === "top") drawTop();
    autoWant();
    showIssues();
    el.querySelectorAll<HTMLInputElement>('input[name="wsView"]').forEach((r) => (r.checked = r.value === v));
  };
  $("ws-view").addEventListener("change", (e) => showView((e.target as HTMLInputElement).value as WsView));

  const read = () => {
    // The fields of the Labels view belong to the form (form="bin-form"), so FormData and form.elements have them.
    const f = new FormData(form);
    // Read from the element: FormData skips disabled fields (scoop radius, lip height).
    const n = (k: string) => Number((form.elements.namedItem(k) as HTMLInputElement | null)?.value ?? f.get(k));
    const s = (k: string) => String(f.get(k) ?? "");
    const hs = s("heightSel");
    spec = {
      ...spec,
      footprintX: n("footprintX"), footprintY: n("footprintY"),
      height: hs === "custom" ? n("customHeight") : (hs as "H63" | "H95"),
      zonesX: s("zonesX"), zonesY: s("zonesY"), dividerHeight: n("dividerHeight"),
      label: f.has("label"), labelEdge: s("labelEdge") as Edge,
      labelTextFacing: s("labelTextFacing") as BinSpec["labelTextFacing"],
      labelHeight: n("labelHeight"), labelText: s("labelText"), textSize: n("textSize"),
      magnets: f.has("magnets"),
      labelStyle: (s("labelStyle") in LABEL_STYLE_NAME ? s("labelStyle") : "shelf") as LabelStyle,
      cardDepth: clamp(n("cardDepth"), 6, 10, DEFAULT_BIN.cardDepth),
      cardThickness: clamp(n("cardThickness"), 0.3, 1, DEFAULT_BIN.cardThickness),
      wallThickness: thicknessIn(n("wallThickness"), currentLimits()?.wall),
      dividerThickness: thicknessIn(n("dividerThickness"), currentLimits()?.divider),
      scoopFront: f.has("scoopFront"), scoopBack: f.has("scoopBack"), scoopLeft: f.has("scoopLeft"), scoopRight: f.has("scoopRight"),
      scoopRadius: clamp(n("scoopRadius"), 5, 30, DEFAULT_BIN.scoopRadius),
      stackingLip: f.has("stackingLip"),
      lipHeight: clamp(n("lipHeight"), 1, 4, DEFAULT_BIN.lipHeight),
      cardText: s("cardText"),
      cardTextSize: clamp(n("cardTextSize"), 2, 6, DEFAULT_BIN.cardTextSize),
      cardsInExport: (form.elements.namedItem("cardsInExport") as HTMLInputElement).checked,
    };
    // A holder that is no longer in the code loses its own text.
    const keys = new Set(entryKeys(spec));
    if (spec.holderTexts.some(([k]) => !keys.has(k))) spec.holderTexts = spec.holderTexts.filter(([k]) => keys.has(k));
    form.querySelectorAll<HTMLElement>("[data-custom]").forEach((e) => (e.hidden = hs !== "custom"));
    $("divh-out").textContent = `${spec.dividerHeight}%`;
    // T146 (A38): show only what applies; hidden fields keep their values, so switching back restores them.
    const slot = spec.labelStyle !== "shelf"; // horizontal or vertical: both hold a card
    const hasDiv = zoneRatios(spec.zonesX).values.length > 1 || zoneRatios(spec.zonesY).values.length > 1;
    const applies: Record<string, boolean> = {
      label: spec.label, shelf: !slot, slot,
      scoop: spec.scoopFront || spec.scoopBack || spec.scoopLeft || spec.scoopRight,
      lip: spec.stackingLip, dividers: hasDiv,
      depth: (spec.label && slot) || !!spec.dividerLabels.trim(), // they set the holder's fit too
      cards: (spec.label && slot) || !!spec.dividerLabels.trim(),
    };
    if (spec.labels) applies.depth = applies.cards = hasCards(spec.labels); // T248: a list bin's card fields follow its list
    el.querySelectorAll<HTMLElement>("[data-needs]").forEach((e) => (e.hidden = !e.dataset.needs!.split(" ").every((k) => applies[k])));
    const { bedX, bedY } = store.project.settings;
    const fx = spec.footprintX * CELL_MM, fy = spec.footprintY * CELL_MM;
    const fitsBed = (fx <= bedX && fy <= bedY) || (fy <= bedX && fx <= bedY);
    $("size-mm").textContent = `${fx} × ${fy} mm · ${fitsBed ? "fits" : "does not fit"} print bed ${bedX} × ${bedY}`;
    $("size-line").classList.toggle("warn", !fitsBed);
    showChecks();
    applyLoose();
    libState();
    placeBar();
    preview?.update(spec, wsTint());
    previewCaption();
    autoWant();
    picker.update(spec);
    updateDividerBlocks(form, spec, dv!);
    if (wsView === "top") drawTop();
  };

  // --- O-07: a loose bin takes every change at once ----------------------------------
  function applyLoose() {
    const L = looseNow();
    if (!L) { if (loose) loose = null; return; }
    const { q } = L;
    let at = { x: q.x, y: q.y, rot: q.rot }, next = spec;
    if (spec.footprintX !== q.bin?.spec!.footprintX || spec.footprintY !== q.bin?.spec!.footprintY) {
      const f = looseFit(spec.footprintX, spec.footprintY);
      if (!f?.res) { // O-07a: no room: the size goes back (the button is off; a typed size is refused)
        spec = { ...spec, footprintX: q.bin?.spec!.footprintX, footprintY: q.bin?.spec!.footprintY };
        (form.elements.namedItem("footprintX") as HTMLInputElement).value = String(spec.footprintX);
        (form.elements.namedItem("footprintY") as HTMLInputElement).value = String(spec.footprintY);
        next = spec;
      } else {
        at = { x: f.res.x, y: f.res.y, rot: f.res.rot };
        next = spec = f.res.spec;
        if (f.res.rot !== q.rot) { writeLoose(next, at); remount(); return; } // turned 180° for the half column: dividers turned too
      }
    }
    if (!sameSpec(next, q.bin?.spec!) || at.x !== q.x || at.y !== q.y || at.rot !== q.rot) writeLoose(next, at);
    // O-07a: − / + are off where the bin would not fit, with the reason under the size.
    const why: string[] = [];
    for (const b of form.querySelectorAll<HTMLButtonElement>("button[data-step]")) {
      const k = b.dataset.step as "footprintX" | "footprintY", v = spec[k] + Number(b.dataset.d);
      const f = v < 0.5 || v > 8 ? null : looseFit(k === "footprintX" ? v : spec.footprintX, k === "footprintY" ? v : spec.footprintY);
      b.disabled = !f?.res;
      if (f && !f.res && Number(b.dataset.d) > 0) why.push(f.why);
    }
    const w = $("ws-size-why");
    w.textContent = why.join(" ");
    w.hidden = !why.length;
  }
  function writeLoose(next: BinSpec, at: { x: number; y: number; rot: Rot }) {
    const id = loose!.id, caseId = loose!.caseId;
    store.update((p) => {
      const q = p.cases.find((c) => c.id === caseId)?.placements.find((x) => x.id === id);
      if (q?.bin) { q.bin.spec = structuredClone(next); Object.assign(q, at); }
    });
  }

  // --- place / export bar (WS-06) ------------------------------------------------
  /** O-5 / O-7: "Rows A–C, columns 1–2" for a placed bin. */
  const rowsCols = (c: CaseInstance, q: Placement) => {
    const r = rectOf(store.project.library, q), m = r && /^(.+), (.+)$/.exec(planPlace(c.kind, r));
    if (!m) return "";
    const pl = (x: string, one: string) => `${one}${x.includes("\u2013") ? "s" : ""} ${x}`;
    return `${pl(m[1]!, "Row")}, ${pl(m[2]!, "column")}`;
  };
  function placeBar() {
    const p = store.project, L = looseNow();
    if (L) {
      $("place-head").textContent = `Bin in ${caseLabel(p, L.c)} (not linked)`;
      $("place-sub").textContent = [rowsCols(L.c, L.q), "changes apply at once"].filter(Boolean).join(" · ");
      $("export-btn").textContent = `Export this bin · ${fmtApprox(estimateMs(spec))}`;
      $<HTMLButtonElement>("place-btn").hidden = true;
      return;
    }
    // O-7: opened from a placed linked bin: say where it is and whether it is saved.
    const fc = from && eb ? p.cases.find((x) => x.id === from!.caseId) : undefined, fq = fc?.placements.find((x) => x.id === from!.id);
    if (fc && fq && eb && fq.ref?.id === eb.id) {
      const same = sameSpec(spec, eb.versions.find((v) => v.n === fq.ref?.version)?.bin.spec ?? latest(eb).bin.spec);
      $("place-head").textContent = `Linked bin in ${caseLabel(p, fc)}`;
      $("place-sub").textContent = [rowsCols(fc, fq), same ? `v${fq.ref?.version}` : "not saved yet"].filter(Boolean).join(" · ");
      $("export-btn").textContent = `Export this bin · ${fmtApprox(estimateMs(spec))}`;
      $<HTMLButtonElement>("place-btn").hidden = true;
      return;
    }
    const saved = !!eb && !!editing && sameSpec(spec, latest(eb).bin.spec);
    const placed = eb ? p.cases.reduce((n, c) => n + c.placements.filter((q) => q.ref?.id === eb.id).length, 0) : 0;
    const target = p.cases.find((c) => !tooTallFor(c.kind, spec) && freeSpotFor(p.library, c, spec)); // T131: never a case it is too tall for
    const f = target && freeSpotFor(p.library, target, spec)!;
    const w = f?.rot === 90 ? spec.footprintY : spec.footprintX, h = f?.rot === 90 ? spec.footprintX : spec.footprintY;
    const parts = [saved ? "Saved to the library" : "Not saved to the library yet", placed ? `Placed ${placed}×` : "Not placed yet"];
    parts.push(target ? `Fits a free ${w} × ${h} spot in: ${caseLabel(p, target)} (${CASES[target.kind].name})` : p.cases.length ? "No free spot in your cases" : "No cases yet");
    $("place-head").textContent = parts[0];
    $("place-sub").textContent = parts.slice(1).join(" · ");
    $("export-btn").textContent = `Export this bin · ${fmtApprox(estimateMs(spec))}`;
    const btn = $<HTMLButtonElement>("place-btn");
    btn.hidden = !target;
    // O-07b: a new bin places at once, as a loose bin; a saved type places linked.
    btn.disabled = (!!eb && !saved) || renderBlocked;
    btn.title = !eb || saved ? "" : "Save the changes first";
    if (target) { btn.textContent = `Place in ${caseLabel(p, target)}`; btn.dataset.case = target.id; }
  }
  // T234: the bin on screen goes to Export as it is, saved or not, placed or not (same render path as every export).
  $("export-btn").addEventListener("click", () => exportThisBin($<HTMLInputElement>("bin-name").value.trim() || "Workshop bin", spec));
  $<HTMLButtonElement>("place-btn").onclick = () => {
    const caseId = $("place-btn").dataset.case;
    if (!eb) {
      read();
      const s = structuredClone(spec), name = nameIn.value.trim() || undefined;
      store.update((p) => {
        const c = p.cases.find((x) => x.id === caseId), spot = c && freeSpotFor(p.library, c, s);
        if (c && spot) c.placements.push({ id: newPlacementId(), bin: { spec: s, name: name ?? "", tint: tintFor(name ?? `${s.footprintX}x${s.footprintY}`) }, ...spot });
      });
      location.hash = "#planner";
      return;
    }
    const v = latest(eb);
    store.update((p) => {
      const c = p.cases.find((x) => x.id === caseId);
      const spot = c && freeSpotFor(p.library, c, v.bin.spec);
      if (c && spot) c.placements.push({ id: newPlacementId(), ref: { id: eb.id, version: v.n }, ...spot });
    });
    location.hash = "#planner";
  };

  // --- library ---------------------------------------------------------------
  const nameIn = $<HTMLInputElement>("bin-name"), noteIn = $<HTMLInputElement>("ver-note");
  const saveOpen = $<HTMLButtonElement>("save-open"), libStateEl = $("lib-state");
  function libState() {
    const L = looseNow(), undo = $<HTMLButtonElement>("ws-undo");
    undo.hidden = true;
    if (L && loose) {
      const f = footprint(L.q.bin?.spec!, L.q.rot), st = loose.start;
      $("ws-chip").innerHTML = `<span class="chip">${spec.footprintX} × ${spec.footprintY} · ${typeof spec.height === "number" ? `${spec.height} mm` : spec.height}</span> <span class="chip ver loose">not linked</span> <span class="chip" id="ws-place">${escH(caseLabel(store.project, L.c))} · ${planPlace(L.c.kind, { x: L.q.x, y: L.q.y, ...f })}</span>`;
      $("ws-chip").classList.remove("unsaved");
      undo.hidden = sameSpec(spec, st.spec) && L.q.x === st.x && L.q.y === st.y && L.q.rot === st.rot && (L.q.bin?.name ?? "") === (st.name ?? "");
      saveOpen.disabled = false;
      libStateEl.textContent = "Not in the library. Changes apply to this bin at once.";
      return;
    }
    // I-13 header chips: the size and height, and the version this would save as.
    const top = eb ? latest(eb) : null, opened = eb && editing ? eb.versions.find((v) => v.n === editing!.version) : null;
    const changed = !!opened && !sameSpec(spec, opened.bin.spec);
    const ver = !eb || !top ? "not saved" : changed ? `v${top.n + 1} not saved` : opened && opened.n !== top.n ? `v${opened.n} of ${top.n}` : `v${top.n} saved`;
    // L-07: three chips, size and height (neutral), the version (blue) and saved (green) or not saved (orange).
    const m = /^(v\d+(?: of \d+)?)?\s*(saved|not saved)?$/.exec(ver)!;
    const sizeTag = `${spec.footprintX} × ${spec.footprintY} · ${typeof spec.height === "number" ? `${spec.height} mm` : spec.height}`;
    $("ws-chip").innerHTML = `<span class="chip">${sizeTag}</span>` + (m[1] ? ` <span class="chip ver">${from && eb ? "linked · " : ""}${m[1]}</span>` : "") + (m[2] ? ` <span class="chip ${m[2] === "saved" ? "ok" : "warn"}">${m[2]}</span>` : "");
    $("ws-chip").classList.toggle("unsaved", ver.endsWith("not saved"));
    if (!eb || !editing || !opened || !top) { libStateEl.textContent = "Not in the library yet."; return; }
    saveOpen.disabled = false;
    libStateEl.textContent = changed ? `Changed from v${opened.n}, not saved.` : opened.n === top.n ? `Same as v${opened.n}.` : `Showing v${opened.n} of ${top.n}.`;
  }
  nameIn.oninput = libState;
  // A rename made elsewhere is never undone: the name counts only if the person changed the box.
  nameIn.addEventListener("input", () => { nameIn.dataset.typed = "1"; });
  /** The open saved bin as the library has it now. */
  const savedBin = (id = eb!.id) => store.project.library.find((x) => x.id === id) ?? eb!;
  const renamedNow = () => !!eb && nameIn.dataset.typed === "1" && defaultName() !== designBin(savedBin()).name;
  const defaultName = () => nameIn.value.trim() || `${spec.footprintX}x${spec.footprintY}${(spec.labels ? titleText(spec) : spec.labelText) ? " " + (spec.labels ? titleText(spec) : spec.labelText) : ""}`;
  // K-06: the preview shows the tint the bin has in the library, or a new bin's tint from the name it will be saved under.
  const wsTint = () => { const L = looseNow(); return eb ? binTint(designBin(eb)) : L ? binTint({ name: placed(store.project, L.q)?.name ?? "", tint: L.q.bin?.tint }) : tintFor(defaultName()); };
  // O-07: a loose bin's name changes at once.
  nameIn.addEventListener("change", () => {
    const L = looseNow(), v = nameIn.value.trim();
    if (!L || !v) return;
    store.update((p) => { const q = p.cases.find((c) => c.id === L.c.id)?.placements.find((x) => x.id === L.q.id); if (q?.bin) { q.bin.tint = binTint({ name: placed(p, q)?.name ?? "", tint: q.bin.tint }); q.bin.name = v; } });
    libState();
  });
  $("ws-undo").onclick = () => {
    const L = looseNow(), st = loose?.start;
    if (!L || !st) return;
    store.update((p) => { const q = p.cases.find((c) => c.id === L.c.id)?.placements.find((x) => x.id === L.q.id); if (q?.bin) Object.assign(q, { bin: { ...q.bin, spec: structuredClone(st.spec), name: st.name ?? "" }, x: st.x, y: st.y, rot: st.rot }); });
    spec = withDefaults(st.spec);
    dv = null;
    remount();
  };
  nameIn.addEventListener("input", () => { if (!eb) preview?.update(spec, wsTint()); });
  const remount = () => mountWorkshop(el, client);

  // WS-04: a card opens that bin; New bin starts from the defaults.
  const used = $<HTMLSelectElement>("ws-used");
  const listBins = () => {
    used.parentElement!.hidden = store.project.library.length === 0;
    $("ws-lib-list").innerHTML = libCardsHtml(store.project, { actions: false, activeId: eb?.id, shown: usedFilter(used, store.project) });
  };
  listBins();
  wireUsedFilter(used, listBins);
  // A project made, renamed or deleted from the panel, or another tab's change, while this view is open.
  const offBins = store.subscribe(() => { if (!used.isConnected) offBins(); else listBins(); });
  $("ws-lib-list").addEventListener("click", (ev) => {
    const li = (ev.target as Element).closest<HTMLElement>("li.lib-card");
    if (li?.dataset.bin) { openInWorkshop(li.dataset.bin); remount(); }
  });
  $<HTMLButtonElement>("ws-new").onclick = () => { newInWorkshop(); remount(); };
  $<HTMLSelectElement>("ver-pick").onchange = (ev) => { if (eb) openInWorkshop(eb.id, Number((ev.target as HTMLSelectElement).value)); remount(); };

  // Saves from the form as a separate bin; returns its id.
  const saveNewBin = (name: string, note: string) => {
    read();
    const id = newId("bin"), L = looseNow();
    store.update((p) => {
      const b = addBin(p, id, L && p.library.some((x) => designBin(x).name === name) ? copyName(name, p.library.map((x) => designBin(x).name)) : name, spec, note || undefined);
      // O-08 (first cut): Save as type links this bin at v1; the type takes the bin's color.
      const q = L && p.cases.find((c) => c.id === L.c.id)?.placements.find((x) => x.id === L.q.id);
      if (L && q) {
        tintDesign(b, binTint({ name: placed(p, q)?.name ?? name, tint: q.bin?.tint }));
        const i = p.cases.find((c) => c.id === L.c.id)!.placements.indexOf(q);
        p.cases.find((c) => c.id === L.c.id)!.placements[i] = { id: q.id, ref: { id, version: 1 }, x: q.x, y: q.y, rot: q.rot };
      }
    });
    loose = null;
    editing = { binId: id, version: 1 };
    remount();
  };

  // Saves the form as the next version of the open bin, then offers the per-copy update dialog (VR-02).
  const saveNewVersion = async (note: string, scope: Scope, rename: boolean) => {
    if (!eb || !editing) return;
    read();
    let n = 0;
    // O-10: the bin it was opened from moves to the new version (where its size needs it); the others stay.
    const fp = fromNow(), at = fp && refit(fp.c.id, fp.q.id, spec);
    // A60: "this project only" saves to the project's own copy of the bin, which the form goes on with.
    const id = scope === "here" ? newId("bin") : eb.id, name = defaultName(), open = editing.version;
    store.update((p) => {
      const b = binFor(p, eb.id, scope, id, rename);
      if (rename) renameDesign(b, name);
      if (!sameSpec(spec, latest(b).bin.spec)) n = addVersion(p, b.id, spec, note || undefined);
      const q = n && fp && at ? p.cases.find((c) => c.id === fp.c.id)?.placements.find((x) => x.id === fp.q.id) : undefined;
      if (q && at) { if (q.ref) q.ref.version = n; Object.assign(q, { x: at.x, y: at.y, rot: at.rot }); }
    });
    if (n || id !== eb.id) editing = { binId: id, version: n || open };
    if (n) {
      const copies = copiesBehind(store.project, id, n), saved = savedBin(id), project = store.id;
      if (copies.length) {
        const dlg = $<HTMLDialogElement>("upd-dialog"), list = $("upd-list");
        const boxes = () => [...list.querySelectorAll<HTMLInputElement>("input[type=checkbox]")];
        // L-10: a green ✓ and "Ferrules v4 saved" as the title; rows with the bin's swatch, name, place and v2 → v4.
        $("upd-title").innerHTML = `<span class="upd-ok" aria-hidden="true">${icon("check")}</span>${escH(designBin(saved).name)} v${n} saved`;
        const sw = tintColors(binTint(designBin(saved)));
        $("upd-text").textContent = `${copies.length} placed ${copies.length === 1 ? "copy uses" : "copies use"} an older version of ${designBin(saved).name}. Choose which to update to v${n}.`;
        const elsewhere = store.otherUses(id).length;
        if (elsewhere) $("upd-text").append(` Also used in ${elsewhere} other project${elsewhere === 1 ? "; it keeps its" : "s; they keep their"} version.`);
        list.innerHTML = [...new Set(copies.map((c) => c.caseId))].map((id) => {
          const c = store.project.cases.find((x) => x.id === id)!;
          return `<fieldset class="upd-case"><legend>${escH(caseLabel(store.project, c))} · ${CASES[c.kind].name}</legend>` +
            copies.filter((x) => x.caseId === id).map((x) =>
              // L-10: a copy that is too tall here starts unticked.
              `<label class="upd-copy"><input type="checkbox" data-key="${escH(x.key)}"${x.fits ? " checked" : ""}> <span class="swatch" style="background:${sw.bg};border-color:${sw.bd}"></span><span class="upd-name">${escH(designBin(saved).name)}</span> <span class="upd-place">${x.place}</span> <span class="muted upd-ver">v${x.version} → v${n}</span>` +
              `<span class="chip ${x.fits ? "ok" : "warn"}">${x.fits ? `fits · max ${x.maxMm}` : "too tall here"}</span></label>`).join("") +
            `</fieldset>`;
        }).join("");
        const yes = $<HTMLButtonElement>("upd-yes");
        // O-10: a copy that has no room for the new size here is unticked and off ("no room for 3 × 3"), checked
        // against the ticked copies, which move first (fitLinked); rechecked whenever the ticks change.
        const plan = (keys: string[]) => {
          const p = store.project, at = new Map<string, { x: number; y: number; rot: Rot } | null>();
          for (const c of p.cases) {
            const list = keys.filter((k) => k.startsWith(`${c.id}:`)).map((k) => ({ i: Number(k.slice(c.id.length + 1)), spec }));
            if (list.length) for (const [i, r] of fitLinked(c.kind, c.placements.map((q) => shaped(p, q)), list)) at.set(`${c.id}:${i}`, r);
          }
          return at;
        };
        const roomText = `no room for ${spec.footprintX} × ${spec.footprintY}`;
        const recheck = () => {
          let on = boxes().filter((b) => b.checked && !b.disabled).map((b) => b.dataset.key!), at = plan(on);
          for (const k of on) if (!at.get(k)) { const b = boxes().find((x) => x.dataset.key === k)!; b.checked = false; }
          on = on.filter((k) => at.get(k)); at = plan(on);
          for (const b of boxes()) {
            const k = b.dataset.key!, chip = b.closest("label")!.querySelector<HTMLElement>(".chip");
            const ok = on.includes(k) || !!plan([...on, k]).get(k);
            b.disabled = !ok;
            if (!ok) b.checked = false;
            if (chip) { chip.dataset.fit ??= `${chip.className}|${chip.textContent}`; const [cls, txt] = chip.dataset.fit.split("|"); chip.className = ok ? cls! : "chip warn room"; chip.textContent = ok ? txt! : roomText; }
          }
        };
        const sync = () => { recheck(); const k = boxes().filter((b) => b.checked).length; yes.textContent = `Update selected (${k})`; yes.disabled = k === 0; };
        const setAll = (v: boolean) => { boxes().forEach((b) => { b.disabled = false; b.checked = v; }); sync(); }; // recheck turns off the ones with no room
        list.onchange = sync;
        $("upd-all").onclick = () => setAll(true);
        $("upd-none").onclick = () => setAll(false);
        sync();
        dlg.returnValue = "keep";
        dlg.showModal();
        await new Promise((res) => dlg.addEventListener("close", res, { once: true }));
        if (dlg.returnValue === "all") setAll(true);
        if (store.id === project && (dlg.returnValue === "all" || dlg.returnValue === "selected")) {
          const keys = boxes().filter((b) => b.checked).map((b) => b.dataset.key!), at = plan(keys);
          store.update((p) => {
            for (const k of keys) { const [cid, i] = [k.slice(0, k.lastIndexOf(":")), Number(k.slice(k.lastIndexOf(":") + 1))], r = at.get(k); const q = p.cases.find((c) => c.id === cid)?.placements[i]; if (q && r) Object.assign(q, r); }
            updatePlacements(p, id, n, new Set(keys));
          });
        }
      }
    }
    remount();
  };

  // O-10 "Update vN for all n bins": vN is overwritten in place, same number; its bins move where the size needs it.
  const overwriteVersion = (scope: Scope, rename: boolean) => {
    if (!eb || !editing) return;
    read();
    const n = editing.version, plan = planUpdate(n), before = keepBefore(store.project, [eb.id]);
    const id = scope === "here" ? newId("bin") : eb.id, name = defaultName();
    store.update((p) => {
      // First the bins with no room: loose copies of what they are now (name, color and spec), in place.
      for (const l of plan.loose) {
        const c = p.cases.find((x) => x.id === l.caseId)!, q = c.placements[l.i]!, r = placed(p, q)!;
        c.placements[l.i] = { id: q.id, bin: { spec: structuredClone(r.spec), name: r.name, ...(r.tint !== undefined ? { tint: r.tint } : {}) }, x: q.x, y: q.y, rot: q.rot };
      }
      const b = binFor(p, eb.id, scope, id, rename), v = b.versions.find((x) => x.n === n)!;
      v.bin.spec = structuredClone(spec);
      if (rename) renameDesign(b, name);
      for (const m of plan.moves) Object.assign(p.cases.find((c) => c.id === m.caseId)!.placements[m.i]!, m.at);
    });
    editing = { binId: id, version: n };
    if (scope === "here") before.added = [id];
    if (plan.loose.length) offerUndo(`Updated ${designBin(savedBin(id)).name} v${n}. ${plan.loose.length} bin${plan.loose.length === 1 ? "" : "s"} ${plan.loose.length === 1 ? "is" : "are"} no longer linked.`, plan.loose[0]!.caseId, "", { at: -1, snap: null }, before);
    remount();
  };
  // O-10 "Only this bin": it becomes loose with the changes; the type and its other bins stay.
  const onlyThisBin = () => {
    const fp = fromNow();
    if (!eb || !fp) return;
    read();
    const res = refit(fp.c.id, fp.q.id, spec);
    if (!res) return;
    const name = defaultName(), tint = binTint(designBin(eb));
    store.update((p) => {
      const c = p.cases.find((x) => x.id === fp.c.id)!, i = c.placements.findIndex((x) => x.id === fp.q.id);
      c.placements[i] = { id: fp.q.id, bin: { spec: structuredClone(res.spec), name, tint }, x: res.x, y: res.y, rot: res.rot };
    });
    openLooseInWorkshop(fp.c.id, fp.q.id);
    remount();
  };

  // VR-01: one Save… button; the dialog shows what changed and what to save it as.
  const svDlg = $<HTMLDialogElement>("save-dialog"), svGo = $<HTMLButtonElement>("sv-go");
  const svMode = () => (svDlg.querySelector<HTMLInputElement>('input[name="svMode"]:checked')?.value ?? "new") as "version" | "new" | "update" | "this";
  // O-09: the placed bin it was opened from, while it is still linked to this type.
  const fromNow = () => {
    if (!from || !eb) return null;
    const c = store.project.cases.find((x) => x.id === from!.caseId), q = c?.placements.find((x) => x.id === from!.id);
    return c && q && q.ref?.id === eb.id ? { c, q } : null;
  };
  const shaped = (p: typeof store.project, q: (typeof store.project.cases)[number]["placements"][number]): Shaped => ({ spec: specOf(p.library, q)!, x: q.x, y: q.y, rot: q.rot });
  /** O-10: where a placed bin goes with the new settings (one corner kept), or null when there is no room. */
  const refit = (caseId: string, id: string, next: BinSpec) => {
    const p = store.project, c = p.cases.find((x) => x.id === caseId)!, q = c.placements.find((x) => x.id === id)!, cur = shaped(p, q);
    const others = c.placements.flatMap((o) => { const r = o.id !== id && rectOf(p.library, o); return r ? [r] : []; });
    const turned = q.rot % 180 !== 0, w = turned ? next.footprintY : next.footprintX, h = turned ? next.footprintX : next.footprintY;
    return fitFor(c.kind, { ...cur, spec: { ...next, footprintX: cur.spec.footprintX, footprintY: cur.spec.footprintY } }, w, h, others);
  };
  /** O-10 "Update vN": every bin on vN, the opened one first, each checked against the ones already moved (fitLinked). */
  const planUpdate = (n: number) => {
    const p = store.project, moves: { caseId: string; i: number; at: { x: number; y: number; rot: Rot } }[] = [];
    const loose: { caseId: string; i: number; where: string }[] = [];
    for (const c of p.cases) {
      const list = c.placements.map((q, i) => ({ q, i })).filter(({ q }) => q.ref?.id === eb!.id && q.ref?.version === n);
      if (!list.length) continue;
      list.sort((a, b) => (a.q.id === from?.id ? -1 : b.q.id === from?.id ? 1 : a.i - b.i));
      const res = fitLinked(c.kind, c.placements.map((q) => shaped(p, q)), list.map(({ i }) => ({ i, spec })));
      for (const [i, at] of res) {
        if (at) { moves.push({ caseId: c.id, i, at }); continue; }
        const q = c.placements[i]!;
        loose.push({ caseId: c.id, i, where: `${caseLabel(p, c)}, ${planPlace(c.kind, { x: q.x, y: q.y, ...footprint(specOf(p.library, q)!, q.rot) })}` });
      }
    }
    // O-7 (lead): a bin with no room for the new size becomes a loose copy at its current size; Update stays on.
    const n2 = loose.length, blocked = n2 ? `${n2} bin${n2 === 1 ? " has" : "s have"} no room for ${spec.footprintX} × ${spec.footprintY} and ${n2 === 1 ? "is" : "are"} no longer linked: ${loose.map((l) => l.where).join("; ")}.` : "";
    return { moves, blocked, loose };
  };
  const libNames = () => store.project.library.map((b) => designBin(b).name);
  // O-7: from a placed bin, the new version moves only it; the other linked bins are asked next.
  const verSub = (b: NonNullable<typeof eb>, opened: { n: number } | null | undefined, next: number) => {
    const k = opened ? store.project.cases.reduce((t, c) => t + c.placements.filter((q) => q.ref?.id === b.id && q.ref?.version === opened.n).length, 0) : 0;
    const others = fromNow() ? k - 1 : 0;
    return `${others > 0 ? `This bin moves to v${next}. You choose for the other ${others} linked bin${others === 1 ? "" : "s"} next. ` : ""}v${latest(b).n} stays in the history.`;
  };
  const svSync = () => {
    if (looseNow()) return; // O-08: Save as type has its own text (typeSync)
    const opened = eb && editing ? eb.versions.find((v) => v.n === editing!.version) : null;
    const mode = eb ? svMode() : "new";
    const next = eb ? latest(eb).n + 1 : 1;
    const renamed = renamedNow();
    const changes = opened ? specChanges(opened.bin.spec, spec) : [];
    const sum = $("sv-summary");
    if (!eb) sum.innerHTML = `<p>New bin <strong>${escH(defaultName())}</strong>, ${spec.footprintX} × ${spec.footprintY} cells, ${heightMm(spec.height)} mm tall.</p>`;
    else if (changes.length || renamed)
      sum.innerHTML = `<p>Changed since v${opened!.n}${opened!.n === latest(eb).n ? "" : ` (the latest is v${latest(eb).n})`}: ${[...changes, ...(renamed ? [`name "${designBin(eb).name}" → "${defaultName()}"`] : [])].map((c) => `<span class="sv-ch">${escH(c)}</span>`).join(", ")}</p>`; // O-7: one line
    else sum.innerHTML = `<p>No changes from v${opened!.n}.</p>`;
    $("sv-modes").hidden = !eb;
    // O-09 / O-10: with changes, three choices: a new version, update vN in place, and only this bin (opened from the
    // Plan) or a separate type (opened from a library card). Only the name changed: rename, as before.
    const fp = fromNow(), real = changes.length > 0;
    $("sv-upd-card").hidden = !eb || !real;
    $("sv-this-card").hidden = !eb || !real || !fp;
    $("sv-new-card").hidden = !!eb && real && !!fp;
    const updRadio = svDlg.querySelector<HTMLInputElement>('input[value="update"]')!, thisRadio = svDlg.querySelector<HTMLInputElement>('input[value="this"]')!;
    if (eb && opened && real) {
      const k = store.project.cases.reduce((t, c) => t + c.placements.filter((q) => q.ref?.id === eb.id && q.ref?.version === opened.n).length, 0);
      const plan = planUpdate(opened.n);
      $("sv-upd-text").textContent = k === 1 ? `Update v${opened.n} (1 bin)` : `Update v${opened.n} for all ${k} bins`;
      $("sv-upd-sub").textContent = plan.blocked || `Same number. The old v${opened.n} is not kept.`;
      updRadio.disabled = false;
      $("sv-upd-sub").classList.toggle("warn-text", !!plan.blocked);
      const room = fp ? refit(fp.c.id, fp.q.id, spec) : null;
      thisRadio.disabled = !!fp && !room;
      $("sv-this-sub").textContent = fp && !room ? `No room for ${spec.footprintX} × ${spec.footprintY} here.` : `No longer linked. ${designBin(eb).name}${k > 1 ? ` and the other ${k - 1} bin${k === 2 ? "" : "s"}` : ""} stay${k > 1 ? "" : "s"} as ${k > 1 ? "they are" : "it is"}.`;
    }
    for (const r of [updRadio, thisRadio]) if (r.checked && (r.disabled || r.closest<HTMLElement>(".sv-card")!.hidden)) svDlg.querySelector<HTMLInputElement>('input[value="version"]')!.checked = true;
    const verRadio = svDlg.querySelector<HTMLInputElement>('input[value="version"]')!;
    verRadio.disabled = !changes.length && !renamed;
    if (verRadio.disabled && svMode() === "version") svDlg.querySelector<HTMLInputElement>('input[value="new"]')!.checked = true;
    if (eb) {
      $("sv-ver-text").textContent = changes.length || !renamed ? `New version, v${next}` : `Rename ${designBin(eb).name} (no new version)`;
      $("sv-new-text").textContent = `A separate bin, "${copyName(defaultName(), libNames())}"`;
      $("sv-ver-sub").textContent = changes.length || !renamed ? verSub(eb, opened, next) : "The name changes; the shape stays the same."; // L-10
    }
    svGo.textContent = !eb ? "Save bin" : svMode() === "new" ? "Save new bin" : svMode() === "update" ? `Update v${opened!.n}` : svMode() === "this" ? "Save this bin" : changes.length ? `Save v${next}` : "Save name";
    $("sv-title").textContent = eb ? (changes.length ? `Save changes to ${designBin(eb).name}` : `Save ${designBin(eb).name}`) : "Save to the library";
    const warn: string[] = checkBin(spec, { caseKind: wsCaseKind() }, [] /* too-tall is an app rule */).filter((i) => i.code === "too-tall").map((i) => i.message);
    if (eb && mode === "version") {
      const over = store.project.cases.filter((c) => heightMm(spec.height) > CASES[c.kind].maxBinHeightMm + 1e-6 && c.placements.some((q) => q.ref?.id === eb.id));
      for (const c of over) {
        const k = c.placements.filter((q) => q.ref?.id === eb.id).length;
        warn.push(`Too tall for ${k} placed ${k === 1 ? "copy" : "copies"} in ${caseLabel(store.project, c)} (${CASES[c.kind].name} fits ${CASES[c.kind].maxBinHeightMm} mm).`);
      }
    }
    $("sv-warn").replaceChildren(...[...new Set(warn)].map((m) => Object.assign(document.createElement("li"), { className: "warn", textContent: m })));
    $("sv-warn").hidden = !warn.length;
  };
  // The note does not change the summary. Re-rendering it when the note blurs (its change event) rewrites the DOM
  // between a phone tap's touchstart and click, and iOS WebKit then drops the click: Save needed a second tap.
  svDlg.addEventListener("change", (e) => { if (e.target !== noteIn) svSync(); });
  nameIn.addEventListener("input", () => { if (svDlg.open) svSync(); });
  // O-08: loose bins with equal settings (all fields, so card texts count), in any case and any turn.
  const matches = () => {
    const L = looseNow(), p = store.project;
    if (!L) return [];
    return p.cases.flatMap((c) => c.placements.flatMap((q) => {
      if (!q.bin?.spec || q.id === L.q.id) return [];
      const same = sameSpec(withDefaults(q.bin?.spec), spec), flip = !same && sameSpec(flipInside(withDefaults(q.bin?.spec)), spec);
      if (!same && !flip) return [];
      return [{ caseId: c.id, id: q.id, flip, where: `${caseLabel(p, c)}, ${planPlace(c.kind, { x: q.x, y: q.y, ...footprint(q.bin?.spec, q.rot) })}` }];
    }));
  };
  const typeName = () => { const n = $<HTMLInputElement>("sv-name").value.trim() || defaultName(), taken = store.project.library.map((b) => designBin(b).name); return taken.includes(n) ? copyName(n, taken) : n; };
  const typeSync = () => {
    const n = $<HTMLInputElement>("sv-name").value.trim() || defaultName(), t = typeName(), note = $("sv-name-note");
    note.textContent = t !== n ? `${n} is taken; this bin will be saved as ${t}.` : "";
    note.hidden = t === n;
    const m = matches();
    $("sv-link-row").hidden = !m.length;
    $("sv-link-text").textContent = `Also link ${m.length} identical bin${m.length === 1 ? "" : "s"} that ${m.length === 1 ? "is" : "are"} not linked`;
    // O-6: one box per bin, all ticked to start; the top box ticks or unticks them all.
    const off = new Set([...$("sv-link-list").querySelectorAll<HTMLInputElement>("input:not(:checked)")].map((i) => i.value));
    $("sv-link-list").innerHTML = m.map((x) => `<li><label class="check"><input type="checkbox" value="${escH(x.id)}"${off.has(x.id) ? "" : " checked"}> ${escH(x.where)}</label></li>`).join("")
      + (m.length ? `<li class="sv-link-note">They look the same after this. Later versions can reach them too.</li>` : "");
    $("sv-link-list").hidden = !m.length;
    linkSync();
  };
  const linkPicked = () => new Set([...$("sv-link-list").querySelectorAll<HTMLInputElement>("input:checked")].map((i) => i.value));
  const linkSync = () => {
    const all = $("sv-link-list").querySelectorAll<HTMLInputElement>("input"), n = linkPicked().size, top = $<HTMLInputElement>("sv-link");
    top.checked = n > 0; top.indeterminate = n > 0 && n < all.length;
  };
  $("sv-link").addEventListener("change", () => {
    const on = $<HTMLInputElement>("sv-link").checked;
    $("sv-link-list").querySelectorAll<HTMLInputElement>("input").forEach((i) => { i.checked = on; });
    linkSync();
  });
  $("sv-link-list").addEventListener("change", linkSync);
  $("sv-name").addEventListener("input", typeSync);
  const saveType = () => {
    read();
    const L = looseNow();
    if (!L) return;
    const id = newId("bin"), name = typeName(), picked = linkPicked(), link = matches().filter((x) => picked.has(x.id));
    store.update((p) => {
      const b = addBin(p, id, name, spec);
      const c0 = p.cases.find((c) => c.id === L.c.id)!, q0 = c0.placements.find((x) => x.id === L.q.id)!;
      tintDesign(b, binTint({ name: placed(p, q0)?.name ?? name, tint: q0.bin?.tint }));
      const linkAt = (caseId: string, qid: string, flip: boolean) => {
        const c = p.cases.find((x) => x.id === caseId)!, i = c.placements.findIndex((x) => x.id === qid), q = c.placements[i]!;
        // A match that is the same bin turned 180° (its inside flipped) links at the other turn.
        c.placements[i] = { id: q.id, ref: { id, version: 1 }, x: q.x, y: q.y, rot: (flip ? (q.rot + 180) % 360 : q.rot) as Rot };
      };
      linkAt(L.c.id, L.q.id, false);
      for (const m of link) linkAt(m.caseId, m.id, m.flip);
    });
    loose = null;
    editing = { binId: id, version: 1 };
    const n = 1 + link.length;
    offerUndo(`Saved ${name}. ${n} bin${n === 1 ? "" : "s"} linked.`, L.c.id, "", { at: -1, snap: null });
    remount();
  };
  saveOpen.onclick = () => {
    read();
    const typeMode = !!looseNow();
    $("sv-type").hidden = !typeMode;
    svDlg.querySelector<HTMLElement>(".sv-note")!.hidden = typeMode;
    if (typeMode) {
      $<HTMLInputElement>("sv-name").value = nameIn.value.trim() || defaultName();
      $<HTMLInputElement>("sv-link").checked = true; $("sv-link-list").innerHTML = "";
      $("sv-modes").hidden = true;
      $("sv-title").textContent = "Save to library";
      { // O-6: what it adds, then the spec in one line
        const nx = zoneRatios(spec.zonesX).values.length, ny = zoneRatios(spec.zonesY).values.length, h = typeof spec.height === "number" ? `${spec.height} mm` : spec.height;
        $("sv-summary").innerHTML = `<p>Adds this bin to the library at v1, so you can place it again.</p><p class="muted sv-spec">${spec.footprintX} × ${spec.footprintY} · ${h} · ${nx} column${nx === 1 ? "" : "s"}, ${ny} row${ny === 1 ? "" : "s"}${spec.labels ? ` · ${spec.labels.length} label${spec.labels.length === 1 ? "" : "s"}` : spec.label ? ` · label at the ${EDGE_LABEL[spec.labelEdge]}` : ""}</p>`;
      }
      $("sv-warn").hidden = true;
      svGo.textContent = "Save to library";
      typeSync();
      svDlg.showModal();
      return;
    }
    noteIn.value = "";
    const verRadio = svDlg.querySelector<HTMLInputElement>('input[value="version"]')!;
    verRadio.disabled = false;
    verRadio.checked = !!eb;
    svDlg.querySelector<HTMLInputElement>('input[value="new"]')!.checked = !eb;
    svSync();
    svDlg.showModal();
  };
  if (saveOnMount) { saveOnMount = false; if (looseNow()) queueMicrotask(() => saveOpen.click()); }
  $("sv-cancel").onclick = () => svDlg.close();
  svGo.onclick = () => {
    if (looseNow()) { svDlg.close(); saveType(); return; }
    const note = noteIn.value.trim();
    const mode = eb ? svMode() : "new";
    svDlg.close();
    if (mode === "new") saveNewBin(eb ? copyName(defaultName(), libNames()) : defaultName(), note);
    else if (mode === "this") onlyThisBin();
    else askWhere(mode === "update", note);
  };
  // A60 (Q72): a save that reaches other projects asks first where it goes. A new version doesn't (they keep theirs),
  // but a new name does, and so does overwriting a version they place.
  const askWhere = (update: boolean, note: string) => {
    if (!eb || !editing) return;
    const n = editing.version, rename = renamedNow(), name = designBin(savedBin()).name;
    const reached = [...(update ? store.otherUses(eb.id, n) : []), ...(rename ? store.otherUses(eb.id) : [])];
    askScope({
      binId: eb.id, others: [...new Map(reached.map((s) => [s.id, s])).values()],
      title: update ? `Update v${n} of ${name}` : `Rename ${name}`,
      here: !update ? "This project gets its own copy of the bin, with the new name."
        : rename ? "This project gets its own copy of the bin, with the new name and the change."
        : `This project gets its own copy, "${nextCopyName(name)}", with the change.`,
    }, (scope) => {
      if (!scope) return;
      if (update) overwriteVersion(scope, rename); else void saveNewVersion(note, scope, rename);
    });
  };
  form.oninput = read;
  // T239 (A52): while typing, a field may hold what is out of range; when it rests (Tab, blur) it shows what the bin
  // took, so the field and the bin agree. Not on input: typing "1" on the way to "1.5" must stay.
  form.addEventListener("change", (e) => {
    const i = e.target as HTMLInputElement;
    if (i.type !== "number" || !(i.name in spec)) return;
    const v = (spec as unknown as Record<string, unknown>)[i.name];
    if (typeof v === "number" && Number(i.value) !== v) i.value = String(v);
  });
  form.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button[data-step]");
    if (!b) return;
    const inp = form.elements.namedItem(b.dataset.step!) as HTMLInputElement;
    inp.value = String(Math.min(8, Math.max(0.5, Number(inp.value) + Number(b.dataset.d))));
    read();
  });
  preview?.dispose();
  preview = null;
  try { preview = createBinPreview($("bin-preview")); if (wsView === "3d" || wsView === "section") preview.setView(wsView); }
  catch (e) { $("bin-preview").textContent = `Preview unavailable (${(e as Error).message}).`; }
  read();
}
