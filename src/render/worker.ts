// OpenSCAD WASM render worker: runs the engine off the page thread.
import { createEngine } from "./engine.ts";
import type { RenderRequest } from "./protocol.ts";

// T218: the rules worker is named "rules" (RenderClient({ lazy: true })) and fetches only the files its runs use.
const handle = createEngine((m, transfer = []) => (self as unknown as Worker).postMessage(m, transfer), (self as unknown as { name: string }).name === "rules");
self.onmessage = ({ data }: MessageEvent<RenderRequest>) => void handle(data);
