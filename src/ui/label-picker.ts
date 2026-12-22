// Divider-label picker (WS-07, frame D-2): a plan view of the compartments. Click a
// compartment, then one of its divider faces, to add or remove a card holder. The code
// field under "Advanced" stays the source of truth: the picker reads it and writes it back.
import { holderTextOf, type BinSpec } from "../model/bin.ts";
import { tintColors, type Tint } from "./bin-draw.ts";
import { faceKey, faceStatuses, innerFaces, planOf, removeEntry, toggleFace, type Face, type FaceStatus } from "../model/label-picker.ts";

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const n1 = (x: number) => String(Math.round(x * 100) / 100);
let uid = 0;

export interface LabelPicker { update(spec: BinSpec): void }

/**
 * `getText` / `setText` read and write the divider-labels code; `setText` must run the
 * workshop's read() so the spec, the checks and this picker update.
 */
export function mountLabelPicker(host: HTMLElement, io: { getText: () => string; setText: (t: string) => void; getCardText: () => string; getTint?: () => Tint; setHolderText: (key: string, text: string) => void }): LabelPicker {
  const id = `lp-hatch-${++uid}`;
  host.classList.add("label-picker");
  host.innerHTML = `
    <div class="lp-main">
    <ol class="lp-steps"><li><span>1</span>Click a compartment</li><li><span>2</span>Click a divider face to add or remove a holder</li></ol>
    <div class="lp-card-box"><svg class="lp-plan" role="group" aria-label="Plan view of the compartments"></svg></div>
    <ul class="lp-legend" aria-label="Legend">
      <li><svg viewBox="0 0 22 10" aria-hidden="true"><rect class="lp-face held" x="1" y="1" width="20" height="8"/></svg> Holder with card</li>
      <li><svg viewBox="0 0 22 10" aria-hidden="true"><rect class="lp-face free" x="1" y="1" width="20" height="8"/></svg> Free face (click to add)</li>
      <li><svg viewBox="0 0 22 10" aria-hidden="true"><defs><pattern id="${id}-lg" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(45)"><rect width="1.8" height="4" fill="#a12d2d"/></pattern></defs><rect class="lp-face nofit" x="1" y="1" width="20" height="8" fill="url(#${id}-lg)"/></svg> No card fits</li>
    </ul>
    </div>
    <div class="lp-side">
    <h4 class="lp-list-h">Card holders on dividers · <span class="lp-count">0</span></h4>
    <ul class="lp-list" aria-label="Card holders"></ul>
    <p class="lp-status" aria-live="polite"></p>
    <ul class="lp-faces" aria-label="Free faces of the picked compartment"></ul>
    <p class="muted lp-help">The handle row is the front, the hinge row the back. Outer walls take no holder.</p>
    </div>`;
  const svg = host.querySelector<SVGSVGElement>(".lp-plan")!;
  const statusEl = host.querySelector<HTMLElement>(".lp-status")!;
  const listEl = host.querySelector<HTMLElement>(".lp-list")!;
  const facesEl = host.querySelector<HTMLElement>(".lp-faces")!;
  const countEl = host.querySelector<HTMLElement>(".lp-count")!;

  let spec: BinSpec | null = null;
  let sel: { i: number; j: number } | null = null;
  let note = "";
  let focusSel = "";

  // L-14: places named as the frame does, "Left column, handle row" (row 0 is the front, the handle side).
  const dims = () => { const c = spec ? planOf(spec).cells : []; return { nx: Math.max(1, ...c.map((x) => x.i + 1)), ny: Math.max(1, ...c.map((x) => x.j + 1)) }; };
  const colName = (i: number, n: number) => (n === 1 ? "" : i === 0 ? "Left column" : i === n - 1 ? "Right column" : n === 3 ? "Middle column" : `Column ${i + 1}`);
  const rowName = (j: number, n: number) => (n === 1 ? "" : j === 0 ? "handle row" : j === n - 1 ? "hinge row" : n === 3 ? "middle row" : `row ${j + 1}`);
  const cellName = (i: number, j: number) => {
    const { nx, ny } = dims(), c = colName(i, nx), r = rowName(j, ny);
    const s = c && r ? `${c}, ${r}` : c || r || "The compartment";
    return s[0]!.toUpperCase() + s.slice(1);
  };
  const place = (i: number, j: number, f: string) => `${cellName(i, j)} · ${f} face`;
  const faceText = (s: FaceStatus) => (s.ok ? (s.placed ? `holder placed, ${s.cardLength} mm card` : `a ${s.cardLength} mm card fits`) : `no card fits: ${s.reason}`);

  function render() {
    if (!spec) return;
    const plan = planOf(spec);
    if (sel && (sel.i >= plan.nx || sel.j >= plan.ny)) sel = null;
    const { results, faces } = faceStatuses(spec, plan);
    const cardText = io.getCardText().trim();

    // Geometry in mm; y is flipped so row 0 (front, the handle side) is at the bottom, hinge at the top.
    const k0 = Math.max((plan.w + 12) / 540, 0.05);
    const pad = 22 * k0 + 3, vw = plan.w + 2 * pad, vh = plan.h + 2 * pad;
    const k = Math.max(vw / 540, 0.05); // mm per screen pixel when drawn 540 px wide
    const tint = tintColors(io.getTint?.() ?? "gray");
    const t = Math.min(Math.max(2.4, 8 * k), 12);
    const Y = (y: number) => -y;
    const strip = (c: { x0: number; x1: number; y0: number; y1: number }, f: Face) => {
      const tt = Math.min(t, (f === "left" || f === "right" ? c.x1 - c.x0 : c.y1 - c.y0) / 3);
      return f === "left" ? { x: c.x0, y: Y(c.y1), w: tt, h: c.y1 - c.y0 }
        : f === "right" ? { x: c.x1 - tt, y: Y(c.y1), w: tt, h: c.y1 - c.y0 }
        : f === "front" ? { x: c.x0, y: Y(c.y0 + tt), w: c.x1 - c.x0, h: tt }
        : { x: c.x0, y: Y(c.y1), w: c.x1 - c.x0, h: tt };
    };
    const rect = (r: { x: number; y: number; w: number; h: number }) => `x="${n1(r.x)}" y="${n1(r.y)}" width="${n1(r.w)}" height="${n1(r.h)}"`;

    const out: string[] = [];
    out.push(`<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${n1(4 * k)}" height="${n1(4 * k)}" patternTransform="rotate(45)"><rect width="${n1(1.8 * k)}" height="${n1(4 * k)}" fill="#a12d2d"/></pattern></defs>`);
    out.push(`<rect class="lp-outer" x="${n1(-plan.w / 2 - 2)}" y="${n1(Y(plan.h / 2) - 2)}" width="${n1(plan.w + 4)}" height="${n1(plan.h + 4)}" rx="3" style="fill:${tint.dk};stroke:${tint.bd}"/>`);
    for (const c of plan.cells) {
      const on = sel?.i === c.i && sel.j === c.j;
      out.push(`<rect class="lp-cell${on ? " sel" : ""}" data-cell="${c.i},${c.j}" ${rect({ x: c.x0, y: Y(c.y1), w: c.x1 - c.x0, h: c.y1 - c.y0 })} tabindex="0" role="button" aria-pressed="${on}" aria-label="Compartment: ${esc(cellName(c.i, c.j))}"${on ? "" : ` style="fill:${tint.bg};stroke:${tint.bd}"`}/>`);
    }
    for (const d of plan.dividers) out.push(`<rect class="lp-div" style="fill:${tint.bd}" ${rect({ x: d.x0, y: Y(d.y1), w: d.x1 - d.x0, h: d.y1 - d.y0 })}/>`);
    // Faces of the picked compartment go last so they sit on top; the others are drawn but do not take clicks.
    const ordered = [...plan.cells].sort((a, b) => Number(sel?.i === a.i && sel.j === a.j) - Number(sel?.i === b.i && sel.j === b.j));
    for (const c of ordered) {
      const on = sel?.i === c.i && sel.j === c.j;
      for (const f of innerFaces(plan, c.i, c.j)) {
        const key = faceKey(c.i, c.j, f), s = faces.get(key)!;
        if (!on && !s.placed && s.ok) continue;
        const r = strip(c, f);
        const cls = `lp-face ${s.ok ? (s.placed ? "held" : "free") : "nofit"}${on ? " live" : ""}`;
        const fill = s.ok ? "" : ` fill="url(#${id})"`;
        const label = `${place(c.i, c.j, f)}: ${faceText(s)}`;
        out.push(`<rect class="${cls}" data-face="${key}" data-state="${s.ok ? (s.placed ? "held" : "free") : "nofit"}"${fill} ${rect(r)}${on ? ` tabindex="0" role="button" aria-label="${esc(label)}"` : ""}><title>${esc(label)}</title></rect>`);
        if (s.ok && s.placed && s.cardLength) {
          // The card, to scale, centred on the face.
          const along = f === "left" || f === "right" ? c.y1 - c.y0 : c.x1 - c.x0, len = Math.min(s.cardLength, along);
          const cd = r.h > r.w ? { x: r.x, y: r.y + (r.h - len) / 2, w: r.w, h: len } : { x: r.x + (r.w - len) / 2, y: r.y, w: len, h: r.h };
          // K-20: a white card with its text, not a filled bar.
          const txt = holderTextOf(spec, key) || cardText;
          const vert = cd.h > cd.w, cx = cd.x + cd.w / 2, cy = cd.y + cd.h / 2, fs = Math.min(vert ? cd.w : cd.h, 11 * k) * 0.8;
          out.push(`<rect class="lp-card" ${rect(cd)} rx="${n1(Math.min(cd.w, cd.h) * 0.2)}"/>`);
          if (txt && fs > 4 * k) out.push(`<text class="lp-card-t" x="${n1(cx)}" y="${n1(cy)}" font-size="${n1(fs)}"${vert ? ` transform="rotate(-90 ${n1(cx)} ${n1(cy)})"` : ""}>${esc(txt)}</text>`);
        }
      }
    }
    // K-20: edge captions, 11 px / 700 / .14em.
    const cap = (x: number, y: number, t: string, rot = 0) => `<text class="lp-edge" x="${n1(x)}" y="${n1(y)}" font-size="${n1(11 * k)}" letter-spacing="${n1(1.54 * k)}"${rot ? ` transform="rotate(${rot} ${n1(x)} ${n1(y)})"` : ""}>${t}</text>`;
    const gap = 2 + 10 * k;
    out.push(cap(0, Y(plan.h / 2) - gap, "HINGE"), cap(0, Y(-plan.h / 2) + gap, "HANDLE"), cap(-plan.w / 2 - gap, 0, "LEFT", -90), cap(plan.w / 2 + gap, 0, "RIGHT", 90));
    svg.setAttribute("viewBox", `${n1(-vw / 2)} ${n1(-vh / 2)} ${n1(vw)} ${n1(vh)}`);
    svg.innerHTML = out.join("");

    // What the picked compartment allows: a line per face, with the reason where no card fits (the hatch carries it too).
    facesEl.innerHTML = "";
    if (plan.nx * plan.ny === 1) statusEl.textContent = "This bin has no dividers. Add zones (for example Zones X “1,1”) to get compartments with divider faces.";
    else if (!sel) statusEl.textContent = note || "Pick a compartment.";
    else {
      // M-12: the compartment is named once per line; faces that hold a card are already in the list above.
      statusEl.textContent = note;
      facesEl.innerHTML = innerFaces(plan, sel.i, sel.j).map((f) => {
        const st = faces.get(faceKey(sel!.i, sel!.j, f))!;
        if (st.placed) return "";
        const state = st.ok ? "free" : "nofit";
        const what = st.ok ? `is free. Click it to add a holder (${st.cardLength} mm card fits).` : `· no card fits: ${st.reason}`;
        return `<li class="lp-face-row ${state}" data-face-row="${faceKey(sel!.i, sel!.j, f)}" data-state="${state}"><strong>${esc(place(sel!.i, sel!.j, f))}</strong> ${esc(what)}</li>`;
      }).join("");
    }

    // One row per entry of the code, drawn or not.
    const active = document.activeElement as HTMLElement | null;
    const keepFocus = active && listEl.contains(active) && active.dataset.holder ? { key: active.dataset.holder, at: (active as HTMLInputElement).selectionStart } : null;
    const rows = results.map((r, n) => {
      const m = /^(-?\d+),(-?\d+),(\w+)$/.exec(r.entry);
      const where = m ? place(Number(m[1]), Number(m[2]), m[3]!) : r.entry.trim();
      const whereHtml = m ? `<strong>${esc(cellName(Number(m[1]), Number(m[2])))}</strong><small>${esc(m[3]!)} face</small>` : `<strong>${esc(where)}</strong>`;
      const rm = `<button type="button" class="x" data-remove="${n}" aria-label="Remove holder ${esc(where)}" title="Remove holder">×</button>`; // L-14
      if (!r.ok) return `<li class="bad" data-entry="${esc(r.entry)}"><span class="lp-where">${whereHtml}<small>can't be placed: ${esc(r.reason)}</small></span>${rm}</li>`;
      const own = holderTextOf(spec!, r.entry);
      return `<li class="ok" data-entry="${esc(r.entry)}"><span class="lp-where">${whereHtml}</span>` +
        `<input class="lp-text" data-holder="${esc(r.entry)}" value="${esc(own)}" maxlength="30" placeholder="${esc(cardText || "Label")}" aria-label="Card text for ${esc(where)}">` +
        `<span class="chip lp-len" title="The longest card that fits this holder">${r.cardLength} mm</span>${rm}</li>`;
    });
    listEl.innerHTML = rows.join("") || `<li class="muted none">No card holders yet.</li>`;
    countEl.textContent = String(results.length);
    if (focusSel) { svg.querySelector<SVGElement>(focusSel)?.focus(); focusSel = ""; }
    if (keepFocus) {
      const inp = [...listEl.querySelectorAll<HTMLInputElement>("input[data-holder]")].find((i) => i.dataset.holder === keepFocus.key);
      if (inp) { inp.focus(); if (keepFocus.at !== null) inp.setSelectionRange(keepFocus.at, keepFocus.at); }
    }
  }

  function activate(target: Element) {
    if (!spec) return;
    const face = target.closest<SVGElement>("[data-face]");
    if (face && face.classList.contains("live") && sel) {
      const [i, j, f] = face.dataset.face!.split(",") as [string, string, Face];
      const st = faceStatuses(spec, planOf(spec)).faces.get(face.dataset.face!)!;
      focusSel = `[data-face="${face.dataset.face}"]`;
      if (st.placed || st.ok) { note = ""; io.setText(toggleFace(io.getText(), Number(i), Number(j), f)); }
      else { note = `Can't place a holder on the ${f} face.`; render(); }
      return;
    }
    const cell = target.closest<SVGElement>("[data-cell]");
    if (cell) {
      const [i, j] = cell.dataset.cell!.split(",").map(Number) as [number, number];
      sel = sel?.i === i && sel.j === j ? null : { i, j };
      note = "";
      focusSel = `[data-cell="${i},${j}"]`;
      render();
    }
  }
  svg.addEventListener("click", (e) => activate(e.target as Element));
  svg.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    activate(e.target as Element);
  });
  listEl.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.holder) io.setHolderText(t.dataset.holder, t.value);
  });
  listEl.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button[data-remove]");
    if (b) { note = ""; io.setText(removeEntry(io.getText(), Number(b.dataset.remove))); }
  });

  return { update(s) { spec = s; render(); } };
}
