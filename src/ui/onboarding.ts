// ON-01: first-visit onboarding. Shown only with no saved project and no #hash.
import { store } from "../state.ts";
import { isEmpty, parseProject } from "../model/codec.ts";
import { migrate, type Project } from "../model/project.ts";
import { GUIDED_HASH } from "./guided.ts";
import { HOWTO_HASH } from "./howto.ts";

const KEY = "sortimo-planner/project";
/** I-17: the project New or Open replaced, so onboarding can still offer it as Recent. */
const RECENT_KEY = "sortimo-planner/recent";
/** `#start` always shows this screen ("New" lands here). */
export const START_HASH = "start";

function load(key: string): Project | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const p = migrate(JSON.parse(raw));
    return isEmpty(p) ? null : p;
  } catch { return null; }
}

/** The project New or Open last replaced (the project switcher's "Switch to"), or null. */
export function lastReplaced(): Project | null {
  return load(RECENT_KEY);
}

/** The autosaved project if it has work in it, else the last one New or Open replaced, else null. */
function recentProject(): Project | null {
  return load(KEY) ?? load(RECENT_KEY);
}

/** Keeps a project that is about to be replaced as Recent (only one; an empty project is not kept). */
export function rememberRecent(p: Project) {
  if (isEmpty(p)) return;
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(p)); } catch { /* storage full or off: no Recent */ }
}

export function when(ms: number | undefined, now = Date.now()): string {
  if (!ms) return "earlier";
  const min = Math.floor(Math.max(0, now - ms) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const then = new Date(ms), today = new Date(now);
  if (then.toDateString() === today.toDateString()) return "today";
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
  document.body.classList.add("is-onboarding");
  // K-07: a centered column; two cards (Guided is the primary one); the file row and the notes sit under them.
  const dots = [1, 2, 3, 4].map((k) => `<i class="onb-dot">${k}</i>`).join("");
  el.innerHTML = `
    <section class="onboarding" id="onboarding">
      <h1>Plan the inside of your T-BOXX</h1>
      <p class="onb-sub">Choose how you want to start. You can switch later from the top bar.</p>
      <div class="onb-cards">
        <div class="onb-card guided">
          <div class="onb-pic" aria-hidden="true"><span class="onb-steps">${dots}</span></div>
          <h2>Guided</h2>
          <p>Step by step: cases, layout, bins, export.</p>
          <ul class="onb-checks"><li>Four steps, one screen each</li><li>Bins tinted by their size</li><li>Export when the layout is done</li></ul>
          <button type="button" class="primary onb-go" id="onb-guided">Start guided</button>
        </div>
        <div class="onb-card">
          <div class="onb-pic" aria-hidden="true"><span class="onb-grid"></span></div>
          <h2>Free canvas</h2>
          <p>Place cases and bins however you like.</p>
          <ul class="onb-checks"><li>Drag cases and bins anywhere</li><li>All cases on one plan</li><li>Turn and label each bin</li></ul>
          <button type="button" class="onb-go" id="onb-free">Open the canvas</button>
        </div>
      </div>
      <p class="onb-links">
        <button class="ghost" id="onb-bin">Design a bin first (Workshop)</button>
        <button class="ghost" id="onb-open">Open a project file (.json)</button>
        <input type="file" id="onb-file" accept=".json,application/json" hidden>
        ${recent ? `<button class="ghost onb-recent" id="onb-recent" title="Reopen this project">
          <span class="muted">Recent</span> <b id="onb-recent-name"></b> <span class="muted">· ${n} case${n === 1 ? "" : "s"} · edited ${when(recent.edited)}</span></button>` : ""}
      </p>
      <p class="onb-foot muted">No account. Projects save in this browser. <a href="${HOWTO_HASH}" id="onb-howto">How it works</a></p>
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
