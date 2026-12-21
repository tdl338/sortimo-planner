// GU-02: guided step 1, Cases. On the left a card per case kind with an outline picture and a -/+ count;
// on the right a chip per case in the project (x removes it), and for each 120 a radio list: left or right spot on the lid of a
// 320/330, or loose. Below it the lid map of every 320/330 shows what sits where (CaseInstance.lidSpots).
import { CASES, kindSubtitle, type CaseKind } from "../model/cases.ts";
import type { CaseInstance, Project } from "../model/project.ts";
import { caseLabel } from "../model/layout.ts";
import { newId, store } from "../state.ts";
import { caseGeom, caseLayersSvg, lidSpotsSvg } from "./case-draw.ts";

const KINDS: CaseKind[] = ["330", "320", "120"];
/** Outline pictures are thumbnails: low detail, about 0.25 px per mm. */
const OUTLINE_PX_PER_MM = 0.25;
const LID_PX_PER_MM = 0.5;
const SIDES = ["Left spot", "Right spot"] as const;
const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

export const NEXT_HINT = "Add a case to go on";

const outline = (kind: CaseKind) => {
  const { W, H } = caseGeom(kind);
  return `<svg class="outline" viewBox="0 0 ${W} ${H}" role="img" aria-label="Outline of a ${CASES[kind].name}">${caseLayersSvg(kind, OUTLINE_PX_PER_MM)}</svg>`;
};

/** Where a 120 sits now: "<lid case id>:<0|1>" or "loose". */
export function spotOf(p: Project, small: CaseInstance): string {
  for (const c of p.cases) {
    const i = c.lidSpots?.indexOf(small.id) ?? -1;
    if (i >= 0) return `${c.id}:${i}`;
  }
  return "loose";
}

/** Puts a 120 on a lid spot ("<case id>:<0|1>") or loose; a 120 sits on one spot, so it leaves the old one. */
export function setSpot(p: Project, smallId: string, where: string) {
  for (const c of p.cases) if (c.lidSpots?.includes(smallId)) c.lidSpots = c.lidSpots.map((s) => (s === smallId ? null : s)) as [string | null, string | null];
  const m = /^(.+):([01])$/.exec(where);
  const lid = m && p.cases.find((c) => c.id === m[1] && CASES[c.kind].lidSpots > 0);
  if (!m || !lid) return;
  const spots = lid.lidSpots ?? [null, null];
  spots[Number(m[2])] = smallId;
  lid.lidSpots = spots;
}

function removeCase(p: Project, id: string) {
  p.cases = p.cases.filter((x) => x.id !== id);
  for (const x of p.cases) if (x.lidSpots) x.lidSpots = x.lidSpots.map((s) => (s === id ? null : s)) as [string | null, string | null];
}

/** Asks first when the case already holds bins, like the Planner. */
function confirmRemove(p: Project, c: CaseInstance) {
  return !c.placements.length || confirm(`Remove ${caseLabel(p, c)} and its ${c.placements.length} bins?`);
}

export function mountCasesStep(el: HTMLElement) {
  el.innerHTML = `
    <section class="step-cases">
      <div class="sc-left">
        <h2>Which cases do you have?</h2>
        <p class="muted">Set how many of each. A T-BOXX 120 can hook onto the lid of a 320 or 330.</p>
        <div class="kinds">
          ${KINDS.map((k) => `
            <div class="kind" data-kind="${k}">
              ${outline(k)}
              <div class="kind-text"><strong>${CASES[k].name}</strong><span class="sub muted">${kindSubtitle(k)}</span></div>
              <div class="count">
                <button type="button" class="ghost" data-less="${k}" aria-label="One less ${k}">−</button>
                <output data-count="${k}" aria-label="${k} count">0</output>
                <button type="button" class="ghost" data-more="${k}" aria-label="One more ${k}">+</button>
              </div>
            </div>`).join("")}
        </div>
      </div>
      <div class="sc-right">
        <h3>In this project</h3>
        <ul id="case-chips" class="chips"></ul>
        <div id="smalls"></div>
        <div id="lids"></div>
      </div>
    </section>`;
  const $ = <T extends Element>(sel: string) => el.querySelector<T>(sel)!;

  const render = () => {
    const p = store.project;
    const focus = document.activeElement as HTMLInputElement | null; // a re-render must not drop keyboard focus
    const refocus = focus && el.contains(focus) && focus.type === "radio" ? `input[name="${focus.name}"][value="${focus.value}"]` : "";
    for (const k of KINDS) {
      const n = p.cases.filter((c) => c.kind === k).length;
      $(`[data-count="${k}"]`).textContent = String(n);
      $(`.kind[data-kind="${k}"]`).classList.toggle("on", n > 0);
      $<HTMLButtonElement>(`[data-less="${k}"]`).disabled = n === 0;
    }
    $("#case-chips").innerHTML = p.cases.map((c) => `<li class="chip" data-case="${c.id}"><span>${esc(caseLabel(p, c))}</span>` +
      `<button type="button" class="x" data-del="${c.id}" aria-label="Remove ${esc(caseLabel(p, c))}" title="Remove">×</button></li>`).join("") || `<li class="muted">No cases yet.</li>`;

    // Each 120: loose, or on the left or right spot of any 320/330. A taken spot is off until its 120 moves.
    const lids = p.cases.filter((c) => CASES[c.kind].lidSpots > 0);
    const smalls = p.cases.filter((c) => c.kind === "120");
    $("#smalls").innerHTML = smalls.map((s) => {
      const at = spotOf(p, s), name = `spot-${s.id}`;
      const opt = (value: string, label: string, taker?: CaseInstance) =>
        `<label class="opt"><input type="radio" name="${name}" value="${value}"${at === value ? " checked" : ""}${taker ? " disabled" : ""}> ${esc(label)}${taker ? ` <span class="muted">(${esc(caseLabel(p, taker))} is there)</span>` : ""}</label>`;
      return `<fieldset class="where" data-small="${s.id}"><legend>${esc(caseLabel(p, s))}</legend>` + opt("loose", "Loose") +
        lids.flatMap((l) => SIDES.map((side, i) => {
          const taker = p.cases.find((x) => x.id === l.lidSpots?.[i] && x.id !== s.id);
          return opt(`${l.id}:${i}`, `${side} on ${caseLabel(p, l)}`, taker);
        })).join("") +
        (lids.length ? "" : `<p class="muted">Add a 320 or 330 to hook it onto a lid.</p>`) + `</fieldset>`;
    }).join("");

    // The lid map: what sits on each 320/330 lid.
    $("#lids").innerHTML = lids.length && smalls.length ? `<h3>Lid map</h3><div class="lids">` + lids.map((l) => {
      const names = (l.lidSpots ?? [null, null]).map((id) => { const c = id && smalls.find((x) => x.id === id); return c ? caseLabel(p, c) : null; });
      return `<figure class="lid" data-lid="${l.id}"><svg class="lidmap" viewBox="0 0 444 358" role="img" aria-label="Lid of ${esc(caseLabel(p, l))}: ${esc(names.map((n, i) => `${SIDES[i]!.toLowerCase()} ${n ?? "empty"}`).join(", "))}">${lidSpotsSvg(names, LID_PX_PER_MM)}</svg>` +
        `<figcaption>${esc(caseLabel(p, l))} lid</figcaption></figure>`;
    }).join("") + `</div>` : "";
    if (refocus) el.querySelector<HTMLInputElement>(refocus)?.focus();
  };

  el.addEventListener("click", (ev) => {
    const t = (ev.target as Element).closest<HTMLElement>("[data-more],[data-less],[data-del]");
    if (!t) return;
    const p = store.project;
    if (t.dataset.more) store.update((pr) => { pr.cases.push({ id: newId("case"), kind: t.dataset.more as CaseKind, placements: [] }); });
    else {
      // "−" takes the newest case of the kind off.
      const target = t.dataset.del ? p.cases.find((c) => c.id === t.dataset.del) : p.cases.filter((c) => c.kind === t.dataset.less).at(-1);
      if (target && confirmRemove(p, target)) store.update((pr) => { removeCase(pr, target.id); });
    }
  });
  el.addEventListener("change", (ev) => {
    const r = ev.target as HTMLInputElement;
    const small = r.type === "radio" && (r.closest("fieldset.where") as HTMLElement | null)?.dataset.small;
    if (small) store.update((pr) => { setSpot(pr, small, r.value); });
  });

  render();
  const off = store.subscribe(() => { if (!el.isConnected) off(); else render(); });
}
