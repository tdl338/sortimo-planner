import "./style.css";
import { RenderClient } from "./render/client.ts";
import { mountWorkshop } from "./ui/workshop.ts";
import { mountPlanner } from "./ui/planner.ts";
import { store } from "./state.ts";
import { mountExport } from "./ui/export.ts";
import { mountAbout } from "./ui/about.ts";
import { HOWTO_HASH, mountHowto } from "./ui/howto.ts";
import { isFirstVisit, START_HASH, mountOnboarding } from "./ui/onboarding.ts";
import { mountProjectBar, openShared } from "./ui/projectbar.ts";
import { SHARE_PREFIX } from "./model/codec.ts";
import { DEFAULT_BIN, cardDefines, toDefines } from "./model/bin.ts";

const client = new RenderClient();

const TABS: { id: string; label: string; mount: (el: HTMLElement) => void }[] = [
  { id: "planner", label: "Planner", mount: mountPlanner },
  { id: "workshop", label: "Bin workshop", mount: (el) => mountWorkshop(el, client) },
  { id: "preview", label: "3D", mount: (el) => {
    const box = el.appendChild(document.createElement("div"));
    void import("./ui/preview3d.ts").then((m) => { if (box.isConnected) m.mountPreview(box); });
  } },
  { id: "export", label: "Export", mount: (el) => mountExport(el, client) },
  { id: "about", label: "About", mount: (el) => mountAbout(el, client.generator) },
  { id: HOWTO_HASH.slice(1), label: "How it works", mount: mountHowto },
];

const tabs = document.getElementById("tabs")!;
const view = document.getElementById("view")!;

function show(id: string) {
  const tab = TABS.find((t) => t.id === id) ?? TABS[1];
  current = tab.id;
  for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.tab === tab.id));
  view.replaceChildren();
  tab.mount(view);
  if (location.hash !== "#" + tab.id) history.replaceState(null, "", "#" + tab.id);
}
for (const t of TABS) {
  const b = document.createElement("button");
  b.textContent = t.label;
  b.dataset.tab = t.id;
  b.setAttribute("role", "tab");
  b.onclick = () => show(t.id);
  tabs.append(b);
}
let current = "workshop";
const remount = () => show(current);
mountProjectBar(document.getElementById("projectbar")!, remount);

/** #p=<code> opens a shared project (S-01), then drops the code from the URL. */
let opening = ""; // the share code being opened: a second route() for it (load + hashchange) must not ask again
async function route() {
  const hash = location.hash.slice(1);
  if (hash.startsWith(SHARE_PREFIX)) {
    if (opening === hash) return;
    opening = hash;
    const opened = await openShared(hash.slice(SHARE_PREFIX.length));
    history.replaceState(null, "", location.pathname + location.search + "#planner");
    opening = "";
    show(opened ? "planner" : current);
    return;
  }
  if (hash === START_HASH || (!hash && isFirstVisit())) {
    for (const b of tabs.querySelectorAll("button")) b.setAttribute("aria-selected", "false");
    view.replaceChildren();
    mountOnboarding(view, (id) => { location.hash = "#" + id; });
    return;
  }
  show(hash || "workshop");
}
void route();
addEventListener("hashchange", () => void route());

const engine = document.getElementById("engine")!;
const poll = setInterval(() => {
  if (client.generator) {
    engine.textContent = `Engine ready · generator ${client.generator.slice(0, 7)}`;
    clearInterval(poll);
  } else if (client.setupError) {
    engine.textContent = `Engine failed to load: ${client.setupError}`;
    clearInterval(poll);
  }
}, 250);

// Test hook for the Playwright smoke test (tests/smoke.spec.ts).
(window as unknown as { sortimo: unknown }).sortimo = { client, toDefines, cardDefines, DEFAULT_BIN, store };
