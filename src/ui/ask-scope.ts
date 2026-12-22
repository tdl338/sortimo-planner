// A60 (Q72): a change to a saved bin that other projects use asks where it goes: this project only (its own copy of the
// bin) or everywhere. The dialog looks like the three choices (three-choices.ts).
import { copyName, ownCopy, renameDesign, tintDesign } from "../model/library.ts";
import { designBin, type LibraryBin, type Project } from "../model/project.ts";
import { store } from "../state.ts";
import { binTint } from "./bin-draw.ts";

export type Scope = "here" | "all";

const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
/** "A", "A and B", "A, B and 2 more". */
const listed = (names: string[]) => (names.length < 3 ? names.join(" and ") : `${names[0]}, ${names[1]} and ${names.length - 2} more`);

/** The name this project's own copy of a saved bin would get: "Name (2)". */
export const nextCopyName = (name: string) => copyName(name, store.project.library.map((b) => designBin(b).name));

/** The saved bin to edit: the bin itself, or for "here" this project's own copy (`copyId`). The copy keeps the color
 *  (pinned before any new name) and, unless the change renames it, is named apart. */
export function binFor(p: Project, binId: string, scope: Scope, copyId: string, renamed = false): LibraryBin {
  if (scope === "all") return p.library.find((b) => b.id === binId)!;
  const copy = ownCopy(p, binId, copyId);
  tintDesign(copy, binTint(designBin(copy)));
  if (!renamed) renameDesign(copy, copyName(designBin(copy).name, p.library.filter((b) => b !== copy).map((b) => designBin(b).name)));
  return copy;
}

let answer: ((s: Scope | null) => void) | null = null;

/** Asks only when the change reaches `others`; else `after("all")` at once. `after(null)`: Cancel or Escape, or the bin
 *  or the open project is no longer the one asked about. `here` says what "This project only" does. */
export function askScope(q: { binId: string; title: string; here: string; others: { name: string }[] }, after: (scope: Scope | null) => void) {
  if (!q.others.length) return after("all");
  const project = store.id;
  const done = (s: Scope | null) => after(store.id === project && store.project.library.some((b) => b.id === q.binId) ? s : null);
  let dlg = document.getElementById("scope-ask") as HTMLDialogElement | null;
  if (dlg?.open) { answer = done; return; } // a color picker reports again while it is up: the latest change wins
  if (!dlg) { dlg = document.createElement("dialog"); dlg.id = "scope-ask"; dlg.className = "gl-save"; dlg.setAttribute("aria-labelledby", "scope-title"); document.body.append(dlg); }
  const bin = store.project.library.find((b) => b.id === q.binId)!, k = q.others.length;
  dlg.innerHTML = `<h3 id="scope-title">${esc(q.title)}</h3>
    <p class="muted small">${esc(designBin(bin).name)} is also used in ${esc(listed(q.others.map((o) => o.name)))}. Where should the change go?</p>
    <div class="gl-save-choices">
      <button type="button" data-scope="here"><b>This project only</b><span class="muted small">${esc(q.here)}</span></button>
      <button type="button" data-scope="all"><b>Everywhere</b><span class="muted small">The saved bin changes, so ${k === 1 ? "the other project changes" : "the other projects change"} too.</span></button>
    </div>
    <div class="gl-save-foot"><button type="button" data-scope="cancel">Cancel</button></div>`;
  const d = dlg;
  answer = done;
  const finish = (s: Scope | null) => { const f = answer; answer = null; f?.(s); };
  d.onclick = (ev) => {
    const s = (ev.target as Element).closest<HTMLElement>("[data-scope]")?.dataset.scope;
    if (!s) return;
    d.close();
    finish(s === "cancel" ? null : (s as Scope));
  };
  d.onclose = () => { if (!d.open) finish(null); }; // Escape
  d.showModal();
}
