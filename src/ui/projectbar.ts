// Project bar (S-01): name, New, Open file, Save file, Share link. Autosave to
// this browser is in state.ts. Share links open through openShared().
import { store } from "../state.ts";
import { newProject, type Project } from "../model/project.ts";
import { decodeShare, encodeShare, FILE_EXT, isEmpty, parseProject, SHARE_PREFIX, toFileText } from "../model/codec.ts";
import { lastReplaced, rememberRecent, START_HASH } from "./onboarding.ts";
import { safeName } from "../export/zip.ts";
import { saveFile } from "./save-file.ts";
import { icon } from "./icons.ts";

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
  // New, Open file, Save file and the last project New or Open replaced. Share link and the message line sit in the top bar;
  // Share link reports at its own button (A35), not on the message line.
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

  // T220: saves the typed name and shows it as stored; an emptied box gets the old name back.
  const commit = () => {
    const next = name.value.trim() || store.project.name;
    if (next !== store.project.name) store.update((p) => { p.name = next; });
    shown = name.value = store.project.name;
  };
  name.addEventListener("change", commit);
  // The first click selects the whole name; with the box focused, a click places the cursor as usual.
  name.addEventListener("mousedown", (e) => {
    if (e.button !== 0 || document.activeElement === name) return;
    e.preventDefault();
    name.focus();
  });
  // Focus also fires when the window is focused again: a half-typed name is not reselected.
  name.addEventListener("focus", () => { if (name.value === store.project.name) name.select(); });
  name.addEventListener("keydown", (e) => {
    if ((e.key !== "Enter" && e.key !== "Escape") || e.isComposing) return;
    e.preventDefault();
    if (e.key === "Escape") name.value = store.project.name; // nothing is saved while typing
    name.blur(); // fires change when there is something to save
  });
  // state.ts has already flushed by the time this runs, so flush again.
  addEventListener("pagehide", () => { commit(); store.flush(); });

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

  mountShare(() => save.click());
}

// A35: the result of Share link shows at the button (check + "Link copied"), with a popover under it when there is
// more to say: a very long link (save a file instead?) or a failed copy (the link, selected, to copy by hand).
function mountShare(saveInstead: () => void) {
  const btn = document.getElementById("project-share") as HTMLButtonElement;
  const live = document.getElementById("share-live")!;
  const pop = document.createElement("div");
  pop.id = "share-pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Share link");
  pop.hidden = true;
  document.body.append(pop);

  let timer = 0;
  const copied = (on: boolean) => {
    clearTimeout(timer);
    btn.classList.toggle("copied", on);
    btn.querySelector(":scope > svg.ico")?.remove();
    btn.insertAdjacentHTML("afterbegin", icon(on ? "check" : "link"));
    if (on) timer = window.setTimeout(() => copied(false), 2000);
  };
  // Under the button, right edges aligned, kept 8 px inside the window (the phone top bar wraps).
  const place = () => {
    if (pop.hidden) return;
    const r = btn.getBoundingClientRect(), width = document.documentElement.clientWidth;
    pop.style.left = `${Math.max(8, Math.min(r.right - pop.offsetWidth, width - pop.offsetWidth - 8))}px`;
    pop.style.top = `${r.bottom + 6}px`;
  };
  const hide = () => { pop.hidden = true; };
  const close = () => { hide(); btn.focus(); };
  const show = (url: string, ok: boolean) => {
    const long = url.length > SHARE_WARN;
    const warn = `This link is ${url.length} characters long; chat apps and email often cut links that long. Save a file instead?`;
    pop.innerHTML = `
      ${ok ? "" : `<p><strong>Could not copy.</strong> Copy this link by hand. It holds the whole project; nothing is uploaded.</p>
      <input type="text" id="share-url" readonly aria-label="Share link">`}
      ${long ? `<p>${warn}</p>` : ""}
      <div class="share-pop-actions">
        ${long ? '<button type="button" class="ghost" id="share-save">Save a file instead</button>' : ""}
        <button type="button" class="ghost" id="share-close">Close</button>
      </div>`;
    pop.hidden = false;
    place();
    pop.querySelector<HTMLButtonElement>("#share-close")!.onclick = close;
    const file = pop.querySelector<HTMLButtonElement>("#share-save");
    if (file) file.onclick = () => { close(); copied(false); saveInstead(); };
    const input = pop.querySelector<HTMLInputElement>("#share-url");
    if (input) {
      input.value = url;
      input.focus();
      input.setSelectionRange(0, url.length, "backward"); // selected, with the start of the link in view
    } else file?.focus();
    live.textContent = [ok ? "Link copied." : "Could not copy the link. Copy it by hand from the box.", long ? warn : ""].join(" ").trim();
  };

  btn.onclick = async () => {
    hide();
    copied(false);
    live.textContent = ""; // so a second press is announced again
    const url = `${location.origin}${location.pathname}${location.search}#${SHARE_PREFIX}${await encodeShare(store.project)}`;
    btn.dataset.link = url;
    let ok = true;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      ok = false;
    }
    if (ok) copied(true);
    if (!ok || url.length > SHARE_WARN) show(url, ok);
    else live.textContent = `Link copied (${url.length} characters). It holds the whole project; nothing is uploaded.`;
  };
  document.addEventListener("pointerdown", (e) => { if (!pop.hidden && !pop.contains(e.target as Node) && !btn.contains(e.target as Node)) hide(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pop.hidden) close(); });
  window.addEventListener("resize", place);
  window.addEventListener("scroll", place, { capture: true, passive: true });
  window.addEventListener("hashchange", hide);
}
