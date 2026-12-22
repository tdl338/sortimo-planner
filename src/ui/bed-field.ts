// Print bed size (G-07): one project setting, edited from the workshop size
// export panel (T157: no longer in the Workshop). Saved with the project, so the file and the share
// link carry it.
import { store } from "../state.ts";

const BED_MIN = 50, BED_MAX = 1000;

export function bedFieldHtml(id: string): string {
  const { bedX, bedY } = store.project.settings;
  return `<span class="bed-field" id="${id}">Print bed
    <input type="number" data-bed="x" min="${BED_MIN}" max="${BED_MAX}" step="1" value="${bedX}" aria-label="Print bed X (mm)"> ×
    <input type="number" data-bed="y" min="${BED_MIN}" max="${BED_MAX}" step="1" value="${bedY}" aria-label="Print bed Y (mm)"> mm</span>`;
}

/** Wires bed inputs inside root by delegation, so redrawn markup keeps working. */
export function wireBedField(root: HTMLElement, onChange?: () => void) {
  root.addEventListener("change", (e) => {
    const inp = e.target as HTMLInputElement;
    if (!inp.dataset?.bed) return;
    e.stopPropagation();
    const key = inp.dataset.bed === "x" ? "bedX" : "bedY";
    const v = Math.round(Number(inp.value));
    if (!(v >= BED_MIN && v <= BED_MAX)) { inp.value = String(store.project.settings[key]); return; }
    store.update((p) => { p.settings[key] = v; });
    onChange?.();
  }, true);
}
