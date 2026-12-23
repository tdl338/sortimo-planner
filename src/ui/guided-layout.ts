// GU-03: guided step 2, Layout. One case at a time: "Fill the T-BOXX 120", chips for the cases done and
// the current one, "n of N filled", then the planner for that case (its size palette and library cards
// only offer what has a valid free spot under the landing rule, PL-01).
import { CASES } from "../model/cases.ts";
import { caseLabel, findFreeSpot, rectOf } from "../model/layout.ts";
import type { CaseInstance, Project } from "../model/project.ts";
import { store } from "../state.ts";
import { mountStepEditor } from "./guided-edit.ts";
import { setStepTail } from "./guided.ts";
import { mountPlanner, selectCase } from "./planner.ts";

const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
let currentId: string | null = null;
store.onSwitch(() => { currentId = null; }); // A60: a duplicate has the same case ids

const filled = (p: Project, c: CaseInstance) => c.placements.reduce((a, q) => { const r = rectOf(p.library, q); return a + (r ? r.w * r.h : 0); }, 0);
/** Full when not even a 1 x 1 or a half-cell bin has a valid free spot left. */
const isFull = (p: Project, c: CaseInstance) =>
  ![{ footprintX: 1, footprintY: 1 }, { footprintX: 0.5, footprintY: 1 }, { footprintX: 1, footprintY: 0.5 }].some((f) =>
    ([0, 90, 180, 270] as const).some((rot) => findFreeSpot(p.library, c, f, rot)));

export function mountLayoutStep(el: HTMLElement) {
  const p = store.project;
  if (!p.cases.length) {
    el.innerHTML = `<section class="step-layout"><h2>Layout</h2><p class="muted">No cases yet. Go back to Cases and add one.</p></section>`;
    return;
  }
  if (!currentId || !p.cases.some((c) => c.id === currentId)) currentId = (p.cases.find((c) => !isFull(p, c)) ?? p.cases[0]!).id;
  selectCase(currentId);
  el.innerHTML = `<section class="step-layout">
    <header class="gl-head"><h2 id="gl-title"></h2><span id="gl-fill" class="muted"></span></header>
    <div class="chips gl-cases" role="tablist" aria-label="Cases"></div>
    <div id="gl-planner"></div>
  </section>`;
  const head = () => {
    const pr = store.project, c = pr.cases.find((x) => x.id === currentId);
    if (!c) return;
    const def = CASES[c.kind], f = filled(pr, c);
    el.querySelector<HTMLElement>(".step-layout")!.dataset.kind = c.kind; // K-14: the plan column's width follows the case
    setStepTail(el, `case ${pr.cases.indexOf(c) + 1} of ${pr.cases.length}`);
    el.querySelector("#gl-title")!.textContent = `Fill the ${def.name}${pr.cases.filter((x) => x.kind === c.kind).length > 1 || c.name ? ` (${caseLabel(pr, c)})` : ""}`;
    el.querySelector("#gl-fill")!.textContent = `${+f.toFixed(2)} of ${def.cellsX * def.cellsY} filled`;
    el.querySelector(".gl-cases")!.innerHTML = pr.cases.map((x) => {
      const full = isFull(pr, x), cur = x.id === currentId;
      return `<button type="button" role="tab" class="chip gl-case${cur ? " current" : ""}${full ? " done" : ""}" data-gl-case="${x.id}" aria-selected="${cur}">${full ? "✓ " : ""}${esc(caseLabel(pr, x))}</button>`;
    }).join("");
  };
  el.querySelector(".gl-cases")!.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("[data-gl-case]");
    if (!b || b.dataset.glCase === currentId) return;
    currentId = b.dataset.glCase!;
    mountLayoutStep(el);
  });
  mountPlanner(el.querySelector<HTMLElement>("#gl-planner")!);
  // I-10: the selected bin's edge cards, rotated note and fit chips lead the right panel.
  const edit = document.createElement("section");
  edit.id = "gl-edit"; edit.className = "gl-edit"; edit.hidden = true;
  el.querySelector(".planner-cols > .library")?.prepend(edit);
  mountStepEditor(edit);
  head();
  const off = store.subscribe(() => { if (!el.isConnected) return off(); head(); });
}
