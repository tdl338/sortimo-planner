// RenderClient: a FIFO queue over one render worker, with per-job status and
// cancel (E-01). Cancelling the running job terminates the worker and starts
// a fresh one; queued jobs just leave the queue.
import type { RenderRequest, WorkerMessage } from "./protocol.ts";

export type JobStatus = "queued" | "rendering" | "done" | "failed" | "cancelled";
export interface RenderResult { ok: boolean; stl?: ArrayBuffer; ms: number; setupMs: number; exitCode: number | string; logs: string[] }
export interface Job {
  id: number;
  status: JobStatus;
  result: Promise<RenderResult>;
}
type Listener = (id: number, status: JobStatus, line?: string) => void;

interface Pending {
  req: RenderRequest;
  job: Job;
  resolve: (r: RenderResult) => void;
}

export class RenderClient {
  private worker!: Worker;
  private queue: Pending[] = [];
  private running: Pending | null = null;
  private nextId = 1;
  private listeners = new Set<Listener>();
  generator: string | null = null;
  setupError: string | null = null;

  constructor() { this.spawn(); }

  onChange(fn: Listener) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  render(entry: string, defines: string[], backend: RenderRequest["backend"] = "manifold"): Job {
    const id = this.nextId++;
    let resolve!: (r: RenderResult) => void;
    const result = new Promise<RenderResult>((r) => (resolve = r));
    const job: Job = { id, status: "queued", result };
    this.queue.push({ req: { type: "render", id, entry, defines, backend }, job, resolve });
    this.emit(job, "queued");
    this.pump();
    return job;
  }

  cancel(id: number) {
    const i = this.queue.findIndex((p) => p.job.id === id);
    if (i >= 0) {
      const [p] = this.queue.splice(i, 1);
      this.finish(p, "cancelled", { ok: false, ms: 0, setupMs: 0, exitCode: "cancelled", logs: [] });
    } else if (this.running?.job.id === id) {
      const p = this.running;
      this.running = null;
      this.worker.terminate();
      this.spawn();
      this.finish(p, "cancelled", { ok: false, ms: 0, setupMs: 0, exitCode: "cancelled", logs: [] });
      this.pump();
    }
  }

  private spawn() {
    this.worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    this.worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => this.onMessage(data);
    this.worker.onerror = (e) => {
      const p = this.running;
      if (!p) return;
      this.running = null;
      this.worker.terminate();
      this.spawn();
      this.finish(p, "failed", { ok: false, ms: 0, setupMs: 0, exitCode: `worker error: ${e.message}`, logs: [] });
      this.pump();
    };
  }

  private onMessage(m: WorkerMessage) {
    if (m.type === "ready") { this.generator = m.generator; return; }
    if (m.type === "error") { this.setupError = m.message; return; }
    const p = this.running;
    if (!p || p.job.id !== m.id) return;
    if (m.type === "log") { this.listeners.forEach((fn) => fn(m.id, "rendering", m.line)); return; }
    this.running = null;
    this.finish(p, m.ok ? "done" : "failed", m);
    this.pump();
  }

  private pump() {
    if (this.running || !this.queue.length) return;
    this.running = this.queue.shift()!;
    this.emit(this.running.job, "rendering");
    this.worker.postMessage(this.running.req);
  }

  private finish(p: Pending, status: JobStatus, r: RenderResult) {
    p.resolve({ ok: r.ok, stl: r.stl, ms: r.ms, setupMs: r.setupMs, exitCode: r.exitCode, logs: r.logs });
    this.emit(p.job, status);
  }

  private emit(job: Job, status: JobStatus) {
    job.status = status;
    this.listeners.forEach((fn) => fn(job.id, status));
  }
}
