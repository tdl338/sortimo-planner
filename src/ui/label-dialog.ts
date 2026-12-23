// The "Add label" dialog (A62, T229): one native <dialog> for every label on a bin: the three edge styles and the two holders.
// It keeps its own draft and writes nothing until the main button; Cancel and Esc change nothing. Every "does it fit" answer
// comes from model/label-draft.ts, which reads the generator's answers (T218: PLAN, and PROBE for free faces); nothing
// here decides fit. A place whose answer is still out shows "checking" and the dialog repaints when it lands.
import { setHtml } from "./set-html.ts";
import { EDGE_LABEL, withDefaults, type BinSpec, type Edge } from "../model/bin.ts";
import { applyDraft, edgeFit, faceKind, holderFit, isEdgeKind, placeName, verdict, type Draft, type Editing, type LabelKind } from "../model/label-draft.ts";
import { FACES, faceKey, planOf, type Face } from "../model/label-picker.ts";
import { answers, onPlan } from "../render/plan-client.ts";

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const SIDES: readonly Edge[] = ["back", "front", "left", "right"];
const KINDS: { kind: LabelKind; name: string; pic: string }[] = [
  { kind: "shelf", name: "Edge label: shelf", pic: "edge-shelf" },
  { kind: "slot", name: "Edge label: horizontal slot", pic: "edge-slot" },
  { kind: "vslot", name: "Edge label: vertical slot", pic: "edge-vslot" },
  { kind: "divider", name: "Divider holder", pic: "holder-divider" },
  { kind: "wall", name: "Outer-wall holder", pic: "holder-wall" },
];

export interface DialogIo {
  /** The open bin, read each time the dialog opens. */
  spec: () => BinSpec;
  /** The dialog's result: the whole bin with the label applied (the host writes its fields and runs its read()). */
  apply: (next: BinSpec) => void;
}
export interface Preset { kind?: LabelKind; side?: Edge; at?: { i: number; j: number; f: Face }; edit?: Editing }

let dlg: HTMLDialogElement | null = null;
let unwatch: (() => void) | null = null;

/** Open the dialog. `opener` gets the focus back on close. */
export function openLabelDialog(io: DialogIo, preset: Preset = {}, opener?: Element | null): void {
  const spec = withDefaults(io.spec());
  const ask = (kind: LabelKind, side?: Edge, at?: Draft["at"]): Draft => ({ kind, side, at, text: isEdgeKind(kind) ? spec.labelText : "", fields: fieldsOf(spec) }); // the label keeps its text when it moves (A62 s3, s6)
  let editing: Editing = preset.edit ?? null, d: Draft = start();

  function start(): Draft {
    const p = preset, plan = planOf(spec);
    if (editing && "entry" in editing) {
      const [i, j, f] = editing.entry.split(",") as [string, string, Face], at = { i: Number(i), j: Number(j), f };
      return { kind: faceKind(spec, at), at, text: spec.holderTexts.find(([k]) => k === editing!["entry" as never])?.[1] ?? "", fields: fieldsOf(spec) };
    }
    if (editing) return { kind: spec.labelStyle, side: spec.labelEdge, text: spec.labelText, fields: fieldsOf(spec) };
    if (p.at) return ask(faceKind(spec, p.at), undefined, p.at);
    if (p.side) return ask(p.kind && isEdgeKind(p.kind) ? p.kind : spec.labelStyle, p.side);
    if (p.kind) return ask(p.kind);
    const first = KINDS.find((k) => tileOk(k.kind).ok)?.kind ?? "shelf";
    void plan; return ask(first);
  }
  /** A kind is open when some place of it fits (edge: a side; holder: a free face). */
  function tileOk(kind: LabelKind): { ok: boolean; why: string } {
    // While an answer is out the tile stays open: it is only closed on the generator's word.
    if (isEdgeKind(kind)) { const bad = SIDES.map((e) => edgeFit(spec, kind, e, answers)); return bad.some((b) => b.ok || b.checking) ? { ok: true, why: "" } : { ok: false, why: bad[0]!.reason }; }
    const plan = planOf(spec);
    if (kind === "divider" && plan.nx * plan.ny === 1) return { ok: false, why: "No dividers yet" };
    const held = heldKeys();
    const any = plan.cells.some((c) => FACES.some((f) => faceKind(spec, { i: c.i, j: c.j, f }) === kind && !held.has(faceKey(c.i, c.j, f)) && ((r) => r.ok || !!r.checking)(holderFit(spec, { i: c.i, j: c.j, f }, editing, answers))));
    return any ? { ok: true, why: "" } : { ok: false, why: "No place fits" };
  }
  function heldKeys() { return new Set(spec.dividerLabels.split(";").map((e) => e.replace(/\s+/g, "")).filter(Boolean).filter((e) => !(editing && "entry" in editing && editing.entry === e))); }

  const el = dlg ?? (dlg = document.body.appendChild(Object.assign(document.createElement("dialog"), { id: "label-dialog", className: "upd label-dialog" })));
  el.innerHTML = `<form method="dialog" id="ld-form" novalidate>
    <h3 id="ld-title"></h3>
    <div class="ld-body"><div class="ld-types" role="radiogroup" aria-label="Label type" data-part="tiles"></div>
      <div class="ld-place"><svg class="ld-plan" role="group" aria-label="Where it goes" data-part="plan"></svg><p class="ld-why" role="status" data-part="why"></p></div></div>
    <div class="ld-fields" data-part="fields"></div>
    <ul class="ld-notes" role="status" data-part="notes"></ul>
    <div class="ld-foot"><button type="button" id="ld-remove" class="ghost" hidden>Remove</button><span class="ld-gap"></span>
      <button type="button" id="ld-cancel">Cancel</button><button type="button" id="ld-go" class="primary"></button></div></form>`;
  const part = (n: string) => el.querySelector<HTMLElement>(`[data-part="${n}"]`)!;
  const go = el.querySelector<HTMLButtonElement>("#ld-go")!, rm = el.querySelector<HTMLButtonElement>("#ld-remove")!;
  let chosen = false; // a place was chosen (Add starts with none)

  function placeable(): boolean { return isEdgeKind(d.kind) ? d.side !== undefined : d.at !== undefined; }
  function paint() {
    const v = verdict(spec, d, editing, answers), plan = planOf(spec);
    el.querySelector("#ld-title")!.textContent = editing ? "Edit label" : "Add label";
    go.textContent = editing ? "Save" : isEdgeKind(d.kind) && spec.label ? "Change label" : "Add label"; rm.hidden = !editing;
    setHtml(part("tiles"), KINDS.map(({ kind, name, pic }) => {
      const t = tileOk(kind), locked = false; // Q78: Edit may change the type
      const off = !t.ok && d.kind !== kind;
      return `<button type="button" class="ld-tile${d.kind === kind ? " on" : ""}" role="radio" aria-checked="${d.kind === kind}" data-kind="${kind}"${off ? " disabled" : ""}>
        <img src="${import.meta.env.BASE_URL}label-types/${pic}.svg" alt="" width="64" height="40"><span><b>${name}</b>${locked ? "<small>Remove it and add the other kind</small>" : t.ok ? "" : `<small>${esc(t.why)}</small>`}</span></button>`;
    }).join(""));
    // the place drawing: only the chosen kind's places are targets
    const P = 16, W = plan.w + 2 * P, H = plan.h + 2 * P, held = heldKeys();
    const strip = (x: number, y: number, w: number, h: number, cls: string, attrs: string, label: string, title: string) =>
      `<g class="ld-spot ${cls}" role="button" tabindex="0" aria-label="${esc(label)}" ${attrs}><title>${esc(title)}</title><rect x="${x}" y="${-y - h}" width="${w}" height="${h}" rx="1.5"/></g>`;
    let out = `<rect class="ld-box" x="${-plan.w / 2}" y="${-plan.h / 2}" width="${plan.w}" height="${plan.h}"/>` + plan.dividers.map((q) => `<rect class="ld-div" x="${q.x0}" y="${-q.y1}" width="${q.x1 - q.x0}" height="${q.y1 - q.y0}"/>`).join("");
    if (isEdgeKind(d.kind)) {
      for (const e of SIDES) {
        const f = edgeFit(spec, d.kind, e, answers), on = d.side === e, vert = e === "left" || e === "right";
        const [x, y, w, h] = e === "back" ? [-plan.w / 2, plan.h / 2 + 2, plan.w, P - 4] : e === "front" ? [-plan.w / 2, -plan.h / 2 - P + 2, plan.w, P - 4] : e === "left" ? [-plan.w / 2 - P + 2, -plan.h / 2, P - 4, plan.h] : [plan.w / 2 + 2, -plan.h / 2, P - 4, plan.h];
        out += strip(x, y, w, h, `${f.ok ? "free" : f.checking ? "checking" : "bad"}${on ? " chosen" : ""}`, `data-side="${e}"`, `${EDGE_LABEL[e]} side${f.ok ? "" : ": " + f.reason}`, f.ok ? `${EDGE_LABEL[e]} side` : f.reason);
        void vert;
      }
    } else {
      for (const c of plan.cells) for (const f of FACES) {
        const at = { i: c.i, j: c.j, f }, k = faceKey(c.i, c.j, f);
        if (faceKind(spec, at) !== d.kind) continue;
        const T = 5, inset = 2, x0 = c.x0 + inset, x1 = c.x1 - inset, y0 = c.y0 + inset, y1 = c.y1 - inset;
        const [x, y, w, h] = f === "left" ? [c.x0, y0, T, y1 - y0] : f === "right" ? [c.x1 - T, y0, T, y1 - y0] : f === "front" ? [x0, c.y0, x1 - x0, T] : [x0, c.y1 - T, x1 - x0, T];
        const isHeld = held.has(k), fit = holderFit(spec, at, editing, answers), on = d.at && faceKey(d.at.i, d.at.j, d.at.f) === k;
        out += strip(x, y, w, h, `${isHeld ? "held" : fit.ok ? "free" : fit.checking ? "checking" : "bad"}${on ? " chosen" : ""}`, `data-face="${k}"`, `${placeName(spec, at)}${isHeld ? ", has a holder" : fit.ok ? "" : ": " + fit.reason}`, isHeld ? "Has a holder: click to edit it" : fit.ok ? placeName(spec, at) : fit.reason);
      }
    }
    const svg = part("plan"); svg.setAttribute("viewBox", `${-W / 2} ${-H / 2} ${W} ${H}`); setHtml(svg, out);
    part("why").textContent = !placeable() || (!chosen && !editing) ? "Choose a place on the drawing." : v.ok ? "" : v.reason;
    setHtml(part("notes"), (placeable() ? v.notes : []).map((n) => `<li>${esc(n)}</li>`).join(""));
    go.disabled = !(placeable() && (chosen || !!editing) && v.ok);
  }
  function paintFields() {
    const f = d.fields!, edge = isEdgeKind(d.kind), num = (n: string, label: string, val: number, a: string) => `<label>${label}<input data-f="${n}" type="number" ${a} value="${val}"></label>`;
    const facing = (["auto", ...(d.side ? [d.side, ({ back: "front", front: "back", left: "right", right: "left" } as const)[d.side]] : [])] as string[]).map((o) => `<option value="${o}"${f.labelTextFacing === o ? " selected" : ""}>${o === "auto" ? "Auto" : EDGE_LABEL[o as Edge]}</option>`).join("");
    setHtml(part("fields"), (edge
      ? `<label>Label text<input data-f="text" maxlength="40" value="${esc(d.text)}" placeholder="${d.kind === "shelf" ? "Nothing printed" : esc(spec.cardText || "Label")}"></label>`
      : `<label>Holder text<input data-f="text" maxlength="30" value="${esc(d.text)}" placeholder="${esc(spec.cardText || "Label")}"></label>`)
      + (d.kind === "shelf" ? num("textSize", "Text size", f.textSize!, `min="3" max="15" step="0.5"`) + `<label>Text faces<select data-f="labelTextFacing">${facing}</select></label>` : "")
      + (edge ? num("labelHeight", "Label height (mm)", f.labelHeight!, `min="7" max="15"`) : "")
      + (d.kind !== "shelf" ? num("cardDepth", "Card depth (mm)", f.cardDepth!, `min="6" max="10" step="0.5"`) + num("cardThickness", "Card thickness (mm)", f.cardThickness!, `min="0.3" max="1" step="0.1"`) + `<small class="muted">Used by every card on this bin.</small>` : ""));
  }
  function repaint() { paint(); paintFields(); }

  el.onclick = (ev) => {
    const t = ev.target as Element, tile = t.closest<HTMLElement>("[data-kind]"), spot = t.closest<SVGElement>(".ld-spot");
    if (tile && !(tile as HTMLButtonElement).disabled) { const kind = tile.dataset.kind as LabelKind; d = { ...d, kind, side: isEdgeKind(kind) ? d.side : undefined, at: isEdgeKind(kind) ? undefined : d.at && faceKind(spec, d.at) === kind ? d.at : undefined }; if (!placeable()) chosen = false; repaint(); }
    else if (spot) {
      if (spot.dataset.side) { d = { ...d, side: spot.dataset.side as Edge }; chosen = true; }
      else if (spot.dataset.face) {
        const key = spot.dataset.face, [i, j, f] = key.split(",") as [string, string, Face];
        if (spot.classList.contains("held")) { editing = { entry: key }; d = start(); chosen = true; }
        else { d = { ...d, at: { i: Number(i), j: Number(j), f } }; chosen = true; }
      }
      repaint();
    } else if (t.id === "ld-cancel") el.close();
    else if (t.id === "ld-remove") { io.apply(removed()); el.close(); }
    else if (t.id === "ld-go" && !go.disabled) { io.apply(applyDraft(spec, d, editing)); el.close(); }
  };
  el.onkeydown = (ev) => { if ((ev.key === "Enter" || ev.key === " ") && (ev.target as Element).closest?.(".ld-spot")) { ev.preventDefault(); (ev.target as SVGElement).dispatchEvent(new MouseEvent("click", { bubbles: true })); } };
  el.oninput = (ev) => {
    const i = ev.target as HTMLInputElement, n = i.dataset.f;
    if (n === "text") d = { ...d, text: i.value };
    else if (n) { const v = i.tagName === "SELECT" ? i.value : Number(i.value); d = { ...d, fields: { ...d.fields, [n]: v } }; paint(); }
  };
  el.onclose = () => { unwatch?.(); unwatch = null; (opener as HTMLElement | null)?.focus?.(); };
  // A landed answer repaints the tiles and the drawing; keyboard focus stays on the same tile or place.
  unwatch?.(); unwatch = onPlan(() => {
    if (!el.open) return;
    const a = document.activeElement as HTMLElement | SVGElement | null, sel = a && el.contains(a) ? (["face", "side", "kind"] as const).map((k) => a.dataset[k] ? `[data-${k}="${a.dataset[k]}"]` : "").find(Boolean) : "";
    paint();
    if (sel) el.querySelector<HTMLElement>(sel)?.focus();
  });
  function removed(): BinSpec {
    if (editing && "entry" in editing) { const e = editing.entry; return { ...spec, dividerLabels: spec.dividerLabels.split(";").map((x) => x.trim()).filter((x) => x && x.replace(/\s+/g, "") !== e).join("; "), holderTexts: spec.holderTexts.filter(([k]) => k !== e) }; }
    return { ...spec, label: false };
  }
  chosen = !!(preset.at || preset.side || editing);
  repaint();
  el.showModal();
}

function fieldsOf(s: BinSpec): NonNullable<Draft["fields"]> {
  return { labelHeight: s.labelHeight, cardDepth: s.cardDepth, cardThickness: s.cardThickness, labelTextFacing: s.labelTextFacing, textSize: s.textSize };
}
