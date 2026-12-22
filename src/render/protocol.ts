export interface RenderRequest {
  type: "render";
  id: number;
  entry: string;          // e.g. "sortimo_bin_v1.3.scad"
  defines: string[];      // ["-D", "k=v", ...]
  backend?: "manifold" | "cgal";
  /** T163: "off" for the Workshop preview (per-face part colors), "stl" (default) for files. One format per run (T154: both cost 1.6x). */
  format?: "stl" | "off" | "echo";
  /** T217: mount only these manifest files (the rules entry needs 5 of the 64); all when absent. */
  files?: string[];
}
export type WorkerMessage =
  | { type: "ready"; generator: string }
  | { type: "error"; message: string }
  | { type: "log"; id: number; line: string }
  | { type: "done"; id: number; ok: boolean; stl?: ArrayBuffer; off?: ArrayBuffer; echo?: string; ms: number; setupMs: number; exitCode: number | string; logs: string[] };
