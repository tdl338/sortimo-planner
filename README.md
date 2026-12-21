# Sortimo Planner

A browser tool for planning 3D-printed bins for Sortimo T-BOXX 320, 330 and 120
cases and exporting them as STL. Bins are rendered on your own machine with
OpenSCAD compiled to WebAssembly. There is no server and no account.

Status: working preview. The bin workshop renders bins into a versioned
library, the planner lays them out in 320, 330 and 120 cases (with 120s on a
320/330 lid), the 3D tab shows a case with its bins, and the Export tab renders
every placed bin through a queue (progress, cancel) into a zip of STLs or one
3MF. Save/load as a file and share links are not built yet. See
[docs/architecture.md](docs/architecture.md).

## Develop

```sh
git clone --recurse-submodules https://github.com/tdl338/sortimo-planner.git
cd sortimo-planner
npm ci
npm run dev          # fetches the OpenSCAD WASM build (sha256 checked), copies .scad files, starts Vite
```

Open http://localhost:5173/sortimo-planner/.

- `npm run build`: production build into `dist/` (base path `/sortimo-planner/`)
- `npm run test:unit`: model tests (Node's built-in test runner)
- `npm run build && npm run test:smoke`: Playwright renders bins with WASM and compares them with
  desktop OpenSCAD (set `OPENSCAD_BIN`; the default is the macOS app path)
- `SORTIMO_GENERATOR_DIR=/path/to/Sortimo npm run dev`: use a local generator checkout instead of `vendor/sortimo`

## What's inside

| Part | Source | License |
|---|---|---|
| This app | this repo | BSD-2-Clause |
| 3D preview | three.js 0.171.0 (npm) | MIT |
| Workshop sketch shapes (CSG) | three-bvh-csg 0.0.17 and three-mesh-bvh 0.8.3 by Garrett Johnson (npm), licenses in `public/licenses/` | MIT |
| Bin generator | `vendor/sortimo`: tdl338/Sortimo, branch `planner-generator` | BSD-2-Clause |
| BOSL2 | `vendor/BOSL2`: BelfrySCAD/BOSL2 (2.0.743) | BSD-2-Clause |
| OpenSCAD WebAssembly 2025.03.25 | downloaded unmodified from files.openscad.org at build time | GPL-2.0-or-later, shipped separately with `COPYING` |
| Liberation Sans | `public/fonts` | SIL OFL 1.1 |
| Inter 4.1 by Rasmus Andersson (rsms/inter), Latin subset of the variable font | `src/assets/fonts`, license in `public/fonts/LICENSE-Inter-OFL.txt` | SIL OFL 1.1 |

## Credits and trademarks

Bin geometry comes from Richard Milewski's original Sortimo bin generator, [RAMilewski/Sortimo](https://github.com/RAMilewski/Sortimo) (BSD-2-Clause), used through the fork tdl338/Sortimo.

Not affiliated with, endorsed by or sponsored by Sortimo. Sortimo, T-BOXX and related names are trademarks of their respective owner(s), used only to identify the cases these bins fit. No Sortimo logos, photos, brand colors or catalog material are used; case models are our own simple geometry.
