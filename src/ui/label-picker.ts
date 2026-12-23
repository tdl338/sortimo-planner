// The Labels view (WS-07, A45; A65/T248): every label of the bin. A plan of the compartments with a whole-side bar outside
// each wall and a strip on every compartment face, beside one list. A click on a bar or a strip opens the Add label
// dialog there (Edit where a label already is). Every state is the generator's answer (ui/label-ui.ts).
//
// The card fields are static HTML tied to the workshop's form with form="bin-form", so the workshop's read() takes them
// like any other field. This file never rebuilds them.
import { openLabelDialog, type Preset } from "./label-dialog.ts";
import { barHtml, entryAt, facePlaces, isSide, KINDS, onBin, pictureOf, placeLabel, placeOfKey, placeStates, shortWhy, SIDES, type Place, type PlaceState } from "./label-ui.ts";
import { removeLabel } from "../model/label-draft.ts";
import { labelRows, listLabels, placeKey } from "../model/labels.ts";
import { EDGE_LABEL, type BinSpec, type Edge } from "../model/bin.ts";
import { tintColors, type Tint } from "./bin-draw.ts";
import { FACES, faceKey, planOf, type Cell, type Face, type Plan } from "../model/label-picker.ts";
import type { LabelEntry, LabelRow, Plan as GenPlan } from "../model/plan.ts";
import { answers, onPlan } from "../render/plan-client.ts";
import { setHtml, setText } from "./set-html.ts";

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const n1 = (x: number) => String(Math.round(x * 100) / 100);
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
let uid = 0;

/** The screen says hinge and handle; the model keeps the generator's words (back, front). "in front of" stays. */
export const uiWords = (t: string) => t.replace(/\bback\b/g, "hinge").replace(/\bfront\b(?! of\b)/g, "handle");

const isOuter = (plan: Pick<Plan, "nx" | "ny">, i: number, j: number, f: string) =>
  (f === "left" && i === 0) || (f === "right" && i === plan.nx - 1) || (f === "front" && j === 0) || (f === "back" && j === plan.ny - 1);
/** "Hinge wall", "Left divider". */
const faceName = (plan: Pick<Plan, "nx" | "ny">, i: number, j: number, f: string) =>
  `${cap(EDGE_LABEL[f as Edge] ?? f)} ${isOuter(plan, i, j, f) ? "wall" : "divider"}`;
/** L-14: places named as the frame does, "Left column, handle row" (row 0 is the handle side). */
export function cellName(plan: Pick<Plan, "nx" | "ny">, i: number, j: number): string {
  const { nx, ny } = plan;
  const c = nx === 1 ? "" : i === 0 ? "Left column" : i === nx - 1 ? "Right column" : nx === 3 ? "Middle column" : `Column ${i + 1}`;
  const r = ny === 1 ? "" : j === 0 ? "handle row" : j === ny - 1 ? "hinge row" : ny === 3 ? "middle row" : `row ${j + 1}`;
  return cap(c && r ? `${c}, ${r}` : c || r || "the compartment");
}

/** A divider-label issue for the issues bar: which holder it is, in the screen's words. Other messages: words only. */
export function issueText(spec: BinSpec, message: string): string {
  const m = /^Divider label "(-?\d+),(-?\d+),(\w+)" (.*)$/.exec(message);
  if (!m) return uiWords(message);
  const plan = planOf(spec), i = Number(m[1]), j = Number(m[2]);
  return uiWords(`Holder at ${cellName(plan, i, j)}, ${faceName(plan, i, j, m[3]!).toLowerCase()} ${m[4]}`);
}

export function labelPickerHtml(spec: BinSpec, o: { rotated?: string } = {}): string {
  const id = `lp-hatch-${++uid}`;
  return `<div class="lp-grid">
    <div class="lp-left">
      <div class="lp-main">
        <ol class="lp-steps"><li><span>1</span>Click Add label, or click a side or a face in the drawing</li></ol>
        <div class="lp-card-box"><div class="lp-stage lb-stage" role="group" aria-label="Labels on the bin">${SIDES.map((e) => barHtml(e, "lp-band")).join("")}
          <svg class="lp-plan" role="group" aria-label="Plan view of the compartments" data-hatch="${id}"></svg></div></div>
        <div class="lp-why" role="status"></div>
      </div>
      <ul class="lp-legend lb-legend" aria-label="Legend"><li class="held">Has a label</li><li class="free">Free face (click to add)</li><li class="bad">Refused</li></ul>
    </div>
    <div class="lp-side">
      <button type="button" class="primary lp-add" id="lp-add">Add label</button>
      <section class="lp-sec" aria-label="Labels">
        <h4 class="lp-list-h">Labels · <span class="lp-count">0</span></h4>
        <ul class="lp-list" aria-label="Labels" data-rotated="${esc(o.rotated ?? "")}"></ul>
        <p class="muted lp-help">The handle row is at the bottom of the drawing, the hinge row at the top.</p>
      </section>
      <section class="lp-picked" aria-label="Picked compartment" hidden><h4 class="lp-list-h">Picked compartment · <span class="lp-picked-name"></span></h4><ul class="lp-faces" aria-label="Faces of the picked compartment"></ul></section>
      <p class="lp-status" aria-live="polite"></p>
      <section class="lp-sec" id="card-form" data-needs="cards" aria-label="Label cards">
        <h4 class="lp-list-h">Label cards</h4>
        <input name="cardText" form="bin-form" maxlength="30" hidden>
        <label>Card text size<input name="cardTextSize" form="bin-form" type="number" min="2" max="6" step="0.5" value="${spec.cardTextSize}"></label>
        <label class="check cards-toggle"><input name="cardsInExport" type="checkbox" form="bin-form"${spec.cardsInExport ? " checked" : ""}> <span id="cards-n">0 cards</span> <span>· Add to export</span></label>
        <small id="card-text-help">A card with no text of its own shows "Label". Cards are rendered with the export; the toggle is saved with the bin.</small>
        <p class="muted cards-list" id="cards-list"></p>
      </section>
    </div>
  </div>`;
}

export interface LabelPicker { update(spec: BinSpec): void }

export interface LabelPickerIo {
  /** The workshop form the card fields belong to. */
  form: HTMLFormElement;
  /** The workshop's read(): the form changed. */
  read: () => void;
  /** A label added, changed or removed: the whole bin with it; the host takes it and runs read(). */
  apply: (next: BinSpec) => void;
  getTint?: () => Tint;
}

/** The text a label shows: its own, a card's default, or (Cullenect) its width. "" = a shelf with nothing printed. */
const labelText = (s: BinSpec, e: LabelEntry, row?: LabelRow) =>
  e.kind === "cullenect" ? `Cullenect ${row?.ok && row.size ? row.size : s.cullenectWidth ?? "Auto"}${row?.ok || s.cullenectWidth ? " mm" : ""}`
    : e.text?.trim() || (e.kind === "shelf" ? "" : s.cardText.trim() || "Label");

/** Wire the view whose markup is labelPickerHtml(), already in the page inside `host`. */
export function mountLabelPicker(host: HTMLElement, io: LabelPickerIo): LabelPicker {
  host.classList.add("label-picker");
  const q = <T extends Element = HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const svg = q<SVGSVGElement>(".lp-plan"), id = svg.dataset.hatch!;
  const stage = q(".lp-stage"), whyEl = q(".lp-why"), statusEl = q(".lp-status"), listEl = q(".lp-list");
  const pickedEl = q(".lp-picked"), facesEl = q(".lp-faces"), countEl = q(".lp-count");
  const bars = SIDES.map((e) => q<HTMLButtonElement>(`.lp-band[data-side="${e}"]`));
  const coarse = () => matchMedia("(pointer: coarse)").matches;

  let spec: BinSpec | null = null;
  let sel: { i: number; j: number } | null = null;
  let autoPicked = false; // sel came from there being one compartment
  let moved = "";
  let focusSel = "";
  let waiting = false; // the last render showed something as checking
  let movedBefore: number | null = null; // the bad count before a change, until the new bin's answer lands

  const planNow = (s: BinSpec): GenPlan | undefined => answers.plan(s)?.plan;
  /** Labels that do not fit, once the generator has answered for `b` (null while it is asked). */
  const badCount = (b: BinSpec): number | null => {
    const p = planNow(b);
    return p ? labelRows(b, p).filter((r) => r.row && !r.row.ok).length : null;
  };
  const change = (next: BinSpec) => {
    movedBefore = badCount(spec!);
    moved = "";
    io.apply(next); // the host's read() refreshes `spec` through update()
    render();
  };

  /** Open the Add label dialog. The spec is read when it opens. */
  function openDialog(preset: Preset, opener?: Element | null) {
    if (!spec) return;
    moved = "";
    openLabelDialog({ spec: () => spec!, apply: change }, preset, opener ?? document.activeElement);
  }
  /** A bar or a strip was clicked: a taken place goes to Edit, the rest to Add with that place chosen. */
  function openFor(p: Place, state: string, index: string | undefined, opener?: Element | null) {
    openDialog(state === "held" && index !== undefined ? { edit: Number(index) } : { place: p }, opener);
  }
  q("#lp-add").addEventListener("click", (ev) => openDialog({}, ev.currentTarget as Element));
  for (const b of bars) b.addEventListener("click", () => openFor({ face: b.dataset.side as Edge }, b.dataset.state!, b.dataset.index, b));

  /** A place's state whatever the kind: taken; free when some kind fits; else why the first kind does not. */
  type Spot = PlaceState & { p: Place };
  function spotsOf(s: BinSpec, list: LabelEntry[] | undefined): Map<string, Spot> {
    const at = list && placeStates(s, list, null, {}, answers);
    return new Map([...SIDES.map((face) => ({ face }) as Place), ...facePlaces(s)].map((p) => {
      const key = placeKey(entryAt(p, "shelf"));
      if (!at) return [key, { p, state: "checking", reason: "", code: "" } as Spot];
      const all = KINDS.map((k) => at(p, k.kind));
      const one = all.find((x) => x.state === "held") ?? all.find((x) => x.state === "free") ?? all.find((x) => x.state === "checking")
        ?? all[KINDS.findIndex((k) => k.kind === (isSide(p) ? "shelf" : "vslot"))]!;
      return [key, { p, ...one }];
    }));
  }
  const stateText = (x: Spot) => (x.state === "held" ? "has a label" : x.state === "free" ? "free: add a label" : x.state === "checking" ? "checking with the generator…" : x.reason);

  function drawBars(spots: Map<string, Spot>) {
    for (const b of bars) {
      const x = spots.get(b.dataset.side!)!, label = `${placeLabel(spec!, x.p)}: ${stateText(x)}`;
      b.className = `lb-bar lp-band ${x.state}`;
      b.dataset.state = x.state;
      if (x.index === undefined) delete b.dataset.index; else b.dataset.index = String(x.index);
      b.setAttribute("aria-label", label);
      b.title = label;
    }
    const why = [...new Set(bars.map((b) => spots.get(b.dataset.side!)!).filter((x) => x.state === "bad").map((x) => x.reason))];
    setHtml(whyEl, [...(moved ? [`<p class="lp-moved">${esc(moved)}</p>`] : []), ...why.map((l) => `<p class="lp-reason">${esc(l)}</p>`)].join(""));
  }

  // --- the drawing ----------------------------------------------------------------
  /** A whole-side label inside its wall at its real depth, with its text. It takes no clicks. */
  function sideLabel(s: BinSpec, plan: Plan, k: number, tint: ReturnType<typeof tintColors>, lab: LabelEntry, text: string): string {
    const e = lab.face, along = e === "back" || e === "front", hw = plan.w / 2, hh = plan.h / 2;
    const vslot = lab.kind === "vslot", depth = vslot ? Math.max(2, 11 * k) : Math.min(s.labelHeight, along ? plan.h : plan.w);
    // Screen coordinates (y down): hinge at the top.
    const [x, y, w, h] = e === "back" ? [-hw, -hh, plan.w, depth] : e === "front" ? [-hw, hh - depth, plan.w, depth]
      : e === "left" ? [-hw, -hh, depth, plan.h] : [hw - depth, -hh, depth, plan.h];
    const cx = x + w / 2, cy = y + h / 2, len = along ? w : h, fs = Math.min(depth * 0.7, 13 * k, len / Math.max(1, text.length * 0.6));
    return `<rect class="lp-shelf${vslot ? " vslot" : ""}" data-edge="${e}" data-style="${lab.kind}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" style="fill:${tint.fr}"/>`
      + (text.trim() ? `<text class="lp-shelf-t" x="${n1(cx)}" y="${n1(cy)}" font-size="${n1(fs)}"${along ? "" : ` transform="rotate(${e === "left" ? -90 : 90} ${n1(cx)} ${n1(cy)})"`} style="fill:${tint.frInk}">${esc(text)}</text>` : "");
  }

  function drawPlan(s: BinSpec, plan: Plan, spots: Map<string, Spot>, labels: { entry: LabelEntry; row: LabelRow | undefined }[]) {
    const pad = 4, vw = plan.w + 2 * pad, vh = plan.h + 2 * pad;
    const k = Math.max(vw / 440, 0.05); // mm per screen pixel when drawn 440 px wide
    const tint = tintColors(io.getTint?.() ?? "gray");
    const t = Math.min(Math.max(2.4, 8 * k), 12);
    const Y = (y: number) => -y;
    const strip = (c: Cell, f: Face) => {
      const tt = Math.min(t, (f === "left" || f === "right" ? c.x1 - c.x0 : c.y1 - c.y0) / 3), gap = tt + 0.6;
      return f === "left" ? { x: c.x0, y: Y(c.y1 - gap), w: tt, h: c.y1 - c.y0 - 2 * gap }
        : f === "right" ? { x: c.x1 - tt, y: Y(c.y1 - gap), w: tt, h: c.y1 - c.y0 - 2 * gap }
        : f === "front" ? { x: c.x0 + gap, y: Y(c.y0 + tt), w: c.x1 - c.x0 - 2 * gap, h: tt }
        : { x: c.x0 + gap, y: Y(c.y1), w: c.x1 - c.x0 - 2 * gap, h: tt };
    };
    const rect = (r: { x: number; y: number; w: number; h: number }) => `x="${n1(r.x)}" y="${n1(r.y)}" width="${n1(Math.max(0, r.w))}" height="${n1(Math.max(0, r.h))}"`;

    const out: string[] = [];
    out.push(`<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${n1(4 * k)}" height="${n1(4 * k)}" patternTransform="rotate(45)"><rect width="${n1(1.8 * k)}" height="${n1(4 * k)}" style="fill:var(--bad)"/></pattern></defs>`);
    out.push(`<rect class="lp-outer" x="${n1(-plan.w / 2 - 2)}" y="${n1(Y(plan.h / 2) - 2)}" width="${n1(plan.w + 4)}" height="${n1(plan.h + 4)}" rx="3" style="fill:${tint.dk};stroke:${tint.bd}"/>`);
    for (const c of plan.cells) {
      const on = sel?.i === c.i && sel.j === c.j;
      out.push(`<rect class="lp-cell${on ? " sel" : ""}" data-cell="${c.i},${c.j}" ${rect({ x: c.x0, y: Y(c.y1), w: c.x1 - c.x0, h: c.y1 - c.y0 })}${coarse() ? ` tabindex="0" role="button" aria-pressed="${on}" aria-label="Compartment: ${esc(cellName(plan, c.i, c.j))}"` : ""}${on ? "" : ` style="fill:${tint.bg};stroke:${tint.bd}"`}/>`);
    }
    for (const d of plan.dividers) out.push(`<rect class="lp-div" style="fill:${tint.bd}" ${rect({ x: d.x0, y: Y(d.y1), w: d.x1 - d.x0, h: d.y1 - d.y0 })}/>`);
    for (const l of labels) if (isSide(l.entry) && l.row?.ok !== false) out.push(sideLabel(s, plan, k, tint, l.entry, l.entry.kind === "cullenect" ? "" : labelText(s, l.entry, l.row)));
    // Faces of the picked compartment go last so they sit on top; on touch the others do not take clicks.
    const ordered = [...plan.cells].sort((a, b) => Number(sel?.i === a.i && sel.j === a.j) - Number(sel?.i === b.i && sel.j === b.j));
    for (const c of ordered) {
      const on = !coarse() || (sel?.i === c.i && sel.j === c.j);
      for (const f of FACES) {
        const key = faceKey(c.i, c.j, f), x = spots.get(key)!, state = x.state === "bad" ? "nofit" : x.state;
        // Unpicked compartments show labels and dividers with no room; a wall with no room shows only when picked.
        if (!on && x.state !== "held" && (x.state !== "bad" || isOuter(plan, c.i, c.j, f))) continue;
        const r = strip(c, f);
        const fill = state === "nofit" ? ` fill="url(#${id})"` : "";
        const label = `${cellName(plan, c.i, c.j)} · ${faceName(plan, c.i, c.j, f)}: ${stateText(x)}`;
        out.push(`<rect class="lp-face ${state}${on ? " live" : ""}" data-face="${key}" data-state="${state}"${x.index === undefined ? "" : ` data-index="${x.index}"`}${isOuter(plan, c.i, c.j, f) ? ` data-wall="${f}"` : ""}${fill} ${rect(r)}${on ? ` tabindex="0" role="button" aria-label="${esc(label)}"` : ""}><title>${esc(label)}</title></rect>`);
        const own = labels.find((l) => placeKey(l.entry) === key);
        if (own?.row?.ok && own.row.size) {
          // The label, to scale, where the generator puts it (not always the middle of the face).
          const side = f === "left" || f === "right", len = Math.min(own.row.size, side ? c.y1 - c.y0 : c.x1 - c.x0);
          const full = side ? { x: r.x, w: r.w } : { y: r.y, h: r.h };
          const cd = (side ? { ...full, y: Y(own.row.y) - len / 2, h: len } : { ...full, x: own.row.x - len / 2, w: len }) as { x: number; y: number; w: number; h: number };
          // K-20: a white card with its text, not a filled bar.
          const txt = own.entry.kind === "cullenect" ? "" : labelText(s, own.entry, own.row);
          const vert = cd.h > cd.w, cx = cd.x + cd.w / 2, cy = cd.y + cd.h / 2, fs = Math.min(vert ? cd.w : cd.h, 11 * k) * 0.8;
          out.push(`<rect class="lp-card" ${rect(cd)} rx="${n1(Math.min(cd.w, cd.h) * 0.2)}"/>`);
          if (txt && fs > 4 * k) out.push(`<text class="lp-card-t" x="${n1(cx)}" y="${n1(cy)}" font-size="${n1(fs)}"${vert ? ` transform="rotate(-90 ${n1(cx)} ${n1(cy)})"` : ""}>${esc(txt)}</text>`);
        }
      }
    }
    stage.style.setProperty("--ar", String(vw / vh));
    svg.setAttribute("viewBox", `${n1(-vw / 2)} ${n1(-vh / 2)} ${n1(vw)} ${n1(vh)}`);
    setHtml(svg, out.join(""));
  }

  // --- the side column: the picked compartment (touch) and the list ------------------
  function drawPicked(plan: Plan, spots: Map<string, Spot>) {
    pickedEl.hidden = !sel || !coarse();
    if (!sel || !coarse()) { facesEl.innerHTML = ""; return; }
    const { i, j } = sel;
    setText(q(".lp-picked-name"), cellName(plan, i, j));
    setHtml(facesEl, FACES.map((f) => {
      const key = faceKey(i, j, f), x = spots.get(key)!, name = faceName(plan, i, j, f);
      const state = x.state === "bad" ? "nofit" : x.state;
      const what = state === "held" ? "Has a label" : state === "free" ? "Free" : state === "checking" ? "checking with the generator…" : x.reason;
      const btn = state === "held" ? `<button type="button" class="ghost" data-edit="${key}" aria-label="Edit the label on the ${esc(name.toLowerCase())}">Edit</button>`
        : state === "free" ? `<button type="button" class="primary" data-add="${key}" aria-label="Add a label on the ${esc(name.toLowerCase())}">Add</button>` : "";
      return `<li class="lp-face-row ${state}" data-face-row="${key}" data-state="${state}"><span><strong>${esc(name)}</strong> · ${esc(what)}</span>${btn}</li>`;
    }).join(""));
  }

  /** One list, "Labels · N", in list order; a label that fails or points nowhere stays, in red with a short reason. */
  function drawList(s: BinSpec, list: LabelEntry[] | undefined, labels: { entry: LabelEntry; row: LabelRow | undefined }[]) {
    if (!list) { setHtml(listEl, `<li class="muted none">Checking with the generator…</li>`); setText(countEl, "…"); return; }
    const rows = list.map((e, n) => {
      const row = labels[n]?.row, p: Place = { col: e.col, row: e.row, face: e.face };
      const where = onBin(s, p) ? placeLabel(s, p) : `Compartment ${e.col! + 1}, ${e.row! + 1} · ${EDGE_LABEL[e.face]}`;
      const card = row?.ok && row.size && (e.kind === "slot" || e.kind === "vslot") ? ` · ${row.size} mm card` : "";
      const why = !row ? "" : row.ok ? "" : shortWhy(row, p, e.kind);
      return `<li class="${!row ? "checking" : row.ok ? "ok" : "bad"}" data-row="${n}" data-entry="${placeKey(e)}" data-kind="${e.kind}"><img src="${pictureOf(e.kind)}" alt="${esc(KINDS.find((k) => k.kind === e.kind)!.name)}" width="34" height="24"><span class="lp-where"><strong>${esc(where)}</strong>`
        + (why ? `<small class="lp-bad-why">${esc(why)}</small>` : `<small>${esc(labelText(s, e, row) || "no text")}${card}${row ? "" : " · checking…"}</small>`) + `</span>`
        + `<button type="button" class="ghost" data-edit-n="${n}" aria-label="Edit the label: ${esc(where)}">Edit</button><button type="button" class="x" data-remove="${n}" aria-label="Remove the label: ${esc(where)}" title="Remove label">×</button></li>`;
    });
    // "Rotated to fit" sits under the label it applies to: the first whole-side one.
    const rotated = listEl.dataset.rotated, at = list.findIndex(isSide);
    if (rotated && at >= 0) rows[at] += `<li class="lp-rot"><p class="ep-rotated" role="note"><span><b>Rotated to fit.</b> ${rotated} The label edge is your choice, separate from the rotation.</span></p></li>`;
    setHtml(listEl, rows.join("") || `<li class="muted none">No labels yet.</li>`);
    setText(countEl, String(list.length));
  }

  function render() {
    if (!spec) return;
    const plan = planOf(spec), gen = planNow(spec), list = listLabels(spec, gen);
    if (sel && (sel.i >= plan.nx || sel.j >= plan.ny)) sel = null;
    // One compartment is always picked; that pick ends when dividers split it.
    if (plan.cells.length === 1) { sel = { i: 0, j: 0 }; autoPicked = true; }
    else if (autoPicked) { sel = null; autoPicked = false; }
    const labels = gen ? labelRows(spec, gen) : [];
    const spots = spotsOf(spec, list);
    waiting = !gen || [...spots.values()].some((x) => x.state === "checking");
    host.toggleAttribute("data-checking", waiting);
    // "N labels no longer fit", once the generator has answered for the changed bin.
    if (movedBefore !== null && gen) {
      const now = labels.filter((r) => r.row && !r.row.ok).length;
      moved = now > movedBefore ? `${now} label${now === 1 ? "" : "s"} no longer fit${now === 1 ? "s" : ""}: see the list.` : "";
      movedBefore = null;
    }
    drawBars(spots);
    drawPlan(spec, plan, spots, labels);
    drawPicked(plan, spots);
    setText(statusEl, "");
    drawList(spec, list, labels);
    if (focusSel) { host.querySelector<SVGElement>(focusSel)?.focus({ preventScroll: true }); focusSel = ""; }
  }

  /** A face was chosen (mouse: any face; touch: a face of the picked compartment): the dialog opens on it. */
  function useFace(key: string) {
    const f = svg.querySelector<SVGElement>(`[data-face="${key}"]`);
    openFor(placeOfKey(key), f?.dataset.state ?? "", f?.dataset.index, f);
  }
  /** Touch: the strips are thin, so a tap in the picked compartment takes the nearest face close enough. */
  function nearFace(cell: Element, x: number, y: number): string | null {
    const r = cell.getBoundingClientRect(), { i, j } = sel!;
    let best: string | null = null, dist = Infinity;
    for (const f of FACES) {
      const d = f === "left" ? x - r.left : f === "right" ? r.right - x : f === "front" ? r.bottom - y : y - r.top;
      const reach = Math.min(44, (f === "left" || f === "right" ? r.width : r.height) / 3);
      if (d <= reach && d < dist) { dist = d; best = faceKey(i, j, f); }
    }
    return best;
  }

  function activate(target: Element, point?: { x: number; y: number }) {
    if (!spec) return;
    const face = target.closest<SVGElement>("[data-face]");
    const cell = target.closest<SVGElement>("[data-cell]") ?? (face ? svg.querySelector<SVGElement>(`[data-cell="${face.dataset.face!.split(",").slice(0, 2).join(",")}"]`) : null);
    if (!cell) return;
    if (!coarse()) { // a compartment's middle does nothing with a mouse
      if (face) { focusSel = `[data-face="${face.dataset.face}"]`; useFace(face.dataset.face!); focusSel = ""; }
      return;
    }
    const [i, j] = cell.dataset.cell!.split(",").map(Number) as [number, number];
    const picked = sel?.i === i && sel.j === j;
    let key = picked && face?.classList.contains("live") ? face.dataset.face! : null;
    if (picked && point) key = nearFace(cell, point.x, point.y) ?? key;
    if (key) { useFace(key); return; }
    sel = picked && planOf(spec).cells.length > 1 ? null : { i, j };
    moved = "";
    focusSel = `[data-cell="${i},${j}"]`;
    render();
  }
  svg.addEventListener("click", (e) => activate(e.target as Element, e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : undefined));
  svg.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    activate(e.target as Element);
  });
  facesEl.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button");
    const key = b?.dataset.add ?? b?.dataset.edit;
    if (key) useFace(key);
  });
  listEl.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button");
    if (!b || !spec) return;
    if (b.dataset.editN) openDialog({ edit: Number(b.dataset.editN) }, b);
    else if (b.dataset.remove) change(removeLabel(spec, Number(b.dataset.remove), planNow(spec)));
  });
  // The card fields belong to the workshop's form but sit outside it: its oninput does not hear them.
  host.addEventListener("input", (e) => {
    if ((e.target as HTMLInputElement).form === io.form) { moved = ""; io.read(); }
  });

  // T218: answers land from the rules worker; redraw while something is still checking (and the view is shown).
  const off = onPlan(() => {
    if (!host.isConnected) { off(); return; }
    if (waiting && spec) render();
  });

  return { update(s) { spec = s; render(); } };
}
