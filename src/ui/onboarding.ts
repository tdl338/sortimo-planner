// ON-01: first-visit onboarding. Shown only with no saved project and no #hash.
import { store } from "../state.ts";
import { parseProject } from "../model/codec.ts";
import { HOWTO_HASH } from "./howto.ts";

const KEY = "sortimo-planner/project";

/** True on a first visit: nothing saved in this browser yet. */
export function isFirstVisit(): boolean {
  try { return localStorage.getItem(KEY) === null; } catch { return true; }
}

export function mountOnboarding(el: HTMLElement, go: (hash: string) => void) {
  el.innerHTML = `
    <section class="panel about" id="onboarding">
      <h2>Plan your Sortimo bins</h2>
      <div style="display:flex;gap:16px;flex-wrap:wrap;margin:16px 0">
        <div class="panel" style="flex:1;min-width:220px">
          <h3>Guided</h3>
          <p class="muted">Step by step: cases, layout, bins, export.</p>
          <button id="onb-guided">Start guided</button>
        </div>
        <div class="panel" style="flex:1;min-width:220px">
          <h3>Free canvas</h3>
          <p class="muted">Place cases and bins however you like.</p>
          <button id="onb-free">Open the canvas</button>
        </div>
      </div>
      <p>
        <button class="ghost" id="onb-bin">Design a bin first</button>
        <button class="ghost" id="onb-open">Open a project file (.json)</button>
        <input type="file" id="onb-file" accept=".json,application/json" hidden>
        <a href="${HOWTO_HASH}" id="onb-howto">How it works</a>
      </p>
      <p class="muted">No account. Projects save in this browser.</p>
      <p id="onb-msg" class="muted" role="alert"></p>
    </section>`;
  const $ = <T extends HTMLElement>(id: string) => el.querySelector<T>("#" + id)!;
  // Until the guided flow (GU-01) lands, Guided opens the Planner.
  $("onb-guided").onclick = () => go("planner");
  $("onb-free").onclick = () => go("planner");
  $("onb-bin").onclick = () => go("workshop");
  const file = $<HTMLInputElement>("onb-file");
  $("onb-open").onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files?.[0];
    file.value = "";
    if (!f) return;
    try {
      store.replace(parseProject(await f.text()));
      go("planner");
    } catch (e) {
      $("onb-msg").textContent = `Could not open ${f.name}: ${(e as Error).message}`;
    }
  };
}
