// Project bar (S-01, A60): the open project's name, the projects panel (▾), and Share link. Autosave to this browser is
// in state.ts; switching.ts moves between projects. Share links open through openShared().
import type { Project } from "../model/project.ts";
import { store } from "../state.ts";
import { withPlacedBins } from "../model/shelf.ts";
import { decodeShare, encodeShare, FILE_EXT, parseProject, SHARE_PREFIX, toFileText } from "../model/codec.ts";
import { when } from "./onboarding.ts";
import { safeName } from "../export/zip.ts";
import { saveFile } from "./save-file.ts";
import { icon } from "./icons.ts";
import { addProject, deleteProject, duplicateProject, goTo, newProject, openProject, planHash, say } from "./switching.ts";

// Links longer than this are often cut by chat and email apps.
export const SHARE_WARN = 2000;

/** A share link adds its project (and the bins it uses) and opens it. False: broken (nothing added), or not opened. */
export async function openShared(code: string): Promise<boolean> {
  let incoming: Project;
  try {
    incoming = await decodeShare(code);
  } catch (e) {
    alert((e as Error).message);
    return false;
  }
  return addProject(incoming, "link");
}

const esc = (v: string) => v.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const plural = (n: number) => `${n} case${n === 1 ? "" : "s"}`;
interface Row { id: string; broken: boolean; stored: boolean; name: string; cases: number; edited: number }

/** The panel's rows: the stored projects, newest edit first; the open one before them while it is not stored yet. */
function rows(): Row[] {
  const open = { id: store.id, broken: false, name: store.project.name, cases: store.project.cases.length };
  const all = store.projects().map((p): Row => {
    if (p.id === store.id) return { ...open, stored: true, edited: p.broken ? 0 : p.edited };
    return p.broken ? { id: p.id, broken: true, stored: true, name: "", cases: 0, edited: 0 } : { ...p, broken: false, stored: true };
  });
  return all.some((p) => p.id === store.id) ? all : [{ ...open, stored: false, edited: 0 }, ...all];
}

function rowHtml(p: Row): string {
  const name = p.broken ? "Can't be opened" : p.name, here = p.id === store.id;
  const of = p.broken ? "the project that can't be opened" : p.name;
  const act = (a: string, title: string, ico: Parameters<typeof icon>[0]) => `<button type="button" class="ghost proj-act" data-act="${a}" title="${title}" aria-label="${title} ${esc(of)}">${icon(ico, 14)}</button>`;
  const main = p.broken
    ? `<span class="proj-open"><span class="proj-check"></span><span class="proj-name">${name}</span></span>`
    : `<button type="button" class="proj-open" data-act="open"${here ? ' aria-current="true"' : ""}><span class="proj-check" aria-hidden="true">${here ? icon("check", 14) : ""}</span><span class="proj-name">${esc(name)}</span><span class="proj-meta muted">${plural(p.cases)} · ${p.stored ? `edited ${when(p.edited)}` : "new"}</span></button>`;
  return `<li data-id="${esc(p.id)}">${main}${p.broken ? "" : act("rename", "Rename", "pencil") + act("duplicate", "Duplicate", "copy")}${act("delete", "Delete", "trash")}</li>`;
}

export function mountProjectBar(el: HTMLElement) {
  // J-03, A60: "Service van ▾ · 3 cases": the name edits in place; ▾ opens the projects panel (every project, New,
  // Open file, Save file). Share link and the message line sit in the top bar; Share link reports at its own button (A35).
  el.innerHTML = `
    <span class="proj-field">
      <input id="project-name" aria-label="Project name" maxlength="80">
      <button type="button" class="ghost" id="project-menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="project-pop" aria-label="Projects"></button>
    </span>
    <span id="project-cases" class="muted"></span>
    <div id="project-pop" class="proj-pop" role="dialog" aria-label="Projects" hidden>
      <p class="proj-title">Projects</p>
      <ul id="project-list"></ul>
      <div class="proj-actions">
        <button type="button" class="ghost" id="project-new">${icon("plus", 14)}New project</button>
        <button type="button" class="ghost" id="project-open">Open file…</button>
        <button type="button" class="ghost" id="project-save">Save file</button>
      </div>
      <p class="proj-note muted">Projects are kept in this browser only. Save a file for a backup.</p>
    </div>
    <input type="file" id="project-file" accept="${FILE_EXT},.json,application/json" hidden>`;
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const menu = $<HTMLButtonElement>("project-menu"), pop = $("project-pop"), list = $("project-list");
  const name = $<HTMLInputElement>("project-name");

  // --- the panel -----------------------------------------------------------------
  let renaming: (() => void) | null = null; // saves and closes the row being renamed
  const at = (id: string, act: string) => list.querySelector<HTMLElement>(`li[data-id="${CSS.escape(id)}"] [data-act="${act}"]`);
  const render = () => {
    if (pop.hidden || renaming) return; // never under someone typing a name
    const f = list.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    const was = f && ([f.closest("li")!.dataset.id!, f.dataset.act!] as const);
    list.innerHTML = rows().map(rowHtml).join("");
    if (was) at(...was)?.focus();
  };
  const setOpen = (open: boolean) => {
    if (!open) renaming?.();
    pop.hidden = !open;
    menu.setAttribute("aria-expanded", String(open));
    if (!open) return;
    store.flush(); // "edited just now" for the last change
    render();
    // WebKit does not focus a clicked button, so focus could stay outside the bar; move it into the panel.
    (at(store.id, "open") ?? pop.querySelector("button"))?.focus();
  };
  const close = () => {
    if (pop.hidden) return;
    const back = el.contains(document.activeElement) || document.activeElement === document.body;
    setOpen(false);
    if (back) menu.focus(); // not when the click that closed it went into another field
  };
  menu.onclick = () => setOpen(pop.hidden !== false);
  document.addEventListener("click", (e) => { if (!pop.hidden && !e.composedPath().includes(el)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  addEventListener("hashchange", () => setOpen(false));

  const startRename = (p: Row) => {
    renaming?.();
    const box = document.createElement("input");
    box.className = "proj-rename";
    box.maxLength = 80;
    box.value = p.name;
    box.setAttribute("aria-label", `New name for ${p.name}`);
    at(p.id, "open")!.replaceWith(box);
    const done = () => {
      if (renaming !== done) return;
      renaming = null; // first: saving redraws the list, and a box that leaves it blurs again
      const next = box.value.trim(); // emptied: the old name stays (T220)
      if (next && next !== p.name) store.rename(p.id, next);
      render();
    };
    renaming = done;
    box.addEventListener("blur", done);
    box.addEventListener("keydown", (e) => {
      if ((e.key !== "Enter" && e.key !== "Escape") || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation(); // Esc gives back the name; it doesn't close the panel
      if (e.key === "Escape") box.value = p.name;
      done();
      at(p.id, "rename")?.focus();
    });
    box.focus();
    box.select();
  };
  // A press on a button keeps the name box: its blur would redraw the list between press and click.
  pop.addEventListener("mousedown", (e) => { if (renaming && (e.target as Element).closest("button")) e.preventDefault(); });
  list.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button[data-act]");
    if (!b) return;
    const id = b.closest("li")!.dataset.id!, act = b.dataset.act!;
    renaming?.();
    const p = rows().find((x) => x.id === id);
    if (!p) return;
    if (act === "rename") startRename(p);
    else if (act === "open") { const here = id === store.id; setOpen(false); if (!here && openProject(id)) goTo(planHash()); }
    else if (act === "duplicate") { setOpen(false); duplicateProject(id); }
    else {
      deleteProject(id, `${p.broken ? "Delete the project that can't be opened?" : `Delete "${p.name}" (${plural(p.cases)})?`} This can't be undone. Saved bins stay in the library.`);
      render();
      if (!pop.hidden && !pop.contains(document.activeElement)) at(store.id, "open")?.focus();
    }
  });

  // --- the name and the case count ------------------------------------------------
  const cases = $("project-cases");
  const count = () => { cases.textContent = `· ${plural(store.project.cases.length)}`; };
  store.subscribe(count);
  count();
  // Only overwrite the box when the stored name itself changed (rename, another tab),
  // so other edits while someone is typing don't reset what they typed.
  let shown = "";
  const show = () => { shown = name.value = name.title = store.project.name; };
  const sync = () => {
    if (store.project.name === shown || (document.activeElement === name && name.value !== shown)) return;
    show();
  };
  // Another project: what was half typed belonged to the last one.
  store.onSwitch(show);
  store.subscribe(sync);
  store.subscribe(render);
  sync();

  // T220: saves the typed name and shows it as stored; an emptied box gets the old name back.
  const commit = () => {
    const next = name.value.trim() || store.project.name;
    if (next !== store.project.name) store.update((p) => { p.name = next; });
    show();
  };
  name.addEventListener("change", commit);
  // The first click selects the whole name; with the box focused, a click places the cursor as usual.
  name.addEventListener("mousedown", (e) => {
    if (e.button !== 0 || document.activeElement === name) return;
    e.preventDefault();
    name.focus();
  });
  // Focus also fires when the window is focused again: a half-typed name is not reselected.
  name.addEventListener("focus", () => { if (!pop.hidden) setOpen(false); }); // T242: typing a name closes the panel under it
  name.addEventListener("focus", () => { if (name.value === store.project.name) name.select(); });
  name.addEventListener("keydown", (e) => {
    if ((e.key !== "Enter" && e.key !== "Escape") || e.isComposing) return;
    e.preventDefault();
    if (e.key === "Escape") name.value = store.project.name; // nothing is saved while typing
    name.blur(); // fires change when there is something to save
  });
  // state.ts has already flushed by the time this runs, so flush again. A row being renamed is saved too.
  addEventListener("pagehide", () => { renaming?.(); commit(); store.flush(); });

  // --- the store's news -------------------------------------------------------------
  const failed = document.createElement("span");
  failed.id = "save-failed";
  failed.setAttribute("role", "alert");
  $("project-msg").after(failed);
  const showFailed = (on: boolean) => { failed.textContent = on ? "Not saved: browser storage is full or blocked. Save a file." : ""; };
  store.onFail(showFailed);
  showFailed(store.failed); // the first run's move can fail before anyone listens
  store.onGone((gone) => {
    say(`"${gone}" was deleted in another tab.`);
    goTo(planHash());
  });

  // --- New, Open file, Save file ----------------------------------------------------
  $("project-new").onclick = () => { setOpen(false); newProject(); };
  const file = $<HTMLInputElement>("project-file");
  $("project-open").onclick = () => { setOpen(false); file.click(); };
  file.onchange = async () => {
    const f = file.files?.[0];
    file.value = "";
    if (!f) return;
    let incoming: Project;
    try {
      incoming = parseProject(await f.text());
    } catch (e) {
      alert(`Could not open ${f.name}: ${(e as Error).message}`);
      return;
    }
    if (addProject(incoming, "file", f.name)) goTo(planHash());
  };

  const save = $("project-save");
  save.onclick = () => {
    setOpen(false);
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
    const url = `${location.origin}${location.pathname}${location.search}#${SHARE_PREFIX}${await encodeShare(withPlacedBins(store.project))}`;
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
