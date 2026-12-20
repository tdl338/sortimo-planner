// EX-01: how long a bin takes to render, and how long a queue has left. Pure functions, so the Export
// tab, the guided Export step and the top-bar pill (SH-01) all say the same thing.
//
// CALIBRATION (T70, 2026-12-20). Real renders of the current generator, one at a time in the render
// worker (Chromium, Apple-silicon laptop, `vite preview` build, generator vendor/sortimo c500814, manifold
// backend, default bin unless noted). `res.ms` from RenderClient; the first render of a fresh worker runs
// 0.1-0.2 s slower than the rest (0.55 s for a 1x1 against 0.35-0.39 s after), and small bins vary by
// about +-0.1 s from run to run:
//
//   footprint  zones     measured s  model s
//   1x1        1x1       0.35-0.39   0.39      (first render 0.47-0.55)
//   1x2        1x1       0.48        0.40
//   2x1        1x1       0.54        0.40
//   2x2        1x1       0.44        0.41
//   2x3        1x1       0.60        0.43
//   3x3        1x1       0.46        0.45
//   4x3        1x1       0.50        0.48
//   4x4        1x1       0.52        0.51
//   6x4        1x1       0.60        0.58
//   6x6        1x1       0.67-0.68   0.68      (H95: 0.67; slot label + lip + scoop: 0.74)
//   6x6        3x3 (9)   0.74        0.75
//   6x6        6x4 (24)  0.86        0.87
//   8x6, H95   8x6 (48)  1.23        1.18
//
// So the time is a fixed start (OpenSCAD boots and BOSL2 loads) plus a little per footprint cell and per
// divider zone. The design's 4/15/44 s figures are older and far above what this generator takes
// (a 6x6 is under a second). Magnets, height and label text change it by less than the noise (1x1 without magnets: 0.33 s).
// Not measured: Firefox, the WebKit page-thread fallback (the page freezes while it renders), phones.
// The estimate is deliberately not scaled to the machine; on a slow one it reads low.
import { zoneRatios, type BinSpec } from "../model/bin.ts";

const BASE_S = 0.38;      // a 1x1 with no dividers, after the worker is warm
const PER_CELL_S = 0.0083; // per 1 x 1 of footprint
const PER_ZONE_S = 0.0085; // per divider zone beyond the first

/** Milliseconds one render of this bin takes (not counting a cache hit, which is instant). */
export function estimateMs(spec: Pick<BinSpec, "footprintX" | "footprintY" | "zonesX" | "zonesY">): number {
  const cells = spec.footprintX * spec.footprintY;
  const zones = zoneRatios(spec.zonesX).values.length * zoneRatios(spec.zonesY).values.length;
  return 1000 * (BASE_S + PER_CELL_S * cells + PER_ZONE_S * (zones - 1));
}

/** The queue states that still have work in them. */
export interface EtaRow { spec: Pick<BinSpec, "footprintX" | "footprintY" | "zonesX" | "zonesY">; status: string; started?: number }

/** Milliseconds left for these rows: queued ones in full, the rendering one minus what it has used (never below 0). */
export function remainingMs(rows: EtaRow[], now: number): number {
  let ms = 0;
  for (const r of rows) {
    if (r.status === "queued") ms += estimateMs(r.spec);
    else if (r.status === "rendering") ms += Math.max(0, estimateMs(r.spec) - (now - (r.started ?? now)));
  }
  return ms;
}

/** "≈ 8 s" under a minute (never less than 1 s), "≈ 2 min" from 60 s up. */
export function fmtApprox(ms: number): string {
  const s = Math.max(1, Math.round(ms / 1000));
  return s < 60 ? `≈ ${s} s` : `≈ ${Math.round(s / 60)} min`;
}
