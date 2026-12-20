import "./style.css";
import { RenderClient } from "./render/client.ts";
import { mountWorkshop } from "./ui/workshop.ts";
import { mountPlanner } from "./ui/planner.ts";
import { store } from "./state.ts";
import { mountPlaceholder } from "./ui/placeholder.ts";
import { mountAbout } from "./ui/about.ts";
import { DEFAULT_BIN, toDefines } from "./model/bin.ts";

const client = new RenderClient();

const TABS: { id: string; label: string; mount: (el: HTMLElement) => void }[] = [
  { id: "planner", label: "Planner", mount: mountPlanner },
  { id: "workshop", label: "Bin workshop", mount: (el) => mountWorkshop(el, client) },
  { id: "preview", label: "3D", mount: (el) => {
    const box = el.appendChild(document.createElement("div"));
    void import("./ui/preview3d.ts").then((m) => { if (box.isConnected) m.mountPreview(box); });
  } },
  { id: "export", label: "Export", mount: (el) => mountPlaceholder(el, "Export", "Render queue with progress and cancel; STL zip or one 3MF (E-01, E-02).") },
  { id: "about", label: "About", mount: (el) => mountAbout(el, client.generator) },
];

const tabs = document.getElementById("tabs")!;
const view = document.getElementById("view")!;

function show(id: string) {
  const tab = TABS.find((t) => t.id === id) ?? TABS[1];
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
show(location.hash.slice(1) || "workshop");
addEventListener("hashchange", () => show(location.hash.slice(1)));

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
(window as unknown as { sortimo: unknown }).sortimo = { client, toDefines, DEFAULT_BIN, store };
