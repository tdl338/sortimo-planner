// Project bar (S-01): name, New, Open file, Save file, Share link. Autosave to
// this browser is in state.ts. Share links open through openShared().
import { store } from "../state.ts";
import { newProject, type Project } from "../model/project.ts";
import { decodeShare, encodeShare, FILE_EXT, isEmpty, parseProject, SHARE_PREFIX, toFileText } from "../model/codec.ts";
import { rememberRecent, START_HASH } from "./onboarding.ts";
import { safeName } from "../export/zip.ts";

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
  el.innerHTML = `
    <input id="project-name" aria-label="Project name" maxlength="80">
    <button class="ghost" id="project-new">New</button>
    <button class="ghost" id="project-open">Open file…</button>
    <input type="file" id="project-file" accept="${FILE_EXT},.json,application/json" hidden>
    <button class="ghost" id="project-save">Save file</button>
    <button class="ghost" id="project-share">Share link</button>
    <span id="project-msg" class="muted" role="status"></span>`;
  const $ = <T extends HTMLElement>(id: string) => el.querySelector<T>("#" + id)!;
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
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toFileText(store.project)], { type: "application/json" }));
    a.download = safeName(store.project.name) + FILE_EXT;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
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
