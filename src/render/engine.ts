// OpenSCAD WASM engine (docs/architecture.md §4), used by the render worker
// and, on WebKit, on the page thread (WebKit worker stacks are too small for
// the generator; see RenderClient). callMain() exits the Emscripten runtime,
// so each render gets a fresh instance; the .scad tree, font and wasm bytes
// are fetched once and cached.
import { assetUrl } from "../assets.ts";
import type { RenderRequest, WorkerMessage } from "./protocol.ts";

interface Manifest { generator: { commit: string }; files: string[] }
type OpenSCADFactory = (opts: Record<string, unknown>) => Promise<{
  FS: { mkdir(p: string): void; writeFile(p: string, d: Uint8Array): void; readFile(p: string): Uint8Array };
  callMain(args: string[]): number;
}>;

export type Post = (m: WorkerMessage, transfer?: Transferable[]) => void;
const bytes = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
};

export function createEngine(post: Post) {
const setup = (async () => {
  const manifest: Manifest = await (await fetch(assetUrl("scad/manifest.json"))).json();
  const [factory, wasmBinary, files, fonts] = await Promise.all([
    import(/* @vite-ignore */ assetUrl("vendor/openscad/openscad.js")).then((m) => m.default as OpenSCADFactory),
    bytes(assetUrl("vendor/openscad/openscad.wasm")),
    Promise.all(manifest.files.map(async (f) => [f, await bytes(assetUrl("scad/" + f))] as const)),
    Promise.all(["LiberationSans-Regular.ttf", "fonts.conf"].map(async (n) => [n, await bytes(assetUrl("fonts/" + n))] as const)),
  ]);
  return { manifest, factory, wasmBinary, files, fonts };
})();

setup.then(
  (s) => post({ type: "ready", generator: s.manifest.generator.commit }),
  (e) => post({ type: "error", message: String(e) }),
);

return async (data: RenderRequest) => {
  if (data.type !== "render") return;
  const { id, entry, defines, backend = "manifold", format = "stl", files: only } = data;
  const logs: string[] = [];
  const log = (line: string) => { logs.push(line); post({ type: "log", id, line }); };
  const t0 = performance.now();
  try {
    const { factory, wasmBinary, files, fonts } = await setup;
    const inst = await factory({
      noInitialRun: true,
      wasmBinary,
      print: log,
      printErr: log,
      preRun: [(m: { ENV: Record<string, string> }) => {
        m.ENV.FONTCONFIG_PATH = "/fonts";
        m.ENV.FONTCONFIG_FILE = "/fonts/fonts.conf";
      }],
    });
    const dirs = new Set<string>();
    const mkdirs = (path: string) => {
      let p = "";
      for (const d of path.split("/").slice(0, -1)) {
        p += "/" + d;
        if (!dirs.has(p)) { inst.FS.mkdir(p); dirs.add(p); }
      }
    };
    for (const [f, b] of files) if (!only || only.includes(f)) { mkdirs(f); inst.FS.writeFile("/" + f, b); }
    inst.FS.mkdir("/fonts");
    for (const [n, b] of fonts) inst.FS.writeFile("/fonts/" + n, b);
    const setupMs = performance.now() - t0;

    const t1 = performance.now();
    let exitCode: number | string;
    try { exitCode = inst.callMain(["/" + entry, "-o", "/out." + format, `--backend=${backend}`, ...defines]); }
    catch (e) { exitCode = String(e); }
    const ms = performance.now() - t1;
    if (exitCode === 0 && format === "echo") {
      post({ type: "done", id, ok: true, echo: new TextDecoder().decode(inst.FS.readFile("/out.echo")), ms, setupMs, exitCode, logs });
    } else if (exitCode === 0) {
      const out = inst.FS.readFile("/out." + format).slice().buffer as ArrayBuffer;
      post({ type: "done", id, ok: true, ...(format === "off" ? { off: out } : { stl: out }), ms, setupMs, exitCode, logs }, [out]);
    } else {
      post({ type: "done", id, ok: false, ms, setupMs, exitCode, logs });
    }
  } catch (e) {
    log(String(e));
    post({ type: "done", id, ok: false, ms: performance.now() - t0, setupMs: 0, exitCode: String(e), logs });
  }
};
}
