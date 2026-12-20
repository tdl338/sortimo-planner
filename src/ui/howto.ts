// "How it works" (DO-01): a short plain-text guide. Names such as Sortimo and
// T-BOXX appear as text only, to say which cases the bins fit; no logos, photos,
// brand colors or catalog text.
import { CASES, CELL_MM } from "../model/cases.ts";

/** Link target for other screens (onboarding, hints): `<a href="#howto">`. */
export const HOWTO_HASH = "#howto";

export function mountHowto(el: HTMLElement) {
  const c320 = CASES["320"], c120 = CASES["120"];
  el.innerHTML = `
  <section class="panel about howto" id="howto-page">
    <h2>How it works</h2>
    <p>Sortimo Planner lays out 3D-printed bins for T-BOXX 320, 330 and 120 cases, then exports files you can print.
    Everything runs in this browser tab. Nothing is uploaded.</p>

    <h3 id="howto-grid">Cases and the ${CELL_MM} mm grid</h3>
    <p>Every case is a grid of ${CELL_MM} mm cells. The 320 and 330 are ${c320.cellsX} cells across and ${c320.cellsY} deep.
    The 320 takes bins up to ${c320.maxBinHeightMm} mm tall, the 330 up to ${CASES["330"].maxBinHeightMm} mm.
    A bin covers whole or half cells, in steps of 0.5, up to 8 x 6 cells (one side at most 6).
    Drag bins in the Planner to move them in half-cell steps, press R to rotate, and watch the Checks list for overlaps and bins that stick out.</p>

    <h3 id="howto-120">The 120 half column</h3>
    <p>The T-BOXX 120 is ${c120.cellsX} x ${c120.cellsY} cells. Its left column is only 1.5 cells wide:
    one full cell plus a half cell. Bins with a half cell on one side (1.5 or 2.5) go there,
    and you can rotate a bin (press R) to make it fit. The Planner draws the half column with its own grid lines.</p>

    <h3 id="howto-edges">Label edges: hinge, handle, left, right</h3>
    <p>A bin's label sits on one edge. Edges are named the way you see the case from the front:</p>
    <ul>
      <li><strong>Hinge</strong> is the back, the top edge in the Planner.</li>
      <li><strong>Handle</strong> is the front, the bottom edge in the Planner, where the carrying handle of a 320 or 330 is.</li>
      <li><strong>Left</strong> and <strong>right</strong> are the side edges.</li>
    </ul>
    <p>Pick the label edge in the Bin workshop. The Planner always draws the hinge at the top.</p>

    <h3 id="howto-lid">Lid spots</h3>
    <p>A 320 or 330 lid holds two 120 cases, side by side: a left half and a right half. Add a 120 to the project,
    then choose it under <em>Lid spots</em> in the Planner while a 320 or 330 is selected.
    A 120 on a lid spot is also shown in the 3D tab. Deleting a 120 empties its spot.</p>

    <h3 id="howto-export">Export formats</h3>
    <p>On the Export tab, tick the bins to render, then choose one format:</p>
    <ul>
      <li><strong>Zip of STL files</strong>: one STL per bin.</li>
      <li><strong>One 3MF</strong>: all bins in a single file, with an option for one copy per placed bin.</li>
    </ul>
    <p>Rendering takes a few seconds per bin. You can cancel a row, or the whole run, and switch tabs while it works.</p>

    <h3 id="howto-print">Print tips</h3>
    <ul>
      <li>Set your print bed size (X x Y mm) in the Bin workshop or on Export. The default is 256 x 256 mm. Bins that do not fit are flagged.</li>
      <li>Check the bin height against the case it goes in (the Planner warns about bins that are too tall).</li>
      <li>Do a test with one small bin before you print a whole case. Fit depends on your printer, so measure before you commit hours.</li>
      <li>The 3D preview and the Planner show positions and sizes; the real bin shape comes from rendering it.</li>
    </ul>
    <p class="muted">Not affiliated with Sortimo. See <a href="#about">About</a> for the full notice.</p>
  </section>`;
}
