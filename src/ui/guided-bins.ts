// GU-05: guided step 3, Bins. Chips of the placed bins grouped by case (done = green check, the copy
// being edited = blue), a top view of the current bin and a mini plan of where it sits, the common controls
// (dividers, label edge and text, height), "More in the Workshop" for the rest, a notice when the
// bin is used in more than one case, and "Save and next bin" with a save dialog: a new version
// (copies updated) or a separate bin.
import { CASES, CELL_MM } from "../model/cases.ts";
import { heightMm, zoneRatios, type BinSpec, type Edge } from "../model/bin.ts";
import { caseLabel, placedSpec, rectOf, specOf } from "../model/layout.ts";
import { addBin, addVersion, copyName, latest, specChanges, updatePlacements } from "../model/library.ts";
import type { LibraryBin, Project } from "../model/project.ts";
import { newId, store } from "../state.ts";
import { EDGE_LABEL } from "../model/bin.ts";
import { binSvg, binTint } from "./bin-draw.ts";
import { caseGeom, caseLayersSvg } from "./case-draw.ts";
import { openInWorkshop } from "./workshop.ts";
import { GUIDED_HASH, setStepTail } from "./guided.ts";
import { rotatedNote } from "./edge-picker.ts";

const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
/** L-15: the label edge is one segment, Hinge · Handle · Left · Right. */
const EDGES: Edge[] = ["back", "front", "left", "right"];
/** The mini plan of the case, in px wide (its CSS max-width). */
const MINI_PX = 180;

let current: string | null = null; // library bin id
let currentCase: string | null = null; // the case whose copy is being edited (K-14: one chip is lit, not every copy)
const done = new Set<string>();
let draft: BinSpec | null = null;
// L-15: the footer's Next drives the open bin's save. Set on each render.
let lastBin = false; // the open bin is the last one: the footer says "Next: export"
let pendingSave = false; // the open bin has changes to save
let exportAfter = false; // save, then go on to export
let saveNext: (() => void) | null = null;
let rendering = false; // replacing innerHTML blurs a focused field, whose change must not re-enter

/** Bin ids placed in each case, in case order, each case listing a bin once. */
function groups(p: Project) {
  return p.cases.map((c) => ({ c, ids: [...new Set(c.placements.flatMap((q) => (q.binId ? [q.binId] : [])))].filter((id) => p.library.some((b) => b.id === id)) }));
}

/** Step 3's Height choice: H63/H95, or Custom mm (15 to 150, as the Workshop; it starts at the current height in mm). */
function heightOf(sel: FormDataEntryValue | null, mm: FormDataEntryValue | null, cur: BinSpec["height"]): BinSpec["height"] {
  if (sel === "H63" || sel === "H95") return sel;
  if (sel !== "custom") return cur;
  const v = mm === null ? (typeof cur === "number" ? cur : heightMm(cur)) : Number(mm);
  return Number.isFinite(v) && mm !== "" ? Math.min(150, Math.max(15, v)) : typeof cur === "number" ? cur : heightMm(cur);
}

/** The footer's Next label on step 3 (L-15): "Save and next bin", or "Next: export" on the last bin. */
export const binsNextLabel = () => (lastBin ? "Next: export" : "Save and next bin");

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
  const p = store.project, gs = groups(p);
  const all = [...new Set(gs.flatMap((g) => g.ids))];
  if (!all.length) {
    setStepTail(el, null);
    el.innerHTML = `<section class="step-bins"><h2>Bins</h2><p class="muted">No bins placed yet. Go back to Layout and place some, then shape them here.</p></section>`;
    return;
  }
  if (!current || !all.includes(current)) { current = all.find((id) => !done.has(id)) ?? all[0]!; draft = null; }
  const bin = p.library.find((b) => b.id === current)!;
  setStepTail(el, `bin ${all.indexOf(bin.id) + 1} of ${all.length}`);
  const base = latest(bin);
  if (!draft) draft = { ...base.spec };
  const spec = draft;
  const usedIn = gs.filter((g) => g.ids.includes(bin.id)).map((g) => g.c);
  const inst = usedIn.find((c) => c.id === currentCase) ?? usedIn[0]!;
  currentCase = inst.id;
  const chips = gs.filter((g) => g.ids.length).map((g) => `<div class="bin-group"><h3>${esc(caseLabel(p, g.c))} · ${g.ids.length}</h3><div class="chips">${g.ids.map((id) => {
    const b = p.library.find((x) => x.id === id)!;
    const here = id === current && g.c.id === inst.id;
    const st = here ? "current" : done.has(id) ? "done" : "";
    return `<button type="button" class="chip bin-chip ${st}" data-bin="${id}" data-case="${g.c.id}"${here ? ' aria-current="true"' : ""}>${done.has(id) ? "✓ " : ""}${esc(b.name)}</button>`;
  }).join("")}</div></div>`).join("");

  // Top view of the bin, about 1.2 px per mm, and a mini plan of its first case.
  const fx = spec.footprintX * CELL_MM, fy = spec.footprintY * CELL_MM, ppm = 1.2;
  const top = `<svg class="bin-top" viewBox="-4 -4 ${fx + 8} ${fy + 8}" role="img" aria-label="Top view of ${esc(bin.name)}">${binSvg(spec, { x: 0, y: 0, w: fx, h: fy }, 0, { name: spec.labelText || bin.name, pxPerMm: ppm, tint: binTint(bin), id: "gb" })}</svg>`;
  const { W, H, gx, gy } = caseGeom(inst.kind), cy = CASES[inst.kind].cellsY;
  // L-15: the case drawn like the plan (case layers and every bin with its lines, at this mini's scale).
  // Every other bin is gray; this bin is in its own tint with a thin accent outline. The case is gray too.
  const mini = MINI_PX / W;
  const bins = inst.placements.map((q, i) => {
    const r = rectOf(p.library, q), s = specOf(p.library, q);
    if (!r || !s) return "";
    const here = q.binId === bin.id;
    const rect = { x: r.x * CELL_MM, y: (cy - r.y - r.h) * CELL_MM, w: r.w * CELL_MM, h: r.h * CELL_MM };
    const drawn = binSvg(placedSpec(inst.kind, s, q.rot), rect, q.rot, { name: "", pxPerMm: mini, tint: here ? binTint(bin) : "gray", id: `gw${i}`, lines: true });
    const outline = here ? `<rect class="gb-here" x="${rect.x + 1}" y="${rect.y + 1}" width="${rect.w - 2}" height="${rect.h - 2}" rx="4"/>` : "";
    return drawn + outline;
  }).join("");
  const plan = `<svg class="mini-plan" viewBox="0 0 ${W} ${H}" role="img" aria-label="Where ${esc(bin.name)} sits in ${esc(caseLabel(p, inst))}"><g class="gb-case-gray">${caseLayersSvg(inst.kind, mini)}</g><g class="bins" transform="translate(${gx} ${gy})">${bins}</g></svg>`;

  const zones = (z: string) => zoneRatios(z).values.length; // N-01: "1:2" is two spaces
  const changes = specChanges(base.spec, spec);
  el.innerHTML = `<section class="step-bins">
    <div class="gb-left">
      <h2>Shape your bins</h2>
      <div class="bin-groups">${chips}</div>
    </div>
    <div class="bin-edit">
      <div class="gb-view">
        <figure class="gb-bin"><figcaption><b>${esc(bin.name)}</b> <span class="chip ver">v${base.n}</span> <span class="chip">${spec.footprintX} × ${spec.footprintY} · ${typeof spec.height === "number" ? `${spec.height} mm` : spec.height}</span></figcaption><div class="gb-card">${top}</div></figure>
        <figure class="gb-where"><figcaption>Where it sits · ${esc(caseLabel(p, inst))}</figcaption>${plan}</figure>
      </div>
      <div class="gb-side">
      <form id="gb-form" class="gb-form">
        <fieldset><legend>Dividers</legend>
          <label>Across <input name="zx" type="number" min="1" max="8" value="${zones(spec.zonesX)}"></label>
          <label>Front to back <input name="zy" type="number" min="1" max="8" value="${zones(spec.zonesY)}"></label></fieldset>
        <fieldset><legend>Label</legend>
          <label class="check switch"><input name="label" type="checkbox"${spec.label ? " checked" : ""}> Label shelf</label>
          <div class="seg gb-edge" role="radiogroup" aria-label="Label edge"${spec.label ? "" : " hidden"}>${EDGES.map((e) => `<label><input type="radio" name="edge" value="${e}"${spec.labelEdge === e ? " checked" : ""}><span>${EDGE_LABEL[e].replace(/^./, (c) => c.toUpperCase())}</span></label>`).join("")}</div>
          ${spec.label && rotatedNote(p, bin.id, spec) ? `<p class="ep-rotated" role="note"><b>Rotated to fit.</b> ${rotatedNote(p, bin.id, spec)} The label edge is your choice, separate from the rotation.</p>` : ""}
          <label${spec.label ? "" : " hidden"}>Text <input name="text" value="${esc(spec.labelText)}" placeholder="${esc(bin.name)}"></label></fieldset>
        <fieldset><legend>Height</legend>
          <div class="seg" role="radiogroup" aria-label="Height">${(["H63", "H95", "custom"] as const).map((h) => `<label><input type="radio" name="h" value="${h}"${(typeof spec.height === "number" ? "custom" : spec.height) === h ? " checked" : ""}><span>${h === "custom" ? "Custom mm" : h}</span></label>`).join("")}</div>
          ${typeof spec.height === "number" ? `<label>Custom height (mm) <input name="hmm" type="number" min="15" max="150" step="0.5" value="${spec.height}"></label>` : ""}</fieldset>
      </form>
        <p class="gb-more"><button type="button" class="ghost" id="gb-more">More in the Workshop</button> <span class="muted">scoops, stacking lip, card holders</span></p>
        ${usedIn.length > 1 ? `<p class="notice" id="gb-multi">${esc(bin.name)} is used in ${usedIn.length} cases (${usedIn.map((c) => esc(caseLabel(p, c))).join(", ")}). A new version updates every copy.</p>` : ""}
        <div class="gb-actions"><p class="gb-status muted" id="gb-status">${changes.length ? `Changed from v${base.n}: ${esc(changes.join(", "))}` : `No changes from v${base.n}.`}</p></div>
      </div>
    </div>
    <dialog id="gb-save" aria-labelledby="gb-save-t"><form method="dialog">
      <h3 id="gb-save-t">Save ${esc(bin.name)}</h3>
      <ul>${changes.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      <label class="check"><input type="radio" name="mode" value="version" checked> A new version, v${base.n + 1} (updates every placed copy)</label>
      <label class="check"><input type="radio" name="mode" value="new"> A separate bin, "${esc(copyName(bin.name, p.library.map((b) => b.name)))}" (only this case's copies)</label>
      <label>Version note <input name="note" id="gb-note"></label>
      <menu><button value="cancel" class="ghost">Cancel</button> <button value="save" class="primary" id="gb-go">Save</button></menu>
    </form></dialog>
  </section>`;

  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const form = $<HTMLFormElement>("#gb-form");
  form.addEventListener("change", (ev) => {
    if (rendering) return;
    const f = new FormData(form), n = (k: string) => Math.max(1, Math.min(8, Math.round(Number(f.get(k)) || 1)));
    // N-01: write a zone only when its own control changed, so an uneven `1,2` survives a label edit.
    const changed = (ev.target as HTMLInputElement | null)?.name;
    draft = {
      ...spec,
      zonesX: changed === "zx" ? Array(n("zx")).fill("1").join(",") : spec.zonesX,
      zonesY: changed === "zy" ? Array(n("zy")).fill("1").join(",") : spec.zonesY,
      label: f.has("label"), labelEdge: (f.get("edge") as Edge | null) ?? spec.labelEdge, labelText: String(f.get("text") ?? spec.labelText),
      height: heightOf(f.get("h"), f.get("hmm"), spec.height),
    };
    mountBinsStep(el);
  });
  el.querySelector(".bin-groups")!.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("[data-bin]");
    if (!b || (b.dataset.bin === current && b.dataset.case === currentCase)) return;
    if (b.dataset.bin !== current) draft = null; // another copy of the same bin keeps the edits
    current = b.dataset.bin!; currentCase = b.dataset.case!; mountBinsStep(el);
  });
  $("#gb-more").onclick = () => { openInWorkshop(bin.id); location.hash = "#workshop"; };
  const next = () => {
    done.add(bin.id);
    current = all.find((id) => !done.has(id)) ?? null; currentCase = null; draft = null;
    mountBinsStep(el);
  };
  const dlg = $<HTMLDialogElement>("#gb-save");
  // L-15: the footer's Next (#guided-next) runs this through binsAdvance().
  lastBin = all.indexOf(bin.id) === all.length - 1;
  pendingSave = changes.length > 0;
  saveNext = () => (changes.length ? dlg.showModal() : next());
  const footerNext = document.querySelector<HTMLButtonElement>("#guided-next");
  if (footerNext) footerNext.textContent = binsNextLabel();
  dlg.addEventListener("close", () => {
    const toExport = exportAfter;
    exportAfter = false;
    if (dlg.returnValue !== "save") return;
    const mode = (dlg.querySelector<HTMLInputElement>('input[name="mode"]:checked')?.value ?? "version");
    const note = $<HTMLInputElement>("#gb-note").value.trim() || undefined;
    // Move on first: the store update may remount the step.
    done.add(bin.id); current = all.find((id) => !done.has(id)) ?? null; currentCase = null; draft = null;
    store.update((pr) => saveBin(pr, bin, spec, mode as "version" | "new", note, inst.id));
    if (toExport) { location.hash = `${GUIDED_HASH}/export`; return; }
    if (el.isConnected) mountBinsStep(el);
  });
}

/** "version": v(n+1) and every copy moved to it. "new": a separate bin, and the copies in `caseId` moved to it. */
function saveBin(p: Project, bin: LibraryBin, spec: BinSpec, mode: "version" | "new", note: string | undefined, caseId: string) {
  if (mode === "version") {
    const n = addVersion(p, bin.id, spec, note);
    updatePlacements(p, bin.id, n);
    return;
  }
  const nb = addBin(p, newId("bin"), copyName(bin.name, p.library.map((b) => b.name)), spec, note);
  if (bin.tint) nb.tint = bin.tint;
  const c = p.cases.find((x) => x.id === caseId);
  for (const q of c?.placements ?? []) if (q.binId === bin.id) { q.binId = nb.id; q.version = 1; }
}

