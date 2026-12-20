// One in-memory project shared by all tabs, autosaved to localStorage so a
// reload keeps the work. Files and share links: model/codec.ts, ui/projectbar.ts (S-01).
import { migrate, newProject, type Project } from "./model/project.ts";

const KEY = "sortimo-planner/project";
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

export const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;

class Store {
  project: Project = load();
  private listeners = new Set<Listener>();
  private saveTimer = 0;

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
