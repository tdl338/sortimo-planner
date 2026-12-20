// SH-01: while an export queue runs, the top bar says so on every screen: "Exporting n of N · ≈ t left"
// with a bar, and the Export tab carries an n/N badge. Clicking the pill opens the Export view.
// The numbers come from the shared queue (export.ts), so they match the Export tab and the guided step.
import { exportQueue as q } from "./export.ts";
import { fmtApprox } from "../export/estimate.ts";

/** `pill` is the button in the top bar; `exportTab` the Export tab's button; `open` goes to the Export view. */
export function mountExportPill(pill: HTMLButtonElement, exportTab: HTMLElement | null, open: () => void) {
  const text = pill.querySelector<HTMLElement>(".pill-text")!;
  const bar = pill.querySelector<HTMLProgressElement>("progress")!;
  let badge: HTMLElement | null = null;

  const update = () => {
    const p = q.progress();
    pill.hidden = !p.running;
    if (!p.running) { badge?.remove(); badge = null; return; }
    const head = `Exporting ${p.n} of ${p.total}`;
    const tail = p.starting ? "starting engine…" : p.paused ? "paused" : `${fmtApprox(p.etaMs)} left`;
    text.textContent = `${head} · ${tail}`;
    bar.max = p.total || 1;
    bar.value = p.finished;
    if (exportTab && !badge) {
      badge = exportTab.appendChild(document.createElement("span"));
      badge.className = "badge";
    }
    if (badge) { badge.textContent = `${p.n}/${p.total}`; badge.setAttribute("aria-label", `${p.n} of ${p.total}`); }
  };

  pill.addEventListener("click", open);
  q.subscribe(update);
  setInterval(() => { if (!pill.hidden) update(); }, 500); // the time left falls as the bin on the bench uses it up
  update();
}
