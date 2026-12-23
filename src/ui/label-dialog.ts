// The "Add label" dialog (A65, T248; a delta on A62/T229): one native <dialog> for every label on a bin: four kinds on a
// whole outer side or on one compartment face. It keeps its own draft and writes nothing until the main button; Cancel and
// Esc change nothing. Every "does it fit" answer is the generator's (PLAN and its label probes, through ui/label-ui.ts and
// model/label-draft.ts); a place whose answer is still out shows "checking" and the dialog repaints when it lands.
import { setHtml, setText } from "./set-html.ts";
import { EDGE_LABEL, withDefaults, type BinSpec, type Edge } from "../model/bin.ts";
import { applyLabel, labelVerdict, removeLabel } from "../model/label-draft.ts";
import { listLabels, placeKey } from "../model/labels.ts";
import { planOf } from "../model/label-picker.ts";
import type { LabelKind } from "../model/plan.ts";
import { answers, onPlan } from "../render/plan-client.ts";
import { uiWords } from "./label-picker.ts";
import { barHtml, entryAt, esc, facePlaces, isOuterFace, isSide, KINDS, onBin, occupied, pictureOf, placeLabel, placeOfKey,
  placeStates, shortWhy, SIDES, type Place, type PlaceState, type Shared } from "./label-ui.ts";

export interface DialogIo {
  /** The open bin, read each time the dialog opens. */
  spec: () => BinSpec;
  /** The dialog's result: the whole bin with the label applied (the host takes it as its bin and runs its read()). */
  apply: (next: BinSpec) => void;
}
/** A click on the drawing names a place; a row's Edit (or a taken place) names a label of the list. */
export interface Preset { place?: Place; edit?: number }

/** The kinds tried first at a place (A65 s3): a side starts on Shelf, a face on Vertical slot. */
const SIDE_ORDER: readonly LabelKind[] = ["shelf", "slot", "vslot", "cullenect"];
const FACE_ORDER: readonly LabelKind[] = ["vslot", "cullenect", "shelf", "slot"];
const WIDTHS = [36, 78, 120, 162];
const OPPOSITE = { back: "front", front: "back", left: "right", right: "left" } as const;
const keyOf = (p: Place) => placeKey(entryAt(p, "shelf"));

let dlg: HTMLDialogElement | null = null;
let unwatch: (() => void) | null = null;
let focusing: AbortController | null = null;

/** Open the dialog. `opener` gets the focus back on close. */
export function openLabelDialog(io: DialogIo, preset: Preset = {}, opener?: Element | null): void {
  const spec = withDefaults(io.spec());
  const plan = () => answers.plan(spec)?.plan;
  const list = () => listLabels(spec, plan());

  let editing: number | null = null;
  let kind: LabelKind = "shelf", place: Place | undefined, text = "", fields: Shared = {};
  let kindSet = false; // the person (or Edit) chose the kind: an answer landing no longer re-picks it
  let pendingEdit: number | null = preset.edit ?? null; // an old bin's list is not known until its plan is in
  let looked: Place | undefined; // hovered or focused: its reason shows under the drawing
  let fieldsFor = "";

  function edit(n: number) {
    const e = list()?.[n];
    if (!e) return false;
    editing = n; kind = e.kind; text = e.text ?? ""; place = { col: e.col, row: e.row, face: e.face }; kindSet = true; pendingEdit = null;
    return true;
  }
  if (preset.place) place = preset.place;
  if (pendingEdit !== null) edit(pendingEdit);

  const el = dlg ?? (dlg = document.body.appendChild(Object.assign(document.createElement("dialog"), { id: "label-dialog", className: "upd label-dialog" })));
  el.innerHTML = `<form method="dialog" id="ld-form" novalidate>
    <h3 id="ld-title"></h3>
    <div class="ld-body"><div class="ld-types" role="radiogroup" aria-label="Label type" data-part="tiles"></div>
      <div class="ld-place"><div class="lb-stage" role="group" aria-label="Where it goes" data-part="plan"></div>
        <p class="ld-where" data-part="where"></p><p class="ld-why" role="status" data-part="why"></p>
        <ul class="lb-legend" aria-label="Legend"><li class="free">Free</li><li class="chosen">Chosen</li><li class="held">Has a label</li><li class="bad">Refused</li></ul></div></div>
    <div class="ld-fields" data-part="fields"></div>
    <ul class="ld-notes" role="status" data-part="notes"></ul>
    <div class="ld-foot"><button type="button" id="ld-remove" class="ghost" hidden>Remove</button><span class="ld-gap"></span>
      <button type="button" id="ld-cancel">Cancel</button><button type="button" id="ld-go" class="primary"></button></div></form>`;
  const part = (n: string) => el.querySelector<HTMLElement>(`[data-part="${n}"]`)!;
  const go = el.querySelector<HTMLButtonElement>("#ld-go")!, rm = el.querySelector<HTMLButtonElement>("#ld-remove")!;

  const places = (): Place[] => [...SIDES.map((face) => ({ face })), ...facePlaces(spec)];
  const draft = () => ({ entry: entryAt(place!, kind, text), fields });

  /** Every place's state for every kind, from the probes without the edited label. */
  const states = () => placeStates(spec, list() ?? [], editing, fields, answers);
  type StateOf = ReturnType<typeof states>;
  const tile = (k: LabelKind, at: StateOf): { ok: boolean; why: string } => {
    const all = places().map((p) => at(p, k));
    if (all.some((s) => s.state === "free" || s.state === "checking")) return { ok: true, why: "" };
    const bad = all.filter((s) => s.state === "bad");
    // Refused everywhere only by the card depth: the dialog's fields are the fix (A65 s1).
    if (bad.some((s) => s.code === "card_depth")) return { ok: true, why: "" };
    return { ok: false, why: bad[0]?.reason ?? "Every place has a label" };
  };
  function pickKind(at: StateOf) {
    if (kindSet) return;
    const open = (s: PlaceState) => s.state === "free" || s.state === "checking";
    if (place) kind = (isSide(place) ? SIDE_ORDER : FACE_ORDER).find((k) => open(at(place!, k))) ?? (isSide(place) ? "shelf" : "vslot");
    else kind = KINDS.find((k) => places().some((p) => open(at(p, k.kind))))?.kind ?? "shelf";
  }

  /** The chosen place's verdict: its row in the PLAN of the draft bin; before a row, the place's own state. */
  function chosenFit(at: StateOf): { ok: boolean; checking: boolean; reason: string; code: string; notes: string[] } {
    const none = { ok: false, checking: false, reason: "", code: "", notes: [] as string[] };
    if (!place || !list()) return { ...none, checking: !list() };
    const taken = occupied(spec, list()!, place, editing);
    if (taken) return { ...none, reason: taken.reason || "A label is already on this side", code: taken.code };
    if (!onBin(spec, place)) return { ...none, reason: "No such compartment", code: "no_compartment" };
    const v = labelVerdict(spec, draft(), editing, answers);
    // The generator's own lines name entries as typed; the screen says it in words.
    const notes = v.notes.map((n) => (/lip ledge/.test(n) ? "The lip is cut over the card so it drops in." : uiWords(n)));
    if (v.checking) return { ...none, checking: true, notes };
    // A card on an outer wall under a stacking lip: the generator cuts the lip there without saying so.
    if (v.ok && kind === "vslot" && spec.stackingLip && !isSide(place) && isOuterFace(planOf(spec), place) && !notes.some((n) => n.startsWith("The lip is cut"))) notes.push("The lip is cut over the card so it drops in.");
    if (v.ok) return { ok: true, checking: false, reason: "", code: "", notes };
    const reason = v.code === "face_taken" ? v.reason : v.code ? shortWhy(v, place, kind) : uiWords(v.reason);
    return { ok: false, checking: false, code: v.code, notes, reason };
  }

  function drawPlan(at: StateOf, fit: ReturnType<typeof chosenFit>) {
    const p = planOf(spec), chosen = place ? keyOf(place) : "";
    const view = (place_: Place): PlaceState & { cls: string; said: string } => {
      const k = keyOf(place_), on = k === chosen;
      let s = at(place_, kind);
      if (on && !fit.checking && s.state !== "held") s = { ...s, state: fit.ok ? "free" : "bad", reason: fit.reason, code: fit.code };
      const said = s.state === "held" ? "Has a label: click to edit it" : s.state === "bad" ? s.reason : s.state === "checking" ? "Checking with the generator…" : "";
      return { ...s, cls: `ld-spot ${s.state}${on ? " chosen" : ""}`, said };
    };
    const aria = (q: Place, s: { said: string }) => esc(`${placeLabel(spec, q)}${s.said ? `: ${s.said}` : ""}`);
    const bars = SIDES.map((face) => { const q = { face }, s = view(q); return barHtml(face, s.cls, `aria-label="${aria(q, s)}" title="${aria(q, s)}" aria-pressed="${keyOf(q) === chosen}"`); }).join("");
    const T = Math.min(5, p.w / p.nx / 4, p.h / p.ny / 4), gap = 0.6;
    const strips = facePlaces(spec).map((q) => {
      const c = p.cells.find((x) => x.i === q.col && x.j === q.row)!, s = view(q), f = q.face;
      const [x, y, w, h] = f === "left" ? [c.x0, c.y0 + T + gap, T, c.y1 - c.y0 - 2 * (T + gap)] : f === "right" ? [c.x1 - T, c.y0 + T + gap, T, c.y1 - c.y0 - 2 * (T + gap)]
        : f === "front" ? [c.x0 + T + gap, c.y0, c.x1 - c.x0 - 2 * (T + gap), T] : [c.x0 + T + gap, c.y1 - T, c.x1 - c.x0 - 2 * (T + gap), T];
      const along = chosen === f && isOuterFace(p, q);
      return `<rect class="${s.cls}${along ? " along" : ""}" role="button" tabindex="0" data-face="${keyOf(q)}"${isOuterFace(p, q) ? ` data-wall="${f}"` : ""} x="${x}" y="${-y - h}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="1" aria-label="${aria(q, s)}" aria-pressed="${keyOf(q) === chosen}"><title>${aria(q, s)}</title></rect>`;
    }).join("");
    const box = `<rect class="ld-box" x="${-p.w / 2 - 1}" y="${-p.h / 2 - 1}" width="${p.w + 2}" height="${p.h + 2}" rx="2"/>`
      + p.dividers.map((q) => `<rect class="ld-div" x="${q.x0}" y="${-q.y1}" width="${q.x1 - q.x0}" height="${q.y1 - q.y0}"/>`).join("");
    const stage = part("plan");
    stage.style.setProperty("--ar", String((p.w + 4) / (p.h + 4)));
    setHtml(stage, `${bars}<svg class="ld-plan" viewBox="${-p.w / 2 - 2} ${-p.h / 2 - 2} ${p.w + 4} ${p.h + 4}">${box}${strips}</svg>`);
  }

  /** The two lines under the drawing: the place looked at (else chosen) with its reason, then each different reason once. */
  function drawWhy(at: StateOf, fit: ReturnType<typeof chosenFit>) {
    const p = looked ?? place;
    setText(part("where"), p ? placeLabel(spec, p) : "Choose a place on the drawing.");
    const chosen = !!p && !!place && keyOf(p) === keyOf(place);
    const own = !p ? "" : chosen ? (fit.checking ? "Checking with the generator…" : fit.reason) : at(p, kind).reason;
    const all = new Set(places().map((q) => at(q, kind)).filter((s) => s.state === "bad").map((s) => s.reason));
    all.delete(own);
    setText(part("why"), [own && `${own}.`, all.size ? `Hatched: ${[...all].join(". ")}.` : ""].filter(Boolean).join(" "));
  }

  const shared = <K extends keyof Shared>(k: K): BinSpec[K] => (k in fields ? fields[k] : spec[k]) as BinSpec[K];
  function paintFields() {
    const side = place && isSide(place) ? place.face : undefined;
    const key = `${kind},${side ?? ""},${editing}`;
    if (key === fieldsFor) return;
    fieldsFor = key;
    const who = (t: string) => `<small class="muted">${t}</small>`;
    const num = (n: keyof Shared, label: string, attrs: string, note: string) =>
      `<label>${label}<input data-f="${n}" type="number" ${attrs} value="${shared(n)}">${who(note)}</label>`;
    const textField = (label: string, max: number, placeholder: string) =>
      `<label>${label}<input data-f="text" maxlength="${max}" value="${esc(text)}" placeholder="${esc(placeholder)}"></label>`;
    let out = "";
    if (kind === "shelf") {
      out = textField("Shelf text", 40, "Nothing printed") + num("textSize", "Text size", `min="3" max="15" step="0.5"`, "Used by every shelf on this bin.");
      if (side) {
        const takes = ["auto", side, OPPOSITE[side]], cur = takes.includes(shared("labelTextFacing")) ? shared("labelTextFacing") : "auto";
        out += `<label>Text faces<select data-f="labelTextFacing">${takes.map((o) => `<option value="${o}"${o === cur ? " selected" : ""}>${o === "auto" ? "Auto" : EDGE_LABEL[o as Edge]}</option>`).join("")}</select>${who("Used by every whole-side shelf on this bin.")}</label>`;
      }
    } else if (kind !== "cullenect") out = textField("Card text", 30, spec.cardText || "Label");
    if (kind === "shelf" || kind === "slot") out += num("labelHeight", "Label height (mm)", `min="7" max="15"`, "Used by every shelf and slot on this bin.");
    if (kind === "slot" || kind === "vslot") out += num("cardDepth", "Card depth (mm)", `min="6" max="10" step="0.5"`, "Used by every card on this bin.")
      + num("cardThickness", "Card thickness (mm)", `min="0.3" max="1" step="0.1"`, "Used by every card on this bin.");
    if (kind === "cullenect") {
      const w = shared("cullenectWidth"), sel = w === undefined ? "auto" : WIDTHS.includes(w) ? String(w) : "custom";
      out = `<p class="ld-cul">Not printed here. Make the click label with Cullenect's tools.${side ? " On a whole side the shelf is at least 14 mm deep (15 mm with a stacking lip)." : ""}</p>
        <label>Cullenect width<select data-f="cullenectWidth">${["auto", ...WIDTHS.map(String), "custom"].map((o) => `<option value="${o}"${o === sel ? " selected" : ""}>${o === "auto" ? "Auto" : o === "custom" ? "Custom" : `${o} mm`}</option>`).join("")}</select>${who("Used by every Cullenect label on this bin.")}</label>
        <label class="ld-custom"${sel === "custom" ? "" : " hidden"}>Width (mm)<input data-f="cullenectCustom" type="number" min="1" step="0.5" value="${w ?? 36}"></label>`;
    }
    setHtml(part("fields"), out);
  }

  function paint() {
    if (!list()) { // an old bin whose plan is not in yet
      setText(el.querySelector("#ld-title")!, preset.edit === undefined ? "Add label" : "Edit label");
      setText(part("why"), "Checking with the generator…");
      go.disabled = true;
      return;
    }
    if (pendingEdit !== null) edit(pendingEdit);
    const at = states();
    pickKind(at);
    const fit = chosenFit(at);
    setText(el.querySelector("#ld-title")!, editing === null ? "Add label" : "Edit label");
    setText(go, editing === null ? "Add label" : "Save");
    rm.hidden = editing === null;
    setHtml(part("tiles"), KINDS.map(({ kind: k, name }) => {
      const t = tile(k, at), on = k === kind;
      return `<button type="button" class="ld-tile${on ? " on" : ""}" role="radio" aria-checked="${on}" data-kind="${k}"${!t.ok && !on ? " disabled" : ""}>
        <img src="${pictureOf(k)}" alt="" width="60" height="42"><span><b>${name}</b>${t.ok ? "" : `<small>${esc(t.why)}</small>`}</span></button>`;
    }).join(""));
    drawPlan(at, fit);
    drawWhy(at, fit);
    paintFields();
    setHtml(part("notes"), fit.notes.map((n) => `<li>${esc(n)}</li>`).join(""));
    go.disabled = !(place && fit.ok);
  }
  /** Repaint without losing the keyboard's place (the drawing and the tiles are written anew). */
  function repaint() {
    const a = document.activeElement as HTMLElement | SVGElement | null;
    const sel = a && el.contains(a) && !a.dataset.f ? (["face", "side", "kind"] as const).map((k) => (a.dataset[k] ? `[data-${k}="${a.dataset[k]}"]` : "")).find(Boolean) : "";
    paint();
    if (sel) el.querySelector<HTMLElement>(sel)?.focus({ preventScroll: true });
  }

  function choose(spot: HTMLElement | SVGElement) {
    const key = spot.dataset.side ?? spot.dataset.face!, p = placeOfKey(key);
    const taken = list() && occupied(spec, list()!, p, editing);
    if (taken && taken.state === "held") { edit(taken.index!); fields = {}; fieldsFor = ""; } // a taken place opens its label
    else { place = p; kindSet = true; }
    repaint();
  }
  el.onclick = (ev) => {
    const t = ev.target as Element, tileEl = t.closest<HTMLButtonElement>("[data-kind]"), spot = t.closest<HTMLElement>(".ld-spot");
    if (tileEl && !tileEl.disabled) { kind = tileEl.dataset.kind as LabelKind; kindSet = true; repaint(); }
    else if (spot) choose(spot);
    else if (t.id === "ld-cancel") el.close();
    else if (t.id === "ld-remove" && editing !== null) { io.apply(removeLabel(spec, editing, plan())); el.close(); }
    else if (t.id === "ld-go" && !go.disabled) { io.apply(applyLabel(spec, draft(), editing, plan())); el.close(); }
  };
  el.onkeydown = (ev) => {
    const spot = (ev.target as Element).closest?.<SVGElement>("rect.ld-spot"); // a bar is a button: it clicks itself
    if (spot && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); choose(spot); }
    else if (ev.key === "Enter" && (ev.target as Element).tagName === "INPUT") ev.preventDefault(); // never submits the form
  };
  const look = (ev: Event) => {
    const spot = (ev.target as Element).closest?.<HTMLElement>(".ld-spot"), p = spot ? placeOfKey(spot.dataset.side ?? spot.dataset.face!) : undefined;
    if ((p && keyOf(p)) === (looked && keyOf(looked)) || !list()) return;
    looked = p;
    const at = states();
    drawWhy(at, chosenFit(at));
  };
  el.onpointerover = look;
  focusing?.abort(); focusing = new AbortController(); // focus does not bubble and there is no onfocusin property
  el.addEventListener("focusin", look, { signal: focusing.signal });
  el.oninput = (ev) => {
    const i = ev.target as HTMLInputElement, n = i.dataset.f;
    if (!n) return;
    if (n === "text") text = i.value;
    else if (n === "cullenectWidth") {
      const custom = el.querySelector<HTMLElement>(".ld-custom")!;
      custom.hidden = i.value !== "custom";
      fields = { ...fields, cullenectWidth: i.value === "auto" ? undefined : i.value === "custom" ? Number(custom.querySelector("input")!.value) : Number(i.value) };
    } else if (n === "cullenectCustom") { if (!(Number(i.value) > 0)) return; fields = { ...fields, cullenectWidth: Number(i.value) }; }
    else if (i.tagName === "SELECT") fields = { ...fields, [n]: i.value };
    else { if (i.value === "" || !i.validity.valid) return; fields = { ...fields, [n]: Number(i.value) }; }
    repaint();
  };
  el.onclose = () => { unwatch?.(); unwatch = null; (opener as HTMLElement | null)?.focus?.(); };
  unwatch?.(); unwatch = onPlan(() => { if (el.open) repaint(); });
  paint();
  el.showModal();
}
