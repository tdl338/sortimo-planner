// The Labels view (WS-07, A45): the one place for the bin-edge label, the divider holders and
// the label cards. A plan view of the compartments beside one side column. Click a side name to
// place the bin label; click a compartment, then a face, for a holder.
//
// The fields are static HTML tied to the workshop's form with form="bin-form", so the workshop's
// read() takes them like any other field. This file never rebuilds them.
import { checkBin, EDGE_LABEL, holderTextOf, LABEL_STYLE_NAME, type BinSpec, type Edge, type LabelStyle } from "../model/bin.ts";
import { tintColors, type Tint } from "./bin-draw.ts";
import { FACES, faceKey, faceStatuses, planOf, removeEntry, toggleFace, type Cell, type Face, type FaceStatus, type Plan } from "../model/label-picker.ts";

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const n1 = (x: number) => String(Math.round(x * 100) / 100);
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
let uid = 0;

/** Hinge (back) first: the radios' Tab and arrow order. */
const SIDES: readonly Edge[] = ["back", "front", "left", "right"];
const OPPOSITE: Record<Edge, Edge> = { back: "front", front: "back", left: "right", right: "left" };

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

/** The label text faces the edge allows (the generator asserts on the two others). */
export const facingFits = (facing: BinSpec["labelTextFacing"], edge: Edge) => facing === "auto" || facing === edge || facing === OPPOSITE[edge];

export function labelPickerHtml(spec: BinSpec, o: { rotated?: string } = {}): string {
  const id = `lp-hatch-${++uid}`;
  const band = (e: Edge) => `<label class="lp-band" data-side="${e}"><input type="radio" name="labelEdge" value="${e}" form="bin-form" aria-label="${cap(EDGE_LABEL[e])}"${spec.labelEdge === e ? " checked" : ""}><span class="lp-edge">${EDGE_LABEL[e].toUpperCase()}</span></label>`;
  const style = (Object.entries(LABEL_STYLE_NAME) as [LabelStyle, string][]).map(([v, t]) =>
    `<label data-style="${v}"><input type="radio" name="labelStyle" value="${v}" form="bin-form"${spec.labelStyle === v ? " checked" : ""}><span>${t}</span></label>`).join("");
  const num = (name: keyof BinSpec, text: string, needs: string, attrs: string) =>
    `<label data-needs="${needs}">${text}<input name="${name}" form="bin-form" type="number" ${attrs} value="${esc(String(spec[name]))}"></label>`;
  return `<div class="lp-grid">
    <div class="lp-left">
      <div class="lp-main">
        <ol class="lp-steps"><li><span>1</span>Click a side name to place the bin label</li><li><span>2</span>Click a compartment, then a face, for a holder</li></ol>
        <div class="lp-card-box"><div class="lp-stage" role="radiogroup" aria-label="Label edge">${SIDES.map(band).join("")}
          <svg class="lp-plan" role="group" aria-label="Plan view of the compartments" data-hatch="${id}"></svg></div></div>
        <div class="lp-why" role="status"></div>
      </div>
      <ul class="lp-legend" aria-label="Legend">
        <li><svg viewBox="0 0 22 10" aria-hidden="true"><rect class="lp-face held" x="1" y="1" width="20" height="8"/></svg> Holder with card</li>
        <li><svg viewBox="0 0 22 10" aria-hidden="true"><rect class="lp-face free" x="1" y="1" width="20" height="8"/></svg> Free face (click to add)</li>
        <li><svg viewBox="0 0 22 10" aria-hidden="true"><defs><pattern id="${id}-lg" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(45)"><rect width="1.8" height="4" style="fill:var(--bad)"/></pattern></defs><rect class="lp-face nofit" x="1" y="1" width="20" height="8" fill="url(#${id}-lg)"/></svg> No card fits</li>
      </ul>
    </div>
    <div class="lp-side">
      <section class="lp-picked" aria-label="Picked compartment" hidden><h4 class="lp-list-h">Picked compartment · <span class="lp-picked-name"></span></h4><ul class="lp-faces" aria-label="Faces of the picked compartment"></ul></section>
      <p class="lp-status" aria-live="polite"></p>
      <section class="lp-sec lp-edge-sec" aria-label="Bin edge label">
        <h4 class="lp-list-h">Bin edge label</h4>
        <label class="check"><input name="label" type="checkbox" form="bin-form"${spec.label ? " checked" : ""}> Label on the bin edge</label>
        ${o.rotated ? `<p class="ep-rotated" role="note" data-needs="label"><span><b>Rotated to fit.</b> ${o.rotated} The label edge is your choice, separate from the rotation.</span></p>` : ""}
        <div data-needs="label"><span class="lbl">Label style</span><div class="seg lp-style" role="radiogroup" aria-label="Label style">${style}</div><p class="lp-reason lp-style-why" hidden></p></div>
        <label data-needs="label">Label text<input name="labelText" form="bin-form" maxlength="40"></label>
        ${num("textSize", "Text size", "label shelf", `min="3" max="15" step="0.5"`)}
        <label data-needs="label shelf">Label text faces<select name="labelTextFacing" form="bin-form">${facingOptions(spec.labelTextFacing, spec.labelEdge)}</select></label>
        ${num("labelHeight", "Label height (mm)", "label", `min="7" max="15"`)}
        <div data-needs="depth" class="lp-card-dims">
          <label>Card depth (mm)<input name="cardDepth" form="bin-form" type="number" min="6" max="10" step="0.5" value="${spec.cardDepth}"></label>
          <label>Card thickness (mm)<input name="cardThickness" form="bin-form" type="number" min="0.3" max="1" step="0.1" value="${spec.cardThickness}"></label>
          <p class="lp-reason lp-depth-why" hidden></p>
        </div>
      </section>
      <section class="lp-sec" aria-label="Holders">
        <h4 class="lp-list-h">Holders · <span class="lp-count">0</span></h4>
        <ul class="lp-list" aria-label="Card holders"></ul>
        <p class="muted lp-help">The handle row is at the bottom of the drawing, the hinge row at the top.</p>
      </section>
      <section class="lp-sec" id="card-form" data-needs="cards" aria-label="Label cards">
        <h4 class="lp-list-h">Label cards</h4>
        <label>Card text<input name="cardText" form="bin-form" maxlength="30" aria-describedby="card-text-help"></label>
        <label>Card text size<input name="cardTextSize" form="bin-form" type="number" min="2" max="6" step="0.5" value="${spec.cardTextSize}"></label>
        <label class="check cards-toggle"><input name="cardsInExport" type="checkbox" form="bin-form"${spec.cardsInExport ? " checked" : ""}> <span id="cards-n">0 cards</span> <span>· Add to export</span></label>
        <small id="card-text-help">Card text is used by every holder that has no text of its own. Cards are rendered with the export; the toggle is saved with the bin.</small>
        <p class="muted cards-list" id="cards-list"></p>
      </section>
    </div>
  </div>`;
}

/** auto, the label's side and the one across; a saved value that no longer fits stays listed, so it shows as chosen. */
function facingOptions(value: BinSpec["labelTextFacing"], edge: Edge): string {
  const list: BinSpec["labelTextFacing"][] = ["auto", edge, OPPOSITE[edge], ...(facingFits(value, edge) ? [] : [value])];
  return list.map((v) => `<option value="${v}"${v === value ? " selected" : ""}>${v === "auto" ? "auto" : EDGE_LABEL[v]}</option>`).join("");
}

export interface LabelPicker { update(spec: BinSpec): void }

export interface LabelPickerIo {
  /** The workshop form the fields belong to. */
  form: HTMLFormElement;
  /** The open bin's holder code "col,row,face; ..." and its setter (which runs the workshop's read()). */
  getText: () => string;
  setText: (t: string) => void;
  setHolderText: (key: string, text: string) => void;
  /** The workshop's read(): the form changed. */
  read: () => void;
  getTint?: () => Tint;
}

/** Wire the view whose markup is labelPickerHtml(), already in the page inside `host`. */
export function mountLabelPicker(host: HTMLElement, io: LabelPickerIo): LabelPicker {
  host.classList.add("label-picker");
  const q = <T extends Element = HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const svg = q<SVGSVGElement>(".lp-plan"), id = svg.dataset.hatch!;
  const stage = q(".lp-stage"), whyEl = q(".lp-why"), statusEl = q(".lp-status"), listEl = q(".lp-list");
  const pickedEl = q(".lp-picked"), facesEl = q(".lp-faces"), countEl = q(".lp-count");
  const radios = SIDES.map((e) => q<HTMLInputElement>(`input[name="labelEdge"][value="${e}"]`));
  const field = <T extends Element = HTMLInputElement>(name: string) => q<T>(`[name="${name}"]`);
  const coarse = () => matchMedia("(pointer: coarse)").matches;

  let spec: BinSpec | null = null;
  let sel: { i: number; j: number } | null = null;
  let autoPicked = false; // sel came from there being one compartment
  let note = "", moved = "";
  let focusSel = "";
  let noSide = new Map<Edge, string>();
  let facingEdge = "";

  const faceText = (s: FaceStatus) => (s.ok ? (s.placed ? `holder added, ${s.cardLength} mm card` : `a ${s.cardLength} mm card fits`) : `no card fits: ${uiWords(s.reason)}`);
  const slotWhy = (s: BinSpec) => checkBin(s).find((x) => x.code === "slot-no-fit")?.message ?? "";

  // --- the bin-edge label ---------------------------------------------------------
  /** The label goes to side `e` and is on. On the current side: to its text field. Never turns it off. */
  function chooseSide(e: Edge, wasCurrent: boolean) {
    const on = field("label");
    const before = faceStatuses(spec!, planOf(spec!)).results.filter((r) => !r.ok).length;
    const turnOn = !on.checked;
    radios.find((r) => r.value === e)!.checked = true;
    on.checked = true;
    const facing = field<HTMLSelectElement>("labelTextFacing");
    if (!facingFits(facing.value as BinSpec["labelTextFacing"], e)) facing.value = "auto";
    const single = planOf(spec!).cells.length === 1;
    if (!single) sel = null;
    note = "";
    io.read();
    const now = faceStatuses(spec!, planOf(spec!)).results.filter((r) => !r.ok).length;
    moved = now > before ? `${now} holder${now === 1 ? "" : "s"} no longer fit${now === 1 ? "s" : ""}: see the list.` : "";
    render();
    if (wasCurrent && !turnOn) go(field("labelText"));
  }
  /** Go to a field: scroll to it; with a mouse focus it, on touch highlight it and leave the keyboard shut. */
  function go(el: HTMLElement) {
    el.scrollIntoView({ block: coarse() ? "center" : "nearest" });
    if (!coarse()) { el.focus({ preventScroll: true }); return; }
    el.classList.add("lp-flash");
    setTimeout(() => el.classList.remove("lp-flash"), 1600);
  }
  for (const r of radios) {
    r.addEventListener("click", (ev) => {
      const e = r.value as Edge, current = spec!.labelEdge === e;
      // A side no label card fits changes nothing (the reason is under the drawing).
      if (noSide.has(e) && !(current && spec!.label)) { ev.preventDefault(); return; }
      chooseSide(e, current);
    });
    r.addEventListener("keydown", (ev) => {
      const d = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 0;
      if (!d) return;
      ev.preventDefault();
      // Arrows pass over the sides that can't take the label.
      for (let k = 1; k < SIDES.length; k++) {
        const next = SIDES[(SIDES.indexOf(r.value as Edge) + d * k + SIDES.length * k) % SIDES.length]!;
        if (noSide.has(next)) continue;
        radios[SIDES.indexOf(next)]!.focus();
        chooseSide(next, false);
        return;
      }
    });
  }

  /** Sides, styles, text faces and card depth: what fits, and why not. */
  function renderEdge(s: BinSpec) {
    noSide = new Map();
    for (const e of SIDES) { const why = slotWhy({ ...s, label: true, labelEdge: e }); if (why) noSide.set(e, why); }
    for (const e of SIDES) {
      const radio = radios[SIDES.indexOf(e)]!, band = radio.closest<HTMLElement>(".lp-band")!;
      // The radios follow the spec (a remount or a restored draft); never disabled: FormData would skip it.
      radio.checked = s.labelEdge === e;
      band.classList.toggle("on", s.label && s.labelEdge === e);
      band.classList.toggle("nofit", noSide.has(e));
      radio.setAttribute("aria-disabled", String(noSide.has(e) && !(s.label && s.labelEdge === e)));
    }
    const lines = [...new Set(noSide.values())];
    whyEl.innerHTML = [...(moved ? [`<p class="lp-moved">${esc(moved)}</p>`] : []), ...lines.map((l) => `<p class="lp-reason">${esc(uiWords(l))}</p>`)].join("");

    const styleWhy: string[] = [];
    for (const l of host.querySelectorAll<HTMLElement>(".lp-style label")) {
      const v = l.dataset.style as LabelStyle, why = slotWhy({ ...s, label: true, labelStyle: v }), on = s.labelStyle === v;
      const input = l.querySelector("input")!;
      input.disabled = !!why && !on;
      l.classList.toggle("nofit", !!why);
      if (why) styleWhy.push(why);
    }
    const sw = q(".lp-style-why");
    sw.textContent = [...new Set(styleWhy)].map(uiWords).join(" ");
    sw.hidden = !styleWhy.length;

    if (facingEdge !== `${s.labelEdge},${s.labelTextFacing}`) {
      facingEdge = `${s.labelEdge},${s.labelTextFacing}`;
      field<HTMLSelectElement>("labelTextFacing").innerHTML = facingOptions(s.labelTextFacing, s.labelEdge);
    }
    const dw = q(".lp-depth-why"), depth = checkBin(s).find((x) => x.code === "card-depth")?.message ?? "";
    dw.textContent = depth;
    dw.hidden = !depth;
  }

  // --- the drawing ----------------------------------------------------------------
  /** The edge label inside its wall at its real depth, with its text. It takes no clicks. */
  function edgeLabel(s: BinSpec, plan: Plan, k: number, tint: ReturnType<typeof tintColors>): string {
    if (!s.label) return "";
    const e = s.labelEdge, along = e === "back" || e === "front", hw = plan.w / 2, hh = plan.h / 2;
    const vslot = s.labelStyle === "vslot", depth = vslot ? Math.max(2, 11 * k) : Math.min(s.labelHeight, along ? plan.h : plan.w);
    // Screen coordinates (y down): hinge at the top.
    const [x, y, w, h] = e === "back" ? [-hw, -hh, plan.w, depth] : e === "front" ? [-hw, hh - depth, plan.w, depth]
      : e === "left" ? [-hw, -hh, depth, plan.h] : [hw - depth, -hh, depth, plan.h];
    const text = s.labelStyle === "shelf" ? s.labelText : s.labelText.trim() || s.cardText.trim() || "Label";
    const cx = x + w / 2, cy = y + h / 2, len = along ? w : h, fs = Math.min(depth * 0.7, 13 * k, len / Math.max(1, text.length * 0.6));
    return `<rect class="lp-shelf${vslot ? " vslot" : ""}" data-edge="${e}" data-style="${s.labelStyle}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" style="fill:${tint.fr}"/>`
      + (text.trim() ? `<text class="lp-shelf-t" x="${n1(cx)}" y="${n1(cy)}" font-size="${n1(fs)}"${along ? "" : ` transform="rotate(${e === "left" ? -90 : 90} ${n1(cx)} ${n1(cy)})"`} style="fill:${tint.frInk}">${esc(text)}</text>` : "");
  }

  function drawPlan(s: BinSpec, plan: Plan, faces: Map<string, FaceStatus>) {
    const pad = 4, vw = plan.w + 2 * pad, vh = plan.h + 2 * pad;
    const k = Math.max(vw / 440, 0.05); // mm per screen pixel when drawn 440 px wide
    const tint = tintColors(io.getTint?.() ?? "gray");
    const t = Math.min(Math.max(2.4, 8 * k), 12);
    const Y = (y: number) => -y;
    const strip = (c: Cell, f: Face) => {
      const tt = Math.min(t, (f === "left" || f === "right" ? c.x1 - c.x0 : c.y1 - c.y0) / 3);
      return f === "left" ? { x: c.x0, y: Y(c.y1), w: tt, h: c.y1 - c.y0 }
        : f === "right" ? { x: c.x1 - tt, y: Y(c.y1), w: tt, h: c.y1 - c.y0 }
        : f === "front" ? { x: c.x0, y: Y(c.y0 + tt), w: c.x1 - c.x0, h: tt }
        : { x: c.x0, y: Y(c.y1), w: c.x1 - c.x0, h: tt };
    };
    const rect = (r: { x: number; y: number; w: number; h: number }) => `x="${n1(r.x)}" y="${n1(r.y)}" width="${n1(r.w)}" height="${n1(r.h)}"`;

    const out: string[] = [];
    out.push(`<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${n1(4 * k)}" height="${n1(4 * k)}" patternTransform="rotate(45)"><rect width="${n1(1.8 * k)}" height="${n1(4 * k)}" style="fill:var(--bad)"/></pattern></defs>`);
    out.push(`<rect class="lp-outer" x="${n1(-plan.w / 2 - 2)}" y="${n1(Y(plan.h / 2) - 2)}" width="${n1(plan.w + 4)}" height="${n1(plan.h + 4)}" rx="3" style="fill:${tint.dk};stroke:${tint.bd}"/>`);
    for (const c of plan.cells) {
      const on = sel?.i === c.i && sel.j === c.j;
      out.push(`<rect class="lp-cell${on ? " sel" : ""}" data-cell="${c.i},${c.j}" ${rect({ x: c.x0, y: Y(c.y1), w: c.x1 - c.x0, h: c.y1 - c.y0 })} tabindex="0" role="button" aria-pressed="${on}" aria-label="Compartment: ${esc(cellName(plan, c.i, c.j))}"${on ? "" : ` style="fill:${tint.bg};stroke:${tint.bd}"`}/>`);
    }
    for (const d of plan.dividers) out.push(`<rect class="lp-div" style="fill:${tint.bd}" ${rect({ x: d.x0, y: Y(d.y1), w: d.x1 - d.x0, h: d.y1 - d.y0 })}/>`);
    out.push(edgeLabel(s, plan, k, tint));
    // Faces of the picked compartment go last so they sit on top; the others are drawn but do not take clicks.
    const ordered = [...plan.cells].sort((a, b) => Number(sel?.i === a.i && sel.j === a.j) - Number(sel?.i === b.i && sel.j === b.j));
    for (const c of ordered) {
      const on = sel?.i === c.i && sel.j === c.j;
      for (const f of FACES) {
        const key = faceKey(c.i, c.j, f), st = faces.get(key)!;
        // Unpicked compartments show holders and dividers with no room; a wall with no room shows only when picked.
        if (!on && !st.placed && (st.ok || isOuter(plan, c.i, c.j, f))) continue;
        const r = strip(c, f);
        const cls = `lp-face ${st.ok ? (st.placed ? "held" : "free") : "nofit"}${on ? " live" : ""}`;
        const fill = st.ok ? "" : ` fill="url(#${id})"`;
        const label = `${cellName(plan, c.i, c.j)} · ${faceName(plan, c.i, c.j, f)}: ${faceText(st)}`;
        out.push(`<rect class="${cls}" data-face="${key}" data-state="${st.ok ? (st.placed ? "held" : "free") : "nofit"}"${fill} ${rect(r)}${on ? ` tabindex="0" role="button" aria-label="${esc(label)}"` : ""}><title>${esc(label)}</title></rect>`);
        if (st.ok && st.placed && st.cardLength) {
          // The card, to scale, where the generator puts its holder (not always the middle of the face).
          const side = f === "left" || f === "right", len = Math.min(st.cardLength, side ? c.y1 - c.y0 : c.x1 - c.x0);
          const cd = side ? { x: r.x, y: Y(st.y!) - len / 2, w: r.w, h: len } : { x: st.x! - len / 2, y: r.y, w: len, h: r.h };
          // K-20: a white card with its text, not a filled bar.
          const txt = holderTextOf(s, key) || s.cardText.trim();
          const vert = cd.h > cd.w, cx = cd.x + cd.w / 2, cy = cd.y + cd.h / 2, fs = Math.min(vert ? cd.w : cd.h, 11 * k) * 0.8;
          out.push(`<rect class="lp-card" ${rect(cd)} rx="${n1(Math.min(cd.w, cd.h) * 0.2)}"/>`);
          if (txt && fs > 4 * k) out.push(`<text class="lp-card-t" x="${n1(cx)}" y="${n1(cy)}" font-size="${n1(fs)}"${vert ? ` transform="rotate(-90 ${n1(cx)} ${n1(cy)})"` : ""}>${esc(txt)}</text>`);
        }
      }
    }
    stage.style.setProperty("--ar", String(vw / vh));
    svg.setAttribute("viewBox", `${n1(-vw / 2)} ${n1(-vh / 2)} ${n1(vw)} ${n1(vh)}`);
    svg.innerHTML = out.join("");
  }

  // --- the side column: the picked compartment and the holders ----------------------
  function drawPicked(s: BinSpec, plan: Plan, faces: Map<string, FaceStatus>) {
    pickedEl.hidden = !sel;
    if (!sel) { facesEl.innerHTML = ""; return; }
    const { i, j } = sel;
    q(".lp-picked-name").textContent = cellName(plan, i, j);
    facesEl.innerHTML = FACES.map((f) => {
      const key = faceKey(i, j, f), st = faces.get(key)!, name = faceName(plan, i, j, f);
      const state = st.ok ? (st.placed ? "held" : "free") : "nofit";
      const what = state === "held" ? "Holder added" : state === "free" ? `a ${st.cardLength} mm card fits` : `no card fits: ${uiWords(st.reason)}`;
      const btn = state === "held" ? `<button type="button" class="ghost" data-edit="${key}" aria-label="Edit text of the holder on the ${esc(name.toLowerCase())}">Edit text</button>`
        : state === "free" ? `<button type="button" class="primary" data-add="${key}" aria-label="Add a holder on the ${esc(name.toLowerCase())}">Add</button>` : "";
      const lip = s.stackingLip && st.ok && isOuter(plan, i, j, f) ? `<small class="lp-lip">The lip is cut over the card so it drops in.</small>` : "";
      return `<li class="lp-face-row ${state}" data-face-row="${key}" data-state="${state}"><span><strong>${esc(name)}</strong> · ${esc(what)}${lip}</span>${btn}</li>`;
    }).join("");
  }

  /** One row per entry of the code. A row that stays keeps its element, so a field being typed in is never rebuilt. */
  function drawList(s: BinSpec, plan: Plan, results: ReturnType<typeof faceStatuses>["results"]) {
    const cardText = s.cardText.trim();
    const old = new Map([...listEl.querySelectorAll<HTMLLIElement>("li[data-row]")].map((li) => [li.dataset.row!, li]));
    listEl.querySelector("li.none")?.remove();
    const rows = results.map((r, n) => {
      const m = /^(-?\d+),(-?\d+),(\w+)$/.exec(r.entry);
      const where = m ? cellName(plan, Number(m[1]), Number(m[2])) : r.entry.trim();
      const face = m ? faceName(plan, Number(m[1]), Number(m[2]), m[3]!) : "";
      const full = face ? `${where} · ${face}` : where;
      const key = `${r.entry}|${r.ok}|${full}`;
      let li = old.get(key);
      if (li) old.delete(key);
      else {
        li = document.createElement("li");
        li.dataset.row = key;
        li.dataset.entry = r.entry;
        li.className = r.ok ? "ok" : "bad";
        li.innerHTML = `<span class="lp-where"><strong>${esc(where)}</strong><small>${esc(face)}</small>${r.ok ? "" : `<small class="lp-bad-why"></small>`}</span>`
          + (r.ok ? `<input class="lp-text" data-holder="${esc(r.entry)}" maxlength="30" aria-label="Card text for ${esc(full)}"><span class="chip lp-len" title="The longest card that fits this holder"></span>` : "")
          + `<button type="button" class="x" aria-label="Remove holder ${esc(full)}" title="Remove holder">×</button>`; // L-14
      }
      li.querySelector<HTMLButtonElement>("button")!.dataset.remove = String(n);
      if (r.ok) {
        const input = li.querySelector<HTMLInputElement>("input")!, own = holderTextOf(s, r.entry);
        input.placeholder = cardText || "Label";
        if (input !== document.activeElement) input.value = own;
        li.querySelector(".lp-len")!.textContent = `${r.cardLength} mm`;
      } else li.querySelector(".lp-bad-why")!.textContent = `can't be placed: ${uiWords(r.reason)}`;
      return li;
    });
    for (const li of old.values()) li.remove();
    rows.forEach((li, n) => { if (listEl.children[n] !== li) listEl.insertBefore(li, listEl.children[n] ?? null); });
    if (!rows.length) listEl.innerHTML = `<li class="muted none">No holders yet.</li>`;
    countEl.textContent = String(results.length);
  }

  function render() {
    if (!spec) return;
    const plan = planOf(spec);
    if (sel && (sel.i >= plan.nx || sel.j >= plan.ny)) sel = null;
    // One compartment is always picked; that pick ends when dividers split it.
    if (plan.cells.length === 1) { sel = { i: 0, j: 0 }; autoPicked = true; }
    else if (autoPicked) { sel = null; autoPicked = false; }
    const { results, faces } = faceStatuses(spec, plan);
    renderEdge(spec);
    drawPlan(spec, plan, faces);
    drawPicked(spec, plan, faces);
    statusEl.textContent = note;
    drawList(spec, plan, results);
    if (focusSel) { host.querySelector<SVGElement>(focusSel)?.focus({ preventScroll: true }); focusSel = ""; }
  }

  /** A face of the picked compartment: add where free, go to the text where held. Only × removes. */
  function useFace(key: string) {
    const [i, j, f] = key.split(",") as [string, string, Face];
    const plan = planOf(spec!), st = faceStatuses(spec!, plan).faces.get(key)!;
    moved = "";
    if (st.placed) {
      const input = listEl.querySelector<HTMLInputElement>(`input[data-holder="${key}"]`);
      if (input) { go(input); return true; }
    }
    if (st.ok) { note = ""; io.setText(toggleFace(io.getText(), Number(i), Number(j), f)); return true; }
    note = `Can't place a holder on the ${faceName(plan, Number(i), Number(j), f).toLowerCase()}.`;
    render();
    return false;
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
    const [i, j] = cell.dataset.cell!.split(",").map(Number) as [number, number];
    const picked = sel?.i === i && sel.j === j;
    let key = picked && face?.classList.contains("live") ? face.dataset.face! : null;
    if (picked && point && coarse()) key = nearFace(cell, point.x, point.y) ?? key;
    if (key) { focusSel = `[data-face="${key}"]`; useFace(key); focusSel = ""; return; }
    sel = picked && planOf(spec).cells.length > 1 ? null : { i, j };
    note = "";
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
    if (!key) return;
    useFace(key);
    if (b!.dataset.add) facesEl.querySelector<HTMLElement>(`[data-edit="${key}"]`)?.focus({ preventScroll: true });
  });
  listEl.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.holder) io.setHolderText(t.dataset.holder, t.value);
  });
  listEl.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button[data-remove]");
    if (b) { note = ""; moved = ""; io.setText(removeEntry(io.getText(), Number(b.dataset.remove))); }
  });
  // The moved fields belong to the workshop's form but sit outside it: its oninput does not hear them.
  host.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    // The side radios are handled on click: their input event would wipe what chooseSide() just said.
    if (t.form === io.form && t.name !== "labelEdge") { moved = ""; io.read(); }
  });

  return { update(s) { spec = s; render(); } };
}
