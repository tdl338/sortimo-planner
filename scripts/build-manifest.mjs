// Copies the Sortimo generator and BOSL2 (both BSD-2-Clause) into public/scad/
// and writes public/scad/manifest.json, which the render worker loads.
// SORTIMO_GENERATOR_DIR overrides the vendor/sortimo submodule (local testing).
import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, relative } from "node:path";

const GEN = process.env.SORTIMO_GENERATOR_DIR || "vendor/sortimo";
const BOSL2 = process.env.BOSL2_DIR || "vendor/BOSL2";
const OUT = join("public", "scad");
const ENTRIES = ["sortimo_bin_v1.3.scad", "sortimo_rules.scad"]; // T217: the rules entry (no geometry, no BOSL2) answers PLAN
const BOSL2_SKIP = new Set(["tests", "examples", "tutorials", "images", "scripts", "resources", ".git", ".github"]);

for (const d of [GEN, BOSL2]) {
  if (!existsSync(d)) throw new Error(`${d} missing: run git submodule update --init`);
}
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const files = [];
const walk = (src, dst, skip) => {
  for (const name of readdirSync(src)) {
    if (skip?.has(name)) continue;
    const s = join(src, name), d = join(dst, name);
    if (statSync(s).isDirectory()) walk(s, d, null);
    else if (name.endsWith(".scad") || name === "LICENSE") {
      mkdirSync(dst, { recursive: true });
      cpSync(s, d);
      if (name.endsWith(".scad")) files.push(relative(OUT, d));
    }
  }
};
for (const e of ENTRIES) { cpSync(join(GEN, e), join(OUT, e)); files.push(e); }
cpSync(join(GEN, "LICENSE"), join(OUT, "LICENSE-sortimo"));
walk(join(GEN, "lib"), join(OUT, "lib"), null);
walk(BOSL2, join(OUT, "BOSL2"), BOSL2_SKIP);

const rev = (dir) => {
  try { return execFileSync("git", ["-C", dir, "rev-parse", "HEAD"]).toString().trim(); }
  catch { return "unknown"; }
};
const manifest = { generator: { dir: GEN, commit: rev(GEN) }, bosl2: { commit: rev(BOSL2) }, entries: ENTRIES, files: files.sort() };
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 1));
console.log(`build-manifest: ${files.length} .scad files, generator ${manifest.generator.commit.slice(0, 7)}, BOSL2 ${manifest.bosl2.commit.slice(0, 7)}`);
