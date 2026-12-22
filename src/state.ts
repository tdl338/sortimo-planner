// One in-memory project shared by all tabs, autosaved to localStorage so a
// reload keeps the work. Files and share links: model/codec.ts, ui/projectbar.ts (S-01).
import { migrate, newProject, type Project } from "./model/project.ts";

const KEY = "sortimo-planner/project-3"; // O-01: schema 3, an older autosave is ignored and kept
type Listener = (p: Project) => void;

function load(): Project {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch (e) {
    console.warn("Ignoring saved project:", e);
  }
  return newProject();
}

/** GU-01: the guided flow's steps, in order. */
export const STEPS = ["cases", "layout", "bins", "export"] as const;
export type Step = (typeof STEPS)[number];
/** Which canvas is open on the project: the step-by-step flow or the free tabs. Not part of the project file. */
export interface Ui { mode: "guided" | "free"; step: Step }
const UI_KEY = "sortimo-planner/ui";

function loadUi(): Ui {
  try {
    const u = JSON.parse(localStorage.getItem(UI_KEY) ?? "null");
    if (u && (STEPS as readonly string[]).includes(u.step)) return { mode: u.mode === "guided" ? "guided" : "free", step: u.step };
  } catch { /* use the defaults */ }
  return { mode: "free", step: "cases" };
}

export const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;

class Store {
  project: Project = load();
  private listeners = new Set<Listener>();
  private saveTimer = 0;
  ui: Ui = loadUi();
  private uiListeners = new Set<(u: Ui) => void>();

  /** Switch canvas or step on the same project; remembered across reloads. */
  setUi(patch: Partial<Ui>) {
    const next = { ...this.ui, ...patch };
    if (next.mode === this.ui.mode && next.step === this.ui.step) return;
    this.ui = next;
    try { localStorage.setItem(UI_KEY, JSON.stringify(next)); } catch { /* storage blocked: the switch still works this session */ }
    for (const l of this.uiListeners) l(next);
  }
  subscribeUi(l: (u: Ui) => void) {
    this.uiListeners.add(l);
    return () => this.uiListeners.delete(l);
  }

  /** Mutate the project in place, then notify and autosave. */
  update(fn: (p: Project) => void) {
    fn(this.project);
    this.project.edited = Date.now();
    for (const l of this.listeners) l(this.project);
    clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => this.flush(), 300);
  }
  /** Writes the autosave now (also on pagehide, so a quick close keeps the last edit). */
  flush() {
    clearTimeout(this.saveTimer);
    this.project.edited ??= Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify(this.project));
    } catch (e) {
      console.warn("Autosave failed (storage full or blocked); use Save file.", e);
    }
  }
  replace(p: Project) {
    this.project = p;
    this.update(() => {});
  }
  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }
}

export const store = new Store();
addEventListener("pagehide", () => store.flush());
