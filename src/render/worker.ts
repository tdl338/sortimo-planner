// OpenSCAD WASM render worker: runs the engine off the page thread.
import { createEngine } from "./engine.ts";
import type { RenderRequest } from "./protocol.ts";

const handle = createEngine((m, transfer = []) => (self as unknown as Worker).postMessage(m, transfer));
self.onmessage = ({ data }: MessageEvent<RenderRequest>) => void handle(data);
