// Project bar (S-01): name, New, Open file, Save file, Share link. Autosave to
// this browser is in state.ts. Share links open through openShared().
import { store } from "../state.ts";
import { newProject, type Project } from "../model/project.ts";
import { decodeShare, encodeShare, FILE_EXT, isEmpty, parseProject, SHARE_PREFIX, toFileText } from "../model/codec.ts";
import { lastReplaced, rememberRecent, START_HASH } from "./onboarding.ts";
import { safeName } from "../export/zip.ts";
import { saveFile } from "./save-file.ts";

/** Replaces the project after asking, when there is work to lose. */
export function replaceProject(next: Project, what: string): boolean {
  if (!isEmpty(store.project) && !confirm(`Replace "${store.project.name}" with ${what}? Save it as a file first if you want to keep it.`)) return false;
  rememberRecent(store.project); // I-17: onboarding offers it as Recent
  store.replace(next);
  return true;
}

// Links longer than this are often cut by chat and email apps.
export const SHARE_WARN = 2000;

export async function openShared(code: string): Promise<boolean> {
  try {
    const p = await decodeShare(code);
    return replaceProject(p, `the shared project "${p.name}"`);
  } catch (e) {
    alert((e as Error).message);
    return false;
  }
}

export function mountProjectBar(el: HTMLElement, remount: () => void) {
  // J-03: a project switcher as on the frames ("Service van ▾ · 3 cases"): the name edits in place; the menu holds
  // New, Open file, Save file and the last project New or Open replaced. Share link and the message line sit in the top bar.
  el.innerHTML = `
    <input id="project-name" aria-label="Project name" maxlength="80">
    <button type="button" class="ghost" id="project-menu" aria-haspopup="true" aria-expanded="false" aria-controls="project-pop" aria-label="Project menu">▾</button>
    <span id="project-cases" class="muted"></span>
    <div id="project-pop" class="proj-pop" role="menu" hidden>
      <button type="button" class="ghost" role="menuitem" id="project-new">New project</button>
      <button type="button" class="ghost" role="menuitem" id="project-open">Open file…</button>
      <button type="button" class="ghost" role="menuitem" id="project-save">Save file</button>
      <button type="button" class="ghost" role="menuitem" id="project-recent" hidden></button>
    </div>
    <input type="file" id="project-file" accept="${FILE_EXT},.json,application/json" hidden>`;
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const menu = $<HTMLButtonElement>("project-menu"), pop = $("project-pop"), recent = $<HTMLButtonElement>("project-recent");
  const setOpen = (open: boolean) => {
    pop.hidden = !open;
    menu.setAttribute("aria-expanded", String(open));
    if (!open) return;
    const r = lastReplaced();
    recent.hidden = !r;
    if (r) recent.textContent = `Switch to "${r.name}"`;
    // WebKit does not focus a clicked button, so focus could stay outside the bar; move it into the menu.
    pop.querySelector<HTMLButtonElement>("button:not([hidden])")?.focus();
  };
  menu.onclick = () => setOpen(pop.hidden !== false);
  pop.addEventListener("click", (e) => { if ((e.target as Element).closest("button")) setOpen(false); });
  document.addEventListener("click", (e) => { if (!pop.hidden && !el.contains(e.target as Node)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pop.hidden) { setOpen(false); menu.focus(); } });
  recent.onclick = () => {
    const r = lastReplaced();
    if (r && replaceProject(r, `"${r.name}"`)) { remount(); say(`Switched to ${r.name}.`); }
  };
  const cases = $("project-cases");
  const count = () => { const n = store.project.cases.length; cases.textContent = `· ${n} case${n === 1 ? "" : "s"}`; };
  store.subscribe(count);
  count();
  const name = $<HTMLInputElement>("project-name");
  const msg = $("project-msg");
  let msgTimer = 0;
  const say = (text: string) => {
    msg.textContent = text;
    clearTimeout(msgTimer);
    msgTimer = window.setTimeout(() => (msg.textContent = ""), 6000);
  };
  // Only overwrite the box when the stored name itself changed (rename, replace),
  // so other edits while someone is typing don't reset what they typed.
  let shown = "";
  const sync = () => {
    if (store.project.name === shown) return;
    shown = name.value = store.project.name;
  };
  store.subscribe(sync);
  sync();

  name.addEventListener("change", () => store.update((p) => { p.name = name.value.trim() || "Untitled"; }));

  $("project-new").onclick = () => {
    if (replaceProject(newProject(), "a new empty project")) { store.flush(); location.hash = "#" + START_HASH; say("New project."); }
  };

  const file = $<HTMLInputElement>("project-file");
  $("project-open").onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files?.[0];
    file.value = "";
    if (!f) return;
    try {
      const p = parseProject(await f.text());
      if (replaceProject(p, `"${p.name}" from ${f.name}`)) { remount(); say(`Opened ${f.name}.`); }
    } catch (e) {
      alert(`Could not open ${f.name}: ${(e as Error).message}`);
    }
  };

  const save = $("project-save");
  save.onclick = () => {
    saveFile(new Blob([toFileText(store.project)], { type: "application/json" }), safeName(store.project.name) + FILE_EXT);
  };

  $("project-share").onclick = async () => {
    const url = `${location.origin}${location.pathname}${location.search}#${SHARE_PREFIX}${await encodeShare(store.project)}`;
    msg.dataset.link = url;
    if (url.length > SHARE_WARN && confirm(`This link is ${url.length} characters long; chat apps and email often cut links that long. Save a file instead?`)) {
      save.click();
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      say(`Link copied (${url.length} characters). It holds the whole project; nothing is uploaded.`);
    } catch {
      prompt("Copy this link. It holds the whole project; nothing is uploaded.", url);
    }
  };
}
