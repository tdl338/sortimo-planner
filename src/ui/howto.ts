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
    <div class="about-cols">
    <section>
    <h3 id="howto-grid">Cases and the ${CELL_MM} mm grid</h3>
    <p>Every case is a grid of ${CELL_MM} mm cells. The 320 and 330 are ${c320.cellsX} cells across and ${c320.cellsY} deep.
    The 320 takes bins up to ${c320.maxBinHeightMm} mm tall, the 330 up to ${CASES["330"].maxBinHeightMm} mm.
    A bin covers whole or half cells, in steps of 0.5, up to 8 x 6 cells (one side at most 6).
    Drag bins in the Planner and they snap to the floor nodes, one whole cell at a time (arrow keys do the same). Press R to rotate and Delete to remove the selected bin.
    A drop on a spot that is taken or off the floor nodes is refused. A whole bin dropped on a half space (the 120's half column, or a half-cell gap beside a 1.5 bin) is trimmed to half a cell across to fill it; a library bin becomes a separate copy, and the note under the plan offers Undo.
    The Checks list names overlaps, bins that stick out and bins off the nodes.</p>
    </section>
    <section>
    <h3 id="howto-120">The 120 half column</h3>
    <p>The T-BOXX 120 is ${c120.cellsX} x ${c120.cellsY} cells, and its left edge is a half column: half a cell wide (1.5 cells with the column next to it), drawn hatched in the Planner.
    A bin with a half cell on one side (1.5 or 2.5) puts that half in the half column. When you drop one in the 120 it turns to fit on its own and shows a <em>rotated</em> tag.
    Whole bins sit to the right of it.</p>
    </section>
    <section>
    <h3 id="howto-edges">Label edges: hinge, handle, left, right</h3>
    <p>A bin's label sits on one edge. Edges are named the way you see the case from the front:</p>
    <ul>
      <li><strong>Hinge</strong> is the back, the top edge in the Planner.</li>
      <li><strong>Handle</strong> is the front, the bottom edge in the Planner, where the carrying handle of a 320 or 330 is.</li>
      <li><strong>Left</strong> and <strong>right</strong> are the side edges.</li>
    </ul>
    <p>Pick the label edge from the four pictures in guided step 3 (Bins) or in the Bin workshop. Turning a bin to fit does not change its label edge. The Planner always draws the hinge at the top.</p>
    </section>
    <section>
    <h3 id="howto-lid">Lid spots</h3>
    <p>A 320 or 330 lid holds two 120 cases, side by side: a left spot and a right spot. Add a 120 to the project,
    select the 320 or 330 in the Planner, then click a spot on the lid map to put a 120 on it. Click a filled spot to clear it.
    The 3D tab shows the 120s on their lids, and its stack panel can unhook them too. Deleting a 120 empties its spot.</p>
    </section>
    <section>
    <h3 id="howto-3d">The Assembly view</h3>
    <p>Drag to orbit, scroll to zoom, click a case to select it. The whole project is shown: each 320/330 with its lid and the 120s on it is one stack, and the stacks stand side by side.
    Exploded lifts the lid and the 120s; Closed puts the lid flush; Side by side puts the lid, with its 120s on it, beside the box. The 320/330 handle is on the near long edge.
    Boxes and lids are drawn at the real outer size (444 x 358 mm); the 120 is drawn to its grid.
    Bins are open trays at their real footprint and height, in the tint they have in the plan, with the dividers and the label shelf on the edge they really sit on.
    To see one bin's real shape, render it in the Bin workshop.</p>
    </section>
    <section>
    <h3 id="howto-export">Export formats</h3>
    <p>The Export tab (or guided step 4) lists the bins by case; placed bins are picked for you. Start the run, then download from the Files panel:</p>
    <ul>
      <li><strong>STL per bin (.zip)</strong>: one STL per bin, ready as soon as the first bin is done.</li>
      <li><strong>One 3MF per case</strong>: unlocks when every bin is done, with an option for one copy per placed bin.</li>
    </ul>
    <p>Rendering takes a few seconds per bin. You can pause, cancel a row or the whole run, retry a failed bin, and switch tabs while it works: the top bar shows the progress.</p>
    </section>
    <section>
    <h3 id="howto-print">Print tips</h3>
    <ul>
      <li>Set your print bed size (X x Y mm) in the Bin workshop or on Export. The default is 256 x 256 mm. Bins that do not fit are flagged.</li>
      <li>Check the bin height against the case it goes in (the Planner warns about bins that are too tall).</li>
      <li>Do a test with one small bin before you print a whole case. Fit depends on your printer, so measure before you commit hours.</li>
      <li>The 3D preview and the Planner show positions and sizes; the real bin shape comes from rendering it.</li>
    </ul>
    </section>
    </div>
    <p class="muted">Not affiliated with Sortimo. See <a href="#about">About</a> for the full notice.</p>
  </section>`;
}
