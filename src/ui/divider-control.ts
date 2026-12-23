// Lane N (T122): the divider control, shared by the Workshop and guided step 3. One block per direction,
// "Across" (zonesX) and "Front to back" (zonesY): an Equal · Custom switch and a stepper that counts dividers
// (T265: 0 is one compartment), a total line for both directions, plus the flat Top drawing from planOf(). Nothing here keeps state of its own: the caller holds a DivState
// (screen state, read from the ratios only when a bin is opened, N-02) and applies the changes it is given.
import { edgeViews } from "../model/labels.ts";
import type { LabelEntry } from "../model/plan.ts";
import { holderTextOf, withDefaults, type BinSpec } from "../model/bin.ts";
import { FACES, faceStatuses, planOf } from "../model/label-picker.ts";
import { scoopRadiusOf, shelfOverlap, type PlanAnswer } from "../model/plan.ts";
import { answers, planNow, probeNow } from "../render/plan-client.ts";
import { FINGER, add, cavityOf, faceAt, fractions, thickOf, isEqual, maxOf, minusPick, mm, modeOf, plus, remove, renumberHolders, toRatios, widthsOf, zonesKey, type Axis, type Mode, opening } from "../model/dividers.ts";
import { tintColors, type Tint } from "./bin-draw.ts";

export interface DivState {
  mode: Record<Axis, Mode>;
  /** The Custom widths when the switch went to Equal, restored when it goes back with the same number (N-03b). */
  last: Partial<Record<Axis, number[]>>;
}

/** What a control action changes: zone ratios, and the holders renumbered with them (N-07). */
export interface DivChange {
  zonesX?: string;
  zonesY?: string;
  holders?: { dividerLabels: string; holderTexts: BinSpec["holderTexts"]; labels?: LabelEntry[]; dropped: number };
}

export const AXES: readonly Axis[] = ["x", "y"];
export const AXIS_NAME: Record<Axis, string> = { x: "Across", y: "Front to back" };

/** N-02: the switch as read when a bin is opened. */
export const openDivState = (spec: BinSpec): DivState => ({ mode: { x: modeOf(spec, "x"), y: modeOf(spec, "y") }, last: {} });

const ones = (n: number) => Array.from({ length: n }, () => "1").join(",");

/** Can − / + act? (N-03: − is off at 1, + is off at the most; Custom + needs a space of 21.5 mm.) */
export function canStep(spec: BinSpec, st: DivState, a: Axis): { minus: boolean; plus: boolean } {
  const w = widthsOf(spec, a), n = w.length;
  return { minus: n > 1, plus: st.mode[a] === "equal" ? n < maxOf(spec, a) : !!plus(w, thickOf(spec)) };
}

/** N-03a: − and +. Null when the button is off. */
export function stepDivider(spec: BinSpec, st: DivState, a: Axis, dir: 1 | -1): DivChange | null {
  const s = withDefaults(spec), w = widthsOf(s, a), n = w.length, can = canStep(s, st, a), key = zonesKey(a);
  if (dir > 0 ? !can.plus : !can.minus) return null;
  if (st.mode[a] === "equal") {
    if (dir > 0) return { [key]: ones(n + 1) };
    return { [key]: ones(n - 1), holders: renumberHolders(s, a, { remove: n - 2 }) };
  }
  if (dir > 0) {
    const r = plus(w, thickOf(s))!;
    return { [key]: toRatios(r.w), holders: renumberHolders(s, a, { add: r.k, w: r.w }) };
  }
  const k = minusPick(w);
  return { [key]: toRatios(remove(w, k, thickOf(s))), holders: renumberHolders(s, a, { remove: k }) };
}

/**
 * N-03b: flip the switch (mutates st.mode). To Equal spreads the same number evenly; back to Custom with the
 * same number restores the last positions. Null when nothing is saved (to Custom, or already even).
 */
export function setDivMode(spec: BinSpec, st: DivState, a: Axis, mode: Mode): DivChange | null {
  if (st.mode[a] === mode) return null;
  const s = withDefaults(spec), w = widthsOf(s, a), key = zonesKey(a);
  st.mode[a] = mode;
  if (mode === "equal") {
    if (isEqual(w)) return null;
    st.last[a] = w;
    return { [key]: ones(w.length) };
  }
  const last = st.last[a];
  if (last && last.length === w.length && !isEqual(last)) return { [key]: toRatios(last) };
  return null;
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** T265: the total over both directions: "No dividers · 1 compartment", "2 dividers · 4 compartments". */
export function divSummary(spec: BinSpec): string {
  const s = withDefaults(spec), nx = widthsOf(s, "x").length, ny = widthsOf(s, "y").length, d = nx - 1 + (ny - 1);
  return `${d ? count(d, "divider") : "No dividers"} · ${count(nx * ny, "compartment")}`;
}

/** The caption beside the stepper: "1 column: 98 mm", Equal "2 columns: each 48.3 mm", Custom "2 rows: 40 · 56.5 mm". */
export function divCaption(spec: BinSpec, st: DivState, a: Axis): string {
  const w = widthsOf(withDefaults(spec), a);
  const n = count(w.length, a === "x" ? "column" : "row");
  if (w.length === 1) return `${n}: ${mm(w[0]!)} mm`;
  return `${n}: ${st.mode[a] === "equal" ? `each ${mm(w[0]!)}` : w.map(mm).join(" · ")} mm`;
}

/** N-03: the two blocks for the Dividers group. Wire them with wireDividerBlocks(). */
export function dividerBlocksHtml(spec: BinSpec, st: DivState, idp = "dv"): string {
  return `<p class="dv-total" data-testid="dv-total" aria-live="polite">${divSummary(spec)}</p>` + AXES.map((a) => {
    const n = widthsOf(withDefaults(spec), a).length, can = canStep(spec, st, a), name = AXIS_NAME[a];
    const seg = (["equal", "custom"] as const).map((m) => `<label><input type="radio" name="${idp}-mode-${a}" value="${m}" data-dv-mode="${a}"${st.mode[a] === m ? " checked" : ""}><span>${m === "equal" ? "Equal" : "Custom"}</span></label>`).join("");
    return `<div class="dv-block wide" data-axis="${a}" data-mode="${st.mode[a]}">
      <div class="dv-head"><span class="dv-name" id="${idp}-name-${a}">${name}</span><div class="seg dv-mode" role="radiogroup" aria-label="${name}: spacing">${seg}</div></div>
      <div class="dv-line"><div class="step-row dv-step"><button type="button" class="ghost" data-dv-step="${a}" data-d="-1" aria-label="${name}: one divider less"${can.minus ? "" : " disabled"}>−</button><output class="dv-n" id="${idp}-n-${a}" aria-label="${name}: dividers">${n - 1}</output><button type="button" class="ghost" data-dv-step="${a}" data-d="1" aria-label="${name}: one divider more"${can.plus ? "" : " disabled"}>+</button></div>
      <span class="dv-cap muted" id="${idp}-cap-${a}" data-testid="dv-cap-${a}">${divCaption(spec, st, a)}</span></div>
    </div>`;
  }).join("");
}

/** Update the blocks in place (no rebuild, so focus stays on the button that was pressed). */
export function updateDividerBlocks(root: ParentNode, spec: BinSpec, st: DivState) {
  const total = root.querySelector<HTMLElement>(".dv-total");
  if (total) total.textContent = divSummary(spec);
  for (const a of AXES) {
    const b = root.querySelector<HTMLElement>(`.dv-block[data-axis="${a}"]`);
    if (!b) continue;
    const can = canStep(spec, st, a);
    b.dataset.mode = st.mode[a];
    b.querySelector<HTMLOutputElement>(".dv-n")!.textContent = String(widthsOf(withDefaults(spec), a).length - 1);
    b.querySelector<HTMLElement>(".dv-cap")!.textContent = divCaption(spec, st, a);
    b.querySelector<HTMLButtonElement>('[data-d="-1"]')!.disabled = !can.minus;
    b.querySelector<HTMLButtonElement>('[data-d="1"]')!.disabled = !can.plus;
    for (const r of b.querySelectorAll<HTMLInputElement>("[data-dv-mode]")) r.checked = r.value === st.mode[a];
  }
}

/**
 * Clicks and switch changes. `apply` gets the change (it writes the ratio fields and re-reads); `onMode` runs after
 * every switch flip, so the caller can show Top when a direction goes to Custom.
 */
export function wireDividerBlocks(root: HTMLElement, io: { spec: () => BinSpec; state: () => DivState; apply: (c: DivChange) => void; onMode?: (a: Axis, m: Mode) => void; refresh: () => void }) {
  root.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button[data-dv-step]");
    if (!b || b.disabled) return;
    const c = stepDivider(io.spec(), io.state(), b.dataset.dvStep as Axis, Number(b.dataset.d) > 0 ? 1 : -1);
    if (c) io.apply(c);
  });
  root.addEventListener("change", (e) => {
    const r = e.target as HTMLInputElement;
    if (!r.dataset?.dvMode) return;
    e.stopPropagation(); // screen state only: the form's own change handler must not run for it
    const a = r.dataset.dvMode as Axis, m = r.value as Mode;
    const c = setDivMode(io.spec(), io.state(), a, m);
    if (c) io.apply(c); else io.refresh();
    io.onMode?.(a, m);
  });
}

// ---- the Top drawing (N-04) ---------------------------------------------------------------------------
const n2 = (x: number) => String(Math.round(x * 100) / 100);
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const TEXT_PX = 13, CHAR_EM = 0.6;

/** T218: the generator's answer for the drawing. While a divider is dragged, only one already in memory (no ask per
 *  frame); otherwise asked, and undefined until it lands (the caller redraws on onPlan when `checking`). */
const answerFor = (s: BinSpec, dragging: boolean): PlanAnswer | undefined => (dragging ? planNow(s) ?? probeNow(s) : answers.plan(s));

export interface TopOpts {
  /** The largest size the drawing may take, in px. */
  maxW?: number; maxH?: number;
  /** Freeze the scale (px per mm), from press to release (N-05b). */
  scale?: number;
  idp?: string;
  /** N-05: knobs and grab bars on the dividers of these Custom directions. */
  modes?: Record<Axis, Mode>;
  /** The selected divider (knobs filled). */
  sel?: { a: Axis; k: number } | null;
  /** While dragging: the two spaces beside it light up; `tag` is the snap name; `removing` once off the bin. */
  drag?: { a: Axis; k: number; tag: string; removing: boolean; bubble: string; finger?: { x: number; y: number } } | null;
  /** N-06: hovering an edge strip: where a new divider would go (mm of its middle), or no room. */
  hover?: { a: Axis; at: number; ok: boolean; bubble: string; finger?: { x: number; y: number } } | null;
  /** N-10: touch sizes (28px knobs with 44px targets, 44px bar and edge strip). Default: a phone width or a coarse pointer. */
  touch?: boolean;
}

/** N-10: phone or coarse pointer. */
export const touchUi = () => typeof matchMedia === "function" && matchMedia("(max-width: 900px), (pointer: coarse)").matches;

/** The + in a circle, as two lines about the circle's center (a text glyph sits off center). 8px arms end to end. */
const cross = (x: number, y: number, k: number) => [[4 * k, 0], [0, 4 * k]].map(([dx, dy]) => `<line class="dv-cross" x1="${n2(x - dx!)}" y1="${n2(y - dy!)}" x2="${n2(x + dx!)}" y2="${n2(y + dy!)}" stroke-width="${n2(2 * k)}"/>`).join("");

/** N-04: the flat top view, hinge at the top, handle at the bottom. Returns the SVG and the px-per-mm it used. */
export function topSvg(spec: BinSpec, tint: Tint, o: TopOpts = {}): { html: string; scale: number; checking: boolean } {
  const s = withDefaults(spec), plan = planOf(s), c = tintColors(tint), idp = o.idp ?? "dv";
  const ans = answerFor(s, !!o.drag), gp = ans?.plan;
  const rim = s.wallThickness + 2; // the wall plus a little of the rim, as in the frame
  const touch = o.touch ?? touchUi();
  // T193: the add strip (24px, 44px with a finger) sits against the wall and the edge captions sit outside it,
  // so a caption never covers a place that adds a divider.
  const stripPx = touch ? 30 : 24, gap = stripPx + 16;
  const ow = plan.w + 2 * rim, oh = plan.h + 2 * rim;
  const scale = o.scale ?? Math.max(0.5, Math.min(((o.maxW ?? 520) - 2 * gap) / ow, ((o.maxH ?? 520) - 2 * gap) / oh, 4.5));
  const k = 1 / scale; // mm per px
  const pad = gap * k, vw = ow + 2 * pad, vh = oh + 2 * pad;
  const Y = (y: number) => -y; // planOf: y grows toward the hinge; the SVG draws the hinge at the top
  const out: string[] = [];
  const rect = (x0: number, y0: number, x1: number, y1: number) => `x="${n2(x0)}" y="${n2(Y(y1))}" width="${n2(x1 - x0)}" height="${n2(y1 - y0)}"`;
  const ch = Math.min(6, Math.min(ow, oh) * 0.08);
  // The rim: an outline with cut corners, in dk with the bd outline.
  const X0 = -ow / 2, X1 = ow / 2, Y0 = -oh / 2, Y1 = oh / 2;
  const pts = [[X0 + ch, Y0], [X1 - ch, Y0], [X1, Y0 + ch], [X1, Y1 - ch], [X1 - ch, Y1], [X0 + ch, Y1], [X0, Y1 - ch], [X0, Y0 + ch]].map(([x, y]) => `${n2(x!)},${n2(Y(y!))}`).join(" ");
  out.push(`<polygon class="dv-rim" points="${pts}" style="fill:${c.dk};stroke:${c.bd}" stroke-width="${n2(1.25 * k)}"/>`);
  // The add strips' looks, one outside each wall, drawn here so the snap ticks stay on top of them.
  const sw = stripPx * k;
  if (o.modes) {
    const hw = plan.w / 2, hh = plan.h / 2;
    const band = (e: string, x0: number, y0: number, w: number, h: number) => `<rect class="dv-addband" data-edge="${e}" x="${n2(x0)}" y="${n2(y0)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(4 * k)}" stroke-width="${n2(1 * k)}" stroke-dasharray="${n2(3 * k)} ${n2(2 * k)}"/>`;
    out.push(band("back", -hw, -oh / 2 - sw, plan.w, sw), band("front", -hw, oh / 2, plan.w, sw), band("left", -ow / 2 - sw, -hh, sw, plan.h), band("right", ow / 2, -hh, sw, plan.h));
  }
  const nw = narrowWarnings(s, ans), narrow = (i: number, j: number) => nw.cols.includes(i) || nw.rows.includes(j);
  for (const cell of plan.cells) out.push(`<rect class="dv-cell${narrow(cell.i, cell.j) ? " narrow" : ""}" data-cell="${cell.i},${cell.j}" ${rect(cell.x0, cell.y0, cell.x1, cell.y1)} style="fill:${narrow(cell.i, cell.j) ? "var(--warn-l)" : c.bg}"/>`);
  // Scoops: a soft ramp on their wall, as deep as the real radius.
  for (const e of ["front", "back", "left", "right"] as const) {
    if (!({ front: s.scoopFront, back: s.scoopBack, left: s.scoopLeft, right: s.scoopRight })[e]) continue;
    const r = Math.min(gp ? scoopRadiusOf(s, gp, e) : 0, e === "left" || e === "right" ? plan.w : plan.h); // none drawn until the generator says
    if (r <= 0) continue;
    const hw = plan.w / 2, hh = plan.h / 2;
    const [x0, y0, x1, y1, rot] = e === "left" ? [-hw, -hh, -hw + r, hh, 0] : e === "right" ? [hw - r, -hh, hw, hh, 180] : e === "front" ? [-hw, -hh, hw, -hh + r, 270] : [-hw, hh - r, hw, hh, 90];
    out.push(`<rect class="dv-scoop" data-scoop="${e}" ${rect(x0, y0, x1, y1)} fill="url(#${idp}-scoop-${e})"/>`);
    out.push(`<defs><linearGradient id="${idp}-scoop-${e}" gradientTransform="rotate(${rot} .5 .5)"><stop offset="0" stop-color="${c.bd}" stop-opacity=".45"/><stop offset="1" stop-color="${c.bd}" stop-opacity="0"/></linearGradient></defs>`);
  }
  const dr = o.drag, hot = (i: number, j: number) => !!dr && !dr.removing && (dr.a === "x" ? i : j) >= dr.k && (dr.a === "x" ? i : j) <= dr.k + 1;
  if (dr) for (const cell of plan.cells) if (hot(cell.i, cell.j)) out.push(`<rect class="dv-hot" data-hot="${cell.i},${cell.j}" ${rect(cell.x0, cell.y0, cell.x1, cell.y1)}/>`);
  plan.dividers.forEach((d, n) => {
    const a: Axis = n < plan.nx - 1 ? "x" : "y", k = a === "x" ? n : n - (plan.nx - 1);
    const on = dr && dr.a === a && dr.k === k;
    out.push(`<rect class="dv-div${on ? (dr!.removing ? " removing" : " drag") : ""}" data-div="${a}${k}" ${rect(d.x0, d.y0, d.x1, d.y1)} style="fill:${c.bd}"/>`);
  });
  // N-05a: while dragging, the five snap places as ticks on the edge, and a dashed line when one is taken.
  if (dr && !dr.removing) {
    const C = dr.a === "x" ? plan.w : plan.h;
    for (const f of fractions(C, s.dividerThickness)) {
      const p = f.at + s.dividerThickness / 2 - C / 2, tk = 5 * k;
      out.push(dr.a === "x" ? `<line class="dv-tick" x1="${n2(p)}" x2="${n2(p)}" y1="${n2(plan.h / 2 + rim)}" y2="${n2(plan.h / 2 + rim + tk)}" stroke-width="${n2(k)}"/>` : `<line class="dv-tick" y1="${n2(Y(p))}" y2="${n2(Y(p))}" x1="${n2(-plan.w / 2 - rim)}" x2="${n2(-plan.w / 2 - rim - tk)}" stroke-width="${n2(k)}"/>`);
      if (f.name === dr.tag) out.push(dr.a === "x" ? `<line class="dv-snap" x1="${n2(p)}" x2="${n2(p)}" y1="${n2(-oh / 2)}" y2="${n2(oh / 2)}" stroke-width="${n2(k)}" stroke-dasharray="${n2(4 * k)} ${n2(3 * k)}"/>` : `<line class="dv-snap" y1="${n2(Y(p))}" y2="${n2(Y(p))}" x1="${n2(-ow / 2)}" x2="${n2(ow / 2)}" stroke-width="${n2(k)}" stroke-dasharray="${n2(4 * k)} ${n2(3 * k)}"/>`);
    }
  }
  // The label shelf, over the spaces at its real depth, fr at 75%. A vertical slot has no shelf: only its thin
  // holder on the label wall, as long as its card + 3.
  // T248: every whole-side label of a list bin (an old bin: its edge label).
  for (const v of edgeViews(s)) {
    const vslot = s.labels ? v.labelStyle === "vslot" : !!gp?.vslot;
    if (vslot && gp) {
      // The vertical slot's holder: its card (the generator's vcard) + 3, card thickness + 1.1 deep (drawing only).
      const e = v.labelEdge, sd = v.cardThickness + 1.1, len = (s.labels ? 30 : gp.vcard[0]!) + 3;
      const along = e === "back" || e === "front", wall = (along ? plan.h : plan.w) / 2;
      const near = e === "back" || e === "right" ? wall - sd : -wall;
      const [x0, y0, x1, y1] = along ? [-len / 2, near, len / 2, near + sd] : [near, -len / 2, near + sd, len / 2];
      out.push(`<rect class="dv-shelf" data-edge="${e}" ${rect(x0, y0, x1, y1)} style="fill:${c.fr}" fill-opacity=".75"/>`);
    } else if (gp || v.labelStyle !== "vslot") { // a vslot that does not fit falls back to the shelf
      const sd = v.labelHeight, hw = plan.w / 2, hh = plan.h / 2;
      const e = v.labelEdge;
      const [x0, y0, x1, y1] = e === "back" ? [-hw, hh - sd, hw, hh] : e === "front" ? [-hw, -hh, hw, -hh + sd] : e === "left" ? [-hw, -hh, -hw + sd, hh] : [hw - sd, -hh, hw, hh];
      out.push(`<rect class="dv-shelf" data-edge="${e}" ${rect(x0, y0, x1, y1)} style="fill:${c.fr}" fill-opacity=".75"/>`);
      const t = v.labelText.trim();
      if (t) {
        const along = e === "back" || e === "front", fs = Math.min(11 * k, sd * 0.7), cx = (x0 + x1) / 2, cy = Y((y0 + y1) / 2);
        if (t.length * fs * CHAR_EM < (along ? x1 - x0 : y1 - y0) * 0.95) out.push(`<text class="dv-shelf-t" x="${n2(cx)}" y="${n2(cy)}" font-size="${n2(fs)}"${along ? "" : ` transform="rotate(${e === "left" ? -90 : 90} ${n2(cx)} ${n2(cy)})"`} style="fill:${c.frInk}">${esc(t)}</text>`);
      }
    }
  }
  // N-04a: card holders at their real place, shown only.
  const { faces } = faceStatuses(s, plan, ans);
  out.push(`<defs><pattern id="${idp}-hatch" patternUnits="userSpaceOnUse" width="${n2(4 * k)}" height="${n2(4 * k)}" patternTransform="rotate(45)"><rect width="${n2(4 * k)}" height="${n2(4 * k)}" style="fill:var(--bad-l)"/><rect width="${n2(1.5 * k)}" height="${n2(4 * k)}" style="fill:var(--bad)"/></pattern></defs>`);
  for (const cell of plan.cells) for (const f of FACES) {
    const key = `${cell.i},${cell.j},${f}`, st = faces.get(key);
    if (!st?.placed) continue;
    const vert = f === "left" || f === "right", along = vert ? cell.y1 - cell.y0 : cell.x1 - cell.x0;
    const len = Math.min((st.cardLength ?? 20) + 3, along), dep = Math.max(1.6, 7 * k);
    // Where the generator puts the holder; a skipped one has no place, so it is hatched mid-face.
    const mid = (vert ? st.y : st.x) ?? (vert ? (cell.y0 + cell.y1) / 2 : (cell.x0 + cell.x1) / 2);
    const [x0, y0, x1, y1] = vert
      ? (f === "left" ? [cell.x0, mid - len / 2, cell.x0 + dep, mid + len / 2] : [cell.x1 - dep, mid - len / 2, cell.x1, mid + len / 2])
      : (f === "front" ? [mid - len / 2, cell.y0, mid + len / 2, cell.y0 + dep] : [mid - len / 2, cell.y1 - dep, mid + len / 2, cell.y1]);
    const bad = !st.ok && !st.checking; // checking: drawn plain mid-face until the generator places it
    out.push(`<rect class="dv-holder${st.checking ? " checking" : bad ? " nofit" : ""}" data-holder="${key}"${bad ? ` fill="url(#${idp}-hatch)"` : ""} ${rect(x0, y0, x1, y1)} rx="${n2(dep * 0.2)}" stroke-width="${n2(1.25 * k)}"/>`);
    const txt = holderTextOf(s, key) || s.cardText.trim();
    const fs = Math.min(dep * 0.8, 9 * k), cx = (x0 + x1) / 2, cy = Y((y0 + y1) / 2);
    if (txt && st.ok && txt.length * fs * CHAR_EM < len) out.push(`<text class="dv-holder-t" x="${n2(cx)}" y="${n2(cy)}" font-size="${n2(fs)}"${vert ? ` transform="rotate(-90 ${n2(cx)} ${n2(cy)})"` : ""}>${esc(txt)}</text>`);
  }
  // Sizes in each space: one line, else two, else turned 90°, else left out.
  const fs = TEXT_PX * k, lh = fs * 1.2;
  for (const cell of plan.cells) {
    const w = cell.x1 - cell.x0, h = cell.y1 - cell.y0, cx = (cell.x0 + cell.x1) / 2, cy = Y((cell.y0 + cell.y1) / 2);
    const a = mm(w), b = mm(h), one = `${a} × ${b}`, tw = (t: string) => t.length * fs * CHAR_EM;
    const size = `data-size="${one}"`;
    let t = "";
    if (tw(one) < w * 0.9 && lh < h * 0.9) t = `<text class="dv-size" ${size} x="${n2(cx)}" y="${n2(cy)}" font-size="${n2(fs)}">${one}</text>`;
    else if (Math.max(tw(`${a} ×`), tw(b)) < w * 0.9 && 2 * lh < h * 0.9) t = `<text class="dv-size" ${size} x="${n2(cx)}" y="${n2(cy - lh / 2)}" font-size="${n2(fs)}"><tspan x="${n2(cx)}">${a} ×</tspan><tspan x="${n2(cx)}" dy="${n2(lh)}">${b}</tspan></text>`;
    else if (tw(one) < h * 0.9 && lh < w * 0.9) t = `<text class="dv-size" ${size} x="${n2(cx)}" y="${n2(cy)}" font-size="${n2(fs)}" transform="rotate(-90 ${n2(cx)} ${n2(cy)})">${one}</text>`;
    out.push(`<g class="dv-space${narrow(cell.i, cell.j) ? " narrow" : ""}" data-space="${cell.i},${cell.j}" ${size}>${t}</g>`);
  }
  // T193 (was N-06, Custom only): in both modes an add zone on each wall: a strip outside the wall (24px, 30px
  // with a finger) that also reaches over the rim and 24px into the bin (at most a quarter of the inside); in
  // the corners the nearest wall wins (the inside part is cut at 45°). Drawn before the dividers' bars and
  // knobs, so those win. All four strips are drawn (above); the + marks, one in the middle of each space that can
  // split, sit on the hinge and left ones.
  if (o.modes) {
    const hw = plan.w / 2, hh = plan.h / 2, d = Math.min(24 * k, plan.w / 4, plan.h / 4);
    const cls = (a: Axis) => `dv-add${o.hover && o.hover.a === a && !o.hover.ok ? " full" : ""}`;
    const poly = (q: number[][]) => q.map(([x, y]) => `${n2(x!)},${n2(y!)}`).join(" ");
    const zone: Record<"back" | "front" | "left" | "right", number[][]> = {
      back: [[-hw, -oh / 2 - sw], [hw, -oh / 2 - sw], [hw, -hh], [hw - d, -hh + d], [-hw + d, -hh + d], [-hw, -hh]],
      front: [[-hw, oh / 2 + sw], [hw, oh / 2 + sw], [hw, hh], [hw - d, hh - d], [-hw + d, hh - d], [-hw, hh]],
      left: [[-ow / 2 - sw, -hh], [-ow / 2 - sw, hh], [-hw, hh], [-hw + d, hh - d], [-hw + d, -hh + d], [-hw, -hh]],
      right: [[ow / 2 + sw, -hh], [ow / 2 + sw, hh], [hw, hh], [hw - d, hh - d], [hw - d, -hh + d], [hw, -hh]],
    };
    for (const e of ["back", "front"] as const) out.push(`<polygon class="${cls("x")}" data-edge-add="x" data-edge="${e}" points="${poly(zone[e])}"/>`);
    for (const e of ["left", "right"] as const) out.push(`<polygon class="${cls("y")}" data-edge-add="y" data-edge="${e}" points="${poly(zone[e])}"/>`);
    if (!o.hover && !dr) for (const a of AXES) for (const m of plusMarks(s, a)) {
      if (m.px * scale < (touch ? 68 : 42)) continue; // too narrow on screen: clear of the knobs; the strip still works
      const r = (touch ? 12 : 10) * k, [x, y] = a === "x" ? [m.at - plan.w / 2, -oh / 2 - sw / 2] : [-ow / 2 - sw / 2, Y(m.at - plan.h / 2)];
      const name = `Add a divider ${a === "x" ? "across" : "front to back"}, in the middle of ${a === "x" ? "column" : "row"} ${m.k + 1} of ${m.n}, ${mm(m.px)} mm`;
      out.push(`<g class="dv-plus-btn" data-testid="dv-plus" data-plus-a="${a}" data-plus-k="${m.k}" tabindex="0" role="button" aria-label="${name}">${touch ? `<circle class="dv-plus-hit" cx="${n2(x)}" cy="${n2(y)}" r="${n2(22 * k)}"/>` : ""}<circle class="dv-plus-c" cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" stroke-width="${n2(1.5 * k)}"/>${cross(x, y, k)}</g>`);
    }
    const hv = o.hover;
    if (hv) {
      const C = hv.a === "x" ? plan.w : plan.h, p = hv.at - C / 2, kr = 9 * k;
      if (hv.ok) {
        const da = `stroke-width="${n2(1.5 * k)}" stroke-dasharray="${n2(4 * k)} ${n2(3 * k)}"`;
        out.push(hv.a === "x" ? `<line class="dv-addline" x1="${n2(p)}" x2="${n2(p)}" y1="${n2(-hh)}" y2="${n2(hh)}" ${da}/>` : `<line class="dv-addline" y1="${n2(Y(p))}" y2="${n2(Y(p))}" x1="${n2(-hw)}" x2="${n2(hw)}" ${da}/>`);
        const [px, py] = hv.a === "x" ? [p, -oh / 2 - kr - k] : [-ow / 2 - kr - k, Y(p)];
        out.push(`<g class="dv-plus"><circle cx="${n2(px)}" cy="${n2(py)}" r="${n2(kr)}" stroke-width="${n2(2 * k)}"/>${cross(px, py, k)}</g>`);
      }
      const fsb = 12 * k, bw = hv.bubble.length * fsb * CHAR_EM + 16 * k, bh = 24 * k;
      let bx = hv.a === "x" ? Math.max(-ow / 2 + bw / 2, Math.min(ow / 2 - bw / 2, p)) : -ow / 2 + bw / 2 + 4 * k, by = hv.a === "x" ? -oh / 2 + bh / 2 + 4 * k : Y(p) - bh;
      // T193: with a finger, the bubble sits 56px above it, as when dragging.
      if (hv.finger) { bx = Math.max(-vw / 2 + bw / 2, Math.min(vw / 2 - bw / 2, hv.finger.x)); by = Math.max(-vh / 2 + bh / 2, hv.finger.y - 56 * k); }
      out.push(`<g class="dv-bubble${hv.ok ? "" : " removing"}" data-testid="dv-bubble"><rect x="${n2(bx - bw / 2)}" y="${n2(by - bh / 2)}" width="${n2(bw)}" height="${n2(bh)}" rx="${n2(6 * k)}"/><text x="${n2(bx)}" y="${n2(by)}" font-size="${n2(fsb)}">${esc(hv.bubble)}</text></g>`);
    }
  }
  // N-05: grab targets (16px bar) and an 18px knob at both ends, just outside the bin, on Custom dividers.
  // N-11: each Custom divider is one slider stop (its bar), named for the two spaces beside it.
  const stop = (a: Axis, ki: number) => {
    const w = widthsOf(s, a), n = w.length - 1, [l, r] = a === "x" ? ["left", "right"] : ["front", "back"];
    return `tabindex="0" role="slider" aria-orientation="${a === "x" ? "horizontal" : "vertical"}" aria-label="Divider ${ki + 1} of ${n}, ${a === "x" ? "across" : "front to back"}" aria-valuenow="${n2(w[ki]!)}" aria-valuemin="0" aria-valuemax="${n2(w[ki]! + w[ki + 1]!)}" aria-valuetext="${mm(w[ki]!)} mm ${l}, ${mm(w[ki + 1]!)} mm ${r}"`;
  };
  if (o.modes) plan.dividers.forEach((d, n) => {
    const a: Axis = n < plan.nx - 1 ? "x" : "y", ki = a === "x" ? n : n - (plan.nx - 1);
    const on = (dr && dr.a === a && dr.k === ki) || (o.sel && o.sel.a === a && o.sel.k === ki);
    const id = `data-dv-axis="${a}" data-dv-k="${ki}"`, hb = (touch ? 22 : 8) * k, kr = (touch ? 14 : 9) * k, off = kr + 1 * k, hr = 22 * k;
    // N-10: an unseen 44px circle round each knob; drawn after the strips, so a knob wins over the strip.
    const hit = (x: number, y: number) => touch ? `<circle class="dv-knob-hit" ${id} cx="${n2(x)}" cy="${n2(y)}" r="${n2(hr)}"/>` : "";
    const cx = (d.x0 + d.x1) / 2, cy = (d.y0 + d.y1) / 2;
    if (a === "x") {
      out.push(`<rect class="dv-bar" ${id} ${stop(a, ki)} x="${n2(cx - hb)}" y="${n2(-oh / 2)}" width="${n2(2 * hb)}" height="${n2(oh)}"/>`);
      for (const yy of [-oh / 2 - off, oh / 2 + off]) out.push(hit(cx, yy) + `<circle class="dv-knob${on ? " on" : ""}" ${id} cx="${n2(cx)}" cy="${n2(yy)}" r="${n2(kr)}" stroke-width="${n2(2 * k)}"/>`);
    } else {
      out.push(`<rect class="dv-bar" ${id} ${stop(a, ki)} x="${n2(-ow / 2)}" y="${n2(Y(cy) - hb)}" width="${n2(ow)}" height="${n2(2 * hb)}"/>`);
      for (const xx of [-ow / 2 - off, ow / 2 + off]) out.push(hit(xx, Y(cy)) + `<circle class="dv-knob${on ? " on" : ""}" ${id} cx="${n2(xx)}" cy="${n2(Y(cy))}" r="${n2(kr)}" stroke-width="${n2(2 * k)}"/>`);
    }
  });
  if (dr) {
    const d = plan.dividers[dr.a === "x" ? dr.k : plan.nx - 1 + dr.k];
    if (d) {
      const fsb = 12 * k, bw = dr.bubble.length * fsb * CHAR_EM + 16 * k, bh = 24 * k;
      let bx = dr.a === "x" ? (d.x0 + d.x1) / 2 : -ow / 2 + bw / 2 + 4 * k, by = dr.a === "x" ? -oh / 2 + bh / 2 + 4 * k : Y((d.y0 + d.y1) / 2) - bh;
      // N-10: with a finger, the bubble sits 56px above it, so the finger does not hide it.
      if (dr.finger) { bx = Math.max(-vw / 2 + bw / 2, Math.min(vw / 2 - bw / 2, dr.finger.x)); by = Math.max(-vh / 2 + bh / 2, dr.finger.y - 56 * k); }
      out.push(`<g class="dv-bubble${dr.removing ? " removing" : ""}" data-testid="dv-bubble"><rect x="${n2(bx - bw / 2)}" y="${n2(by - bh / 2)}" width="${n2(bw)}" height="${n2(bh)}" rx="${n2(6 * k)}"/><text x="${n2(bx)}" y="${n2(by)}" font-size="${n2(fsb)}">${esc(dr.bubble)}</text></g>`);
    }
  }
  const cap = (x: number, y: number, t: string, rot = 0) => `<text class="dv-edge" x="${n2(x)}" y="${n2(y)}" font-size="${n2(11 * k)}" letter-spacing="${n2(1.54 * k)}"${rot ? ` transform="rotate(${rot} ${n2(x)} ${n2(y)})"` : ""}>${t}</text>`;
  const g2 = (stripPx + 9) * k; // T193: the name's middle, in a 16px band outside the add strip
  out.push(cap(0, -oh / 2 - g2, "HINGE"), cap(0, oh / 2 + g2, "HANDLE"), cap(-ow / 2 - g2, 0, "LEFT", -90), cap(ow / 2 + g2, 0, "RIGHT", 90));
  const html = `<svg class="dv-top-svg" style="--dv-ink:${c.ink}" viewBox="${n2(-vw / 2)} ${n2(-vh / 2)} ${n2(vw)} ${n2(vh)}" width="${Math.round(vw * scale)}" height="${Math.round(vh * scale)}" role="img" aria-label="Top view: ${divSummary(s)}" data-nx="${plan.nx}" data-ny="${plan.ny}">${out.join("")}</svg>`;
  return { html: (o.modes ? `<p class="dv-hint" data-testid="dv-hint">${topHint(s, touch)}</p>` : "") + html, scale, checking: !ans };
}

/** T193: the one-line hint above the Top drawing. */
export function topHint(spec: BinSpec, touch: boolean): string {
  const s = withDefaults(spec);
  if (AXES.every((a) => !plus(widthsOf(s, a), thickOf(s)))) return "No room for another divider: each compartment needs 10 mm.";
  return touch ? "Tap + to split a compartment. Slide along an edge to place it." : "Click + to split a compartment, or anywhere along an edge to place a divider.";
}

/** T193: the + marks: one per space that can split (21.5 mm or more, fewer than 8 spaces); `at` is where the new divider's middle goes. */
export function plusMarks(spec: BinSpec, a: Axis): { k: number; n: number; at: number; px: number }[] {
  const s = withDefaults(spec), w = widthsOf(s, a), t = thickOf(s), C = cavityOf(s, a);
  return w.flatMap((x, k) => {
    const at = (k > 0 ? faceAt(w, k - 1, t) + t : 0) + x / 2;
    return x >= 21.5 && w.length < 8 && add(w, at, C, t) ? [{ k, n: w.length, at, px: x }] : [];
  });
}

/** N-06b: one line under the drawing for the selected divider. */
export function dividerBarHtml(spec: BinSpec, sel: { a: Axis; k: number } | null): string {
  if (!sel) return "";
  const w = widthsOf(spec, sel.a);
  if (sel.k >= w.length - 1) return "";
  const [lo, hi] = sel.a === "x" ? ["left", "right"] : ["handle side", "hinge side"];
  return `<span class="dv-bar-name">Divider ${sel.k + 1} of ${w.length - 1} · ${sel.a === "x" ? "across" : "front to back"}</span>`
    + `<span>${mm(w[sel.k]!)} mm ${lo}</span><span>${mm(w[sel.k + 1]!)} mm ${hi}</span>`
    + `<button type="button" class="btn sm" data-dvbar="-1" aria-label="− 1 mm">− 1<span class="dv-mm"> mm</span></button><button type="button" class="btn sm" data-dvbar="1" aria-label="+ 1 mm">+ 1<span class="dv-mm"> mm</span></button><button type="button" class="btn sm" data-dvbar="remove">Remove</button>`;
}

/**
 * N-08: too narrow. Warn, never block; used only by this control. One line per narrow column or row:
 * a finger needs about 20 mm (at the label edge, counted under the shelf), and a scoop that is deeper than
 * the space along its wall leaves no flat floor.
 */
/** N-07a: one line per placed card holder with no room for a card, named as Card holders names spaces. */
export function noFitLines(spec: BinSpec, ans: PlanAnswer | undefined = answers.plan(spec)): string[] {
  const s = withDefaults(spec), plan = planOf(s), { results } = faceStatuses(s, plan, ans);
  const colName = (i: number, n: number) => (i === 0 ? "Left column" : i === n - 1 ? "Right column" : n === 3 ? "Middle column" : `Column ${i + 1}`);
  const rowName = (j: number, n: number) => (j === 0 ? "Handle row" : j === n - 1 ? "Hinge row" : n === 3 ? "Middle row" : `Row ${j + 1}`);
  return results.flatMap((r) => {
    const m = /compartment \[(\d+), (\d+)\] \w+ side has ([\d.]+) mm clear.*\((\d+) mm\) needs (\d+) mm/.exec(r.reason);
    if (r.ok || !m) return [];
    const i = Number(m[1]), j = Number(m[2]);
    const where = [plan.nx > 1 ? colName(i, plan.nx) : "", plan.ny > 1 ? rowName(j, plan.ny) : ""].filter(Boolean).join(", ").toLowerCase().replace(/^./, (c) => c.toUpperCase());
    return [`No card fits in ${where || "this bin"}: ${m[3]} mm clear, the ${m[4]} mm card needs ${m[5]} mm.`];
  });
}

export function narrowWarnings(spec: BinSpec, ans: PlanAnswer | undefined = answers.plan(spec)): { lines: string[]; cols: number[]; rows: number[] } {
  const s = withDefaults(spec), plan = planOf(s), gp = ans?.plan; // scoop radius and the shelf come from the generator
  const colW = Array.from({ length: plan.nx }, (_, i) => { const c = plan.cells.find((q) => q.i === i && q.j === 0)!; return c.x1 - c.x0; });
  const rowH = Array.from({ length: plan.ny }, (_, j) => { const c = plan.cells.find((q) => q.i === 0 && q.j === j)!; return c.y1 - c.y0; });
  const colName = (i: number, n: number) => (i === 0 ? "Left column" : i === n - 1 ? "Right column" : n === 3 ? "Middle column" : `Column ${i + 1}`);
  const rowName = (j: number, n: number) => (j === 0 ? "Handle row" : j === n - 1 ? "Hinge row" : n === 3 ? "Middle row" : `Row ${j + 1}`);
  const scoopOn = { front: s.scoopFront, back: s.scoopBack, left: s.scoopLeft, right: s.scoopRight };
  type Hit = { line: string; finger: boolean };
  const check = (sizes: number[], lo: "left" | "front", hi: "right" | "back", name: (k: number, n: number) => string, word: string): (Hit | null)[] =>
    sizes.map((w, k, a) => {
      if (a.length === 1) return null;
      const n = a.length, edge = k === 0 ? lo : k === n - 1 ? hi : null;
      if (edge && scoopOn[edge] && gp) { const r = scoopRadiusOf(s, gp, edge); if (w < r) return { line: `${name(k, n)} is ${mm(w)} mm ${word}: the ${mm(r)} mm scoop fills it, with no flat floor.`, finger: false }; }
      // Under the label shelf: the part the shelf leaves open (a vertical slot has no shelf). Unknown until the answer.
      const shelf = edgeViews(s).find((v) => v.labelEdge === edge && v.labelStyle !== "vslot"); // T248: a list bin's shelf on this side
      const atLabel = !!gp && (s.labels ? !!shelf : !!s.label && edge === s.labelEdge && !gp.vslot);
      const op = !atLabel ? w : s.labels ? opening(w, true, shelf!.labelHeight) : w - shelfOverlap(gp!, edge === "left" || edge === "right" ? plan.w : plan.h);
      if (op < FINGER) return { line: atLabel ? `${name(k, n)} opens ${mm(op)} mm under the label shelf. A finger needs about 20 mm.` : `${name(k, n)} is ${mm(w)} mm ${word}. A finger needs about 20 mm.`, finger: true };
      return null;
    });
  const c = check(colW, "left", "right", colName, "wide"), r = check(rowH, "front", "back", rowName, "deep");
  const group = (hits: (Hit | null)[], sizes: number[], plural: string, word: string): string[] => {
    const all = hits.length > 1 && hits.every((h) => h?.finger) && sizes.every((w) => Math.abs(w - sizes[0]!) < 0.05);
    return all ? [`All ${hits.length} ${plural} are ${mm(sizes[0]!)} mm ${word}. A finger needs about 20 mm.`] : hits.flatMap((h) => (h ? [h.line] : []));
  };
  let lines = [...group(c, colW, "columns", "wide"), ...group(r, rowH, "rows", "deep")];
  if (lines.length > 3) lines = [...lines.slice(0, 3), `+ ${lines.length - 3} more`];
  return { lines, cols: c.flatMap((h, i) => (h ? [i] : [])), rows: r.flatMap((h, j) => (h ? [j] : [])) };
}
