// Planner: cases in the project, a top-down grid per case, bins placed on a
// 0.5-cell grid (D-03, D-04), rotate for the 120 half column (G-02), and the
// two 120 lid spots on a 320/330 (P-01, P-02). Back of the case is at the top.
import { titleText, wholeLabels } from "../model/labels.ts";
import { icon } from "./icons.ts";
import { estimateMs, fmtApprox } from "../export/estimate.ts";
import { DEFAULT_BIN, heightMm, type BinSpec } from "../model/bin.ts";
import { newBinSpec, whenFitKnown } from "../model/defaults.ts";
import { planFor, planNow } from "../render/plan-client.ts";
type BinSpecHeight = BinSpec["height"];
import { CASES, CELL_MM, heightClass, planPlace, type CaseKind } from "../model/cases.ts";
import { CASE_NAME_MAX } from "../model/project.ts";
import { caseLabel, defaultCaseLabel, findFreeSpot, footprint, freeSpotFor, halfStripSides, inside, landsOk, rotatedEdge, moveStep, nearestLanding, nearestLandingEither, nearestLandingTurned, nextTurn, overlaps, placedSpec, trimToFit, turnTiers, projectIssues, rectOf, snapHalf, specOf, type Rot } from "../model/layout.ts";
import { designBin, newPlacementId, type Bin, type CaseInstance, type LibraryBin, type Placement, type Project } from "../model/project.ts";
import { newId, store } from "../state.ts";
import { keepBefore, latest, placementCount, putBack, renameDesign, tintDesign, tintOfDesign, type Before } from "../model/library.ts";
import { newInWorkshop, openInWorkshop, openLooseInWorkshop } from "./workshop.ts";
import { askThree } from "./three-choices.ts";
import { askScope, binFor, nextCopyName } from "./ask-scope.ts";
import { binTint, tintFor, isCustomTint, tintColors, TINT_NAMES, TINTS, binSvg, ghostSvg, labelBand, outlineOf, selectionSvg } from "./bin-draw.ts";
import { libCardsHtml, usedFilter, usedFilterHtml, wireLibSearch, wireUsedFilter } from "./lib-cards.ts";
import { placed, sizeName, tooTallFor } from "../model/layout.ts";
import { resize, stepSize, stopAt, type SeenEdge, type Shaped } from "../model/resize.ts";
import { caseGeom, caseLayersSvg, lidSpotsSvg, lodFor } from "./case-draw.ts";
import { canStack, removeCase, spotCount, spotsOf, stack } from "../model/stack.ts";

const MAX_PX_PER_MM = 2.6; // the case never draws bigger than this, so a 120 does not fill a tall screen
const DEFAULT_PX_PER_MM = 1.9; // used while the grid has no width yet (hidden tab)
const SVGNS = "http://www.w3.org/2000/svg";

let selectedCase: string | null = null;
let selected: number | null = null; // placement index in the selected case
let lidPick: number | null = null; // PL-09: the empty lid spot whose 120 picker is open
let libClosed = false; // the library drawer stays closed across re-mounts until the Library button opens it
/** The Library button: open the drawer again. */
let rerender: (() => void) | null = null;
/** The Library button: the right rail shows the library again (K-04: it replaces the selected bin's panel). */
export function openLibDrawer() { libClosed = false; selected = null; if (rerender) rerender(); else { const d = document.getElementById("lib-drawer"); if (d) d.hidden = false; } }

/** The selected bin as placed (case id and placement index), or null. Guided step 2 builds its right panel from it. */
export const selection = (): { caseId: string; index: number } | null => (selectedCase !== null && selected !== null ? { caseId: selectedCase, index: selected } : null);
const selListeners = new Set<() => void>();
/** Calls cb after every planner redraw (a click on a bin, a move, an edit); returns the unsubscribe. */
export const onPlannerRender = (cb: () => void) => { selListeners.add(cb); return () => { selListeners.delete(cb); }; };

/** GU-03: the guided Layout step shows one case at a time. */
export function selectCase(id: string | null) { if (id !== selectedCase) { selectedCase = id; selected = null; lidPick = null; } }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);


/** PL-03 preset sizes, in cells (design X-3). */
export const SIZES: readonly [number, number][] = [[1, 1], [1, 2], [2, 1], [2, 2], [2, 3], [3, 2], [3, 3], [4, 3], [1.5, 3], [1.5, 5]];
/** A60: ", also in 1 other project" when other projects place this saved bin too. */
const alsoIn = (binId: string) => { const k = store.otherUses(binId).length; return k ? `, also in ${k} other project${k === 1 ? "" : "s"}` : ""; };
const setNote = (t: string) => { const e = document.getElementById("place-note"); if (e) e.textContent = t; };
// A60: what is selected belongs to one project; after another tab's change an index may point at another bin.
store.onSwitch(() => { selectedCase = null; selected = null; lidPick = null; bar = null; });
store.onPrune((reloaded) => { if (reloaded) { selected = null; lidPick = null; } });
// T128 (Q46): a trim makes a loose copy; the note offers Undo until the project changes again.
let editGen = 0;
store.subscribe(() => { editGen++; });
/** `before`: the cases before the trim (a trim never changes a saved bin). */
function trimNote(text: string, before: CaseInstance[]) {
  const e = document.getElementById("place-note");
  if (!e) return;
  const gen = editGen;
  e.innerHTML = `${esc(text)} <button type="button" class="ghost link-btn" id="trim-undo">Undo</button>`;
  e.querySelector<HTMLButtonElement>("#trim-undo")!.onclick = () => {
    if (editGen !== gen) return setNote("Can't undo the trim: the layout changed since.");
    store.update((p) => { p.cases = before; });
    setNote("Trim undone.");
  };
}
// O-05 / O-05a / O-05b: one bar under the plan where work would be lost, with one snapshot of one placement (size, place,
// turn, link). It stays while only that bin is resized or moved, and goes on any other change, on × and on reload.
type Bar = { text: string; caseId: string; at: number; snap: Placement | null; id: string; sig: string; before?: Before };
let bar: Bar | null = null;
/** The project without the snapped bin's size, place and turn: any difference is "another change". */
const barSig = (p: Project, id: string) => JSON.stringify({ l: p.library, c: p.cases.map((c) => ({ id: c.id, k: c.kind, l: c.lidSpots, q: c.placements.map((q) =>
  q.id === id ? { id, n: q.bin?.name, t: q.bin?.tint, sl: q.bin && { ...q.bin.spec, footprintX: 0, footprintY: 0, labelEdge: 0, labelTextFacing: 0, labels: 0, zonesX: 0, zonesY: 0, dividerLabels: 0, holderTexts: 0, scoopFront: 0, scoopBack: 0, scoopLeft: 0, scoopRight: 0 } } : q) })) });
/** Before the change: keep (or, for the same bin, extend) the snapshot. Returns the snapshot to pass to setBar after it. */
export function snapFor(p: Project, caseId: string, id: string): { at: number; snap: Placement | null } {
  if (bar && bar.id === id && bar.caseId === caseId && bar.sig === barSig(p, id)) return { at: bar.at, snap: bar.snap };
  const c = p.cases.find((x) => x.id === caseId), at = c ? c.placements.findIndex((q) => q.id === id) : -1;
  return { at, snap: at >= 0 ? structuredClone(c!.placements[at]!) : null };
}
function setBar(text: string, caseId: string, id: string, s: { at: number; snap: Placement | null }) {
  bar = { text, caseId, id, ...s, sig: "" };
  bar.sig = barSig(store.project, id);
}
/** O-05b from other panels (step 2's swap): show the bar after a change made with store.update. */
export function offerUndo(text: string, caseId: string, id: string, sn: { at: number; snap: Placement | null }, before?: Before) { setBar(text, caseId, id, sn); if (before) bar!.before = before; rerender?.(); }
function undoBar() {
  const b = bar; bar = null;
  if (b?.before) { // a change to many bins at once
    const before = b.before;
    store.update((p) => putBack(p, before));
    for (const id of before.added ?? []) store.deleteBin(id); // A60: the copy this project had taken
    return;
  }
  if (!b?.snap) return;
  store.update((p) => {
    const c = p.cases.find((x) => x.id === b.caseId);
    if (!c) return;
    const i = c.placements.findIndex((q) => q.id === b.id);
    if (i >= 0) c.placements[i] = b.snap!; else c.placements.splice(Math.min(b.at, c.placements.length), 0, b.snap!);
  });
}
const LINK_OFF = `<svg class="bar-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 17H7a5 5 0 0 1 0-10h2M15 7h2a5 5 0 0 1 4 8M8 12h3M2 2l20 20"/></svg>`;

/** O-01/T128: a loose bin of placement or type `q` trimmed to fx x fy; it keeps the name and color, and no longer follows the type. */
function trimmedLoose(p: Project, src: Placement | { binId: string }, fx: number, fy: number): { bin: Bin } | null {
  const r = "x" in src ? placed(p, src) : (() => { const b = p.library.find((x) => x.id === src.binId); return b && { spec: latest(b).bin.spec, name: designBin(b).name, tint: binTint(designBin(b)) as string }; })();
  if (!r) return null;
  return { bin: { spec: { ...structuredClone(r.spec), footprintX: fx, footprintY: fy }, name: r.name, tint: r.tint ?? binTint({ name: r.name }) } };
}
/** O-03: a new loose bin of a preset or typed size; its color is the size's, kept through later resizes. */
export const looseOfSize = (x: number, y: number): { bin: Bin } => ({ bin: { spec: newBinSpec(x, y), name: "", tint: tintFor(`${x}x${y}`) } });
/**
 * T218 (Q64, C): a loose bin placed before the generator's FIT table was in keeps the saved card style; when the table
 * says it has no room, the bin takes the shelf, if it is still as placed (no other edit since). Creation has no undo
 * step of its own and its change already closed any undo bar, so this edit needs none either.
 */
function settleNew(caseId: string, id: string, made: BinSpec) {
  whenFitKnown(made, (shelf) => store.update((p) => {
    const q = p.cases.find((c) => c.id === caseId)?.placements.find((x) => x.id === id);
    if (q?.bin && JSON.stringify(q.bin.spec) === JSON.stringify(made)) q.bin.spec = shelf;
  }));
}

function paletteHtml(bed: { bedX: number; bedY: number }, hasSpot: (x: number, y: number) => boolean = () => true): string {
  const h = typeof DEFAULT_BIN.height === "string" ? DEFAULT_BIN.height : `${heightMm(DEFAULT_BIN.height)} mm`;
  // I-08: the bed warnings run under the chips at the palette's full width, not beside one chip.
  const flags: string[] = [];
  const chips = SIZES.map(([x, y]) => {
    const mx = x * CELL_MM, my = y * CELL_MM;
    const fits = (mx <= bed.bedX && my <= bed.bedY) || (my <= bed.bedX && mx <= bed.bedY);
    const spot = hasSpot(x, y);
    if (!fits) flags.push(`<small class="bed-flag${spot ? "" : " nospot"}">${x} × ${y} is ${mx} × ${my} mm: bigger than your print bed</small>`);
    return `<li${spot ? "" : ' class="nospot"'}><button type="button" draggable="true" class="size${fits ? "" : " too-big"}" data-size="${x}x${y}" title="${spot ? `New ${x} × ${y} bin, placed in the first free spot` : `No free ${x} × ${y} spot in this case`}">` +
      `<span class="sz">${x} × ${y}</span>${fits ? `<span class="chip h">${h}</span>` : `<span class="chip h warn" title="${h}, bigger than your print bed">${icon("warn", 14)}</span>`}</button></li>`; // L-17: warn in place of H63
  }).join("");
  return chips + (flags.length ? `<li class="bed-flags">${flags.join("")}</li>` : "");
}

export function mountPlanner(host: HTMLElement) {
  // Own root: the tab host is reused, so listeners must not pile up on it.
  const el = host.appendChild(document.createElement("div"));
  el.innerHTML = `
  <section class="panel planner">
    <h2>Plan</h2>
    <div class="planner-cols">
      <aside class="cases">
        <h3>Cases</h3>
        <ul id="case-list"></ul>
        <div class="add-case">Add:
          ${(Object.keys(CASES) as CaseKind[]).map((k) => `<button class="ghost" data-add-case="${k}">${k}</button>`).join("")}
        </div>
        <div id="lid"></div>
        <section class="new-bin" aria-label="New bin">
        <h3>New bin</h3>
        <ul id="size-palette" class="size-palette" aria-label="Preset sizes: click to make and place a bin"></ul>
        <form id="quick-add" class="quick-add">
          <label>X<input name="x" type="number" min="0.5" max="8" step="0.5" value="1"></label>
          <label>Y<input name="y" type="number" min="0.5" max="8" step="0.5" value="1"></label>
          <button class="ghost" type="submit">New bin</button>
        </form>
        <p id="place-note" class="place-note" role="status"></p>
        </section>
      </aside>
      <div class="board">
        <div id="board-title" class="muted"></div>
        <div class="side-cap" id="cap-hinge">Hinge side</div>
        <svg id="grid" xmlns="${SVGNS}" tabindex="0" aria-label="Case grid"></svg>
        <div class="side-cap" id="cap-handle" hidden>Handle side</div>
        <div class="board-foot" id="board-foot"></div>
        <p id="grid-empty" class="grid-empty" hidden>Add a case to start.</p>
        <!-- K-04: the drag and keys hint lives in How it works -->
      </div>
      <aside class="library">
        <section id="lib-drawer" class="lib-drawer" aria-label="Library"${libClosed ? " hidden" : ""}>
          <div class="lib-head"><h3 id="lib-title">Library</h3><button type="button" class="x" id="lib-close" aria-label="Close library">×</button></div>
          <input id="lib-search" type="search" placeholder="Search bins" aria-label="Search bins">
          ${usedFilterHtml("lib-used")}
          <ul id="lib-list" class="lib-cards"></ul>
          <button class="ghost" id="lib-new">New bin in Workshop</button>
          <p class="muted lib-foot">Linked bins keep their version. A new version asks which bins move up.</p>
        </section>
        <div id="sel"></div>
        <h3>Checks</h3>
        <ul class="issues" id="layout-issues"></ul>
      </aside>
    </div>
  </section>`;

  // Guided Layout hides the cases rail (one case at a time): its sizes go to the top of the right rail.
  if (host.closest(".step-layout")) el.querySelector(".library")!.prepend(el.querySelector(".new-bin")!);
  /** K-18: "D–F, 3–4" reads "rows D–F, columns 3–4" in the Selected panel. */
const selPlace = (pp: string) => { const [r, c] = pp.split(", "); return c ? `rows ${r}, columns ${c}` : pp; };
  const $ = <T extends Element>(id: string) => el.querySelector<T>("#" + id)!;
  const svg = $<SVGSVGElement>("grid");
  wireLibSearch($<HTMLInputElement>("lib-search"), $("lib-list"));
  wireUsedFilter($<HTMLSelectElement>("lib-used"), () => render());
  $("lib-new").addEventListener("click", () => { newInWorkshop(); location.hash = "#workshop"; });
  $("lib-close").addEventListener("click", () => { libClosed = true; $<HTMLElement>("lib-drawer").hidden = true; document.getElementById("lib-btn")?.focus(); });

  const current = (p: Project) => p.cases.find((c) => c.id === selectedCase);

  // A30: the plan follows the color picker while it is open; #sel is left alone then, as rebuilding it would close the picker.
  let keepSel = false;
  let skipped = false; // a redraw held back while a bin name is typed
  const customSwatch = (t: ReturnType<typeof binTint>) => {
    const on = isCustomTint(t), c = tintColors(t);
    return `<label class="tint tint-custom${on ? " on" : ""}" title="Custom color"${on ? ` style="background:${c.bg};border-color:${c.bd}"` : ""}><input type="color" id="tint-custom" value="${(on ? t : c.bg).toLowerCase()}" aria-label="Custom color"></label>`;
  };

  const render = () => {
    rerender = () => { if (el.isConnected) render(); };
    const p = store.project;
    if (!current(p)) { selectedCase = p.cases[0]?.id ?? null; selected = null; }
    const inst = current(p);
    if (inst && selected !== null && !inst.placements[selected]) selected = null;
    const issues = projectIssues(p);

    $("case-list").innerHTML = p.cases.map((c) => {
      const n = issues.filter((i) => i.caseId === c.id && i.level === "block").length;
      return `<li><button class="case-item${c.id === selectedCase ? " on" : ""}" data-case="${c.id}">
        ${esc(caseLabel(p, c))} <span class="muted">${CASES[c.kind].cellsX} × ${CASES[c.kind].cellsY} · H${Math.floor(CASES[c.kind].maxBinHeightMm)} · ${c.placements.length} bin${c.placements.length === 1 ? "" : "s"}</span>${n ? ` <span class="bad">${n}!</span>` : ""}</button>
        <button class="x" title="Remove case" data-del-case="${c.id}">×</button></li>`;
    }).join("") || `<li class="muted">No cases yet. Add one below.</li>`;

    // Lid spots (P-02): two per 320/330, each holds a 120 from this project.
    const lid = $("lid");
    if (inst && spotCount(inst.kind)) {
      // T144: a 120 has one spot on top for another 120 (not itself, nothing that stands on it).
      const one = inst.kind === "120", { W, H } = caseGeom(inst.kind);
      const smalls = p.cases.filter((c) => c.kind === "120" && canStack(p, c.id, inst.id));
      const spots = spotsOf(inst);
      const lidNames = spots.map((id) => { const c = id && p.cases.find((x) => x.id === id); return c ? caseLabel(p, c) : null; });
      if (lidPick !== null && spots[lidPick]) lidPick = null;
      const side = one ? "top" : lidPick === 0 ? "left" : "right";
      lid.innerHTML = `<h3>${one ? "On top" : "Lid spots"}</h3><svg class="lidmap pick" viewBox="0 0 ${W} ${H}" role="img" aria-label="${one ? "Top of this 120: click the spot to pick or clear the 120 on it" : "Lid with two 120 spots: click a spot to pick or clear its 120"}">${lidSpotsSvg(lidNames, 0.5, inst.kind)}</svg>` +
        (lidPick === null ? `<p class="muted small">Click a spot to hook a 120 on it, click a filled spot to clear it.</p>`
          : smalls.length ? `<div class="lid-pick" role="menu" aria-label="120 for the ${side} spot"><span>Hook on the ${side} spot:</span>${smalls.map((s) => `<button type="button" role="menuitem" data-lid-set="${s.id}">${esc(caseLabel(p, s))}</button>`).join("")}<button type="button" class="ghost" data-lid-cancel>Cancel</button></div>`
          : `<p class="muted">Add ${one ? "another" : "a"} 120 to hook it ${one ? "on top" : "onto this lid"}.</p>`);
    } else lid.innerHTML = "";

    $("size-palette").innerHTML = paletteHtml(p.settings, (x, y) => !inst || !!freeSpotFor(p.library, inst, { footprintX: x, footprintY: y }));
    $("lib-title").textContent = p.library.length ? `Library · ${p.library.length} saved bin${p.library.length === 1 ? "" : "s"}` : "Library"; // O-06: counts types; O-10 empty: just Library
    $<HTMLInputElement>("lib-search").hidden = p.library.length === 0;
    // Guided step 2 has no filter: it already hides the bins that don't fit.
    const used = $<HTMLSelectElement>("lib-used"), step2 = !!used.closest("#gl-planner");
    used.parentElement!.hidden = step2 || p.library.length === 0;
    const usedShown = step2 ? undefined : usedFilter(used, p);
    // × only for a bin no project places.
    const elsewhere = new Set(store.projects().flatMap((s) => (s.broken || s.id === store.id ? [] : [...s.uses])));
    $("lib-list").innerHTML = libCardsHtml(p, { inst, actions: true, shown: usedShown, removable: (b) => placementCount(p, b.id) === 0 && !elsewhere.has(b.id) }) +
      (p.library.length ? `<li class="lib-none-fit muted">No saved bin fits the free cells.</li>` : ""); // M-04: shown on step 2 when every card is hidden
    $<HTMLInputElement>("lib-search").dispatchEvent(new Event("input")); // keep the filter across re-renders

    drawGrid(p, inst, issues);

    const sel = $<HTMLElement>("sel");
    const pl = inst && selected !== null ? inst.placements[selected] : undefined;
    if (inst && pl && !keepSel) {
      const b = p.library.find((x) => x.id === pl.ref?.id);
      const s = specOf(p.library, pl), rp = placed(p, pl);
      // O-03: a loose bin's name and color are its own (O-06a builds the full loose panel).
      const look = b ? designBin(b) : (pl.bin && rp ? { name: pl.bin.name, tint: pl.bin.tint } : undefined);
      const last = b ? latest(b) : undefined, behind = !!last && last.n > (pl.ref?.version ?? 0);
      const maxH = CASES[inst.kind].maxBinHeightMm;
      const tooTall = behind && heightMm(last!.bin.spec.height) > maxH + 1e-6;
      // PL-07: where each version is used, across all cases.
      const usedIn = (n: number) => p.cases.flatMap((c) => c.placements.filter((q) => q.ref?.id === pl.ref?.id && q.ref?.version === n).map(() => caseLabel(p, c)));
      const where = (n: number) => { const u = usedIn(n); return u.length === 0 ? "not placed" : [...new Set(u)].map((c) => `${u.filter((x) => x === c).length}× ${c}`).join(", "); };
      const when = (iso: string) => { const d = new Date(iso); return isNaN(+d) ? "" : d.toLocaleDateString(undefined, { month: "short", day: "numeric" }); };
      // I-18: where-used chips: "this bin" on the selected copy's version, "in 330" (or "2× in 330") for other copies.
      const others = (n: number) => p.cases.flatMap((c) => c.placements.filter((q) => q !== pl && q.ref?.id === pl.ref?.id && q.ref?.version === n).map(() => caseLabel(p, c)));
      const chips = (n: number) => { const u = others(n); return (n === pl.ref?.version ? '<span class="chip use this">this bin</span>' : "") + [...new Set(u)].map((c) => { const k = u.filter((x) => x === c).length; return `<span class="chip use">${k > 1 ? `${k}× ` : ""}in ${esc(c)}</span>`; }).join(""); };
      const hist = b ? [...b.versions].reverse().map((v) => `<li${v.n === pl.ref?.version ? ' class="cur"' : ""}><span class="hv"><b>v${v.n}</b> ${v.note ? esc(v.note) : '<span class="muted">No note</span>'}<br><span class="muted">${esc(when(v.createdAt))} · ${heightMm(v.bin.spec.height)} mm${where(v.n) === "not placed" ? " · not placed" : ""}</span></span><span class="uses">${chips(v.n)}</span></li>`).join("") : "";
      // O-04b: − / + for Across and Front to back, the keyboard way to resize (the edge grips are aria-hidden).
      const idx: number[] = [], rest = s ? inst.placements.flatMap((o, j) => { const r = j !== selected && rectOf(p.library, o); if (r) idx.push(j); return r ? [r] : []; }) : [];
      const q0: Shaped | null = s ? { spec: s, x: pl.x, y: pl.y, rot: pl.rot } : null;
      const steps = q0 ? (["x", "y"] as const).map((a) => ({ a, minus: stepSize(inst.kind, q0, a, -1, rest), plus: stepSize(inst.kind, q0, a, 1, rest) })) : [];
      const why = (a: "x" | "y") => {
        const st = [a === "x" ? "right" : "back", a === "x" ? "left" : "front"].map((e) => stopAt(inst.kind, q0!, e as SeenEdge, rest));
        const n = st.find((v): v is number => typeof v === "number"), nb = n === undefined ? undefined : inst.placements[idx[n]!];
        const what = a === "x" ? "across" : "front to back";
        return nb ? `No room ${what}: ${placed(p, nb)?.name ?? "a bin"} is next to it.` : st.every((v) => v === "wall") ? `No room ${what}: it reaches the case wall.` : `No room ${what}: 8 × 6 is the largest bin.`;
      };
      const sizeRow = q0 ? `<div class="sel-size" id="sel-size">${steps.map(({ a, minus, plus }) => { const f = footprint(s!, pl.rot), v = a === "x" ? f.w : f.h, name = a === "x" ? "Across" : "Front to back";
          return `<div class="sz-axis"><span class="lbl" id="sz-name-${a}">${name}</span><div class="step-row"><button type="button" class="ghost" data-sz="${a}" data-d="-1" aria-label="${name}: smaller"${minus ? "" : " disabled"}>−</button><output id="sz-${a}" aria-labelledby="sz-name-${a}">${v}</output><button type="button" class="ghost" data-sz="${a}" data-d="1" aria-label="${name}: bigger"${plus ? "" : " disabled"}>+</button></div></div>`; }).join("")}${steps.filter((t) => !t.plus).map((t) => `<p class="muted sz-why" id="sz-why-${t.a}">${esc(why(t.a))}</p>`).join("")}${pl.ref?.id ? '<p class="muted sz-loose" id="sz-loose">A new size unlinks this bin from its saved bin.</p>' : ""}</div>` : ""; // O-4 (Q46): resizing a linked bin unlinks it
      sel.innerHTML = `<div class="lib-head"><h3>Selected</h3><button type="button" class="x" id="sel-close" aria-label="Back to the library">×</button></div><p class="sel-name"><b>${esc(rp?.name ?? pl.ref?.id ?? "")}</b> ${pl.bin?.spec ? '<span class="chip ver loose" id="ver-chip">not linked</span>' : `<span class="chip ver${behind ? " old" : ""}" id="ver-chip">linked · v${pl.ref?.version}${behind ? ` · v${last!.n} available` : ""}</span>`}${s && inst.kind === "120" && halfStripSides(s, pl.rot).includes("left") ? ` <span class="chip" id="sel-rotated" title="Turned so its half strip lies in the 120's half column; the label stays on the edge you chose">rotated to fit</span>` : ""}</p>
        ${s ? `<p class="sel-meta" id="sel-meta">${footprint(s, pl.rot).w} × ${footprint(s, pl.rot).h} · ${typeof s.height === "number" ? `${s.height} mm` : s.height} · <span id="sel-place">${selPlace(planPlace(inst.kind, { x: pl.x, y: pl.y, ...footprint(s, pl.rot) }))}</span>${pl.rot ? ` · turned ${pl.rot}°` : ""}</p>` : ""}
        ${sizeRow}
        ${tooTall ? `<p class="warn" id="ver-tall">v${last!.n} is ${heightMm(last!.bin.spec.height)} mm tall; the ${esc(CASES[inst.kind].name)} takes ${maxH} mm.</p>` : ""}
        ${look ? `<div class="sel-look"><label>Name <input id="sel-name" value="${esc(look.name)}" aria-label="Bin name"></label>
          <span class="tints" role="radiogroup" aria-label="Tint">${TINT_NAMES.map((t) => `<button type="button" class="tint${binTint(look) === t ? " on" : ""}" data-tint="${t}" role="radio" aria-checked="${binTint(look) === t}" title="${t}" style="background:${TINTS[t].bg};border-color:${TINTS[t].bd}"></button>`).join("")}${customSwatch(binTint(look))}</span>${b ? `<p class="muted sel-type-note" id="sel-type-note">Changes the saved bin and its ${placementCount(p, b.id)} linked bin${placementCount(p, b.id) === 1 ? "" : "s"}${alsoIn(b.id)}.</p>` : ""}</div>` : ""}
        ${b && b.versions.length > 1 ? `<details id="ver-hist" open><summary>Versions · ${b.versions.length}</summary><ul class="hist">${hist}</ul></details>` : ""}
        <div class="row sel-actions">${behind ? `<button class="${tooTall ? "ghost" : "primary"}" id="upd">Update to v${last!.n}</button>` : ""}
        ${pl.bin?.spec ? `<button class="ghost" id="edit-loose">Edit in Workshop</button>` : `<button class="ghost" id="edit" aria-label="Open v${pl.ref?.version} in Workshop" title="Open v${pl.ref?.version} in Workshop">Edit v${pl.ref?.version}</button>`}<button class="ghost" id="rot">Rotate</button><button class="ghost" id="dup">Duplicate</button><button class="ghost" id="del">Remove</button></div>`;
      $("sel-close").addEventListener("click", () => { selected = null; render(); });
      $("rot").addEventListener("click", () => rotate());
      // PL-06: rename keeps the color (the tint is stamped before the name changes); a swatch sets it. A60 (Q72): a saved
      // bin that other projects use asks first where the change goes; Cancel draws the panel again, as it was.
      const shared = (title: string, here: string, renamed: boolean, change: (lb: LibraryBin) => void) => {
        const binId = pl.ref!.id, copy = newId("bin");
        askScope({ binId, title, here, others: store.otherUses(binId) }, (scope) => {
          if (!scope) return render();
          store.update((pr) => change(binFor(pr, binId, scope, copy, renamed)));
        });
      };
      el.querySelector<HTMLInputElement>("#sel-name")?.addEventListener("change", (ev) => {
        const box = ev.target as HTMLInputElement, v = box.value.trim();
        box.defaultValue = box.value; // committed: redraws go on
        if (!v || v === look?.name) return void (skipped && render());
        if (b) return shared(`Rename ${look!.name}`, "This project gets its own copy of the bin, with the new name.", true, (lb) => { tintDesign(lb, binTint(designBin(lb))); renameDesign(lb, v); });
        store.update((pr) => {
          const q = pr.cases.flatMap((c) => c.placements).find((x) => x.id === pl.id);
          if (q?.bin) { q.bin.tint = binTint({ name: placed(pr, q)!.name, tint: q.bin.tint }); q.bin.name = v; }
        });
      });
      const recolor = (tint: string) => shared(`New color for ${look!.name}`, `This project gets its own copy, "${nextCopyName(look!.name)}", in the new color.`, false, (lb) => tintDesign(lb, tint));
      for (const t of el.querySelectorAll<HTMLElement>("#sel [data-tint]"))
        t.addEventListener("click", () => {
          if (b) return binTint(look!) === t.dataset.tint ? undefined : recolor(t.dataset.tint!);
          store.update((pr) => {
            const q = pr.cases.flatMap((c) => c.placements).find((x) => x.id === pl.id);
            if (q?.bin) q.bin.tint = t.dataset.tint;
          });
        });
      const pick = el.querySelector<HTMLInputElement>("#tint-custom");
      // T182: a loose bin keeps its color on the placement (q.tint), a linked one on its type (lb.tint).
      const picked = (ev: Event) => {
        if (!pick) return;
        const all = store.project.cases.flatMap((c) => c.placements), q = all.find((x) => x === pl) ?? all.find((x) => x.id === pl.id);
        const lb = q?.bin ? undefined : store.project.library.find((x) => x.id === pl.ref?.id);
        if (!(q?.bin || lb) || (q?.bin ? q.bin.tint : tintOfDesign(lb!)) === pick.value) return;
        // Other projects use the bin: nothing changes while the color is being picked, then it asks.
        if (lb && store.otherUses(lb.id).length) { if (ev.type === "change") recolor(pick.value); return; }
        keepSel = true;
        try { store.update(() => { if (q?.bin) q.bin.tint = pick.value; else tintDesign(lb!, pick.value); }); } finally { keepSel = false; }
        for (const s of el.querySelectorAll<HTMLElement>("#sel .tint")) {
          const on = s === pick.parentElement;
          s.classList.toggle("on", on);
          if (s.dataset.tint) s.setAttribute("aria-checked", String(on));
        }
        const c = tintColors(pick.value as `#${string}`);
        Object.assign(pick.parentElement!.style, { background: c.bg, borderColor: c.bd });
      };
      pick?.addEventListener("input", picked);
      pick?.addEventListener("change", picked);
      el.querySelector("#edit-loose")?.addEventListener("click", () => { openLooseInWorkshop(inst.id, pl.id); location.hash = "#workshop"; });
      el.querySelector("#edit")?.addEventListener("click", () => { if (pl.ref?.id) openInWorkshop(pl.ref?.id, pl.ref?.version, { caseId: inst.id, id: pl.id }); location.hash = "#workshop"; });
      el.querySelector("#upd")?.addEventListener("click", () => withCase((c, pr) => {
        const q = c.placements[selected!], lb = pr.library.find((x) => x.id === q?.ref?.id);
        if (q?.ref && lb) q.ref.version = latest(lb).n;
      }));
      for (const btn of el.querySelectorAll<HTMLButtonElement>("#sel [data-sz]"))
        btn.addEventListener("click", () => {
          const t = steps.find((x) => x.a === btn.dataset.sz), res = btn.dataset.d === "1" ? t?.plus : t?.minus;
          if (res && selected !== null) { applyShape(selected, res); document.querySelector<HTMLButtonElement>(`#sel [data-sz="${btn.dataset.sz}"][data-d="${btn.dataset.d}"]:not([disabled])`)?.focus(); }
        });
      $("dup").addEventListener("click", () => duplicate());
      $("del").addEventListener("click", () => remove());
    } else if (!pl) sel.innerHTML = "";
    // K-04: the right rail holds one panel: the selected bin's, else the library (unless it was closed).
    sel.hidden = !pl;
    $<HTMLElement>("lib-drawer").hidden = !!pl || libClosed;

    const shown = issues.filter((i) => !inst || i.caseId === inst.id || !p.cases.some((c) => c.id === i.caseId));
    $("layout-issues").innerHTML = shown.map((i) => `<li class="${i.level}">${esc(i.message)}</li>`).join("") ||
      (inst ? `<li class="ok">No problems in ${esc(caseLabel(p, inst))}.</li>` : "");
    for (const cb of selListeners) cb();
  };

  /** px per mm the grid is drawn at right now (viewBox is in mm, the width follows the column). */
  let drawnPpm = 0;
  let lastCount: { id: string; n: number } | null = null;
  /** T224: a bin just placed draws its outline once. */
  const drawIn = (id: string, n: number, ppm: number) => {
    const added = lastCount?.id === id && n === lastCount.n + 1;
    lastCount = { id, n };
    if (!added || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const path = svg.querySelector<SVGPathElement>(`g.bin[data-i="${n - 1}"] .bin-draw > path:nth-of-type(2)`);
    if (!path) return;
    const len = `${path.getTotalLength() * ppm}`; // non-scaling strokes dash in screen px
    path.animate([{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: "0" }], 200);
  };
  const measurePpm = (W: number) => (svg.getBoundingClientRect().width > 0 ? svg.getBoundingClientRect().width / W : DEFAULT_PX_PER_MM);

  function drawGrid(p: Project, inst: CaseInstance | undefined, issues: ReturnType<typeof projectIssues>) {
    if (!inst) {
      svg.setAttribute("viewBox", "0 0 300 80");
      svg.style.removeProperty("max-width");
      svg.innerHTML = "";
      svg.style.display = "none";
      $<HTMLElement>("grid-empty").hidden = false;
      $("board-title").textContent = "";
      $("board-foot").textContent = "";
      el.querySelector(".board")!.classList.add("empty"); // L-16: no captions over the message, which sits centered
      drawnPpm = 0;
      return;
    }
    svg.style.display = "";
    $<HTMLElement>("grid-empty").hidden = true;
    el.querySelector(".board")!.classList.remove("empty");
    const c = CASES[inst.kind];
    // One <svg> per case: viewBox in mm, origin at the outer top-left (spec "Units"). The width is fluid;
    // the cap keeps a tall 120 from filling the screen.
    const { W, H, gx, gy } = caseGeom(inst.kind);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.style.maxWidth = `${Math.round(W * MAX_PX_PER_MM)}px`;
    const ppm = drawnPpm = measurePpm(W);
    svg.dataset.lod = lodFor(ppm);
    // PL-10: name, grid, height class, fill count, then a legend line.
    const hClass = heightClass(c.kind);
    const filled = inst.placements.reduce((a, pl) => { const r = rectOf(p.library, pl); return a + (r ? r.w * r.h : 0); }, 0);
    const total = c.cellsX * c.cellsY, n = inst.placements.length;
    $<HTMLElement>("cap-handle").hidden = !c.handleEdge;
    // L-16: name and size at the left, the fill count at the right; the legend and the export time go under the plan.
    const outdated = outdatedNote(p, inst);
    // T264 (A74): the case's name is a box in the title, renamed in place like the project name. A box being typed in stays.
    const typing = el.querySelector<HTMLInputElement>("#case-name:focus");
    const tpl = document.createElement("template");
    tpl.innerHTML = `<span class="bt-left"><input id="case-name" class="case-name" maxlength="${CASE_NAME_MAX}" aria-label="Case name" title="Click to rename this case" spellcheck="false" autocomplete="off"><b> · ${esc(c.name)}</b> · ${c.cellsX} × ${c.cellsY} · ${hClass}${outdated ? `<span class="bt-note">${esc(outdated)}</span>` : ""}</span>` +
      `<span id="fill">${+filled.toFixed(2)} of ${total} cells filled</span>`;
    const title = $("board-title");
    if (typing && typing.dataset.for === inst.id) {
      // The box being typed in stays where it is (moving it would drop its focus); only what is around it is replaced.
      const left = typing.parentElement!, fresh = tpl.content.querySelector(".bt-left")!;
      while (typing.nextSibling) typing.nextSibling.remove();
      for (const n of [...fresh.childNodes].slice(1)) left.append(n);
      title.querySelector("#fill")?.replaceWith(tpl.content.querySelector("#fill")!);
    } else {
      title.replaceChildren(...tpl.content.childNodes);
      const nameBox = $<HTMLInputElement>("case-name");
      nameBox.value = caseLabel(p, inst); nameBox.dataset.for = inst.id;
      sizeCaseBox(nameBox);
    }
    const distinct = [...new Map(inst.placements.map((pl) => [`${pl.ref?.id}@${pl.ref?.version}`, pl])).values()];
    const ms = distinct.reduce((t, pl) => { const sp = specOf(p.library, pl); return t + (sp ? estimateMs(sp) : 0); }, 0);
    if (bar && bar.sig !== barSig(p, bar.id)) bar = null;
    const barHtml = bar ? `<div class="undo-bar" id="undo-bar" role="status">${bar.text.startsWith("Unlinked") ? LINK_OFF : ""}<span>${esc(bar.text)}</span>${bar.snap || bar.before ? '<button type="button" class="ghost link-btn" id="bar-undo">Undo</button>' : ""}<button type="button" class="x" id="bar-x" aria-label="Dismiss">×</button></div>` : "";
    $("board-foot").innerHTML = (barHtml || `<div class="legend" id="legend"><span class="lg-label"></span> label bar <span class="lg-div"></span> dividers <span class="lg-link"></span> linked to a saved bin · no mark: not linked</div>`) +
      `<span class="bf-right" id="board-est">${n} bin${n === 1 ? "" : "s"}${n ? ` · export ${fmtApprox(ms)}` : ""}</span>`;
    const bad = new Set(issues.filter((i) => i.caseId === inst.id && i.placement !== undefined && i.level === "block").map((i) => i.placement));
    const warn = new Set(issues.filter((i) => i.caseId === inst.id && i.placement !== undefined && i.level === "warn").map((i) => i.placement));
    svg.innerHTML = caseLayersSvg(inst.kind, ppm) +
      `<g class="bins" transform="translate(${gx} ${gy})">${binsSvg(p, inst, bad, warn, ppm)}</g>`;
    drawIn(inst.id, n, ppm);
  }

  /** PL-08: " · 2 bins have a newer version" for the case header, or "". */
  function outdatedNote(p: Project, inst: CaseInstance): string {
    const n = inst.placements.filter((pl) => { const b = p.library.find((x) => x.id === pl.ref?.id); return b && latest(b).n > (pl.ref?.version ?? 0); }).length;
    return n === 0 ? "" : ` · ${n} bin${n === 1 ? " has" : "s have"} a newer version`;
  }

  /** Bins in mm inside the grid group (origin = grid top-left), drawn by bin-draw.ts (spec layers 5-6). */
  function binsSvg(p: Project, inst: CaseInstance, bad: Set<number | undefined>, warn: Set<number | undefined>, ppm: number): string {
    const c = CASES[inst.kind], S = CELL_MM;
    let g = "", sel = "", ghost = "";
    inst.placements.forEach((pl, i) => {
      const r = rectOf(p.library, pl);
      const s = specOf(p.library, pl);
      if (!r || !s) return;
      const rect = { x: r.x * S, y: (c.cellsY - r.y - r.h) * S, w: r.w * S, h: r.h * S };
      const o = outlineOf(rect);
      const rp = placed(p, pl); // O-01: one resolver for name and color, loose or linked
      const name = (s.labels ? titleText(s) : s.labelText) || rp?.name || "";
      const ds = placedSpec(inst.kind, s, pl.rot); // J-05: a bin turned to fit keeps its label edge as placed
      const cls = ["bin", i === selected ? "sel" : "", bad.has(i) ? "bad" : warn.has(i) ? "warn" : ""].join(" ");
      // The hit rect comes first: pointer target, and what tests measure as the bin's box.
      g += `<g class="${cls}" data-i="${i}"><rect class="hit" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="transparent"/>` +
        binSvg(ds, rect, pl.rot, { name, size: sizeName(s), labelText: titleText(s), pxPerMm: ppm, tint: rp ? binTint({ name: rp.name, tint: rp.tint }) : undefined, tooTall: heightMm(s.height) > c.maxBinHeightMm + 1e-6, id: `b${i}` });
      // Tags sit at the bottom left, clear of the label band (I-18): above it when the band is on the front, right of
      // it when on the left. The "rotated" tag (PL-02) comes first; the outdated tag (PL-08) stacks above it.
      const lbd = labelBand(ds, rect, pl.rot), edge = rotatedEdge(wholeLabels(ds)[0]?.face ?? ds.labelEdge, pl.rot);
      const th = 15 / ppm, gap = 4 / ppm;
      const tx = lbd && edge === "left" ? lbd.x + lbd.w + gap : o.x + gap;
      let ty = (lbd && edge === "front" ? lbd.y : o.y + o.h) - th - gap, onChipRow = true;
      // PL-02: a half bin in the 120 turned so its half strip lies in the half column gets a "rotated" tag.
      // T183: only where the tag fits beside the size (the Selected panel says "rotated to fit" too)
      if (c.halfColumn && halfStripSides(s, pl.rot).includes("left") && ppm >= 0.9 && o.w * ppm >= 60 && o.h * ppm >= 50) {
        const tw = 52 / ppm;
        g += `<g class="rotated-tag"><rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="${th / 2}" style="fill:var(--tag-bg)"/>` +
          `<text x="${tx + tw / 2}" y="${ty + th / 2}" font-size="${10 / ppm}" font-weight="600" style="fill:var(--tag-ink)" text-anchor="middle" dominant-baseline="central">rotated</text></g>`;
        ty -= th + 3 / ppm; onChipRow = false;
      }
      // PL-08: a dark "v2 · v3 available" tag on a copy older than the library's latest version.
      const lb = p.library.find((b) => b.id === pl.ref?.id);
      if (lb && latest(lb).n > (pl.ref?.version ?? 0) && ppm >= 0.9) {
        // The tag fits inside the bin: the full text where there is room, else shorter; when it cannot share the
        // bottom row with the height chip (bottom right), it sits above that row.
        const full = `v${pl.ref?.version} · v${latest(lb).n} available`, short = `v${pl.ref?.version} → v${latest(lb).n}`;
        const side = lbd && (edge === "left" || edge === "right") ? lbd.w * ppm : 0;
        const binPx = o.w * ppm - 8 - side, chipPx = onChipRow ? (heightMm(s.height) > c.maxBinHeightMm + 1e-6 ? 36 : 26) + 9 : 0;
        // Three widths: full (92 px), "v1 → v3" (46 px), and on the narrowest bins just "v3" (22 px).
        const free = binPx - chipPx, sameRow = free >= 22;
        const room = sameRow ? free : binPx, text = room >= 92 ? full : room >= 46 ? short : `v${latest(lb).n}`;
        const tw = Math.min(text === full ? 92 : text === short ? 46 : 22, room) / ppm;
        if (!sameRow) ty -= th + 3 / ppm;
        g += `<g class="outdated"><title>${full}</title><rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="${th / 2}" style="fill:var(--tag-bg)"/>` +
          `<text x="${tx + tw / 2}" y="${ty + th / 2}" font-size="${10 / ppm}" font-weight="600" style="fill:var(--tag-ink)" text-anchor="middle" dominant-baseline="central">${text}</text></g>`;
      } else if (lb && ppm >= 0.9) {
        // O-06b: a linked bin has a 16 px white round link mark at the bottom left; loose bins have none.
        const d = 16 / ppm, k = 1 / ppm, cx = tx + d / 2, cy = ty + th - d / 2;
        g += `<g class="link-mark"><title>Linked to ${esc(designBin(lb).name)} v${pl.ref?.version}</title><circle cx="${cx}" cy="${cy}" r="${d / 2}" fill="#fff" stroke="rgba(24,32,46,.25)" stroke-width="${k}"/>` +
          `<g transform="translate(${cx - 5 * k} ${cy - 5 * k}) scale(${k})" fill="none" stroke="#18202E" stroke-width="1.4" stroke-linecap="round"><path d="M4.2 5.8 5.8 4.2M3.6 4.6 2.4 5.8a1.8 1.8 0 0 0 2.5 2.5l1.2-1.2M6.4 5.4 7.6 4.2a1.8 1.8 0 0 0-2.5-2.5L3.9 2.9"/></g></g>`;
      }
      g += `</g>`;
      if (i === selected) sel = selectionSvg(rect, ppm) + (rz ? "" : handlesSvg(rect, ppm));
      if (drag?.moved && drag.i === i) ghost = ghostSvg(s, rect, pl.rot, !bad.has(i), ppm, planNow(s)?.plan?.baseRings);
    });
    return g + ghost + sel;
  }

  /** O-04: one grip in the middle of each edge of the selected bin. aria-hidden: the keyboard way is the panel's − / + (O-04b). */
  function handlesSvg(r: { x: number; y: number; w: number; h: number }, ppm: number): string {
    const L = 22 / ppm, T = 8 / ppm, o = outlineOf(r);
    const at: [SeenEdge, number, number, number, number][] = [
      ["left", o.x - T / 2, o.y + o.h / 2 - L / 2, T, L], ["right", o.x + o.w - T / 2, o.y + o.h / 2 - L / 2, T, L],
      ["back", o.x + o.w / 2 - L / 2, o.y - T / 2, L, T], ["front", o.x + o.w / 2 - L / 2, o.y + o.h - T / 2, L, T]];
    // O-11: on a phone or a coarse pointer each grip has a 44 × 44 px target (not drawn); on a small bin it takes at most
    // half the edge (and half the bin across), so the middle still moves the bin.
    let hit = "";
    if (matchMedia("(max-width: 900px), (pointer: coarse)").matches) {
      const P = 44 / ppm, along = (side: number) => Math.min(P, side / 2);
      hit = at.map(([e]) => {
        const v = e === "left" || e === "right", len = along(v ? o.h : o.w);
        const cx = e === "left" ? o.x : e === "right" ? o.x + o.w : o.x + o.w / 2, cy = e === "back" ? o.y : e === "front" ? o.y + o.h : o.y + o.h / 2;
        const th = Math.min(P, (v ? o.w : o.h) / 2), w = v ? th : len, h = v ? len : th;
        return `<rect class="rz rz-hit" data-edge="${e}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="transparent"/>`;
      }).join("");
    }
    // T181: a grip on each corner moves its two edges at once (the same fit rules as one edge).
    const C = 5 / ppm, corners: [SeenEdge, SeenEdge, number, number][] = [["left", "back", o.x, o.y], ["right", "back", o.x + o.w, o.y], ["left", "front", o.x, o.y + o.h], ["right", "front", o.x + o.w, o.y + o.h]];
    const cornerHit = matchMedia("(max-width: 900px), (pointer: coarse)").matches
      ? corners.map(([h, v, cx, cy]) => { const P = Math.min(44 / ppm, Math.min(o.w, o.h) / 2.5); return `<rect class="rzc rzc-hit" data-edge="${h}" data-edge2="${v}" x="${cx - P / 2}" y="${cy - P / 2}" width="${P}" height="${P}" fill="transparent"/>`; }).join("") : "";
    const cornerDots = corners.map(([h, v, cx, cy]) =>
      `<circle class="rzc rzc-dot" data-edge="${h}" data-edge2="${v}" cx="${cx}" cy="${cy}" r="${C}" stroke-width="${1.5 / ppm}" style="fill:var(--handle-fill);stroke:var(--sel);cursor:${(h === "left") === (v === "back") ? "nwse" : "nesw"}-resize"/>`).join("");
    return `<g class="rz-handles" aria-hidden="true">${cornerDots}${cornerHit}${hit}${at.map(([e, x, y, w, h]) =>
      `<rect class="rz" data-edge="${e}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${T / 2}" stroke-width="${1.5 / ppm}" style="fill:var(--handle-fill);stroke:var(--sel);cursor:${e === "left" || e === "right" ? "ew" : "ns"}-resize"/>`).join("")}</g>`;
  }

  // --- actions -------------------------------------------------------------
  const withCase = (fn: (c: CaseInstance, p: Project) => void) => store.update((p) => { const c = current(p); if (c) fn(c, p); });

  function rotate() {
    withCase((c, p) => {
      const pl = c.placements[selected!], s = pl && specOf(p.library, pl);
      if (!pl || !s) return;
      pl.rot = nextTurn(c.kind, s, pl.rot); // PL-01: a half bin in a 120 flips 180°, anything else turns 90°
      // A turn can take the rings off the nodes (or out of the case); land on the nearest valid spot. A half strip
      // turned out of the 120's half column has none: the bin stays put and Checks name it.
      const r = rectOf(p.library, pl)!;
      if (!landsOk(c.kind, s, pl.rot, pl.x, pl.y) || !inside(r, c.kind)) { const n = nearestLanding(c.kind, s, pl.rot, pl.x, pl.y); if (n) Object.assign(pl, n); }
    });
  }
  function remove() {
    const inst0 = current(store.project), q = inst0?.placements[selected!];
    if (!inst0 || !q) return;
    // O-05b: a loose bin is in no library, so removing it offers Undo.
    const sn = q.bin?.spec ? snapFor(store.project, inst0.id, q.id) : null, f = q.bin?.spec && footprint(q.bin?.spec, q.rot);
    withCase((c) => { c.placements.splice(selected!, 1); selected = null; });
    if (sn && f) { setBar(`Removed ${f.w} × ${f.h}.`, inst0.id, q.id, sn); render(); }
  }
  function duplicate() {
    withCase((c, p) => {
      const pl = c.placements[selected!];
      const s = pl && specOf(p.library, pl);
      const spot = s && findFreeSpot(p.library, c, s, pl.rot);
      // O-03: a loose bin gives a loose copy with its own settings; a linked bin a linked one.
      if (pl && spot) { c.placements.push({ ...structuredClone(pl), ...spot, id: newPlacementId() }); selected = c.placements.length - 1; }
      else setNote("No free spot for a copy in this case.");
    });
  }
  function place(binId: string) {
    setNote("");
    withCase((c, p) => {
      const b = p.library.find((x) => x.id === binId)!;
      const v = b.versions[b.versions.length - 1]!;
      const tall = tooTallFor(c.kind, v.bin.spec);
      if (tall) return setNote(`${designBin(b).name} ${tall}`);
      const spot = freeSpotFor(p.library, c, v.bin.spec);
      if (spot) { c.placements.push({ id: newPlacementId(), ref: { id: binId, version: v.n }, ...spot }); selected = c.placements.length - 1; return; }
      setNote(`${designBin(b).name} does not fit in the free space of this case.`);
    });
  }

  el.addEventListener("click", (ev) => {
    const spot = (ev.target as Element).closest<SVGGElement>(".lidmap .cd-spot");
    const lt = (ev.target as Element).closest<HTMLElement>("[data-lid-set],[data-lid-cancel]");
    if (spot || lt) {
      const i = spot ? Number(spot.dataset.spot) : lidPick;
      if (spot && spot.classList.contains("filled")) { lidPick = null; withCase((c) => { const sp = spotsOf(c); sp[i!] = null; c.lidSpots = sp; }); }
      else if (spot) { lidPick = lidPick === i ? null : i; render(); }
      else if (lt!.dataset.lidSet && i !== null) {
        const id = lt!.dataset.lidSet; lidPick = null;
        withCase((c, p) => { stack(p, id, c.id, i); });
      } else { lidPick = null; render(); }
      return;
    }
    const t = (ev.target as Element).closest<HTMLElement>("[data-add-case],[data-case],[data-del-case],[data-place],[data-edit],[data-del-bin]");
    if (!t) return;
    const d = t.dataset;
    if (d.addCase) {
      const id = newId("case");
      store.update((p) => { p.cases.push({ id, kind: d.addCase as CaseKind, placements: [] }); });
      selectedCase = id; selected = null; render();
    } else if (d.case) { selectedCase = d.case; selected = null; lidPick = null; render(); }
    else if (d.delCase) {
      const p = store.project, c = p.cases.find((x) => x.id === d.delCase);
      if (c && (!c.placements.length || confirm(`Remove ${caseLabel(p, c)} and its ${c.placements.length} bins?`)))
        store.update((pr) => {
          removeCase(pr, d.delCase!);
        });
    } else if (d.place) place(d.place);
    else if (d.edit) { openInWorkshop(d.edit); location.hash = "#workshop"; }
    else if (d.delBin && !store.deleteBin(d.delBin)) render(); // another tab placed it meanwhile
  });

  $<HTMLFormElement>("quick-add").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target as HTMLFormElement);
    const x = snapHalf(Number(f.get("x"))), y = snapHalf(Number(f.get("y")));
    if (!(x >= 0.5 && x <= 8 && y >= 0.5 && y <= 8)) return setNote("Footprint must be 0.5 to 8 cells.");
    newSizeBin(x, y);
  });

  // PL-03 size palette: a click makes a bin of that size and places it (drag comes with PL-05).
  $("size-palette").addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("[data-size]");
    if (!b) return;
    const [x, y] = b.dataset.size!.split("x").map(Number);
    newSizeBin(x!, y!);
  });

  /** O-03: a size from the palette or the X / Y form places a loose bin; nothing goes into the library. */
  function newSizeBin(x: number, y: number) {
    setNote("");
    if (!current(store.project)) return;
    withCase((c, p) => {
      const nb = looseOfSize(x, y);
      const tall = tooTallFor(c.kind, nb.bin.spec);
      if (tall) return setNote(`${x} × ${y} ${tall}`);
      const spot = freeSpotFor(p.library, c, nb.bin.spec);
      if (spot) { const id = newPlacementId(); c.placements.push({ id, ...nb, ...spot }); selected = c.placements.length - 1; settleNew(c.id, id, nb.bin.spec); return; }
      setNote(`A ${x} × ${y} bin does not fit in the free space of this case.`);
    });
  }

  // --- PL-05: drag a size or a library card onto the case ----------------------
  let dropSrc: { size?: [number, number]; bin?: string } | null = null;
  let dropAt: { x: number; y: number; rot: Rot; valid: boolean; trim?: [number, number]; tall?: boolean } | null = null;
  host.addEventListener("dragstart", (ev) => {
    const t = ev.target as HTMLElement;
    const size = t.closest<HTMLElement>("[data-size]"), card = t.closest<HTMLElement>("li.lib-card[data-bin]");
    if (!size && !card) return;
    dropSrc = size ? { size: size.dataset.size!.split("x").map(Number) as [number, number] } : { bin: card!.dataset.bin! };
    ev.dataTransfer?.setData("text/plain", size ? `size:${size.dataset.size}` : `bin:${card!.dataset.bin}`);
    if (ev.dataTransfer) ev.dataTransfer.effectAllowed = "copy";
    // K-22: the picked card fades; the pointer carries the bin in its tint, name and size.
    const src = (size ?? card)!;
    src.classList.add("dragging");
    const sp = dropSpec(), b = dropSrc.bin ? store.project.library.find((x) => x.id === dropSrc!.bin) : undefined;
    if (sp && ev.dataTransfer?.setDragImage) {
      const tint = b ? binTint(designBin(b)) : "gray", t = tintColors(tint), img = document.createElement("div");
      img.className = "drag-img";
      img.style.cssText = `background:${t.bg};border-color:${t.bd};color:${t.ink}`;
      img.innerHTML = `<b>${esc(b ? designBin(b).name : "New bin")}</b><span${isCustomTint(tint) ? ' style="color:inherit"' : ""}>${sp.footprintX} × ${sp.footprintY}</span>`;
      document.body.append(img);
      ev.dataTransfer.setDragImage(img, 24, 18);
      setTimeout(() => img.remove(), 0);
    }
  });
  host.addEventListener("dragend", (ev) => { (ev.target as HTMLElement).closest?.(".dragging")?.classList.remove("dragging"); dropSrc = null; clearDrop(); });
  const dropSpec = () => {
    if (!dropSrc) return null;
    if (dropSrc.size) return { footprintX: dropSrc.size[0], footprintY: dropSrc.size[1] };
    const b = store.project.library.find((x) => x.id === dropSrc!.bin);
    return b ? b.versions[b.versions.length - 1]!.bin.spec : null;
  };
  function clearDrop() { dropAt = null; svg.querySelector("#drop-ghost")?.remove(); }
  /**
   * The spot under the pointer, or the nearest free valid landing within 1.5 cells (PL-01), trying the bin
   * as it is and turned 180° (which moves a half strip across: PL-02 in the 120), then 90°/270°.
   * Blocked (red) otherwise.
   */
  function dropSpot(ev: DragEvent, spec: { footprintX: number; footprintY: number }) {
    const p = store.project, inst = current(p)!, c = CASES[inst.kind], at = toCells(ev as unknown as PointerEvent);
    const taken = inst.placements.map((pl) => rectOf(p.library, pl)).filter((r): r is NonNullable<typeof r> => !!r);
    let best = null as { x: number; y: number; rot: Rot; d: number } | null;
    // In a 120 a half-strip-across turn (0°/180°) is tried before the rest, so the strip goes to the half column when it can.
    const order = turnTiers(inst.kind, spec, [0, 180, 90, 270]);
    // T128: on a half space where the bin can't land as it is, it trims to fill it.
    const t = trimToFit(inst.kind, spec, taken, at, order.flat());
    if (t) return { x: t.x, y: t.y, rot: t.rot, valid: true, trim: [t.footprintX, t.footprintY] as [number, number] };
    for (const group of order) {
      for (const rot of group) {
        const { w, h } = footprint(spec, rot), hx = at.x - w / 2, hy = at.y - h / 2;
        for (let y = 0; y + h <= c.cellsY + 1e-6; y += 0.5)
          for (let x = 0; x + w <= c.cellsX + 1e-6; x += 0.5) {
            const d = Math.hypot(x - hx, y - hy) + (rot % 180 ? 0.3 : rot ? 0.05 : 0); // prefer the bin as dragged
            if (d > 1.5 || (best && d >= best.d)) continue;
            const r = { x, y, w, h };
            if (landsOk(inst.kind, spec, rot, x, y) && !taken.some((t) => overlaps(r, t))) best = { x, y, rot, d };
          }
      }
      if (best) break;
    }
    if (best) return { x: best.x, y: best.y, rot: best.rot, valid: true };
    const { w, h } = footprint(spec, 0);
    return { x: Math.min(Math.max(snapHalf(at.x - w / 2), 0), c.cellsX - w), y: Math.min(Math.max(snapHalf(at.y - h / 2), 0), c.cellsY - h), rot: 0 as Rot, valid: false };
  }
  svg.addEventListener("dragover", (ev) => {
    const spec = dropSpec(), inst = current(store.project);
    if (!spec || !inst) return;
    ev.preventDefault();
    if (ev.dataTransfer) ev.dataTransfer.dropEffect = "copy";
    // T131: a bin too tall for this case gets the red ghost and no spot.
    const tall = "height" in spec && tooTallFor(inst.kind, spec as { height: BinSpecHeight });
    const sp: NonNullable<typeof dropAt> = tall ? { ...dropSpot(ev, spec), valid: false, trim: undefined, tall: true } : dropSpot(ev, spec);
    if (dropAt && dropAt.x === sp.x && dropAt.y === sp.y && dropAt.rot === sp.rot && dropAt.valid === sp.valid && String(dropAt.trim) === String(sp.trim)) return;
    dropAt = sp;
    drawGhost(sp.trim ? { ...spec, footprintX: sp.trim[0], footprintY: sp.trim[1] } : spec, sp);
  });
  /** The drop ghost: green "Fits", green "Trims to 0.5 × 1" (T128) or red "No room here". */
  function drawGhost(spec: { footprintX: number; footprintY: number }, sp: { x: number; y: number; rot: Rot; valid: boolean; trim?: [number, number]; tall?: boolean }) {
    const inst = current(store.project);
    if (!inst) return;
    const f = footprint(spec, sp.rot);
    const c = CASES[inst.kind], S = CELL_MM, rect = { x: sp.x * S, y: (c.cellsY - sp.y - f.h) * S, w: f.w * S, h: f.h * S };
    const o = outlineOf(rect), ppm = drawnPpm;
    const label = sp.tall ? "Too tall for this case" : !sp.valid ? "No room here" : sp.trim ? `Trims to ${f.w} × ${f.h}` : "Fits · drop here";
    const tag = `<text x="${o.x + o.w / 2}" y="${o.y + 14 / ppm}" font-size="${12 / ppm}" font-weight="700" fill="${sp.valid ? "#1d6b45" : "#b42318"}" stroke="#fff" stroke-width="${3 / ppm}" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${label}</text>`;
    // T278: the rings come from the generator's PLAN for this size (a real spec: the dragged library bin, or the new-bin defaults).
    const full = { ...("height" in spec ? (spec as BinSpec) : newBinSpec(spec.footprintX, spec.footprintY)), footprintX: spec.footprintX, footprintY: spec.footprintY };
    const rings = planNow(full)?.plan?.baseRings;
    if (!rings && sp.valid) void planFor(full).then(() => { if (dropAt === sp) drawGhost(spec, sp); });
    svg.querySelector("#drop-ghost")?.remove();
    svg.querySelector("g.bins")?.insertAdjacentHTML("beforeend", `<g id="drop-ghost" class="${sp.valid ? "valid" : "blocked"}${sp.trim ? " trim" : ""}" data-size="${f.w}x${f.h}">${ghostSvg(spec, rect, sp.rot, sp.valid, ppm, rings)}${tag}</g>`);
  }
  svg.addEventListener("dragleave", (ev) => { if (!svg.contains(ev.relatedTarget as Node)) clearDrop(); });
  svg.addEventListener("drop", (ev) => {
    ev.preventDefault();
    const src = dropSrc, at = dropAt;
    dropSrc = null; clearDrop();
    if (!src || !at) return;
    if (at.tall && src.bin) { const b = store.project.library.find((x) => x.id === src.bin); return setNote(`${b ? designBin(b).name : "This bin"} ${tooTallFor(current(store.project)!.kind, latest(b!).bin.spec)}`); }
    if (!at.valid) return setNote("No room there: drop on a green spot.");
    setNote("");
    if (at.trim && src.bin) {
      const before = structuredClone(store.project.cases);
      let name = "";
      withCase((c, p) => {
        const nb = trimmedLoose(p, { binId: src.bin! }, at.trim![0], at.trim![1]);
        if (!nb) return;
        name = nb.bin.name;
        c.placements.push({ id: newPlacementId(), ...nb, rot: at.rot, x: at.x, y: at.y });
        selected = c.placements.length - 1;
      });
      if (name) trimNote(`Trimmed to ${at.trim[0]} × ${at.trim[1]} to fill the half space: this ${name} is no longer linked; the saved bin did not change.`, before);
      return;
    }
    withCase((c, p) => {
      if (!src.bin) {
        const id = newPlacementId(), nb = looseOfSize(...(at.trim ?? src.size!));
        c.placements.push({ id, ...nb, rot: at.rot, x: at.x, y: at.y });
        selected = c.placements.length - 1;
        settleNew(c.id, id, nb.bin.spec);
        return;
      }
      const b = p.library.find((x) => x.id === src.bin);
      if (!b) return;
      c.placements.push({ id: newPlacementId(), ref: { id: b.id, version: b.versions[b.versions.length - 1]!.n }, rot: at.rot, x: at.x, y: at.y });
      selected = c.placements.length - 1;
    });
  });

  // --- drag on the grid ------------------------------------------------------
  // O-04: an edge drag. Drawn on screen only; the project is written once, on release. Esc cancels.
  let rz: { i: number; edge: SeenEdge; edge2?: SeenEdge; q0: Shaped; others: { x: number; y: number; w: number; h: number }[]; idx: number[]; res: Shaped } | null = null;
  const rzRect = (q: Shaped) => ({ x: q.x, y: q.y, ...footprint(q.spec, q.rot) });
  const drawRz = (beyond: boolean) => {
    svg.querySelector("#rz-ghost")?.remove();
    const p = store.project, inst = current(p);
    if (!rz || !inst) return;
    const c = CASES[inst.kind], S = CELL_MM, ppm = drawnPpm;
    const mm = (r: { x: number; y: number; w: number; h: number }) => outlineOf({ x: r.x * S, y: (c.cellsY - r.y - r.h) * S, w: r.w * S, h: r.h * S });
    // T224: the light ring under each ghost outline drawn over bins.
    const halo = (r: { x: number; y: number; w: number; h: number }, width: number, dash = "") =>
      `<rect class="rz-halo" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" style="fill:none;stroke:var(--sel-halo)" stroke-width="${width / ppm}"${dash && ` stroke-dasharray="${dash}"`}/>`;
    const a = mm(rzRect(rz.q0)), b = mm(rzRect(rz.res)), f = footprint(rz.res.spec, rz.res.rot);
    const st = beyond ? stopAt(inst.kind, rz.res, rz.edge, rz.others) : null;
    const nb = typeof st === "number" ? inst.placements[rz.idx[st]!] : undefined;
    let tag = `${f.w} × ${f.h} · ${Math.round(f.w * S)} × ${Math.round(f.h * S)} mm`, stop = ""; // O-1: cells and mm
    if (nb) { tag += ` · stops at ${placed(p, nb)?.name ?? "a bin"}`; const n = mm(rz.others[st as number]!); stop = `<rect class="rz-stop" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" style="fill:none;stroke:var(--on-bin-warn)" stroke-width="${2 / ppm}"/>`; stop = halo(n, 6) + stop; }
    const xmm = rz.res.spec.footprintX * CELL_MM, ymm = rz.res.spec.footprintY * CELL_MM, bed = p.settings;
    if (!((xmm <= bed.bedX && ymm <= bed.bedY) || (xmm <= bed.bedY && ymm <= bed.bedX))) tag += " · bigger than your print bed";
    const th = 16 / ppm, tw = (tag.length * 6.4 + 14) / ppm;
    svg.querySelector("g.bins")?.insertAdjacentHTML("beforeend", `<g id="rz-ghost" data-size="${f.w}x${f.h}">` +
      halo(a, 3.25, `${4 / ppm} ${3 / ppm}`) +
      `<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" style="fill:none;stroke:var(--on-bin-muted)" stroke-width="${1.25 / ppm}" stroke-dasharray="${4 / ppm} ${3 / ppm}"/>` +
      halo(b, 6) +
      `<rect class="rz-new" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" style="fill:var(--sel);stroke:var(--sel)" fill-opacity=".12" stroke-width="${2 / ppm}"/>${stop}` +
      `<g class="rz-tag"><rect x="${b.x + b.w / 2 - tw / 2}" y="${b.y + b.h / 2 - th / 2}" width="${tw}" height="${th}" rx="${th / 2}" style="fill:var(--tag-bg)"/>` +
      `<text x="${b.x + b.w / 2}" y="${b.y + b.h / 2}" font-size="${11 / ppm}" style="fill:var(--tag-ink)" text-anchor="middle" dominant-baseline="central">${esc(tag)}</text></g></g>`);
  };
  const endRz = (keep: boolean) => {
    const r = rz; rz = null;
    if (!r) return;
    const same = r.res.x === r.q0.x && r.res.y === r.q0.y && r.res.rot === r.q0.rot && JSON.stringify(r.res.spec) === JSON.stringify(r.q0.spec);
    if (!keep || same) { render(); return; }
    applyShape(r.i, r.res);
  };
  /** O-04 / O-04b: write a new size and place, once. O-05: a linked bin with another size becomes loose: the version's
   *  settings, name and color go with it, with Undo. */
  const applyShape = (i: number, res: Shaped) => {
    const inst0 = current(store.project), q0 = inst0?.placements[i], id = q0?.id;
    if (!inst0 || !q0 || !id) return;
    const sn = snapFor(store.project, inst0.id, id), keep = bar && bar.id === id && bar.sig === barSig(store.project, id) ? bar.text : "";
    const sizeChanged = !!q0.ref && JSON.stringify(res.spec) !== JSON.stringify(specOf(store.project.library, q0));
    // T181: a linked bin with a new size asks what the Workshop asks: a new version, update this version for every bin on it, or only this bin.
    if (sizeChanged) {
      const before = keepBefore(store.project, [q0.ref!.id]), name = placed(store.project, q0)?.name ?? "", n = q0.ref!.version;
      askThree(inst0.id, id, res.spec, "Resize", (ch, copy) => {
        if (!ch) { render(); return; }
        if (copy) before.added = [copy.id];
        withCase((c) => { const q = c.placements.find((x) => x.id === id); if (q) Object.assign(q, { x: res.x, y: res.y, rot: res.rot }); selected = c.placements.findIndex((x) => x.id === id); });
        const how = ch === "this" ? `Unlinked from ${name} v${n}. Only this bin changed; the saved bin did not.` : ch === "new" ? `Resized ${name}: a new version, this bin moved to it.`
          : copy ? `Resized ${name}: this project now uses its own copy, "${copy.name}".` : `Resized ${name}: v${n} updated for every bin on it.`;
        offerUndo(how, inst0.id, id, sn, before);
      });
      return;
    }
    withCase((c) => {
      const q = c.placements[i];
      if (!q) return;
      if (q.bin) q.bin.spec = res.spec;
      Object.assign(q, { x: res.x, y: res.y, rot: res.rot });
      selected = i;
    });
    if (keep) { setBar(keep, inst0.id, id, sn); render(); } else bar = null;
  };

  let drag: { i: number; dx: number; dy: number; moved: boolean; from: { x: number; y: number; rot: Rot }; trim?: { x: number; y: number; rot: Rot; size: [number, number] } } | null = null;
  const toCells = (ev: PointerEvent) => {
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM()!.inverse()); // mm, outer top-left
    const k = current(store.project)!.kind, c = CASES[k], { gx, gy } = caseGeom(k);
    return { x: (pt.x - gx) / CELL_MM, y: c.cellsY - (pt.y - gy) / CELL_MM };
  };
  $("board-foot").addEventListener("click", (ev) => {
    const t = (ev.target as Element).closest("button");
    if (t?.id === "bar-undo") undoBar();
    else if (t?.id === "bar-x") { bar = null; render(); }
  });
  svg.addEventListener("pointerdown", (ev) => {
    const h = (ev.target as Element).closest<SVGElement>(".rz, .rzc"), inst0 = current(store.project);
    if (h && inst0 && selected !== null) {
      const p = store.project, q = inst0.placements[selected], s = q && specOf(p.library, q);
      if (!q || !s) return;
      const idx: number[] = [], others = inst0.placements.flatMap((o, j) => { const r = j !== selected && rectOf(p.library, o); if (r) idx.push(j); return r ? [r] : []; });
      const q0: Shaped = { spec: s, x: q.x, y: q.y, rot: q.rot };
      rz = { i: selected, edge: h.dataset.edge as SeenEdge, edge2: h.dataset.edge2 as SeenEdge | undefined, q0, others, idx, res: q0 };
      ev.preventDefault(); ev.stopPropagation();
      svg.setPointerCapture(ev.pointerId);
      svg.focus({ preventScroll: true });
      svg.querySelector(".rz-handles")?.remove();
      drawRz(false);
      return;
    }
    const g = (ev.target as Element).closest<SVGGElement>("g.bin");
    const inst = current(store.project);
    if (!g || !inst) { if (selected !== null) { selected = null; render(); } return; }
    const i = Number(g.dataset.i), pl = inst.placements[i]!;
    const at = toCells(ev);
    drag = { i, dx: at.x - pl.x, dy: at.y - pl.y, moved: false, from: { x: pl.x, y: pl.y, rot: pl.rot } };
    selected = i;
    // WebKit's mousedown default moves focus off the SVG after this handler,
    // so the arrow and R keys went nowhere; stopping it keeps focus here.
    ev.preventDefault();
    svg.setPointerCapture(ev.pointerId);
    svg.focus({ preventScroll: true }); // a scroll mid-drag shifts the grid under the finger
    render();
  });
  svg.addEventListener("pointermove", (ev) => {
    if (rz) {
      const inst = current(store.project), at = toCells(ev), v = rz.edge === "left" || rz.edge === "right" ? at.x : at.y;
      if (!inst) return;
      rz.res = resize(inst.kind, rz.q0, rz.edge, v, rz.others);
      if (rz.edge2) rz.res = resize(inst.kind, rz.res, rz.edge2, rz.edge2 === "left" || rz.edge2 === "right" ? at.x : at.y, rz.others); // T181: a corner moves its second edge too
      const r = rzRect(rz.res), e = { left: r.x, right: r.x + r.w, front: r.y, back: r.y + r.h }[rz.edge];
      const out = rz.edge === "left" || rz.edge === "front" ? -1 : 1;
      drawRz((v - e) * out > 0.4);
      return;
    }
    if (!drag) return;
    const at = toCells(ev);
    const nx = snapHalf(at.x - drag.dx), ny = snapHalf(at.y - drag.dy);
    const inst0 = current(store.project), pl = inst0?.placements[drag.i];
    if (!inst0 || !pl) return;
    // T128: over a half space where the bin can't land as it is, it waits where it began and a ghost shows the trim.
    const ps = specOf(store.project.library, pl);
    const others = inst0.placements.flatMap((o, j) => { const r = j !== drag!.i && rectOf(store.project.library, o); return r ? [r] : []; });
    const t = ps && trimToFit(inst0.kind, ps, others, at, [pl.rot, ((pl.rot + 180) % 360) as Rot, ((pl.rot + 90) % 360) as Rot, ((pl.rot + 270) % 360) as Rot]);
    if (t) {
      const was = drag.trim;
      drag.trim = { x: t.x, y: t.y, rot: t.rot, size: [t.footprintX, t.footprintY] };
      drag.moved = true;
      if (pl.x !== drag.from.x || pl.y !== drag.from.y || pl.rot !== drag.from.rot) withCase((c) => { Object.assign(c.placements[drag!.i]!, drag!.from); });
      else if (was && was.x === t.x && was.y === t.y && was.rot === t.rot && svg.querySelector("#drop-ghost")) return;
      drawGhost({ footprintX: t.footprintX, footprintY: t.footprintY }, { x: t.x, y: t.y, rot: t.rot, valid: true, trim: [t.footprintX, t.footprintY] });
      return;
    }
    if (drag.trim) { drag.trim = undefined; svg.querySelector("#drop-ghost")?.remove(); }
    if (pl.x === nx && pl.y === ny) return;
    drag.moved = true;
    withCase((c, p) => {
      const q = c.placements[drag!.i]!, s = specOf(p.library, q);
      // PL-01: snap to the nearest landing on the floor nodes (turned 180° when a half strip needs the 120's half column).
      const n = s && nearestLandingEither(c.kind, s, q.rot, nx, ny);
      if (n) { q.x = n.x; q.y = n.y; q.rot = n.rot; }
    });
  });
  // I-01: while dragging, the bin follows and the red ghost shows a blocked spot; on release a spot that overlaps
  // another bin is not kept: the bin goes back to where the drag began, so a drag never creates an overlap.
  const end = (ev: PointerEvent) => {
    if (rz) { endRz(ev.type === "pointerup"); return; }
    const d = drag; drag = null;
    if (!d?.moved) return;
    if (d.trim) {
      // T128 (Q46): the placed copy becomes a loose copy at the trimmed size; Undo puts it back.
      svg.querySelector("#drop-ghost")?.remove();
      const t = d.trim, before = structuredClone(store.project.cases);
      let name = "";
      withCase((c, p) => {
        const q = c.placements[d.i];
        const nb = q && trimmedLoose(p, q, t.size[0], t.size[1]);
        if (!q || !nb) return;
        c.placements[d.i] = { id: q.id, ...nb, x: t.x, y: t.y, rot: t.rot };
        name = nb.bin.name;
      });
      if (name) trimNote(`Trimmed to ${footprint({ footprintX: t.size[0], footprintY: t.size[1] }, t.rot).w} × ${footprint({ footprintX: t.size[0], footprintY: t.size[1] }, t.rot).h} to fill the half space: this ${name} is no longer linked; the saved bin did not change.`, before);
      return;
    }
    const p = store.project, inst = current(p), q = inst?.placements[d.i], r = q && rectOf(p.library, q);
    const blocked = !!inst && !!r && inst.placements.some((o, j) => { const t = j !== d.i && rectOf(p.library, o); return !!t && overlaps(r, t); });
    if (blocked) withCase((c) => { const m = c.placements[d.i]; if (m) Object.assign(m, d.from); setNote("That spot is taken: the bin went back."); });
    else render();
  };
  // T264 (A74): rename the case in place, like the project name: the first click selects the whole name, Enter or leaving
  // the box saves, Esc gives back the name it had, an emptied box gets the old name back.
  function sizeCaseBox(b: HTMLInputElement) { b.size = Math.max(5, Math.min(28, b.value.length + 1)); }
  el.addEventListener("input", (e) => { const b = e.target as HTMLInputElement; if (b.id === "case-name") sizeCaseBox(b); });
  const caseBox = () => el.querySelector<HTMLInputElement>("#case-name");
  const commitCaseName = (box: HTMLInputElement) => {
    const id = box.dataset.for, p = store.project, c = p.cases.find((x) => x.id === id);
    if (!c) return;
    const was = caseLabel(p, c), next = box.value.trim().slice(0, CASE_NAME_MAX) || was;
    if (next !== was) store.update((pr) => {
      const t = pr.cases.find((x) => x.id === id);
      if (!t) return;
      if (next === defaultCaseLabel(pr, t)) delete t.name; else t.name = next;
    });
    box.value = caseLabel(store.project, store.project.cases.find((x) => x.id === id) ?? c);
    sizeCaseBox(box);
  };
  el.addEventListener("mousedown", (e) => {
    const b = (e.target as Element).closest<HTMLInputElement>("#case-name");
    if (!b || e.button !== 0 || document.activeElement === b) return;
    e.preventDefault();
    b.focus();
  });
  el.addEventListener("focusin", (e) => {
    const b = e.target as HTMLInputElement;
    if (b.id !== "case-name") return;
    b.select();
    b.dataset.was = b.value;
  });
  el.addEventListener("focusout", (e) => { const b = e.target as HTMLInputElement; if (b.id === "case-name") commitCaseName(b); });
  el.addEventListener("keydown", (e) => {
    const b = e.target as HTMLInputElement;
    if (b.id !== "case-name") return;
    e.stopPropagation();
    if ((e.key !== "Enter" && e.key !== "Escape") || e.isComposing) return;
    e.preventDefault();
    if (e.key === "Escape") b.value = b.dataset.was ?? b.value;
    b.blur();
  });
  addEventListener("pagehide", () => { const b = caseBox(); if (b && el.isConnected) { commitCaseName(b); store.flush(); } });
  svg.addEventListener("pointerup", end);
  svg.addEventListener("pointercancel", end);

  svg.addEventListener("keydown", (ev) => {
    if (rz) { if (ev.key === "Escape") { ev.preventDefault(); endRz(false); } return; }
    if (selected === null) return;
    const k = moveStep(); // PL-01: one node pitch
    const step: Record<string, [number, number]> = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, k], ArrowDown: [0, -k] };
    if (step[ev.key]) {
      ev.preventDefault();
      const [dx, dy] = step[ev.key]!;
      withCase((c, p) => {
        const pl: Placement | undefined = c.placements[selected!], s = pl && specOf(p.library, pl);
        if (!pl || !s) return;
        const x = pl.x + dx, y = pl.y + dy, f = footprint(s, pl.rot);
        // Refused at a wall or off the nodes; an old off-node bin may step back onto them.
        if (inside({ x, y, ...f }, c.kind) && landsOk(c.kind, s, pl.rot, x, y)) { pl.x = x; pl.y = y; }
        else { const n = nearestLandingTurned(c.kind, s, pl.rot, x, y); if (n && !landsOk(c.kind, s, pl.rot, pl.x, pl.y)) Object.assign(pl, n); }
      });
    } else if (ev.key === "r" || ev.key === "R") rotate();
    else if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); remove(); }
  });

  // The detail level follows the drawn size: redraw when the width changes the px per mm (window resize, a tab shown).
  const ro = new ResizeObserver(() => {
    const inst = current(store.project);
    if (!inst || !svg.isConnected) return;
    const ppm = measurePpm(caseGeom(inst.kind).W);
    if (Math.abs(ppm - drawnPpm) > 0.02 * drawnPpm || lodFor(ppm) !== svg.dataset.lod) render();
  });
  ro.observe(svg);

  const drawnFor = store.id;
  const unsub = store.subscribe(() => {
    if (!el.isConnected || !svg.isConnected) { ro.disconnect(); return unsub(); }
    // A60: a save in another tab doesn't wipe a bin name being typed; the panel catches up when the name is committed.
    const i = document.activeElement;
    if (i instanceof HTMLInputElement && i.id === "sel-name" && i.value !== i.defaultValue && store.id === drawnFor) return void (skipped = true);
    skipped = false;
    render();
  });
  render();
}
