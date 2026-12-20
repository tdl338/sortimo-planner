# Sortimo Planner

A browser tool for planning 3D-printed bins for Sortimo T-BOXX 320, 330 and 120
cases and exporting them as STL. Bins are rendered on your own machine with
OpenSCAD compiled to WebAssembly. There is no server and no account.

Status: early skeleton. The bin workshop renders and downloads one bin. The
planner, 3D preview and export queue are not built yet. See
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
| Bin generator | `vendor/sortimo`: tdl338/Sortimo, branch `planner-generator` | BSD-2-Clause |
| BOSL2 | `vendor/BOSL2`: BelfrySCAD/BOSL2 (2.0.743) | BSD-2-Clause |
| OpenSCAD WebAssembly 2025.03.25 | downloaded unmodified from files.openscad.org at build time | GPL-2.0-or-later, shipped separately with `COPYING` |
| Liberation Sans | `public/fonts` | SIL OFL 1.1 |
