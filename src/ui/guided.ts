// GU-01: the Guided shell. A stepper (Cases, Layout, Bins, Export), a Back/Next footer and the
// project counts. Each step hosts an existing view for now; GU-02..06 replace them one by one.
import { STEPS, store, type Step } from "../state.ts";

export const GUIDED_HASH = "guided";
const LABELS: Record<Step, string> = { cases: "Cases", layout: "Layout", bins: "Bins", export: "Export" };

/** "#guided" or "#guided/<step>" -> the step in the hash, else null. */
export function stepFromHash(hash: string): Step | null {
  const m = /^guided\/(\w+)$/.exec(hash);
  return m && (STEPS as readonly string[]).includes(m[1]) ? (m[1] as Step) : null;
}
export const isGuidedHash = (hash: string) => hash === GUIDED_HASH || hash.startsWith(GUIDED_HASH + "/");

/** The footer line: what the autosave holds. A bin counts once for every place it sits in. */
export function summary(): string {
  const cases = store.project.cases;
  const bins = cases.reduce((n, c) => n + c.placements.length, 0);
  return `Autosaved · ${cases.length} case${cases.length === 1 ? "" : "s"} · ${bins} bin${bins === 1 ? "" : "s"}`;
}

/** Mounts the shell for `step`; `host` fills the step's body, `go` moves to a hash. */
export function mountGuided(el: HTMLElement, step: Step, host: (step: Step, body: HTMLElement) => void, go: (hash: string) => void) {
  const i = STEPS.indexOf(step);
  el.innerHTML = `
    <section id="guided" data-step="${step}">
      <ol class="stepper" aria-label="Guided steps">
        ${STEPS.map((s, k) => `<li><button type="button" data-step="${s}"${s === step ? ' aria-current="step"' : ""}${k < i ? ' class="done"' : ""}><span class="num">${k + 1}</span> ${LABELS[s]}</button></li>`).join("")}
      </ol>
      <div id="guided-body" class="guided-body"></div>
      <footer class="guided-foot">
        <button type="button" class="ghost" id="guided-back"${i === 0 ? " disabled" : ""}>Back</button>
        <span id="guided-summary" class="muted" role="status"></span>
        <button type="button" class="primary" id="guided-next">${i === STEPS.length - 1 ? "Done" : "Next"}</button>
      </footer>
    </section>`;
  const $ = <T extends HTMLElement>(sel: string) => el.querySelector<T>(sel)!;
  const line = $("#guided-summary");
  const sync = () => { line.textContent = summary(); };
  sync();
  const off = store.subscribe(() => { if (!line.isConnected) off(); else sync(); });
  for (const b of el.querySelectorAll<HTMLButtonElement>(".stepper button")) b.onclick = () => go(`${GUIDED_HASH}/${b.dataset.step}`);
  $("#guided-back").onclick = () => go(`${GUIDED_HASH}/${STEPS[i - 1]}`);
  // The last step has nothing after it: Done leaves for the free canvas, same project.
  $("#guided-next").onclick = () => go(i === STEPS.length - 1 ? "planner" : `${GUIDED_HASH}/${STEPS[i + 1]}`);
  host(step, $("#guided-body"));
}

/** The Guided / Free canvas switch in the top bar. `go` opens a hash. */
export function mountModeSwitch(el: HTMLElement, go: (mode: "guided" | "free") => void) {
  el.innerHTML = `<button type="button" data-mode="guided">Guided</button><button type="button" data-mode="free">Free canvas</button>`;
  const sync = () => { for (const b of el.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.mode === store.ui.mode)); };
  for (const b of el.querySelectorAll<HTMLButtonElement>("button")) b.onclick = () => go(b.dataset.mode as "guided" | "free");
  sync();
  store.subscribeUi(sync);
}
