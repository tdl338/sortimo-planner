// RenderClient: a FIFO queue over one render worker, with per-job status and
// cancel (E-01). Cancelling the running job terminates the worker and starts
// a fresh one; queued jobs just leave the queue.
//
// WebKit fallback (T30): WebKit worker threads have too small a stack for the
// generator, so callMain throws "Maximum call stack size exceeded" there.
// When that happens the client switches to rendering on the page thread for
// the rest of the session and reruns the job. The page pauses during each
// render, and a running page-thread render can't be stopped: cancel drops its
// result instead. Other browsers never hit this and stay on the worker.
import type { RenderRequest, WorkerMessage } from "./protocol.ts";

const STACK_OVERFLOW = /Maximum call stack size exceeded/;

export type JobStatus = "queued" | "rendering" | "done" | "failed" | "cancelled";
export interface RenderResult { ok: boolean; stl?: ArrayBuffer; off?: ArrayBuffer; echo?: string; ms: number; setupMs: number; exitCode: number | string; logs: string[] }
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
  /** True once renders run on the page thread (WebKit fallback). */
  onPage = false;
  private pageRender: ((req: RenderRequest) => Promise<void>) | null = null;
  private pageBusy = false;

  /** `lazy` (T218): a worker for small echo-only runs (the rules entry): it fetches only the files a run names. */
  private readonly opts: { lazy?: boolean };
  constructor(opts: { lazy?: boolean } = {}) { this.opts = opts; this.spawn(); }

  onChange(fn: Listener) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  render(entry: string, defines: string[], backend: RenderRequest["backend"] = "manifold", format: RenderRequest["format"] = "stl", files?: string[]): Job {
    const id = this.nextId++;
    let resolve!: (r: RenderResult) => void;
    const result = new Promise<RenderResult>((r) => (resolve = r));
    const job: Job = { id, status: "queued", result };
    this.queue.push({ req: { type: "render", id, entry, defines, backend, format, ...(files ? { files } : {}) }, job, resolve });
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
      if (!this.onPage) { this.worker.terminate(); this.spawn(); }
      this.finish(p, "cancelled", { ok: false, ms: 0, setupMs: 0, exitCode: "cancelled", logs: [] });
      this.pump();
    }
  }

  /** J-04: after a failed engine load (a file did not fetch), start over with a fresh worker, so Retry can recover
   * once the network is back. Only call it when nothing is rendering. */
  restart() {
    this.worker.terminate();
    this.generator = null;
    this.setupError = null;
    this.pageRender = null;
    this.spawn();
  }

  private spawn() {
    this.worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module", name: this.opts.lazy ? "rules" : "render" });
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
    if (!m.ok && !this.onPage && STACK_OVERFLOW.test(String(m.exitCode))) {
      this.onPage = true;
      this.worker.terminate();
      this.listeners.forEach((fn) => fn(m.id, "rendering", "This browser's workers can't run the generator; rendering on the page instead (the page may pause)."));
      this.running = null;
      this.queue.unshift(p);
      this.pump();
      return;
    }
    this.running = null;
    this.finish(p, m.ok ? "done" : "failed", m);
    this.pump();
  }

  private async runOnPage(req: RenderRequest) {
    this.pageBusy = true;
    try {
      if (!this.pageRender) {
        const { createEngine } = await import("./engine.ts");
        this.pageRender = createEngine((m) => this.onMessage(m), !!this.opts.lazy);
      }
      // Let the browser paint "Rendering…" before callMain blocks the thread.
      await new Promise((r) => setTimeout(r, 50));
      await this.pageRender(req);
    } catch (e) {
      this.onMessage({ type: "done", id: req.id, ok: false, ms: 0, setupMs: 0, exitCode: `page render: ${e}`, logs: [] });
    } finally {
      this.pageBusy = false;
      this.pump();
    }
  }

  private pump() {
    if (this.running || this.pageBusy || !this.queue.length) return;
    this.running = this.queue.shift()!;
    this.emit(this.running.job, "rendering");
    if (this.onPage) void this.runOnPage(this.running.req);
    else this.worker.postMessage(this.running.req);
  }

  private finish(p: Pending, status: JobStatus, r: RenderResult) {
    p.resolve({ ok: r.ok, stl: r.stl, off: r.off, echo: r.echo, ms: r.ms, setupMs: r.setupMs, exitCode: r.exitCode, logs: r.logs });
    this.emit(p.job, status);
  }

  private emit(job: Job, status: JobStatus) {
    job.status = status;
    this.listeners.forEach((fn) => fn(job.id, status));
  }
}
