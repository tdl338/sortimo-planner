// The open project, kept in step with storage (A60): one autosave per project and one saved-bin library for all of
// them. The storage rules are in shelf.ts; the storage and the tab's session are passed in, so two tabs can be tested in
// Node. state.ts gives it the browser's.
import { newProject, type LibraryBin, type Project } from "./project.ts";
import * as shelf from "./shelf.ts";

/** GU-01: the guided flow's steps, in order. */
export const STEPS = ["cases", "layout", "bins", "export"] as const;
export type Step = (typeof STEPS)[number];
/** Which canvas is open on the project: the step-by-step flow or the free tabs. Not part of the project file. */
export interface Ui { mode: "guided" | "free"; step: Step }
const UI_KEY = "sortimo-planner/ui";
/** Per tab: the open project's id, or "new" for a new one that isn't stored yet. */
export const OPEN_KEY = "sortimo-planner/open";

export type Session = Pick<Storage, "getItem" | "setItem" | "removeItem">;
/** A file or link after the import: `open` switches to its project; `id` is that project's key (null: not stored). */
export interface Imported { id: string | null; name: string; added: number; renamed: shelf.Merged["renamed"]; existing: boolean; open: () => void }

/** A list of listeners; `on` returns the unsubscribe. */
function signal<T extends unknown[]>() {
  const fns = new Set<(...a: T) => void>();
  return {
    on: (fn: (...a: T) => void) => { fns.add(fn); return () => { fns.delete(fn); }; },
    emit: (...a: T) => { for (const fn of fns) fn(...a); },
  };
}

function loadUi(kv: shelf.KV): Ui {
  try {
    const u = JSON.parse(kv.getItem(UI_KEY) ?? "null");
    if (u && (STEPS as readonly string[]).includes(u.step)) return { mode: u.mode === "guided" ? "guided" : "free", step: u.step };
  } catch { /* use the defaults */ }
  return { mode: "free", step: "cases" };
}

export class Store {
  /** The open project. Its `library` is the whole saved-bin library. */
  project!: Project;
  /** The open project's key. A new, untouched project has none in storage yet. */
  id = "";
  /** The last write didn't go through (storage full or blocked). */
  failed = false;
  ui: Ui;
  private kv: shelf.KV;
  private session: Session;
  private base!: shelf.Baseline;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private changed = signal<[Project]>();
  private uiChanged = signal<[Ui]>();
  private switched = signal<[]>();
  private pruning = signal<[boolean]>();
  private remote = signal<[boolean]>();
  private deleted = signal<[string]>();
  private failure = signal<[boolean]>();

  constructor(kv: shelf.KV, session: Session) {
    this.kv = kv;
    this.session = session;
    this.ui = loadUi(kv);
    const { failed } = shelf.moveOld(kv);
    if (failed) {
      // No room to move the old autosave: keep working on it, unsaved. Its keys stay for the next run.
      const rest = shelf.readBins(kv).filter((b) => !failed.library.some((x) => x.id === b.id));
      this.show(shelf.newId("p"), { ...failed, library: shelf.sortBins([...failed.library, ...rest]) }, shelf.baseline(newProject(), false));
      this.failed = true;
      return;
    }
    const want = this.wanted(), last = this.get(shelf.LAST_KEY);
    const id = want === "new" ? null : shelf.pickProject(kv, [want, last]);
    const p = id ? this.read(id) : null;
    if (id && p) this.show(id, p, shelf.baseline(p, true));
    else {
      this.openFresh(want === "new" && last ? this.read(last)?.settings : undefined);
      if (want === "new") this.setWanted("new");
    }
  }

  // ---- listeners ----

  /** Any change to the open project, the library or the list of projects. */
  subscribe(l: (p: Project) => void) { return this.changed.on(l); }
  subscribeUi(l: (u: Ui) => void) { return this.uiChanged.on(l); }
  /** Another project is open (before `subscribe` hears of it): drop the screen state that belongs to the last one. */
  onSwitch(fn: () => void) { return this.switched.on(fn); }
  /** Another tab changed the open project (`reloaded`) or a saved bin, before `subscribe` hears: drop dead ids. */
  onPrune(fn: (reloaded: boolean) => void) { return this.pruning.on(fn); }
  /** After another tab's change; `shown`: the open project or a saved bin, not only the list. */
  onRemote(fn: (shown: boolean) => void) { return this.remote.on(fn); }
  /** The open project was deleted in another tab; another one is open now. */
  onGone(fn: (name: string) => void) { return this.deleted.on(fn); }
  /** `failed` changed. */
  onFail(fn: (failed: boolean) => void) { return this.failure.on(fn); }

  /** Switch canvas or step on the same project; remembered across reloads. */
  setUi(patch: Partial<Ui>) {
    const next = { ...this.ui, ...patch };
    if (next.mode === this.ui.mode && next.step === this.ui.step) return;
    this.ui = next;
    try { this.kv.setItem(UI_KEY, JSON.stringify(next)); } catch { /* storage blocked: the switch still works this session */ }
    this.uiChanged.emit(next);
  }

  // ---- the open project ----

  /** Mutate the project in place, then notify and autosave. */
  update(fn: (p: Project) => void) {
    fn(this.project);
    this.changed.emit(this.project);
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.flush(), 300);
  }

  /** Writes what changed now (also on pagehide). False: the storage refused; the app says so until a write works. */
  flush(): boolean {
    clearTimeout(this.saveTimer);
    const stored = this.base.stored;
    let result: ReturnType<typeof shelf.save>;
    try { result = shelf.save(this.kv, this.id, this.project, this.base); }
    catch (e) {
      console.warn("Autosave failed (storage full or blocked); use Save file.", e);
      this.setFailed(true);
      return false;
    }
    if (result === "gone") { this.gone(); return true; }
    if (!stored && this.base.stored) this.remember();
    this.setFailed(false);
    return true;
  }

  // ---- the list ----

  /** The stored projects, newest edit first. */
  projects() { return shelf.listProjects(this.kv); }
  /** The other stored projects that place a saved bin. */
  /** The other stored projects that place a saved bin, or that version of it. */
  otherUses(binId: string, version?: number) { return shelf.projectsUsing(this.kv, binId, this.id, version); }

  /** Switch to a stored project. False: it can't be read. */
  open(id: string): boolean {
    if (id === this.id) return true;
    this.flush();
    const p = this.read(id);
    if (p) this.show(id, p, shelf.baseline(p, true));
    return !!p;
  }

  /** A new project with the open one's print bed; stored from its first change. */
  start() {
    this.flush();
    this.openFresh(this.project.settings);
    this.setWanted("new");
  }

  /** A full copy, stored and opened; its linked bins are the same saved bins. False: not read or not written. */
  duplicate(id: string): boolean {
    this.flush();
    const source = id === this.id ? this.project : this.read(id);
    if (!source) return false;
    const copy: Project = { ...structuredClone(source), name: shelf.freeName(`${source.name.slice(0, 72)} copy`, this.names()), edited: Date.now() };
    const next = shelf.newId("p");
    try { shelf.writeProject(this.kv, next, copy); }
    catch (e) { console.warn("The copy could not be saved:", e); this.setFailed(true); return false; }
    this.show(next, copy, shelf.baseline(copy, true));
    return true;
  }

  /** Deletes a project; saved bins stay. Deleting the open one opens the newest other ("other"), else a new one ("new"). */
  remove(id: string): "removed" | "other" | "new" {
    const open = id === this.id;
    if (open) { clearTimeout(this.saveTimer); this.keepBins(); }
    this.kv.removeItem(shelf.PROJECT_PREFIX + id);
    if (!open) { this.changed.emit(this.project); return "removed"; }
    this.openOther(this.project.settings);
    return this.base.stored ? "other" : "new";
  }

  /** A list row's Rename. */
  rename(id: string, name: string) {
    if (id === this.id) { this.update((p) => { p.name = name; }); this.flush(); return; }
    try { shelf.renameProject(this.kv, id, name); }
    catch (e) { console.warn("The name could not be saved:", e); this.setFailed(true); }
    this.changed.emit(this.project);
  }

  /** Deletes a saved bin, unless a project places it. */
  deleteBin(id: string): boolean {
    this.flush();
    if (shelf.placedIds(this.project).has(id) || !shelf.deleteBin(this.kv, id, this.id)) return false;
    this.project.library = this.project.library.filter((b) => b.id !== id);
    this.base.bins.delete(id);
    this.changed.emit(this.project);
    return true;
  }

  /** A file or link, stored at once (its bins first). With no room it can't be stored: `open` then shows it unsaved. */
  importProject(incoming: Project, source: "file" | "link"): Imported {
    this.flush();
    let r: ReturnType<typeof shelf.importProject>;
    try { r = shelf.importProject(this.kv, incoming, source); }
    catch (e) {
      console.warn("The import could not be saved:", e);
      this.setFailed(true);
      const m = shelf.mergeImport(this.project.library, incoming, source);
      return { id: null, name: m.project.name, added: m.added, renamed: m.renamed, existing: false, open: () => this.show(shelf.newId("p"), m.project, shelf.baseline(newProject(), false)) };
    }
    this.takeBins(r.changed);
    this.changed.emit(this.project);
    return { id: r.id, name: r.project.name, added: r.added, renamed: r.renamed, existing: r.existing, open: () => void this.open(r.id!) };
  }

  // ---- other tabs ----

  /** Another tab wrote `key`; null: it cleared the storage, so everything is looked at again. */
  external(key: string | null) {
    let reloaded = false, bins = false;
    if (key === null || key === shelf.PROJECT_PREFIX + this.id) {
      const was = this.id;
      reloaded = this.reload();
      if (this.id !== was) return; // deleted there: another project is open now, read fresh
    }
    const ids = key === null
      ? new Set([...this.project.library.map((b) => b.id), ...shelf.keysWith(this.kv, shelf.BIN_PREFIX).map((k) => k.slice(shelf.BIN_PREFIX.length))])
      : key.startsWith(shelf.BIN_PREFIX) ? [key.slice(shelf.BIN_PREFIX.length)] : [];
    for (const id of ids) bins = this.takeBin(id) || bins;
    const shown = reloaded || bins;
    // Another project's save shows in the lists. This one's with nothing new taken changes nothing here: telling the
    // views would draw them again, over a name being typed.
    if (!shown && key !== null && (!key.startsWith(shelf.PROJECT_PREFIX) || key === shelf.PROJECT_PREFIX + this.id)) return;
    if (shown) this.pruning.emit(reloaded);
    this.changed.emit(this.project);
    this.remote.emit(shown);
  }

  /** The open project's key changed elsewhere. True when that copy was taken: nothing was unsaved here. */
  private reload(): boolean {
    if (!this.base.stored) return false;
    const text = this.get(shelf.PROJECT_PREFIX + this.id);
    if (text === null) { this.gone(); return false; }
    if (shelf.coreText(this.project) !== this.base.core) return false; // unsaved here: the later write wins
    const c = shelf.compose(text, this.project.library);
    if (!c || shelf.coreText(c.project) === this.base.core) return false;
    try {
      shelf.restoreBins(this.kv, c.project, c.restored);
      for (const b of c.project.library) if (c.restored.includes(b.id)) this.base.bins.set(b.id, shelf.binText(b));
    } catch { /* no room: the project's copy still has them */ }
    this.project = c.project;
    this.base.core = shelf.coreText(c.project);
    return true;
  }

  /** A saved bin written or deleted elsewhere: take that, unless this tab has an unsaved change to it. */
  private takeBin(id: string): boolean {
    const i = this.project.library.findIndex((b) => b.id === id), mine = this.project.library[i];
    if (mine && shelf.binText(mine) !== this.base.bins.get(id)) return false;
    const text = this.get(shelf.BIN_PREFIX + id);
    if (text === null) {
      if (!mine) return false;
      if (shelf.placedIds(this.project).has(id)) {
        // Placed here just as it was deleted there: it comes back.
        try { this.kv.setItem(shelf.BIN_PREFIX + id, shelf.binText(mine)); } catch { this.setFailed(true); }
        return false;
      }
      this.project.library.splice(i, 1);
      this.base.bins.delete(id);
      return true;
    }
    const theirs = shelf.parseBin(id, text);
    if (!theirs || (mine && shelf.binText(theirs) === shelf.binText(mine))) return false;
    // A version placed here that was taken away there (its Undo) stays, as on opening a project.
    const placed = shelf.placedVersions(this.project);
    let kept = false;
    for (const v of mine?.versions ?? []) if (placed.has(`${id}@${v.n}`)) kept = shelf.keepVersion(theirs, v) || kept;
    if (kept) try { this.kv.setItem(shelf.BIN_PREFIX + id, shelf.binText(theirs)); } catch { this.setFailed(true); }
    this.takeBins([theirs]);
    return true;
  }

  /** The open project's key was deleted in another tab: open the newest other one, and never write that key. */
  private gone() {
    clearTimeout(this.saveTimer);
    const { name, settings } = this.project;
    this.keepBins();
    this.openOther(settings);
    this.deleted.emit(name);
  }

  // ---- helpers ----

  /** Saved bins already written elsewhere than by the autosave join the open project's library. */
  private takeBins(bins: LibraryBin[]) {
    for (const b of bins) {
      const i = this.project.library.findIndex((x) => x.id === b.id);
      if (i < 0) this.project.library.push(b);
      else this.project.library[i] = b;
      this.base.bins.set(b.id, shelf.binText(b));
    }
    shelf.sortBins(this.project.library);
  }

  /** Writes the unsaved saved-bin changes of a project that goes away (a bin deleted elsewhere stays deleted). */
  private keepBins() {
    try { shelf.saveBins(this.kv, { ...this.project, cases: [] }, this.base); }
    catch (e) { console.warn("A saved bin could not be saved:", e); this.setFailed(true); }
  }

  private read(id: string): Project | null {
    const c = shelf.compose(this.get(shelf.PROJECT_PREFIX + id), shelf.readBins(this.kv));
    if (!c) return null;
    try { shelf.restoreBins(this.kv, c.project, c.restored); } catch { /* no room: the project's copy still has them */ }
    return c.project;
  }

  private names() { return this.projects().flatMap((s) => (s.broken ? [] : [s.name])); }

  /** A new "Untitled" ("Untitled 2", …) that isn't stored until something changes. */
  private openFresh(bed?: Project["settings"]) {
    const p: Project = { ...newProject(), name: shelf.freeName("Untitled", this.names()), library: shelf.readBins(this.kv) };
    if (bed) p.settings = { ...bed };
    this.show(shelf.newId("p"), p, shelf.baseline(p, false));
  }

  /** The newest stored project, else a new one with this print bed. */
  private openOther(bed: Project["settings"]) {
    const id = shelf.pickProject(this.kv), p = id ? this.read(id) : null;
    if (id && p) this.show(id, p, shelf.baseline(p, true));
    else this.openFresh(bed);
  }

  private show(id: string, p: Project, base: shelf.Baseline) {
    clearTimeout(this.saveTimer);
    const first = !this.project;
    this.id = id;
    this.project = p;
    this.base = base;
    if (base.stored) this.remember();
    else this.setWanted(null);
    if (first) return;
    this.switched.emit();
    this.changed.emit(p);
  }

  private setFailed(failed: boolean) {
    if (failed === this.failed) return;
    this.failed = failed;
    this.failure.emit(failed);
  }

  private remember() {
    this.setWanted(this.id);
    try { this.kv.setItem(shelf.LAST_KEY, this.id); } catch { /* storage blocked: the next visit opens the newest */ }
  }

  private get(key: string) { try { return this.kv.getItem(key); } catch { return null; } }
  private wanted() { try { return this.session.getItem(OPEN_KEY); } catch { return null; } }
  private setWanted(v: string | null) {
    try { if (v === null) this.session.removeItem(OPEN_KEY); else this.session.setItem(OPEN_KEY, v); } catch { /* storage blocked */ }
  }
}
