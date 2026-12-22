// T224 (a61): light and dark. System (the default, nothing stored) follows prefers-color-scheme; Light and Dark are kept
// in this browser. <html data-theme> is always the resolved mode; index.html sets it before first paint with the same
// rule. Nothing here touches the DOM at import: unit tests load UI modules in plain Node.
export type ThemeChoice = "system" | "light" | "dark";
export const THEME_KEY = "sortimo-planner/theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

const listeners = new Set<() => void>();
/** The choice made in this page; it still holds when storage is blocked. */
let chosen: ThemeChoice | undefined;

function stored(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch { return "system"; }
}
export const themeChoice = (): ThemeChoice => chosen ??= stored();

function apply() {
  const c = themeChoice(), mode = c === "system" ? (matchMedia(DARK_QUERY).matches ? "dark" : "light") : c;
  if (document.documentElement.dataset.theme === mode) return;
  document.documentElement.dataset.theme = mode;
  for (const fn of listeners) fn();
}

export function setThemeChoice(c: ThemeChoice) {
  chosen = c;
  try {
    if (c === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, c);
  } catch { /* blocked: the choice lasts until the page goes */ }
  apply();
}

/** Follows the system setting and a change made in another tab. */
export function initTheme() {
  apply();
  matchMedia(DARK_QUERY).addEventListener("change", apply);
  window.addEventListener("storage", (ev: StorageEvent) => {
    if (ev.key !== null && ev.key !== THEME_KEY) return;
    chosen = stored();
    apply();
  });
}

/** A token's current value, for what CSS can't reach (WebGL materials). */
export const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Calls `fn` after each switch between light and dark; returns the unsubscribe. */
export function onChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
