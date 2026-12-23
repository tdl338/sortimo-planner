// A60: moving between projects (spec a60-projects.md §6). The panel, files, share links and the start screen all
// switch through here: it asks about what would be dropped, and says where the app lands.
import type { Project } from "../model/project.ts";
import { store } from "../state.ts";
import { exportQueue } from "./export.ts";
import { GUIDED_HASH } from "./guided.ts";
import { guidedUnsaved } from "./guided-bins.ts";
import { START_HASH } from "./onboarding.ts";
import { workshopUnsaved } from "./workshop.ts";

let msgTimer = 0;
/** The message line under the header, for 6 s. */
export function say(text: string) {
  const msg = document.getElementById("project-msg")!;
  msg.textContent = text;
  clearTimeout(msgTimer);
  msgTimer = window.setTimeout(() => (msg.textContent = ""), 6000);
}

/** Where a switch lands: Plan, or guided step 1 in Guided mode. */
export const planHash = () => (store.ui.mode === "guided" ? `${GUIDED_HASH}/cases` : "planner");

/** Goes to a view, drawing it again when it is already the open one. */
export function goTo(hash: string) {
  if (location.hash === `#${hash}`) dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = `#${hash}`;
}

const mayStopExport = () => !exportQueue.flags().running || confirm(`An export of "${store.project.name}" is running. Switching stops it.`);

/** Asks about what leaving the open project would drop, then writes it. False: stay. */
function canSwitch(): boolean {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); // a typed name or field is committed
  if (document.querySelector("dialog[open]")) return false; // e.g. that name asked where it goes: answer that first
  if (!mayStopExport()) return false;
  for (const name of new Set([workshopUnsaved(), guidedUnsaved()]))
    if (name !== null && !confirm(`Discard the unsaved changes to "${name}"?`)) return false;
  return store.flush() || confirm("Not saved: browser storage is full or blocked. Switching drops the unsaved changes. Switch anyway?");
}

/** Opens a listed project. False: stayed (refused, or it can't be read). */
export const openProject = (id: string): boolean => id === store.id || (canSwitch() && store.open(id));

export function newProject() {
  if (!canSwitch()) return;
  store.start();
  goTo(START_HASH);
  say("New project.");
}

export function duplicateProject(id: string) {
  if (canSwitch() && store.duplicate(id)) goTo(planHash());
}

/** After `ask`. Deleting the open project drops it without writing it first; saved bins stay. */
export function deleteProject(id: string, ask: string) {
  if (!confirm(ask) || (id === store.id && !mayStopExport())) return;
  const left = store.remove(id);
  if (left !== "removed") goTo(left === "new" ? START_HASH : planHash());
}

/** A file or share link: its project is added at once, then opened. False: added, but the switch was refused. */
export function addProject(incoming: Project, source: "file" | "link", fileName = ""): boolean {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); // before the import redraws the view
  const r = store.importProject(incoming, source);
  const here = r.id === store.id; // already open: nothing to ask about, nothing to drop
  const stayed = !here && !canSwitch();
  if (!here && !stayed) r.open();
  const came = r.renamed.map((x) => `"${x.from}" differs from yours and came in as "${x.to}".`).join(" ");
  if (came) say(`Added ${r.added} saved bin${r.added === 1 ? "" : "s"}. ${came}`);
  else if (stayed) say(`Added "${r.name}" to your projects.`);
  else if (r.existing) say(`Opened "${r.name}".`);
  else say(source === "link" ? `Added "${r.name}" from a link.` : `Opened ${fileName}.`);
  return !stayed;
}
