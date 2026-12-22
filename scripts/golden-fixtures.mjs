// Golden fixtures (T215): asks the vendored generator, run by the vendored OpenSCAD WASM in Node, what it does with a
// list of bin specs, and writes the answers to tests/unit/fixtures/golden.json. tests/unit/golden.test.ts compares the
// planner's copies of the generator's rules against them.
//   npm run golden            (after a vendor/sortimo bump; needs the assets of npm run prepare-assets)
// Echo-only runs, no geometry; a fresh WASM instance per spec, because callMain() runs once per instance.
// Env, for trying another generator without touching public/ or the fixture:
//   GOLDEN_ASSETS (default public), GOLDEN_OUT (default tests/unit/fixtures/golden.json),
//   GOLDEN_GENERATOR_COMMIT (full sha; needed when SORTIMO_GENERATOR_DIR is an export without git)
// T218: it also writes tests/unit/fixtures/rules-answers.json, the rules entry's answers (PLAN + PROBE lines) for every
// spec the unit tests ask beyond the golden cases (tests/unit/answers.ts). A unit test that asks a new spec fails with
// "no recorded answer"; to add it:
//   RULES_ASKS=<empty dir> npm run test:unit      (each test process writes the specs it missed into the dir)
//   RULES_ASKS=<that dir> npm run golden -- --rules-only   (adds them to rules-asks.json, answers them; golden.json untouched)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DEFAULT_BIN, toDefines } from "../src/model/bin.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = resolve(ROOT, process.env.GOLDEN_ASSETS || "public");
const OUT = resolve(ROOT, process.env.GOLDEN_OUT || "tests/unit/fixtures/golden.json");
const ASKS = resolve(ROOT, "tests/unit/fixtures/rules-asks.json"), ANSWERS = resolve(ROOT, "tests/unit/fixtures/rules-answers.json");
const rulesOnly = process.argv.includes("--rules-only");

// ---- the specs: BinSpec fields that differ from DEFAULT_BIN; `extra` = defines BinSpec has no field for ----
const CASES = [];
const add = (group, name, spec, more = {}) => CASES.push({ group, name, spec, ...more });

// The 17 cases of T199 (spikes/scad/t199_fixture.py)
for (const [name, spec] of Object.entries({
  "1x1 no dividers, divider height 30": { height: 45, dividerHeight: 30, dividerLabels: "0,0,left;0,0,right;0,0,front" },
  "1x1 all four faces, label back": { height: 45, dividerLabels: "0,0,left;0,0,right;0,0,front;0,0,back" },
  "2x1 lip, three outer walls + label wall": { height: 45, footprintX: 2, zonesX: "1,1", stackingLip: true, dividerLabels: "0,0,left;0,0,front;1,0,right;0,0,back" },
  "2x2 no label lip, every outer face": { height: 45, footprintX: 2, footprintY: 2, zonesX: "1,1", zonesY: "1,1", label: false, stackingLip: true, dividerLabels: "0,0,left;0,0,front;1,1,right;1,1,back;0,1,back;1,0,front;0,1,left;1,0,right" },
  "2x2 corner partners (outer + divider)": { height: 45, footprintX: 2, footprintY: 2, zonesX: "1,1", zonesY: "1,1", label: false, dividerLabels: "0,0,left;0,0,front;0,0,right;0,0,back" },
  "2x1 scoop front R10": { height: 45, footprintX: 2, scoopFront: true, scoopRadius: 10, dividerLabels: "0,0,front;0,0,left" },
  "2x1 scoop front R30": { height: 45, footprintX: 2, scoopFront: true, scoopRadius: 30, dividerLabels: "0,0,front;0,0,left" },
  "1x1 h25 lip": { height: 25, stackingLip: true, dividerLabels: "0,0,front;0,0,left" },
  "2x1 H63 lip": { footprintX: 2, stackingLip: true, dividerLabels: "0,0,front;0,0,left" },
  "1x1 label strip clamp": { height: 45, zonesX: "1,1", dividerLabels: "0,0,right;1,0,left;1,0,right" },
  "1x1 lowered divider": { height: 45, zonesY: "4,1", dividerLabels: "0,0,back;0,1,front;0,0,front" },
  "0.5x2 span": { height: 45, footprintX: 0.5, footprintY: 2, zonesY: "1,1", dividerLabels: "0,0,back;0,0,left;0,1,front" },
  "2x1 slot label front, lip": { height: 45, footprintX: 2, labelStyle: "slot", labelEdge: "front", stackingLip: true, dividerLabels: "0,0,front;0,0,back;0,0,left" },
  "3x1 label left, zones 1,2,1": { height: 45, footprintX: 3, zonesX: "1,2,1", labelEdge: "left", dividerLabels: "0,0,left;2,0,right;1,0,front;1,0,left" },
  "2x3 grid label back lip, scoop back": { height: 63, footprintX: 2, footprintY: 3, zonesX: "1,1", zonesY: "1,1,1", stackingLip: true, scoopBack: true, dividerLabels: "0,2,back;1,2,right;0,1,left;1,0,front;0,0,back;1,1,left" },
  "1x2 dividers 20%": { height: 63, footprintY: 2, zonesY: "1,1", dividerHeight: 20, dividerLabels: "0,0,back;0,0,left" },
  "0.5x1 outer walls, no label": { height: 45, footprintX: 0.5, label: false, dividerLabels: "0,0,left;0,0,front;0,0,back" },
  "1x2 low dividers 50%": { height: 63, footprintY: 2, zonesY: "1,1", dividerHeight: 50, dividerLabels: "0,0,back;0,0,left;0,1,right;0,1,back" },
})) add("t199", name, spec);

// Minimum height: a custom height that is too low, so the generator raises it to its own minimum
for (const [name, spec] of Object.entries({
  "no label": { label: false, height: 10 },
  "no label, lip 4": { label: false, height: 10, stackingLip: true, lipHeight: 4 },
  "shelf 7": { labelHeight: 7 },
  "shelf 10, wall 1": { wallThickness: 1 },
  "shelf 15, wall 2.5, lip": { labelHeight: 15, wallThickness: 2.5, stackingLip: true },
  "slot 10": { labelStyle: "slot" },
  "slot 12, card 10 x 1, wall 1, lip 1": { labelStyle: "slot", labelHeight: 12, cardDepth: 10, cardThickness: 1, wallThickness: 1, stackingLip: true, lipHeight: 1 },
  "slot 15, card 0.3, wall 2.5": { labelStyle: "slot", labelHeight: 15, cardThickness: 0.3, wallThickness: 2.5 },
  "vslot 7 (the card is taller)": { labelStyle: "vslot", labelHeight: 7 },
  "vslot 15 (the label is taller), wall 1": { labelStyle: "vslot", labelHeight: 15, wallThickness: 1 },
  "vslot 10, card 10 x 1, wall 2.5, lip 4": { labelStyle: "vslot", cardDepth: 10, cardThickness: 1, wallThickness: 2.5, stackingLip: true, lipHeight: 4 },
})) add("min-height", `min height: ${name}`, { height: 15, ...spec });
for (const [name, spec] of Object.entries({
  "10": {}, "10, lip, wall 1": { stackingLip: true, wallThickness: 1 }, "15, lip, wall 2.5": { labelHeight: 15, stackingLip: true, wallThickness: 2.5 },
})) add("cullenect", `min height: cullenect ${name}`, { height: 15, ...spec }, { extra: { label_style: '"cullenect"' } });

// Card fit: the longest card on an edge; `probe` also asks for the longest length the edge could take
for (const style of ["slot", "vslot"]) {
  for (const [cells, wall] of [[0.5, 1], [0.5, 2.5], [1, 1], [1, 1.5], [1, 2.5], [1.5, 1.5], [2, 1], [3, 2.5], [8, 1.5]])
    add("card-fit", `card fit: ${style}, ${cells} cells, wall ${wall}`, { labelStyle: style, footprintX: cells, height: 45, wallThickness: wall }, { probe: true });
  add("card-fit", `card fit: ${style} on the left, 1 x 0.5`, { labelStyle: style, labelEdge: "left", footprintY: 0.5, height: 45 }, { probe: true });
}
add("card-fit", "card fit: vslot, low bin, card 10 x 1, lip", { labelStyle: "vslot", height: 27.4, cardDepth: 10, cardThickness: 1, stackingLip: true }, { probe: true });
add("card-fit", "card fit: vslot, H95, card 6", { labelStyle: "vslot", height: "H95", cardDepth: 6, wallThickness: 2 }, { probe: true });

// Cavity and divider centers
for (const [name, spec] of Object.entries({
  "2x1 zones 1,2": { footprintX: 2, zonesX: "1,2" },
  "3x2 zones 1:2:1 and 3/4,1.5, dividers 0.8": { footprintX: 3, footprintY: 2, zonesX: "1:2:1", zonesY: "3/4,1.5", dividerThickness: 0.8 },
  "4x3 walls 1, dividers 2.5": { footprintX: 4, footprintY: 3, zonesX: "1,1,1,1", zonesY: "20.5,30.25,40", wallThickness: 1, dividerThickness: 2.5 },
  "1.5x2.5 walls 2.5, lip": { footprintX: 1.5, footprintY: 2.5, zonesX: "2,1", zonesY: "1,1,1", wallThickness: 2.5, stackingLip: true },
  "8x6 eight zones": { footprintX: 8, footprintY: 6, zonesX: "1,1,1,1,1,1,1,1", zonesY: " 1 , 2 ", height: "H95" },
  "zones that can't be read": { footprintX: 2, footprintY: 2, zonesX: "1,abc", zonesY: "0,2,-1" },
})) add("cavity", `cavity: ${name}`, spec);

// The generator's other asserts and WARNINGs
for (const [name, spec] of Object.entries({
  "scoops with room": { scoopFront: true, scoopBack: true, height: 45, footprintY: 2 },
  // At the minimum height exactly 3 mm is left for a scoop at the label, so only a radius under the slider's range has no room.
  "scoop at the label, lowest bin": { scoopBack: true, height: 20 },
  "scoop at a slot label, lowest bin": { scoopBack: true, height: 21.6, labelStyle: "slot" },
  "scoop at a vslot label, lowest bin": { scoopRight: true, labelEdge: "right", height: 20.9, labelStyle: "vslot" },
  "no room for a scoop": { scoopFront: true, scoopRadius: 2, height: 45 },
  "opposite scoops capped at half the span": { scoopLeft: true, scoopRight: true, scoopRadius: 30, footprintX: 0.5, height: "H63" },
  "card too deep for the label": { labelStyle: "slot", labelHeight: 8, height: 45 },
  "card exactly fits the label": { labelStyle: "slot", labelHeight: 9.3, height: 45 },
  "text facing across the shelf": { labelTextFacing: "left" },
  "text facing the label edge": { labelTextFacing: "back" },
  "wall too thin": { wallThickness: 0.9 },
  "wall too thick": { wallThickness: 2.6 },
  "divider too thin": { dividerThickness: 0.7 },
  "divider in front of a vslot card": { labelStyle: "vslot", height: 45, footprintY: 2, zonesY: "12,1" },
  "divider under a front shelf": { labelEdge: "front", height: 45, footprintY: 2, zonesY: "1,12" },
})) add("checks", `check: ${name}`, spec);

// Divider label holders: thickness, lip ledge, corner partners, scoops, entries that can't be read
for (const [name, spec] of Object.entries({
  "2x2 corner partners, wall 1, divider 2.5, lip": { footprintX: 2, footprintY: 2, zonesX: "1,1", zonesY: "1,1", height: 45, wallThickness: 1, dividerThickness: 2.5, stackingLip: true, dividerLabels: "0,0,right;0,0,back;1,1,left;1,1,front" },
  "span taken by the partner": { footprintX: 2, height: 45, label: false, zonesX: "1,1", zonesY: "1,1", dividerLabels: "0,0,right;0,0,back" },
  "partner leaves too little": { footprintX: 2, footprintY: 1, height: 45, label: false, zonesX: "1,1", zonesY: "23,22", dividerLabels: "0,0,right;0,0,back" },
  "scoop next to the holder": { footprintY: 2, height: "H63", label: false, dividerHeight: 45, zonesY: "1,40", scoopFront: true, scoopRadius: 30, dividerLabels: "0,1,front" },
  "scoop corner chamfer": { footprintY: 2, height: "H63", label: false, dividerHeight: 45, zonesY: "1,23", scoopFront: true, scoopRadius: 30, dividerLabels: "0,1,front" },
  "on a lowered divider": { labelEdge: "front", height: 45, footprintY: 2, zonesY: "1,12", dividerLabels: "0,1,front" },
  "on a lowered divider, low bin": { labelEdge: "front", height: 22, footprintY: 2, zonesY: "1,40", dividerLabels: "0,1,front" },
  "entries that can't be read": { footprintX: 2, zonesX: "1,1", dividerLabels: "abc; 0,0,up; 5,0,left; 0, 0 ,right" },
  "card 10 x 1, low dividers": { footprintX: 2, footprintY: 2, zonesX: "1,1", height: 45, cardDepth: 10, cardThickness: 1, dividerHeight: 35, dividerLabels: "0,0,right" },
})) add("holders", `holders: ${name}`, spec);
add("cullenect", "divider labels: cullenect", { footprintX: 2, footprintY: 2, zonesX: "1,1", height: 45, dividerLabels: "0,0,right" }, { extra: { divider_label_style: '"cullenect"' } });

// Every face of a grid, each asked on its own (as the label picker does)
for (const [name, spec] of Object.entries({
  "2x2 grid, one placed": { footprintX: 2, footprintY: 2, zonesX: "1,1", zonesY: "1,1", height: 45, dividerLabels: "0,0,back" },
  "2x1 narrow column": { footprintX: 2, zonesX: "1,3", zonesY: "2,1", height: 45, label: false, dividerLabels: "" },
})) add("faces", `faces: ${name}`, spec, { faces: true });

// ---- the run ----
const entry = "sortimo_bin_v1.3.scad", RULES = "sortimo_rules.scad";
// T218: the rules entry is asked with face probes and the FIT table at once (two echoes, one run); every run echoes LIMITS.
const RULES_FLAGS = ["-D", "probe_faces=true", "-D", "fit_table=true"];
let limits = null;
function rulesAnswer(rr, what) {
  const line = (k) => rr.lines.find((l) => l.startsWith(k + " = ")) ?? null;
  const lim = line("LIMITS");
  if (!lim) throw new Error(`${what}: the rules entry echoed no LIMITS`);
  if (limits && limits !== lim) throw new Error(`${what}: LIMITS differs between runs`);
  limits = lim;
  if (rr.assert) return { error: rr.assert };
  if (!line("PLAN") || !line("PROBE") || !line("FIT")) throw new Error(`${what}: the rules entry echoed no PLAN, PROBE or FIT`);
  return { plan: "ECHO: " + line("PLAN"), probe: "ECHO: " + line("PROBE"), fit: "ECHO: " + line("FIT") };
}
const manifest = JSON.parse(readFileSync(join(ASSETS, "scad/manifest.json"), "utf8"));
const generator = process.env.GOLDEN_GENERATOR_COMMIT || manifest.generator.commit;
if (!/^[0-9a-f]{40}$/.test(generator)) throw new Error(`generator commit is "${generator}": set GOLDEN_GENERATOR_COMMIT to the full sha`);
if (!/^[0-9a-f]{40}$/.test(manifest.bosl2.commit)) throw new Error(`BOSL2 commit is "${manifest.bosl2.commit}"`);

const factory = (await import(pathToFileURL(join(ASSETS, "vendor/openscad/openscad.js")).href)).default;
const wasmBinary = readFileSync(join(ASSETS, "vendor/openscad/openscad.wasm"));
const files = manifest.files.map((f) => [f, readFileSync(join(ASSETS, "scad", f))]);

// Asks the generator's own variables and functions; before the last statement, so a failed assert doesn't hide it.
const ANCHOR = 'if (part == "card")';
const GOLDEN = `golden_c0 = _cavity_at(footprint, bin_floor, wall_thickness);
echo(GOLDEN = [total_height, height, golden_c0, _cavity_at(footprint, height, wall_thickness),
  _divider_centers(zone_ratios_x, golden_c0.x, divider_thickness), _divider_centers(zone_ratios_y, golden_c0.y, divider_thickness)]);
`;
const text = readFileSync(join(ASSETS, "scad", entry), "utf8");
if (text.split(ANCHOR).length !== 2) throw new Error(`${entry}: expected one "${ANCHOR}"`);
const wrapped = new TextEncoder().encode(text.replace(ANCHOR, GOLDEN + ANCHOR));

/** One echo-only run: the ECHO lines (without "ECHO: ") and the assert message, if one failed. */
async function run(defines, ent = entry) {
  const log = [];
  const inst = await factory({ noInitialRun: true, wasmBinary, print: (l) => log.push(l), printErr: (l) => log.push(l) });
  const dirs = new Set();
  for (const [f, bytes] of files) {
    let p = "";
    for (const d of f.split("/").slice(0, -1)) { p += "/" + d; if (!dirs.has(p)) { inst.FS.mkdir(p); dirs.add(p); } }
    inst.FS.writeFile("/" + f, f === entry && ent === entry ? wrapped : bytes);
  }
  let exit;
  try { exit = inst.callMain(["/" + ent, "-o", "/x.echo", ...defines, ...(ent === entry ? ["-D", "dl_debug=true"] : [])]); } catch (e) { exit = String(e); }
  let echo = "";
  try { echo = new TextDecoder().decode(inst.FS.readFile("/x.echo")); } catch { /* no file: the log says why */ }
  const lines = [...new Set([...echo.split("\n"), ...log])];
  const error = lines.find((l) => l.startsWith("ERROR:"));
  const assert = error && /^ERROR: Assertion .* failed: "(.*)" in file/.exec(error)?.[1];
  // OpenSCAD's own warnings (a missing include, an unknown variable) mean the answers can't be trusted.
  const bad = lines.filter((l) => /^(WARNING|ERROR|PARSER-ERROR|EXPORT-ERROR)/.test(l) && !(assert && l.startsWith("ERROR:")));
  if (bad.length || (exit !== 0 && !assert)) throw new Error(`exit ${exit}\n${(bad.length ? bad : lines).slice(0, 20).join("\n")}`);
  return { lines: lines.filter((l) => l.startsWith("ECHO: ")).map((l) => l.slice(6)), assert: assert ?? null };
}

const unquote = (l) => (/^".*"$/.test(l) ? l.slice(1, -1) : l);
function parse({ lines, assert }) {
  const g = lines.find((l) => l.startsWith("GOLDEN = "));
  if (!g) throw new Error("no GOLDEN echo\n" + lines.join("\n"));
  const [total, body, cavityFloor, cavityTop, centersX, centersY] = JSON.parse(g.slice(9));
  const out = { total, body, cavityFloor, cavityTop, centersX, centersY, assert, warnings: [], echoes: [], labelCard: null, holders: [], lowered: [] };
  for (const l of lines.filter((x) => x !== g).map(unquote)) {
    let m;
    if (l.startsWith("WARNING: ")) out.warnings.push(l.slice(9));
    else if (!l.startsWith("DLH ")) out.echoes.push(l);
    if ((m = /^Label card \(\w+ edge\): ([\d.]+) x ([\d.]+) x ([\d.]+) mm$/.exec(l))) out.labelCard = m.slice(1).map(Number);
    else if ((m = /^WARNING: divider at (\S+) mm sits under .*: lowered by (\S+) mm to (\S+) mm/.exec(l))) out.lowered.push({ at: +m[1], by: +m[2], to: +m[3] });
    else if ((m = /^WARNING: divider label \[(.*), "(.*)"\] skipped: (.*)$/.exec(l))) out.holders.push({ entry: m[1] === "undef, undef" ? m[2] : `${m[1].replace(", ", ",")},${m[2]}`, ok: false, reason: m[3] });
    else if ((m = /^DLH \[(\S+), (\S+), (\S+), (\S+), (\S+), \[(-?\d+), (-?\d+), "(\w+)"\](, true)?\]$/.exec(l)))
      out.holders.push({ entry: `${m[6]},${m[7]},${m[8]}`, ok: true, reason: "", x: +m[1], y: +m[2], angle: +m[3], top: +m[4], cardLength: +m[5], ...(m[9] ? { outer: true } : {}) });
    else if (l.startsWith("DLH ") || l.startsWith("WARNING: divider label ")) throw new Error("can't read: " + l);
  }
  return out;
}

const cases = [];
let runs = 0;
const t0 = performance.now();
for (const c of rulesOnly ? [] : CASES) {
  const spec = { ...DEFAULT_BIN, ...c.spec };
  const extra = Object.entries(c.extra ?? {}).flatMap(([k, v]) => ["-D", `${k}=${v}`]);
  const ask = async (s, more = []) => { runs++; return parse(await run([...toDefines(s), ...extra, ...more])); };
  try {
    const out = await ask(spec);
    if (c.probe) {
      // No card is 999 mm long, so the generator prints the longest length the edge takes.
      const m = (await ask(spec, ["-D", "card_lengths=[999]"])).warnings.map((w) => /^no label card fits the \w+ edge \(max (-?\d+) mm/.exec(w)).find(Boolean);
      if (!m) throw new Error("the card probe printed no maximum");
      out.cardMax = Number(m[1]);
    }
    if (c.faces) {
      out.faces = {};
      const nx = out.centersX.length + 1, ny = out.centersY.length + 1, placed = spec.dividerLabels.split(";").filter(Boolean);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const f of ["left", "right", "front", "back"]) {
        // T185: an outer wall takes a holder too (the generator places and answers for it), so every face is asked.
        const key = `${i},${j},${f}`;
        const r = placed.includes(key) ? out : await ask({ ...spec, dividerLabels: [...placed, key].join(";") });
        const h = r.holders.find((x) => x.entry === key);
        if (!h) throw new Error(`no answer for ${key}`);
        out.faces[key] = { ok: h.ok, reason: h.reason, ...(h.ok ? { cardLength: h.cardLength } : {}) };
      }
    }
    // T218: the rules entry's own answer for the same spec, as the planner asks it (plan-client probeFor): its PLAN and
    // PROBE lines verbatim (Q64: and its FIT table, same run). Unit tests feed these to the model in place of the
    // worker; golden.test checks they agree with the bin entry's answers above (holders, faces, heights).
    runs++;
    const rr = await run([...toDefines(spec), ...extra, ...RULES_FLAGS], RULES);
    out.rules = rulesAnswer(rr, c.name);
    cases.push({ group: c.group, name: c.name, spec: c.spec, ...(c.extra ? { extra: c.extra } : {}), defines: toDefines(spec), out });
  } catch (e) { throw new Error(`${c.name}: ${e.message}`); }
}
if (new Set(cases.map((c) => c.name)).size !== cases.length) throw new Error("two cases have one name");

const head = { generator, bosl2: manifest.bosl2.commit, openscad: readFileSync(join(ASSETS, "vendor/openscad/SOURCE.txt"), "utf8").split("\n")[0] };
mkdirSync(dirname(OUT), { recursive: true });

// The unit tests' own asks: the defines of each spec (as toDefines gives them), answered with probe_faces=true.
const asks = new Map((existsSync(ASKS) ? JSON.parse(readFileSync(ASKS, "utf8")) : []).map((d) => [JSON.stringify(d), d]));
if (process.env.RULES_ASKS) for (const f of readdirSync(process.env.RULES_ASKS).filter((f) => f.endsWith(".json")))
  for (const d of JSON.parse(readFileSync(join(process.env.RULES_ASKS, f), "utf8"))) asks.set(JSON.stringify(d), d);
const sorted = [...asks.keys()].sort(), answers = {};
for (const k of sorted) {
  const d = asks.get(k), rr = await run([...d, ...RULES_FLAGS], RULES);
  runs++;
  answers[d.join(" ")] = rulesAnswer(rr, k);
}
writeFileSync(ASKS, "[\n" + sorted.join(",\n") + "\n]\n");
writeFileSync(ANSWERS, JSON.stringify({ ...head, limits: "ECHO: " + limits }, null, 1).slice(0, -2) + ',\n "answers": {\n' + Object.entries(answers).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n }\n}\n");
console.log(`golden-fixtures: ${sorted.length} rules asks -> ${ANSWERS}`);
if (rulesOnly) process.exit(0);
writeFileSync(OUT, JSON.stringify(head, null, 1).slice(0, -2) + ',\n "cases": [\n' + cases.map((c) => "  " + JSON.stringify(c)).join(",\n") + "\n ]\n}\n");
console.log(`golden-fixtures: ${cases.length} cases, ${runs} runs in ${Math.round((performance.now() - t0) / 1000)} s, generator ${generator.slice(0, 7)} -> ${OUT}`);
