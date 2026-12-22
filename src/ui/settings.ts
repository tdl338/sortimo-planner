// T202 (A52): the Settings page: starting values for new bins, saved in this browser on every change.
import { DEFAULT_BIN, EDGE_LABEL, LABEL_STYLE_NAME, type Edge, type LabelStyle } from "../model/bin.ts";
import { DEFAULT_RULES, currentDefaults, onDefaults, newBinSpec, numberRule, saveDefaults, slotCardDepthMax, type DefaultKey, type Defaults } from "../model/defaults.ts";
import { onPlan } from "../render/plan-client.ts";
import { refreshDraft } from "./workshop.ts";
import { setThemeChoice, themeChoice, type ThemeChoice } from "../theme.ts";

export const SETTINGS_HASH = "settings";

const EDGES: Edge[] = ["back", "front", "left", "right"];
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

// T218 (Q64): wall and divider ranges are the generator's (LIMITS); fill() sets min/max once they are known.
const num = (k: DefaultKey, label: string, help = "") =>
  `<label>${label}<input name="${k}" type="number" step="${(DEFAULT_RULES[k] as { step: number }).step}">${help ? `<small>${help}</small>` : ""}</label>`;
const setRange = (input: HTMLInputElement, r: { min?: number; max?: number }) => {
  if (r.min === undefined) input.removeAttribute("min"); else input.min = String(r.min);
  if (r.max === undefined) input.removeAttribute("max"); else input.max = String(r.max);
};
const check = (k: DefaultKey, label: string) => `<label class="check wide"><input name="${k}" type="checkbox"> ${label}</label>`;
const seg = (k: DefaultKey, label: string, options: [value: string, text: string][]) =>
  `<div class="wide"><span class="lbl">${label}</span><div class="seg" role="radiogroup" aria-label="${label}">${options.map(([v, t]) => `<label><input type="radio" name="${k}" value="${v}"><span>${t}</span></label>`).join("")}</div></div>`;

export function mountSettings(el: HTMLElement, done: () => void) {
  el.innerHTML = `<section class="panel settings">
    <header class="set-head"><h2>Settings</h2><button type="button" class="primary" id="settings-done">Done</button></header>
    <div class="set-look">
      <h3>Appearance</h3>
      <div class="seg" id="set-theme" role="radiogroup" aria-label="Appearance">${(["System", "Light", "Dark"] as const).map((t) => `<label><input type="radio" name="theme" value="${t.toLowerCase()}"><span>${t}</span></label>`).join("")}</div>
    </div>
    <h3>New bins</h3>
    <p class="muted">Used for new bins. Bins you already have don't change.</p>
    <form class="bin grouped" id="settings-form">
      <fieldset class="grp"><legend>Walls</legend>
        ${num("wallThickness", "Wall thickness (mm)", "The outside stays the same; thicker walls make the inside smaller.")}
        ${num("dividerThickness", "Divider thickness (mm)")}
      </fieldset>
      <fieldset class="grp"><legend>Dividers</legend>
        ${num("dividerHeight", "Divider height (%)")}
      </fieldset>
      <fieldset class="grp"><legend>Label</legend>
        ${check("label", "Label on the bin edge")}
        ${seg("labelEdge", "Label edge", EDGES.map((e) => [e, cap(EDGE_LABEL[e])]))}
        ${seg("labelStyle", "Label style", Object.entries(LABEL_STYLE_NAME) as [LabelStyle, string][])}
        <small class="wide">A new bin with no room for a card on its label edge starts with a shelf.</small>
        ${num("textSize", "Text size")}
      </fieldset>
      <fieldset class="grp"><legend>Label cards</legend>
        ${num("cardDepth", "Card depth (mm)")}
        ${num("cardThickness", "Card thickness (mm)")}
        ${num("cardTextSize", "Card text size (mm)")}
        <small class="wide" id="set-depth-note" hidden></small>
      </fieldset>
      <fieldset class="grp"><legend>Scoops <span class="muted size-hint">finger scoops, per wall</span></legend>
        <div class="wide chips" role="group" aria-label="Scoop walls">${(["Front", "Back", "Left", "Right"] as const).map((w) => `<label class="chip-check"><input name="scoop${w}" type="checkbox" aria-label="Scoop ${EDGE_LABEL[w.toLowerCase() as Edge]} wall"><span>${cap(EDGE_LABEL[w.toLowerCase() as Edge])}</span></label>`).join("")}</div>
        ${num("scoopRadius", "Scoop radius (mm)")}
      </fieldset>
      <fieldset class="grp"><legend>Base</legend>
        ${check("magnets", "Magnet holes")}
        ${check("stackingLip", "Stacking lip")}
        ${num("lipHeight", "Lip height (mm)")}
      </fieldset>
    </form>
  </section>`;
  const form = el.querySelector<HTMLFormElement>("#settings-form")!;
  // T224: not part of the bin defaults, so it sits outside their form. Applied at once.
  const look = el.querySelector<HTMLElement>("#set-theme")!;
  for (const input of look.querySelectorAll("input")) input.checked = input.value === themeChoice();
  look.addEventListener("change", (ev) => setThemeChoice((ev.target as HTMLInputElement).value as ThemeChoice));

  /** Writes the saved (or standard) values into the fields, without rebuilding the form. */
  const fill = () => {
    const d = currentDefaults();
    for (const input of form.querySelectorAll("input")) {
      const v = d[input.name as DefaultKey];
      if (input.type === "checkbox") input.checked = v === true;
      else if (input.type === "radio") input.checked = input.value === v;
      else input.value = String(v);
    }
    ranges();
  };
  /** Min/max and the slot depth note: the generator's (LIMITS), so they can change after the page opens. */
  const ranges = () => {
    for (const [k, r] of Object.entries(DEFAULT_RULES)) if (typeof r === "object" && "step" in r) setRange(form.elements.namedItem(k) as HTMLInputElement, numberRule(r));
    const slot = currentDefaults().labelStyle === "slot", depthMax = slotCardDepthMax();
    if (slot && depthMax !== undefined) (form.elements.namedItem("cardDepth") as HTMLInputElement).max = String(depthMax);
    const note = el.querySelector<HTMLElement>("#set-depth-note")!;
    note.textContent = depthMax === undefined ? "" : `With a horizontal slot the card depth is at most ${depthMax} mm (label height ${DEFAULT_BIN.labelHeight} mm).`;
    note.hidden = !slot || depthMax === undefined;
  };
  fill();
  // LIMITS may land after the page opens (a cold start): the ranges and the note follow. Stops with the page.
  const unwatch = onPlan(() => { if (!form.isConnected) unwatch(); else ranges(); });
  // ...and stored values brought into that range then (relimitDefaults) show here.
  const unfollow = onDefaults(() => { if (!form.isConnected) unfollow(); else fill(); });

  form.addEventListener("change", (ev) => {
    const input = ev.target as HTMLInputElement, k = input.name as DefaultKey;
    // An emptied or unreadable number goes back to standard.
    const v = input.type === "checkbox" ? input.checked : input.type === "radio" ? input.value
      : input.value.trim() === "" || !Number.isFinite(Number(input.value)) ? DEFAULT_BIN[k] : Number(input.value);
    const before = newBinSpec();
    saveDefaults({ [k]: v } as Defaults);
    refreshDraft(before);
    fill();
  });
  form.addEventListener("submit", (ev) => ev.preventDefault()); // Enter in a number field
  el.querySelector<HTMLButtonElement>("#settings-done")!.onclick = done;
}
