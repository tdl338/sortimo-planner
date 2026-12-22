// Lane N (T122) N-05 / N-06a: drag a Custom divider in the Top drawing. Only the two spaces beside it change;
// it stops 10 mm before its neighbor; snaps to 1/2, 1/3, 2/3, 1/4, 3/4, else whole mm on the left (handle)
// side. While dragging only the SVG is redrawn, at the scale frozen at the press (N-05b), with pointer
// capture on the box (which is never replaced). Esc puts it back. More than 48px outside the bin removes it.
import type { BinSpec } from "../model/bin.ts";
import { add, cavityOf, faceAt, thickOf, mm, move, nudge, remove, renumberHolders, toRatios, widthsOf, zonesKey, type Axis } from "../model/dividers.ts";
import type { DivChange, TopOpts } from "./divider-control.ts";

export interface DragIO {
  spec: () => BinSpec;
  /** Redraw the box's SVG for this spec with these options; returns the scale used. */
  draw: (spec: BinSpec, o: Partial<TopOpts>) => number;
  /** On release: write the change and call read(). */
  apply: (c: DivChange) => void;
  /** Selection changes (for the divider bar, N-06b). */
  select?: (sel: { a: Axis; k: number } | null) => void;
}

export const PRESS_PX = 3, REMOVE_PX = 48;
/** N-10: with a finger a press selects until it moves 6px, and removing needs 72px outside the bin. */
export const TOUCH_PRESS_PX = 6, TOUCH_REMOVE_PX = 72;

/** The bubble text: "40 · 56.5 mm", plus the snap name. */
export const bubbleOf = (w: number[], k: number, tag: string) => `${mm(w[k]!)} · ${mm(w[k + 1]!)} mm${tag ? ` · ${tag}` : ""}`;

export function wireTopDrag(box: HTMLElement, io: DragIO) {
  let g: {
    a: Axis; k: number; id: number; x0: number; y0: number; w0: number[]; C: number; grab: number;
    scale: number; live: boolean; w: number[]; tag: string; removing: boolean; spec0: BinSpec; touch: boolean;
  } | null = null;
  const svg = () => box.querySelector<SVGSVGElement>("svg.dv-top-svg");
  /** Pointer to mm from the left (x) or handle (y) inner wall. */
  const toMm = (a: Axis, cx: number, cy: number, C: number) => {
    const s = svg(), m = s?.getScreenCTM();
    if (!s || !m) return 0;
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return a === "x" ? p.x + C / 2 : -p.y + C / 2;
  };
  /** The pointer in SVG units (for the bubble above a finger). */
  const at = (cx: number, cy: number) => { const m = svg()?.getScreenCTM(); if (!m) return undefined; const p = new DOMPoint(cx, cy).matrixTransform(m.inverse()); return { x: p.x, y: p.y }; };
  const outside = (cx: number, cy: number, far: number) => {
    const r = box.querySelector(".dv-rim")?.getBoundingClientRect();
    if (!r) return false;
    const dx = Math.max(r.left - cx, cx - r.right, 0), dy = Math.max(r.top - cy, cy - r.bottom, 0);
    return Math.max(dx, dy) > far;
  };
  let hovering = false;
  const addAt = (a: Axis, cx: number, cy: number) => {
    const spec = io.spec(), w = widthsOf(spec, a), C = cavityOf(spec, a), at = toMm(a, cx, cy, C);
    return { spec, w, at, r: add(w, at, C, thickOf(spec)) };
  };
  const end = () => { if (g && box.hasPointerCapture(g.id)) box.releasePointerCapture(g.id); g = null; };

  box.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const strip = (e.target as Element).closest<SVGElement>("[data-edge-add]");
    if (strip) {
      const a = strip.dataset.edgeAdd as Axis, h = addAt(a, e.clientX, e.clientY);
      hovering = false;
      if (!h.r) return;
      io.select?.({ a, k: h.r.k });
      io.apply({ [zonesKey(a)]: toRatios(h.r.w), holders: renumberHolders(h.spec, a, { add: h.r.k, w: h.r.w }) });
      return;
    }
    const t = (e.target as Element).closest<SVGElement>("[data-dv-k]");
    if (!t) { io.select?.(null); return; }
    const a = t.dataset.dvAxis as Axis, k = Number(t.dataset.dvK), spec = io.spec();
    const w0 = widthsOf(spec, a), C = cavityOf(spec, a);
    io.select?.({ a, k });
    const scale = io.draw(spec, { sel: { a, k } });
    const at = toMm(a, e.clientX, e.clientY, C);
    g = { a, k, id: e.pointerId, x0: e.clientX, y0: e.clientY, w0, C, grab: at - faceAt(w0, k, thickOf(spec)), scale, live: false, w: w0, tag: "", removing: false, spec0: spec, touch: e.pointerType === "touch" };
    box.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  box.addEventListener("pointermove", (e) => {
    if (!g) {
      const strip = (e.target as Element).closest<SVGElement>("[data-edge-add]");
      if (strip) {
        const a = strip.dataset.edgeAdd as Axis, h = addAt(a, e.clientX, e.clientY);
        const bubble = h.r ? `${mm(h.r.w[h.r.k]!)} · ${mm(h.r.w[h.r.k + 1]!)} mm${h.r.tag ? ` · ${h.r.tag}` : ""}` : "No room: each space needs 10 mm";
        const mid = h.r ? faceAt(h.r.w, h.r.k, thickOf(h.spec)) + thickOf(h.spec) / 2 : h.at;
        io.draw(h.spec, { hover: { a, at: mid, ok: !!h.r, bubble } });
        hovering = true;
      } else if (hovering) { hovering = false; io.draw(io.spec(), {}); }
      return;
    }
    if (e.pointerId !== g.id) return;
    if (!g.live && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < (g.touch ? TOUCH_PRESS_PX : PRESS_PX)) return;
    g.live = true;
    g.removing = outside(e.clientX, e.clientY, g.touch ? TOUCH_REMOVE_PX : REMOVE_PX);
    const finger = g.touch ? at(e.clientX, e.clientY) : undefined;
    const key = zonesKey(g.a);
    if (g.removing) {
      const j = remove(g.w0, g.k, thickOf(g.spec0));
      io.draw(g.spec0, { scale: g.scale, sel: { a: g.a, k: g.k }, drag: { a: g.a, k: g.k, tag: "", removing: true, bubble: `Let go to remove · ${mm(j[g.k]!)} mm`, finger } });
      return;
    }
    const r = move(g.w0, g.k, toMm(g.a, e.clientX, e.clientY, g.C) - g.grab, g.C, true, thickOf(g.spec0));
    g.w = r.w; g.tag = r.tag;
    io.draw({ ...g.spec0, [key]: toRatios(r.w) }, { scale: g.scale, sel: { a: g.a, k: g.k }, drag: { a: g.a, k: g.k, tag: r.tag, removing: false, bubble: bubbleOf(r.w, g.k, r.tag), finger } });
  });
  const up = (e: PointerEvent) => {
    if (!g || e.pointerId !== g.id) return;
    const d = g; end();
    if (!d.live) return; // a press that moved less than 3px (6px with a finger) only selects
    const key = zonesKey(d.a);
    if (d.removing) {
      io.select?.(null);
      io.apply({ [key]: toRatios(remove(d.w0, d.k, thickOf(d.spec0))), holders: renumberHolders(d.spec0, d.a, { remove: d.k }) });
    } else io.apply({ [key]: toRatios(d.w) });
  };
  box.addEventListener("pointerup", up);
  box.addEventListener("pointerleave", () => { if (hovering && !g) { hovering = false; io.draw(io.spec(), {}); } });
  box.addEventListener("pointercancel", (e) => { if (g && e.pointerId === g.id) { const d = g; end(); io.draw(d.spec0, { sel: { a: d.a, k: d.k } }); } });
  // N-11: arrows move the focused divider to the next whole mm (Shift: 5 mm); Delete removes it and focuses the next one.
  box.addEventListener("keydown", (e) => {
    const t = (e.target as Element).closest<SVGElement>(".dv-bar[data-dv-k]");
    if (!t || g) return;
    const a = t.dataset.dvAxis as Axis, k = Number(t.dataset.dvK), spec = io.spec(), w = widthsOf(spec, a), key = zonesKey(a);
    const focus = (kk: number) => box.querySelector<SVGElement>(`.dv-bar[data-dv-axis="${a}"][data-dv-k="${kk}"]`)?.focus();
    const step = e.shiftKey ? 5 : 1;
    const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key as string];
    if (d) { e.preventDefault(); io.apply({ [key]: toRatios(nudge(w, k, d)) }); focus(k); return; }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault(); io.select?.(null);
      io.apply({ [key]: toRatios(remove(w, k, thickOf(spec))), holders: renumberHolders(spec, a, { remove: k }) });
      focus(Math.min(k, w.length - 3));
    }
  });
  // Esc puts it back (and closes the selection when not dragging).
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !box.isConnected) return;
    if (g) { const d = g; end(); io.draw(d.spec0, { sel: { a: d.a, k: d.k } }); return; }
    io.select?.(null);
  });
}

/** N-06b: the divider bar's − 1 mm, + 1 mm and Remove. */
export function wireDividerBar(bar: HTMLElement, io: { spec: () => BinSpec; sel: () => { a: Axis; k: number } | null; apply: (c: DivChange) => void; select: (s: { a: Axis; k: number } | null) => void }) {
  bar.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("[data-dvbar]"), sel = io.sel();
    if (!b || !sel) return;
    const spec = io.spec(), w = widthsOf(spec, sel.a), key = zonesKey(sel.a);
    if (b.dataset.dvbar === "remove") { io.select(null); io.apply({ [key]: toRatios(remove(w, sel.k, thickOf(spec))), holders: renumberHolders(spec, sel.a, { remove: sel.k }) }); }
    else io.apply({ [key]: toRatios(nudge(w, sel.k, Number(b.dataset.dvbar))) });
  });
  bar.addEventListener("keydown", (e) => e.stopPropagation());
}
