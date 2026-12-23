import "./fonts.css";
import { canStack } from "./model/stack.ts";
import { cacheSize } from "./ui/auto-render.ts";
import "./style.css";
import { initTheme } from "./theme.ts";
import { RenderClient } from "./render/client.ts";
import { mountWorkshop } from "./ui/workshop.ts";
import { mountPlanner, openLibDrawer } from "./ui/planner.ts";
import { store } from "./state.ts";
import { mountExport } from "./ui/export.ts";
import { mountAbout } from "./ui/about.ts";
import { SETTINGS_HASH, mountSettings } from "./ui/settings.ts";
import { HOWTO_HASH, mountHowto } from "./ui/howto.ts";
import { isFirstVisit, START_HASH, mountOnboarding } from "./ui/onboarding.ts";
import { mountCasesStep } from "./ui/guided-cases.ts";
import { mountExportStep } from "./ui/guided-export.ts";
import { mountBinsStep } from "./ui/guided-bins.ts";
import { mountLayoutStep } from "./ui/guided-layout.ts";
import { GUIDED_HASH, isGuidedHash, mountGuided, mountModeSwitch, stepFromHash } from "./ui/guided.ts";
import type { Step } from "./state.ts";
import { mountExportPill } from "./ui/export-pill.ts";
import { watchButtonIcons } from "./ui/button-icons.ts";
import { mountProjectBar, openShared } from "./ui/projectbar.ts";
import { planHash } from "./ui/switching.ts";
import { SHARE_PREFIX } from "./model/codec.ts";
import { DEFAULT_BIN, cardDefines, setLimitsSource, toDefines } from "./model/bin.ts";
import { addIcon, type IconName } from "./ui/icons.ts";
import { fitFor, fitNow, limitsNow, onPlan, planFor, planStats, preloadRules, probeFor, rulesOnPage } from "./render/plan-client.ts";
import { fitSpec, onDefaults, relimitDefaults, setRulesSource } from "./model/defaults.ts";

initTheme();
const client = new RenderClient();
// T218 (lead): start the rules engine now, in its own worker, so the first check on any screen does not wait for the
// worker, the WASM download and compile (the default bin's answer is kept for new bins).
// T218 (Q64): new bins read the generator's FIT table for the saved defaults, forms its LIMITS; both from the rules worker.
setRulesSource({ fit: fitNow, askFit: fitFor, onLand: onPlan });
setLimitsSource(limitsNow);
if (!(window as { __sortimoNoPreload?: boolean }).__sortimoNoPreload) preloadRules(fitSpec()); // the flag: tests/t218-rules.spec.ts A/B
onDefaults(() => preloadRules(fitSpec()));
onPlan(() => relimitDefaults()); // stored values come into the LIMITS range when it lands

// J-03: the frames' tabs (Plan / Workshop / Assembly / Export). About and How it works are footer links, not tabs.
const TABS: { id: string; label: string; tab?: false; mount: (el: HTMLElement) => void }[] = [
  { id: "planner", label: "Plan", mount: mountPlanner },
  { id: "workshop", label: "Workshop", mount: (el) => mountWorkshop(el, client) },
  { id: "preview", label: "Assembly", mount: (el) => {
    const box = el.appendChild(document.createElement("div"));
    const exportHash = cameFromGuided ? `${GUIDED_HASH}/export` : "export"; // AS-04: where "Export project" goes
    void import("./ui/preview3d.ts").then((m) => { if (box.isConnected) m.mountPreview(box, exportHash); });
  } },
  { id: "export", label: "Export", mount: (el) => mountExport(el, client) },
  { id: "about", label: "About", tab: false, mount: (el) => mountAbout(el, client.generator) },
  { id: HOWTO_HASH.slice(1), label: "How it works", tab: false, mount: mountHowto },
];

const tabs = document.getElementById("tabs")!;
const TAB_ICON: Record<string, IconName> = { planner: "grid", workshop: "cube", preview: "cube", export: "down" };
addIcon(document.getElementById("lib-btn"), "save");
addIcon(document.getElementById("project-share"), "link");
addIcon(document.getElementById("settings-btn"), "gear");
document.getElementById("settings-btn")!.onclick = () => { location.hash = "#" + SETTINGS_HASH; };
watchButtonIcons(); // L-17
const view = document.getElementById("view")!;

/** The 3D tab was opened from Guided (not by a free-canvas tab): its Export project button then goes to the guided Export step. */
let cameFromGuided = false;
function show(id: string) {
  const tab = TABS.find((t) => t.id === id) ?? TABS[1];
  // Set when 3D opens while the mode is guided; kept while 3D stays open (a remount); cleared by any other tab or mode.
  cameFromGuided = tab.id === "preview" && (store.ui.mode === "guided" || (current === "preview" && cameFromGuided));
  current = lastFree = tab.id;
  store.setUi({ mode: "free" });
  for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.tab === tab.id));
  view.replaceChildren();
  tab.mount(view);
  if (location.hash !== "#" + tab.id) history.replaceState(null, "", "#" + tab.id);
}
for (const t of TABS) {
  if (t.tab === false) continue;
  const b = document.createElement("button");
  b.textContent = t.label;
  addIcon(b, TAB_ICON[t.id] ?? "cube");
  b.dataset.tab = t.id;
  b.setAttribute("role", "tab");
  b.onclick = () => show(t.id);
  tabs.append(b);
}
let current = "workshop";
let lastFree = ""; // the free-canvas tab the switch returns to

/** T202: Settings is not a tab: no tab is marked, and the canvas and mode stay what Done returns to. */
function showSettings() {
  for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-selected", "false");
  view.replaceChildren();
  mountSettings(view, () => {
    if (store.ui.mode === "guided") location.hash = `#${GUIDED_HASH}/${store.ui.step}`;
    else show(current);
  });
}

/** GU-01: each step hosts an existing view until GU-03..05 build the real ones (GU-02, GU-03, GU-05 and GU-06 are built). */
const STEP_TAB: Record<Step, string> = { cases: "planner", layout: "planner", bins: "workshop", export: "export" };
function showGuided(step: Step) {
  cameFromGuided = false;
  store.setUi({ mode: "guided", step });
  // L-03: Plan stays the marked tab on all four guided steps.
  for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.tab === "planner"));
  view.replaceChildren();
  mountGuided(view, step, (s, body) => (s === "cases" ? mountCasesStep(body) : s === "bins" ? mountBinsStep(body) : s === "layout" ? mountLayoutStep(body) : s === "export" ? mountExportStep(body, client) : TABS.find((t) => t.id === STEP_TAB[s])!.mount(body)), (h) => { location.hash = "#" + h; });
}
// J-03: "Library · n" opens the bins library: the Plan's library column (the Workshop's own, when there), its search focused.
const libN = document.getElementById("lib-n")!;
const libCount = () => (libN.textContent = String(store.project.library.length));
store.subscribe(libCount);
libCount();
document.getElementById("lib-btn")!.onclick = () => {
  if (store.ui.mode === "guided" || (current !== "planner" && current !== "workshop") || !view.querySelector(".library, .ws-lib")) show("planner");
  openLibDrawer();
  const lib = view.querySelector<HTMLElement>("#lib-drawer, .ws-lib, .library");
  if (!lib) return;
  lib.scrollIntoView({ block: "nearest" });
  (lib.querySelector<HTMLElement>("#lib-search") ?? lib.querySelector<HTMLElement>(".lib-cards li button, button") ?? lib).focus();
  lib.classList.remove("flash");
  void lib.offsetWidth;
  lib.classList.add("flash");
};
mountModeSwitch(document.getElementById("mode-switch")!, (mode) => {
  if (mode === "free") store.setUi({ mode: "free" }); // the canvas it opens (3D too) is not "from Guided"
  location.hash = mode === "guided" ? "#" + GUIDED_HASH + "/" + store.ui.step : "#" + (lastFree || "planner");
});
mountProjectBar(document.getElementById("projectbar")!);
// SH-01: a queue that runs shows in the top bar on every screen; the pill opens the Export view (the guided step in guided mode).
mountExportPill(document.getElementById("export-pill") as HTMLButtonElement, tabs.querySelector('button[data-tab="export"]'), () => {
  location.hash = store.ui.mode === "guided" ? `#${GUIDED_HASH}/export` : "#export";
});

/** #p=<code> opens a shared project (S-01), then drops the code from the URL. */
let opening = ""; // the share code being opened: a second route() for it (load + hashchange) must not ask again
async function route() {
  const hash = location.hash.slice(1);
  document.body.classList.remove("is-onboarding"); // K-07: mountOnboarding sets it again
  if (hash.startsWith(SHARE_PREFIX)) {
    if (opening === hash) return;
    opening = hash;
    const back = store.ui.mode === "guided" ? `${GUIDED_HASH}/${store.ui.step}` : current; // before the link: opening may not happen
    const opened = await openShared(hash.slice(SHARE_PREFIX.length));
    history.replaceState(null, "", `${location.pathname}${location.search}#${opened ? planHash() : back}`);
    opening = "";
    void route();
    return;
  }
  if (hash === START_HASH || (!hash && isFirstVisit())) {
    for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-selected", "false");
    view.replaceChildren();
    mountOnboarding(view, (id) => { location.hash = "#" + id; });
    return;
  }
  if (hash === SETTINGS_HASH) { showSettings(); return; }
  if (isGuidedHash(hash)) { showGuided(stepFromHash(hash) ?? store.ui.step); return; }
  show(hash || "workshop");
}
void route();
addEventListener("hashchange", () => void route());
// A60: another tab changed the open project or a saved bin. The Plan, Cases and Export redraw by themselves; the views
// that work on a copy (the Workshop, step 3, Assembly) are drawn again, keeping a name typed there.
store.onRemote((shown) => {
  if (!shown || document.querySelector("dialog[open]") || !(location.hash === "#preview" || view.querySelector(".ws-cols, .step-bins"))) return;
  const typed = view.querySelector<HTMLInputElement>("#bin-name[data-typed]")?.value;
  void route();
  const box = view.querySelector<HTMLInputElement>("#bin-name");
  if (typed !== undefined && box) { box.value = typed; box.dispatchEvent(new Event("input")); }
});

const engine = document.getElementById("engine")!;
// J-04: keeps watching after a failed load, since Retry restarts the engine; the line changes only when the state does.
let engineState = "loading";
const poll = setInterval(() => {
  const now = client.generator ? "ready" : client.setupError ? `failed:${client.setupError}` : "loading";
  if (now === engineState) return;
  engineState = now;
  if (client.generator) {
    engine.textContent = `Engine ready · generator ${client.generator.slice(0, 7)}`;
    // K-01: once ready, the line leaves the top bar and shows in the footer; loading and failures stay up top.
    engine.classList.add("is-ready");
    const foot = document.getElementById("engine-foot");
    if (foot) foot.textContent = ` · ${engine.textContent}`;
    clearInterval(poll);
  } else if (client.setupError) engine.classList.remove("is-ready"), engine.textContent = `Engine failed to load: ${client.setupError}. Retry a bin to try again, or reload the page.`;
  else engine.textContent = "Loading engine…";
}, 250);

// Test hook for the Playwright smoke test (tests/smoke.spec.ts).
(window as unknown as { sortimo: unknown }).sortimo = { client, toDefines, cardDefines, DEFAULT_BIN, store, canStack, autoCache: { size: cacheSize },
  plan: { stats: planStats, onPage: rulesOnPage, planFor, probeFor, fitNow, fitFor, limitsNow, fitSpec } };
