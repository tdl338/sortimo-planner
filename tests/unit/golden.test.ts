// T215: the planner's copies of the generator's rules, against what the vendored generator itself answers
// (tests/unit/fixtures/golden.json, written by `npm run golden`). A { todo } test is a known drift: it fails today, and
// is listed instead of hidden. When one starts to pass, drop its todo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BIN_FLOOR_MM, checkBin, dividerCenters, geometry, heightMm, minHeightMm, toDefines, withDefaults, type BinSpec } from "../../src/model/bin.ts";
import { cavity, cavityOf, widthsOf } from "../../src/model/dividers.ts";
import { faceStatuses } from "../../src/model/label-picker.ts";
import { holdersOf, issuesFrom } from "../../src/model/plan.ts";
import { topSvg } from "../../src/ui/divider-control.ts";
import { answerOf, fitOfSpec, seed } from "./answers.ts";

interface Holder { entry: string; ok: boolean; reason: string; x?: number; y?: number; angle?: number; top?: number; cardLength?: number; outer?: boolean }
interface Out {
  total: number; body: number; cavityFloor: [number, number]; cavityTop: [number, number]; centersX: number[]; centersY: number[];
  assert: string | null; warnings: string[]; echoes: string[]; labelCard: [number, number, number] | null; holders: Holder[];
  lowered: { at: number; by: number; to: number }[]; cardMax?: number; faces?: Record<string, { ok: boolean; reason: string; cardLength?: number }>;
}
interface Case { group: string; name: string; spec: Partial<BinSpec>; extra?: Record<string, string>; defines: string[]; out: Out }

const file = process.env.GOLDEN_FIXTURE || fileURLToPath(new URL("./fixtures/golden.json", import.meta.url));
const golden = JSON.parse(readFileSync(file, "utf8")) as { generator: string; bosl2: string; openscad: string; cases: Case[] };
const pinned = (path: string) => execFileSync("git", ["ls-tree", "HEAD", path], { cwd: fileURLToPath(new URL("../..", import.meta.url)) }).toString().split(/\s+/)[2];

/** The cases BinSpec can express; the Cullenect ones have their own tests below. */
const cases = golden.cases.filter((c) => !c.extra);
const caseOf = (name: string): Case => { const c = golden.cases.find((x) => x.name === name); assert.ok(c, `no case "${name}"`); return c; };
const full = (c: Case) => withDefaults(c.spec);
const near = (got: number, want: number, what: string) => assert.ok(Math.abs(got - want) <= 0.1, `${what}: planner ${got}, generator ${want}`);
const nearAll = (got: number[], want: number[], what: string) => { assert.equal(got.length, want.length, `${what}: count`); got.forEach((g, i) => near(g, want[i]!, `${what} [${i}]`)); };
/** OpenSCAD prints 6 significant digits; the planner's texts can carry float noise (26.900000000000002). */
const sixDigits = (t: string) => t.replace(/\d+\.\d+/g, (n) => String(Number(Number(n).toPrecision(6))));

test("the fixture is from the pinned generator and BOSL2", () => {
  assert.equal(golden.generator, pinned("vendor/sortimo"), "vendor/sortimo moved: run npm run golden");
  assert.equal(golden.bosl2, pinned("vendor/BOSL2"), "vendor/BOSL2 moved: run npm run golden");
});

test("the fixture was asked with the defines the planner sends", () => {
  for (const c of golden.cases) assert.deepEqual(toDefines(full(c)), c.defines, `${c.name}: run npm run golden`);
});

for (const c of cases) test(`numbers: ${c.name}`, () => {
  const s = full(c), g = geometry(s), o = c.out;
  near(g.total, o.total, "total");
  near(g.body, o.body, "body");
  if (o.total > heightMm(s.height)) near(minHeightMm(s), o.total, "minHeightMm");
  else assert.ok(minHeightMm(s) <= o.total + 1e-6, "minHeightMm is over a height the generator keeps");
  nearAll(g.cavityAt(BIN_FLOOR_MM), o.cavityFloor, "cavity at the floor");
  nearAll(g.cavityAt(g.body), o.cavityTop, "cavity at the rim");
  nearAll(dividerCenters(s.zonesX, o.cavityFloor[0], s.dividerThickness), o.centersX, "dividers x");
  nearAll(dividerCenters(s.zonesY, o.cavityFloor[1], s.dividerThickness), o.centersY, "dividers y");
  for (const [a, cav, at] of [["x", o.cavityFloor[0], o.centersX], ["y", o.cavityFloor[1], o.centersY]] as const) {
    near(cavityOf(s, a), cav, `cavityOf ${a}`);
    const D = s.dividerThickness, faces = [-cav / 2 - D / 2, ...at, cav / 2 + D / 2];
    nearAll(widthsOf(s, a), faces.slice(1).map((f, k) => f - faces[k]! - D), `widthsOf ${a}`);
  }
  if (o.cardMax !== undefined) assert.equal(g.cardMax, o.cardMax, "cardMax");
  if (!o.assert) {
    assert.equal(g.slot || g.vslot, !!o.labelCard, "a label card is built");
    if (o.labelCard) assert.equal([30, 20].find((l) => l <= g.cardMax), o.labelCard[0], "label card length");
  }
});

/** Every generator WARNING or assert, and the planner issue that stands for it. */
const CODES: [RegExp, string][] = [
  [/^bin height .* is below the minimum/, "min-height"],
  [/^zone ratio\(s\) .* are not positive numbers/, "zones"],
  [/^no label card fits/, "slot-no-fit"],
  [/^no room for a scoop/, "scoop-room"],
  [/^divider label .* skipped/, "divider-label"],
  [/^divider at .* (sits under|stands in front of)/, "divider-under-label"],
  [/^wall_thickness must be/, "wall-thickness"],
  [/^divider_thickness must be/, "divider-thickness"],
  [/^card depth .* needs label_height/, "card-depth"],
  [/^label_text_facing must be/, "text-facing"],
];
const codeOf = (text: string) => { const hit = CODES.find(([re]) => re.test(text)); assert.ok(hit, `no planner issue for: ${text}`); return hit[1]; };
const uniq = (a: string[]) => [...new Set(a)].sort();

// T218: the planner's issues are its own checks plus the rules entry's PLAN; the bin entry's warnings must match them.
const sameIssues = (c: Case) =>
  assert.deepEqual(uniq(issuesFrom(full(c), {}, answerOf(full(c)))!.map((i) => i.code)), uniq([...c.out.warnings, ...(c.out.assert ? [c.out.assert] : [])].map(codeOf)));
/** T218: the planner's holders are the rules entry's PLAN (holdersOf); the bin entry must agree with it. */
const rulesHolders = (c: Case) => { const a = answerOf(full(c)); assert.ok(a.plan, `${c.name}: the rules entry refused: ${a.error}`); return holdersOf(full(c), a.plan); };
const sameHolders = (c: Case) => assert.deepEqual(
  rulesHolders(c).map((r) => ({ entry: r.entry, ok: r.ok, reason: sixDigits(r.reason), cardLength: r.cardLength })).sort((a, b) => (a.entry < b.entry ? -1 : 1)),
  c.out.holders.map((h) => ({ entry: h.entry, ok: h.ok, reason: sixDigits(h.reason), cardLength: h.cardLength })).sort((a, b) => (a.entry < b.entry ? -1 : 1)));

// Known drifts at a31cb8e, by case name. Generator lines are lib/sortimo_bin.scad, planner lines src/model/.
const T179 = "drift: T179 a divider under the label shelf is lowered, and its holder hangs from the lower top (generator sortimo_bin.scad:102-104, 416-419; planner bin.ts:geometry divTop, checkDividerLabels zbot)";
// T218: the holders and their drawn places are the rules entry's PLAN, so the T179 and corner chamfer drifts of the holder
// list and the top view are gone (they were the planner's copy).

for (const c of cases) test(`issues: ${c.name}`, () => sameIssues(c));
for (const c of cases.filter((c) => c.out.holders.length)) test(`holders: ${c.name}`, () => sameHolders(c));
for (const c of cases.filter((c) => c.out.faces)) test(`label picker: ${c.name}`, () => {
  const s = full(c), got = faceStatuses(s, { nx: c.out.centersX.length + 1, ny: c.out.centersY.length + 1 }, answerOf(s)).faces;
  assert.deepEqual(Object.fromEntries([...got].map(([k, f]) => [k, { ok: f.ok, reason: sixDigits(f.reason), ...(f.ok ? { cardLength: f.cardLength } : {}) }])),
    Object.fromEntries(Object.entries(c.out.faces!).map(([k, f]) => [k, { ...f, reason: sixDigits(f.reason) }])));
});

/** Where each holder is, in its own test so a drift in what is placed (holders:) can't hide one in where. Every difference is listed. */
const samePositions = (c: Case, got: Map<string, { x?: number; y?: number; angle?: number }>) => {
  const both = c.out.holders.filter((h) => h.ok && got.has(h.entry)), off: string[] = [];
  assert.ok(both.length > 0, "the planner places none of the generator's holders");
  for (const h of both) {
    const g = got.get(h.entry)!;
    for (const a of ["x", "y"] as const) if (!(Math.abs(g[a]! - h[a]!) <= 0.1)) off.push(`${h.entry} ${a}: planner ${g[a]}, generator ${h[a]}`);
    if (g.angle !== h.angle) off.push(`${h.entry} angle: planner ${g.angle}, generator ${h.angle}`);
  }
  assert.deepEqual(off, []);
};
const placedBy = (c: Case) => new Map(rulesHolders(c).filter((r) => r.ok).map((r) => [r.entry, r]));
const placing = cases.filter((c) => c.out.holders.some((h) => h.ok));
test("holder positions: some case places a holder", () => assert.ok(placing.length > 0));
for (const c of placing) test(`holder positions: ${c.name}`, () => samePositions(c, placedBy(c)));

/** The top view's holder bars: the middle along the face comes from the drawing, the rest from the PLAN. */
const drawnBy = (c: Case) => {
  seed(full(c));
  const { html } = topSvg(full(c), "blue", { touch: false }), out = placedBy(c);
  for (const [entry, r] of out) {
    const at = new RegExp(`data-holder="${entry}"[^>]* x="(\\S+)" y="(\\S+)" width="(\\S+)" height="(\\S+)"`).exec(html)?.slice(1).map(Number);
    assert.ok(at, `${entry} is not drawn`);
    out.set(entry, { ...r, ...(/(left|right)$/.test(entry) ? { y: -(at[1]! + at[3]! / 2) } : { x: at[0]! + at[2]! / 2 }) });
  }
  return out;
};

for (const c of placing) test(`top view: ${c.name}`, () => samePositions(c, drawnBy(c)));

/** The top of the divider each placed holder hangs from; the planner has one top for all dividers. */
// T230: a holder on an outer wall hangs from the wall top (the top of a 100% divider), whatever the divider height.
const sameTops = (list: Case[]) => { for (const c of list) for (const h of c.out.holders) if (h.ok) {
  const g = geometry(full(c)), wallTop = full(c).label ? g.body - 1 : g.body;
  near(h.outer ? wallTop : g.divTop, h.top!, `${c.name}: ${h.outer ? "wall" : "divider"} top at ${h.entry}`);
} };
test("divider tops: every holder on a divider that is not lowered", () => sameTops(cases.filter((c) => !c.out.lowered.length)));
test("divider tops: lowered dividers", { todo: T179 }, () => sameTops([caseOf("holders: on a lowered divider")]));

// Where the generator WARNs and still renders, the planner refuses the bin.
const notBlocked = (code: string) => {
  const list = cases.filter((c) => !c.out.assert && c.out.warnings.some((w) => codeOf(w) === code));
  assert.ok(list.length > 0, `no case for ${code}`);
  assert.deepEqual(list.filter((c) => checkBin(full(c)).some((i) => i.code === code && i.level === "block")).map((c) => c.name), []);
};
test("policy: a height under the minimum", { todo: "drift: the planner blocks, the generator raises the height (generator dimensions.scad:16-18; planner bin.ts:checkBin min-height)" }, () => notBlocked("min-height"));
test("policy: no label card fits the edge", { todo: "drift: the planner blocks, the generator falls back to the text shelf (generator sortimo_bin.scad:70-72, 90-92; planner bin.ts:checkGenerator slot-no-fit)" }, () => notBlocked("slot-no-fit"));

test("Cullenect label: minimum height", { todo: "drift: BinSpec has no Cullenect label style; its shelf is at least 14 mm deep, 15 or more with a lip (generator dimensions.scad:shelf_depth; planner bin.ts:minHeightMm)" }, () => {
  for (const c of golden.cases.filter((c) => c.extra?.label_style)) near(minHeightMm({ ...full(c), labelStyle: "cullenect" as BinSpec["labelStyle"] }), c.out.total, c.name);
});
test("Cullenect divider labels", { todo: "drift: BinSpec has no divider_label_style; sockets take 42n - 6 mm labels (generator sortimo_bin.scad:110-115, 398-399; planner bin.ts:checkDividerLabels)" }, () => sameHolders(caseOf("divider labels: cullenect")));
test("holder positions: Cullenect divider labels", { todo: "drift: a socket hangs lower than a card holder, where the taper leaves a shorter span, so its middle moves (generator sortimo_bin.scad:437; planner bin.ts:checkDividerLabels zbot)" }, () => { const c = caseOf("divider labels: cullenect"); samePositions(c, placedBy(c)); });

const cavityByCells = (list: Case[]) => { for (const c of list) { near(cavity(full(c).footprintX), c.out.cavityFloor[0], `${c.name}: x`); near(cavity(full(c).footprintY), c.out.cavityFloor[1], `${c.name}: y`); } };
test("dividers.ts cavity(): 1.5 mm walls", () => cavityByCells(cases.filter((c) => full(c).wallThickness === 1.5)));
test("dividers.ts cavity(): other walls", { todo: "drift: cavity(cells) has a fixed 1.5 mm wall; cavityOf(spec) is right (generator dimensions.scad:bin_floor_plan; planner dividers.ts:18)" }, () => cavityByCells(cases.filter((c) => full(c).wallThickness !== 1.5)));

// T218 (Q64): new bins read the FIT table (one run for the saved defaults) instead of a planner copy of the card fit.
// Each row must be what the generator's PLAN says for a real bin of that length along the label edge, whatever the
// other side's length (0.5 and 3 cells here), on both edge axes and at both wall ends.
const FIT_SPECS: Partial<BinSpec>[] = [
  { labelStyle: "slot", labelEdge: "back" },
  { labelStyle: "vslot", labelEdge: "front", wallThickness: 2.5 },
  { labelStyle: "slot", labelEdge: "left", wallThickness: 1 },
  { labelStyle: "vslot", labelEdge: "right" },
];
for (const f of FIT_SPECS) test(`FIT table = PLAN: ${f.labelStyle} ${f.labelEdge}${f.wallThickness ? `, wall ${f.wallThickness}` : ""}`, () => {
  const base = withDefaults({ ...f, label: true }), rows = fitOfSpec(base), off: string[] = [];
  assert.deepEqual(rows.map((r) => r.length), Array.from({ length: 16 }, (_, k) => (k + 1) / 2));
  assert.ok(rows.some((r) => r.fits) && rows.some((r) => !r.fits), "the table has both answers");
  const along = base.labelEdge === "back" || base.labelEdge === "front" ? "footprintX" : "footprintY";
  const across = along === "footprintX" ? "footprintY" : "footprintX";
  for (const r of rows) for (const p of [0.5, 3]) {
    const s = { ...base, [along]: r.length, [across]: p }, plan = answerOf(s).plan!;
    const fits = !((plan.wantSlot && !plan.slot) || (plan.wantVslot && !plan.vslot));
    const len = fits ? (plan.slot ? plan.card[0] : plan.vcard[0]) : undefined;
    if (fits !== r.fits || (fits && len !== r.cardLength)) off.push(`${r.length} x ${p}: FIT ${r.fits}/${r.cardLength}, PLAN ${fits}/${len}`);
  }
  assert.deepEqual(off, []);
});
