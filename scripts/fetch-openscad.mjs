// Downloads the official OpenSCAD WebAssembly build, checks its sha256 and
// unpacks it into public/vendor/openscad/. GPL-2.0-or-later: shipped as
// separate, unmodified files with COPYING beside them (docs/architecture.md §8).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const VERSION = "2025.03.25";
const ZIP = `OpenSCAD-${VERSION}.wasm24456-WebAssembly-web.zip`;
const URL_ = `https://files.openscad.org/playground/${ZIP}`;
const SOURCE_COMMIT = "ce5039f8a9545ad5a8cf197b3ca11c0939bc67f1"; // printed by the wasm: "2025.03.25.wasm24456 (git ce5039f8a)"
const SHA256 = "0968af31b9c9b3bba68d9031de1695ccae51c32231a1aab4ef27b18c86379f3b";
const COPYING_URL = `https://raw.githubusercontent.com/openscad/openscad/master/COPYING`;

const cacheDir = ".cache";
const outDir = join("public", "vendor", "openscad");
const zipPath = process.env.OPENSCAD_ZIP || join(cacheDir, ZIP);
const sha = (b) => createHash("sha256").update(b).digest("hex");

mkdirSync(cacheDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

if (!existsSync(zipPath) || sha(readFileSync(zipPath)) !== SHA256) {
  console.log(`fetch-openscad: downloading ${URL_}`);
  const res = await fetch(URL_);
  if (!res.ok) throw new Error(`download failed: ${res.status}`);
  writeFileSync(zipPath, Buffer.from(await res.arrayBuffer()));
}
const got = sha(readFileSync(zipPath));
if (got !== SHA256) throw new Error(`sha256 mismatch for ${ZIP}: ${got}`);

execFileSync("unzip", ["-o", "-q", zipPath, "openscad.js", "openscad.wasm", "-d", outDir]);

const copying = join(outDir, "COPYING");
if (!existsSync(copying)) {
  const res = await fetch(COPYING_URL);
  if (!res.ok) throw new Error(`COPYING download failed: ${res.status}`);
  writeFileSync(copying, await res.text());
}
writeFileSync(join(outDir, "SOURCE.txt"),
  `OpenSCAD ${VERSION} WebAssembly build (${ZIP}, sha256 ${SHA256}).\n` +
  `Downloaded unmodified from ${URL_}\n` +
  `Source: https://github.com/openscad/openscad/tree/${SOURCE_COMMIT}\n` +
  `Build tooling: https://github.com/openscad/openscad-playground\n` +
  `License: GPL-2.0-or-later (see COPYING).\n`);
console.log(`fetch-openscad: ${outDir} ready (sha256 ok)`);
