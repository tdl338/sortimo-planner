export interface RenderRequest {
  type: "render";
  id: number;
  entry: string;          // e.g. "sortimo_bin_v1.3.scad"
  defines: string[];      // ["-D", "k=v", ...]
  backend?: "manifold" | "cgal";
}
export type WorkerMessage =
  | { type: "ready"; generator: string }
  | { type: "error"; message: string }
  | { type: "log"; id: number; line: string }
  | { type: "done"; id: number; ok: boolean; stl?: ArrayBuffer; ms: number; setupMs: number; exitCode: number | string; logs: string[] };
