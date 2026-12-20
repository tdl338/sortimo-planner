// ON-01: first-visit onboarding. Shown only with no saved project and no #hash.
import { store } from "../state.ts";
import { isEmpty, parseProject } from "../model/codec.ts";
import { migrate, type Project } from "../model/project.ts";
import { GUIDED_HASH } from "./guided.ts";
import { HOWTO_HASH } from "./howto.ts";

const KEY = "sortimo-planner/project";
/** `#start` always shows this screen ("New" lands here). */
export const START_HASH = "start";

/** The autosaved project if it has work in it, else null. */
function recentProject(): Project | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = migrate(JSON.parse(raw));
    return isEmpty(p) ? null : p;
  } catch { return null; }
}

export function when(ms: number | undefined, now = Date.now()): string {
  if (!ms) return "earlier";
  const min = Math.floor(Math.max(0, now - ms) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  if (min < 1440) return `${Math.floor(min / 60)} h ago`;
  return `${Math.floor(min / 1440)} d ago`;
}

/** True on a first visit: nothing saved in this browser yet. */
export function isFirstVisit(): boolean {
  try { return localStorage.getItem(KEY) === null; } catch { return true; }
}

export function mountOnboarding(el: HTMLElement, go: (hash: string) => void) {
  const recent = recentProject();
  const n = recent?.cases.length ?? 0;
  el.innerHTML = `
    <section class="panel about" id="onboarding">
      <h2>Plan your Sortimo bins</h2>
      ${recent ? `<button class="panel" id="onb-recent" style="display:block;width:100%;text-align:left;cursor:pointer">
        <strong>Recent</strong> · <span id="onb-recent-name"></span> · ${n} case${n === 1 ? "" : "s"} · edited ${when(recent.edited)}</button>` : ""}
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
  if (recent) {
    $("onb-recent-name").textContent = recent.name;
    $("onb-recent").onclick = () => { store.replace(recent); go("planner"); };
  }
  $("onb-guided").onclick = () => { store.setUi({ step: "cases" }); go(GUIDED_HASH); };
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
