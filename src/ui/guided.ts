// GU-01: the Guided shell. A stepper (Cases, Layout, Bins, Export), a Back/Next footer and the
// project counts. Each step hosts an existing view for now; GU-02..06 replace them one by one.
import { STEPS, store, type Step } from "../state.ts";
import { NEXT_HINT } from "./guided-cases.ts";
import { binsAdvance, binsNextLabel } from "./guided-bins.ts";

export const GUIDED_HASH = "guided";
const LABELS: Record<Step, string> = { cases: "Cases", layout: "Layout", bins: "Bins", export: "Export" };
/** I-11: what the Next button says it opens. */
const NEXT_LABEL: Record<Step, string> = { cases: "Next: lay out cases", layout: "Next: tune bins", bins: "Next: export", export: "Done: open the canvas" };

/** I-11: the "Step 2 of 4" line gets a tail from the step ("case 2 of 3", "bin 7 of 18"); no tail puts it back to the bare line. */
export function setStepTail(inside: HTMLElement, tail: string | null) {
  const el = inside.closest("#guided")?.querySelector<HTMLElement>("#guided-stepline");
  if (el) el.textContent = el.dataset.base + (tail ? ` · ${tail}` : "");
}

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
      <p id="guided-stepline" class="stepline" data-base="Step ${i + 1} of ${STEPS.length}">Step ${i + 1} of ${STEPS.length}</p>
      <div id="guided-body" class="guided-body"></div>
      <footer class="guided-foot">
        <button type="button" class="ghost" id="guided-back"${i === 0 ? " disabled" : ""}>Back</button>
        <span id="guided-summary" class="muted" role="status"></span>
        <span id="guided-hint" class="hint-next" role="status"></span>
        <button type="button" class="primary" id="guided-next">${NEXT_LABEL[step]}</button>
      </footer>
    </section>`;
  const $ = <T extends HTMLElement>(sel: string) => el.querySelector<T>(sel)!;
  const line = $("#guided-summary");
  // Step 1 needs a case before it lets you go on (GU-02).
  const next = $<HTMLButtonElement>("#guided-next"), hint = $("#guided-hint");
  const sync = () => {
    line.textContent = summary();
    const blocked = step === "cases" && store.project.cases.length === 0;
    next.disabled = blocked;
    // K-24: a blocked step 1 says why on the button itself; the hint line stays empty.
    // L-15: on step 3 the footer's Next saves the open bin ("Save and next bin", "Next: export" on the last).
    next.textContent = blocked ? NEXT_HINT : step === "bins" ? binsNextLabel() : NEXT_LABEL[step];
    hint.textContent = "";
  };
  sync();
  const off = store.subscribe(() => { if (!line.isConnected) off(); else sync(); });
  for (const b of el.querySelectorAll<HTMLButtonElement>(".stepper button")) b.onclick = () => go(`${GUIDED_HASH}/${b.dataset.step}`);
  $("#guided-back").onclick = () => go(`${GUIDED_HASH}/${STEPS[i - 1]}`);
  // The last step has nothing after it: Done leaves for the free canvas, same project.
  $("#guided-next").onclick = () => {
    if (step === "bins" && binsAdvance()) return;
    go(i === STEPS.length - 1 ? "planner" : `${GUIDED_HASH}/${STEPS[i + 1]}`);
  };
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
