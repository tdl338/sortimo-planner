# sortimo-planner: architecture

A static browser app that plans bins for Sortimo T-BOXX cases and exports
printable STL/3MF files. Every render runs on the user's machine (OpenSCAD
compiled to WebAssembly), so there is no server. Hosted on GitHub Pages at
`https://tdl338.github.io/sortimo-planner/`.

Requirement IDs (D-xx, G-xx, ...) refer to `specs/requirements.md` in the team
folder. This doc says how the app meets them. It does not restate them.

## 1. Stack

| Concern | Choice | Why |
|---|---|---|
| Build | Vite + TypeScript, static `dist/` | No server (D-01). Pages serves files only. |
| Base path | `/sortimo-planner/` (`vite.config.ts`, `import.meta.env.BASE_URL`) | Pages project site. Every fetch, including the worker's, goes through `assetUrl()`. |
| UI | Plain TS + DOM modules, no framework for now | Small app. A framework can come later if the planner needs one. |
| 3D preview | Three.js meshes built in JS (V-01) | Instant preview. OpenSCAD is far too slow to drive the preview (1-5 s per bin). |
| Geometry for export | OpenSCAD WASM 2025.03.25 (official playground build) + BOSL2 + the Sortimo generator | D-06: the tool drives the real generator. No geometry rewrite. |
| Tests | Playwright smoke test (`tests/`) against `vite preview` with the production base path | Same approach as the WASM spike. |

## 2. Source layout

```
docs/architecture.md        this file
index.html                  app shell
src/main.ts                 boot, tab routing
src/ui/*.ts                 panels: planner, workshop, preview3d, export
src/model/project.ts        project JSON types + schemaVersion
src/model/bin.ts            BinSpec, defaults, toDefines() (-D mapping), checks
src/model/cases.ts          T-BOXX 320/330/120 grids and height limits
src/render/worker.ts        OpenSCAD render worker
src/render/client.ts        RenderClient: queue, progress, cancel
src/assets.ts               assetUrl() with the base path
scripts/fetch-openscad.mjs  downloads + sha256-checks the WASM build
scripts/build-manifest.mjs  copies generator + BOSL2 into public/scad, writes manifest.json
public/fonts/               Liberation Sans + fonts.conf (OFL)
public/vendor/openscad/     openscad.js/.wasm + COPYING (fetched, gitignored)
public/scad/                generator + BOSL2 tree (generated, gitignored)
vendor/sortimo              git submodule: the generator (see §6)
vendor/BOSL2                git submodule: BelfrySCAD/BOSL2 pinned
```

## 3. Data model

One project = one JSON document, `schemaVersion` first. Share links and saved
files outlive the code, so every load goes through `migrate(doc)`, which
upgrades older versions step by step.

```ts
Project {
  schemaVersion: 1
  name: string
  settings: { bedX: number; bedY: number }        // mm, G-07
  library: LibraryBin[]                           // W-01, W-02
  cases: CaseInstance[]                           // D-02, P-01, P-02
}
LibraryBin { id; name; versions: BinVersion[] }   // versions auto-numbered v1, v2...
BinVersion { n: number; note?: string; spec: BinSpec; createdAt: string }
CaseInstance {
  id; kind: "320" | "330" | "120"
  placements: Placement[]
  lidSpots?: [caseId | null, caseId | null]       // 320/330 only: two 120 spots (P-02)
}
Placement { binId; version: number; x: number; y: number; rot: 0|90|180|270 }  // cells, 0.5 steps
```

A placement pins a bin *version*. Saving a new version does not move placed
bins. The update popup (W-01) rewrites `version` on the placements the user picks.

### BinSpec and the OpenSCAD `-D` mapping

`BinSpec` mirrors the generator's customizer header
(`sortimo_bin_v1.3.scad` on branch `planner-generator`). `toDefines(spec)`
turns it into `-D name=value` arguments. Strings are JSON-quoted.

| BinSpec field | `-D` | Values |
|---|---|---|
| footprintX / footprintY | `footprint_x` / `footprint_y` | 0.5..8 in 0.5 steps (G-05) |
| height | `bin_height` + `custom_height` | `"H63"`→0, `"H95"`→1, number→2 + mm (G-03) |
| zonesX / zonesY | `zone_ratios_x` / `zone_ratios_y` | ratio strings, e.g. `"1,2,1"` |
| dividerHeight | `divider_height` | 5..100 % |
| label | `label` | bool |
| labelEdge | `label_edge` | back/front/left/right (G-01) |
| labelTextFacing | `label_text_facing` | auto/front/back/left/right |
| labelHeight | `label_height` | 7..15 mm |
| labelText / textSize | `label_text` / `text_size` | string / 3..15 |
| magnets | `magnets` | bool, default true (G-08) |

Pending generator support (G-09 finger scoop, G-10 stacking lip, G-11 card
slot, G-12..G-14 divider slots, G-15 label cards): each becomes one more
optional BinSpec field and one more row here. `toDefines` only emits fields
that are set, so an older generator never gets an unknown `-D`. Label cards
(G-15) are a second part type and will need a second entry `.scad`; the worker
takes the entry file as a parameter for that reason.

### Checks the tool runs (the generator can't)

The generator doesn't know the case or the printer, and it clamps silently with
an echo. So the tool checks these before a render:

| Check | Rule | Action |
|---|---|---|
| Floor guard | height ≥ `max(15, label ? 4 + 5 + labelHeight + 1 : 0)` (mirrors `sortimo_min_height`) | Block the render |
| Too tall (G-04) | 320/120: > 63.5 mm. 330: > 95.5 mm. Later + lip height (G-10) | Warn |
| Bed size (G-06) | footprint × 52 mm vs `settings.bedX/bedY`, either orientation | Warn |
| Footprint | 0.5..8, 0.5 steps, fits the case grid | Block |

Case grids (D-03, D-04): 320/330 = 6 × 8 cells. 120 = 3.5 × 5, with the half
column on the LEFT. Cell pitch 52 mm.

## 4. Render worker

`src/render/worker.ts`, a module Web Worker. Protocol:

```
→ { type: "render", id, entry: "sortimo_bin_v1.3.scad", defines: string[], backend: "manifold" }
← { type: "log", id, line }                       // streamed OpenSCAD output
← { type: "done", id, ok, stl?: ArrayBuffer, ms, logs }
```

- **A fresh instance for each render.** `callMain` exits the Emscripten
  runtime, and a second call throws "program has already aborted". The
  `.scad` tree, font and wasm bytes are fetched once and cached. Setup is about 40 ms.
- **Fonts.** The build ships none, and without one `text()` labels silently
  vanish. `/fonts/LiberationSans-Regular.ttf` + `fonts.conf` are mounted, and
  `FONTCONFIG_PATH`/`FONTCONFIG_FILE` are set in `preRun`.
- **Library path.** BOSL2 sits at `/BOSL2/…` and the generator at `/` in the
  virtual FS. `include <BOSL2/std.scad>` resolves because `/` is the include root.
- **Backend.** `--backend=manifold` (5-10x faster than CGAL, same geometry
  per the spike).
- **Cancel.** `worker.terminate()`, then spawn a fresh worker. The
  `RenderClient` does this, so callers just call `cancel(id)`.
- **Queue (E-01).** `RenderClient` runs one job at a time on one worker and
  reports `queued → rendering → done/failed/cancelled` for each job. Measured
  WASM times with the fast generator are 0.5 s (1x1) to 3.4 s (8x6). A second
  worker for parallel export is possible later. Memory use is not measured yet.
- **Threads.** GitHub Pages can't send COOP/COEP headers, so there is no
  SharedArrayBuffer. The official build is single-threaded anyway.

## 5. Export, save, share

- **Export (E-01, E-02).** `src/ui/export.ts` lists one row per distinct bin
  spec (versions with equal specs render once; unplaced library bins can be
  picked too) and renders them through the shared `RenderClient` queue with
  per-row status, elapsed time and cancel. Output is either a zip with one STL
  per bin (`<name>_v<n>_x<count>.stl`), or one 3MF with one object per bin and
  one build item per placed copy on a simple grid (no bed-size arrange; use the
  slicer's Arrange). Both are written in JS with no dependency:
  `src/export/zip.ts` (deflate via `CompressionStream`, STORE fallback) and
  `src/export/threemf.ts` (STL -> shared-vertex mesh -> 3MF core XML).
- **Save (S-01).** Autosave the project to `localStorage` (debounced).
  Download/upload a `.sortimo.json` file. The share link is `#p=<base64url(deflate(json))>`,
  using `CompressionStream`. Nothing leaves the browser.
- **Caching.** STLs are keyed by (generator commit, entry file, defines) and
  kept in IndexedDB (`src/export/cache.ts`, best effort, no size limit or
  eviction yet), so a re-export skips unchanged bins.

## 6. Pinned inputs

| Input | Pin | How it gets into `public/` |
|---|---|---|
| Generator | `vendor/sortimo` submodule → tdl338/Sortimo (fork) branch `planner-generator`, pinned to `a21e066` (A12: dividers capped at the label shelf top; was `211fe91`). Fork, not RAMilewski upstream: the features are not upstream and upstream PRs are on hold (lead, 2026-12-19). `SORTIMO_GENERATOR_DIR` overrides it for local testing. | `scripts/build-manifest.mjs` copies `sortimo_bin_v1.3.scad` + `lib/` |
| BOSL2 | `vendor/BOSL2` submodule, BelfrySCAD/BOSL2 pinned to a commit. The desktop library used for fit tests is BOSL 2.0.743. | Same script. Copies every `.scad` except tests/examples/tutorials. Not trimmed: the measured gain was small, and an untested code path could hit a dropped file. |
| OpenSCAD WASM | `OpenSCAD-2025.03.25.wasm24456-WebAssembly-web.zip`, sha256 pinned in `scripts/fetch-openscad.mjs` | Downloaded and verified at build time. Not committed (9 MB). |
| Font | Liberation Sans Regular, committed (350 KB) | Already in `public/fonts/` |

`manifest.json` lists the `.scad` files and the generator commit, so the
cache key and the About page can show exactly what rendered the STL.

## 7. Hosting

GitHub Actions: checkout with submodules → `npm ci` → `fetch-openscad` →
`build-manifest` → `vite build` → deploy to Pages. Enabling Pages and pushing to
`main` are up to the person. First load is about 5 MB gzipped (wasm 2.9 MB gz).
Pages gzips `.wasm`; check after the first deploy. A service worker for offline
use is a later step.

## 8. Licenses

- This repo: BSD-2-Clause. No code from AGPL gridfinity-layout-tool or from
  Perplexing Labs (D-07): ideas only.
- OpenSCAD WASM: GPL-2.0-or-later. It ships as separate, unmodified files
  (`vendor/openscad/`), with `COPYING` beside them and a link to the exact
  source tag on the About page. Our glue loads it as a separate program and
  feeds it `.scad` input. This is mere aggregation, but not legal advice:
  confirm before publishing.
- BOSL2 and the Sortimo generator: BSD-2-Clause. Their LICENSE files are copied next to them.
- Liberation Sans: SIL OFL 1.1, license file shipped.

## 9. Not decided yet / follow-ups

- Save/load as a file and share links (S-01): board task T18. The planner,
  library, 3D preview, export and Pages workflow are built.
- Decided: the generator submodule is the tdl338/Sortimo fork, not upstream (lead, 2026-12-19). Upstream PRs are on hold.
- An About page with the OpenSCAD source link (GPL). Today only `COPYING` and `SOURCE.txt` ship next to the wasm.
- Whether a newer WASM build (threads, newer manifold) is worth building ourselves.
