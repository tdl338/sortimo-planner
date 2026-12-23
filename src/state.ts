// The one open project shared by all tabs (A60): model/store.ts on this browser's storage, autosaved so a reload keeps
// the work. Files and share links: model/codec.ts, ui/projectbar.ts (S-01).
import { Store } from "./model/store.ts";
import type { KV } from "./model/shelf.ts";

export { STEPS, type Step, type Ui } from "./model/store.ts";
export { newId } from "./model/shelf.ts";

/** A browser that blocks storage reads nothing and refuses every write (the app then says it is not saved). */
const blocked: KV = {
  length: 0, key: () => null, getItem: () => null, removeItem: () => {},
  setItem: () => { throw new Error("storage is blocked"); },
};
function area(name: "localStorage" | "sessionStorage"): KV {
  try { const s = window[name]; s.getItem(""); return s; } catch { return blocked; }
}

const local = area("localStorage");
export const store = new Store(local, area("sessionStorage"));
addEventListener("pagehide", () => store.flush());
window.addEventListener("storage", (e) => { if (e.storageArea === local) store.external(e.key); });
