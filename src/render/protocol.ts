export interface RenderRequest {
  type: "render";
  id: number;
  entry: string;          // e.g. "sortimo_bin_v1.3.scad"
  defines: string[];      // ["-D", "k=v", ...]
  backend?: "manifold" | "cgal";
  /** T163: "off" for the Workshop preview (per-face part colors), "stl" (default) for files. One format per run (T154: both cost 1.6x). */
  format?: "stl" | "off";
}
export type WorkerMessage =
  | { type: "ready"; generator: string }
  | { type: "error"; message: string }
  | { type: "log"; id: number; line: string }
  | { type: "done"; id: number; ok: boolean; stl?: ArrayBuffer; off?: ArrayBuffer; ms: number; setupMs: number; exitCode: number | string; logs: string[] };
