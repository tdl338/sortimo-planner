// Divider-label picker (WS-07, frame D-2): a plan view of the compartments. Click a
// compartment, then one of its divider faces, to add or remove a card holder. The code
// field under "Advanced" stays the source of truth: the picker reads it and writes it back.
import type { BinSpec } from "../model/bin.ts";
import { faceKey, faceStatuses, innerFaces, planOf, removeEntry, toggleFace, type Face, type FaceStatus } from "../model/label-picker.ts";

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const n1 = (x: number) => String(Math.round(x * 100) / 100);
let uid = 0;

export interface LabelPicker { update(spec: BinSpec): void }

/**
 * `getText` / `setText` read and write the divider-labels code; `setText` must run the
 * workshop's read() so the spec, the checks and this picker update.
 */
export function mountLabelPicker(host: HTMLElement, io: { getText: () => string; setText: (t: string) => void; getCardText: () => string }): LabelPicker {
  const id = `lp-hatch-${++uid}`;
  host.classList.add("label-picker");
  host.innerHTML = `
    <p class="muted lp-help">Click a compartment, then a divider face next to it, to add or remove a card holder. Column 0 is the leftmost compartment; row 0 is the front, the handle side. Outer walls take no holder.</p>
    <svg class="lp-plan" role="group" aria-label="Plan view of the compartments"></svg>
    <p class="lp-status" aria-live="polite"></p>
    <ul class="lp-list" aria-label="Card holders"></ul>`;
  const svg = host.querySelector<SVGSVGElement>(".lp-plan")!;
  const statusEl = host.querySelector<HTMLElement>(".lp-status")!;
  const listEl = host.querySelector<HTMLElement>(".lp-list")!;

  let spec: BinSpec | null = null;
  let sel: { i: number; j: number } | null = null;
  let note = "";
  let focusSel = "";

  const place = (i: number, j: number, f: string) => `Column ${i}, row ${j} · ${f} face`;
  const faceText = (s: FaceStatus) => (s.ok ? (s.placed ? `holder placed, ${s.cardLength} mm card` : `a ${s.cardLength} mm card fits`) : `no card fits: ${s.reason}`);

  function render() {
    if (!spec) return;
    const plan = planOf(spec);
    if (sel && (sel.i >= plan.nx || sel.j >= plan.ny)) sel = null;
    const { results, faces } = faceStatuses(spec, plan);
    const cardText = io.getCardText().trim();

    // Geometry in mm; y is flipped so row 0 (front, the handle side) is at the bottom, hinge at the top.
    const pad = plan.w * 0.07 + 3, vw = plan.w + 2 * pad, vh = plan.h + 2 * pad;
    const k = Math.max(vw / 540, 0.05); // mm per screen pixel when drawn 540 px wide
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
    out.push(`<rect class="lp-outer" x="${n1(-plan.w / 2 - 2)}" y="${n1(Y(plan.h / 2) - 2)}" width="${n1(plan.w + 4)}" height="${n1(plan.h + 4)}" rx="3"/>`);
    for (const c of plan.cells) {
      const on = sel?.i === c.i && sel.j === c.j;
      out.push(`<rect class="lp-cell${on ? " sel" : ""}" data-cell="${c.i},${c.j}" ${rect({ x: c.x0, y: Y(c.y1), w: c.x1 - c.x0, h: c.y1 - c.y0 })} tabindex="0" role="button" aria-pressed="${on}" aria-label="Compartment column ${c.i}, row ${c.j}"/>`);
      out.push(`<text class="lp-num" x="${n1((c.x0 + c.x1) / 2)}" y="${n1(Y((c.y0 + c.y1) / 2))}" font-size="${n1(11 * k)}">${c.i},${c.j}</text>`);
    }
    for (const d of plan.dividers) out.push(`<rect class="lp-div" ${rect({ x: d.x0, y: Y(d.y1), w: d.x1 - d.x0, h: d.y1 - d.y0 })}/>`);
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
          out.push(`<rect class="lp-card" ${rect(cd)}/>`);
        }
      }
    }
    out.push(`<text class="lp-edge" x="0" y="${n1(Y(plan.h / 2) - 2 - 9 * k)}" font-size="${n1(11 * k)}">Back (hinge)</text>`);
    out.push(`<text class="lp-edge" x="0" y="${n1(Y(-plan.h / 2) + 2 + 9 * k)}" font-size="${n1(11 * k)}">Front (handle) · row 0</text>`);
    svg.setAttribute("viewBox", `${n1(-vw / 2)} ${n1(-vh / 2)} ${n1(vw)} ${n1(vh)}`);
    svg.innerHTML = out.join("");

    // What the picked compartment allows, in words (the hatch also carries the reason as a tooltip).
    if (plan.nx * plan.ny === 1) statusEl.textContent = "This bin has no dividers. Add zones above (for example Zones X “1,1”) to get compartments with divider faces.";
    else if (!sel) statusEl.textContent = note || "Pick a compartment.";
    else {
      const lines = innerFaces(plan, sel.i, sel.j).map((f) => `${f}: ${faceText(faces.get(faceKey(sel!.i, sel!.j, f))!)}`);
      statusEl.textContent = `${note ? note + " · " : ""}Compartment column ${sel.i}, row ${sel.j} — ${lines.join("; ")}.`;
    }

    // One row per entry of the code, drawn or not.
    const rows = results.map((r, n) => {
      const m = /^(-?\d+),(-?\d+),(\w+)$/.exec(r.entry);
      const where = m ? place(Number(m[1]), Number(m[2]), m[3]!) : r.entry.trim();
      const body = r.ok ? `card text “${esc(cardText)}” · card ${r.cardLength} mm` : `can't be placed: ${esc(r.reason)}`;
      return `<li class="${r.ok ? "ok" : "bad"}" data-entry="${esc(r.entry)}"><span><strong>${esc(where)}</strong> · ${body}</span><button type="button" class="ghost" data-remove="${n}" aria-label="Remove holder ${esc(where)}">Remove</button></li>`;
    });
    listEl.innerHTML = rows.join("") || `<li class="muted none">No card holders yet.</li>`;
    if (focusSel) { svg.querySelector<SVGElement>(focusSel)?.focus(); focusSel = ""; }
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
  listEl.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button[data-remove]");
    if (b) { note = ""; io.setText(removeEntry(io.getText(), Number(b.dataset.remove))); }
  });

  return { update(s) { spec = s; render(); } };
}
