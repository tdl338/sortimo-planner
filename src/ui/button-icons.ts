// L-17: 16px icons left of the button text (gap 7px), added in one place. The views re-render their markup
// often, so a MutationObserver puts the icons back after each render; addIcon adds one only where none is.
import { ICONS, type IconName } from "./icons.ts";

const RULES: [selector: string, name: IconName, size?: number][] = [
  // down: everything that saves a file to the computer, or opens one from it
  ["#p3-export, #export-btn, button[id$='-zip'], button[id$='-3mf'], #onb-open", "down"],
  // plus: new things
  ["#ws-new, #quick-add button, #lib-new, #p3-addcase, .p3-spot", "plus"],
  ["[data-add-case]", "plus", 14], // three in a row in the 228px rail
  ["#export-cancel, #gx-cancel", "x"],
  ["#place-btn", "grid"],
  ["#edit, #gb-more, #onb-bin", "cube"],
  ["#sel-rotated", "rot", 12],
  [".ep-rotated", "rot"], // M-04
  ["#sv-go", "save"], // M-08
  ["#ver-tall", "warn"], // M-09
  ["#gb-multi, #sv-warn > li", "warn"],
];

const svg = (name: IconName, size: number) =>
  `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

function put(el: Element, name: IconName, size = 16) {
  const have = el.querySelector(":scope > svg.ico");
  if (have?.getAttribute("data-ico") === name) return;
  have?.remove();
  el.insertAdjacentHTML("afterbegin", svg(name, size).replace("<svg ", `<svg data-ico="${name}" `));
}

export function decorate(root: ParentNode = document) {
  for (const [sel, name, size] of RULES) root.querySelectorAll(sel).forEach((el) => put(el, name, size));
  // Pause shows the pause icon; once paused the same button reads Resume and has none.
  root.querySelectorAll("#export-pause, #gx-pause").forEach((el) => {
    if (el.textContent?.trim() === "Pause") put(el, "pause");
    else el.querySelector(":scope > svg.ico")?.remove();
  });
}

/** Decorates now and after every change to the page. */
export function watchButtonIcons() {
  decorate();
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; decorate(); });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
