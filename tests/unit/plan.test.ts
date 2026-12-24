// T217: reading the generator's PLAN (src/model/plan.ts). Fixture lines are real output of the vendored WASM on the
// generator at e7ac984 (sortimo_rules.scad), so the parser is tested on what echo really prints (quotes not escaped).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cardsFromPlan, holdersOf, issuesFrom, labelProbesFromLogs, labelRowOf, parseScad, planFromLogs, planIssues, planOf, probesFromLogs } from "../../src/model/plan.ts";
import { withDefaults } from "../../src/model/bin.ts";

const lines = readFileSync(new URL("./fixtures/plan-lines.echo", import.meta.url), "utf8").split("\n").filter(Boolean);
const [plan1, probe1, plan2] = lines as [string, string, string];

test("parseScad: values as echo prints them", () => {
  assert.deepEqual(parseScad('[1, -2.5, 3.55271e-15, "a", true, false, undef, []]'), [1, -2.5, 3.55271e-15, "a", true, false, null, []]);
  assert.deepEqual(parseScad('["x [0, 2, "back"] skipped", 1]'), ['x [0, 2, "back"] skipped', 1]);
  assert.deepEqual(parseScad('[["m", ["say "hi", ok", "b"]]]'), [["m", ['say "hi", ok', "b"]]]);
  assert.deepEqual(parseScad('"ends with ]"'), "ends with ]");
  assert.throws(() => parseScad("[1, 2"));
  assert.throws(() => parseScad("[1] 2"));
});

test("a real PLAN line: messages with quotes, holders, probe line", () => {
  const p = planFromLogs([plan1])!;
  assert.equal(p.totalHeight, 63.5);
  assert.equal(p.height, 61);
  assert.equal(p.messages[0], 'WARNING: divider label [0, 2, "back"] skipped: the back wall has the label shelf (no room for a holder under it)');
  assert.equal(p.dl.length, 7);
  assert.deepEqual(p.dl[1], { entry: [1, 2, "right"], ok: true, reason: "", x: 49, y: 49.625, angle: -90, top: 60, cardLength: 30, outer: true, channel: 30.6 });
  assert.equal(p.dl[6]!.ok, false);
  const probe = parseScad(probe1.slice("ECHO: PROBE = ".length)) as unknown[][];
  assert.ok(probe.length > 10 && probe.every((r) => Array.isArray(r) && r.length === 4));
  assert.equal(planFromLogs(["ECHO: \"x\""]), null);
});

test("T218: PROBE: one verdict per face that is not an entry, keyed col,row,face", () => {
  const p = probesFromLogs([probe1])!;
  // spec1 (2x3, six well-formed entries): 24 faces less the 6 entries
  assert.equal(p.size, 18);
  for (const k of ["0,2,back", "1,2,right", "0,1,left", "1,0,front", "0,0,back", "1,1,left"]) assert.equal(p.has(k), false, k);
  assert.deepEqual(p.get("0,0,left"), { ok: true, reason: "", cardLength: 30 });
  assert.deepEqual(p.get("1,2,back"), { ok: false, reason: "the back wall has the label shelf (no room for a holder under it)" });
  assert.equal(probesFromLogs([plan1]), null);
});

const spec1 = withDefaults({ footprintX: 2, footprintY: 3, zonesX: "1,1", zonesY: "1,1,1", stackingLip: true, scoopBack: true,
  dividerLabels: "0,2,back;1,2,right;0,1,left;1,0,front;0,0,back;1,1,left;x,0,back" });
const spec2 = withDefaults({ footprintX: 0.5, footprintY: 1, height: 20, labelStyle: "vslot", labelEdge: "back", zonesY: "4,1",
  scoopFront: true, scoopBack: true, scoopRadius: 30, dividerLabels: "0,0,front;0,1,back" });

test("issuesFrom: null while unknown; app and form rules stay; a refusal blocks", () => {
  assert.equal(issuesFrom(spec1, {}, undefined), null);
  const p = planFromLogs([plan2])!;
  const is = issuesFrom(spec2, { caseKind: "320" }, { plan: p })!;
  assert.ok(is.some((i) => i.code === "slot-no-fit"));
  const bad = issuesFrom(withDefaults({ wallThickness: 3 }), {}, { error: "wall_thickness must be 1 to 2.5 mm, got 3" })!;
  assert.deepEqual(bad.filter((i) => i.level === "block").map((i) => i.code), ["wall-thickness"]);
  // T218: the card depth refusal is named for its field, with the generator's numbers.
  const deep = withDefaults({ labelStyle: "slot", cardDepth: 9, labelHeight: 10 });
  const cd = issuesFrom(deep, {}, { error: "card depth 9 mm needs label_height >= 10.3" })!.find((i) => i.code === "card-depth")!;
  assert.equal(cd.message, "A 9 mm deep card needs a label height of at least 10.3 mm (now 10 mm).");
  const odd = issuesFrom(withDefaults({}), {}, { error: "something new" })!;
  assert.deepEqual(odd.map((i) => i.code), ["generator"]);
});

// T248: the keys the generator appended at T246 (labels list) and T270 (base rings). Shape: spikes/scad/out/t246/notes.md, t270/shape.md.
test("PLAN reads the labels rows, the probes echo, the base rings and the LIMITS kinds and codes", () => {
  const line = '[["labels_on", true], ["div_tops2", [60.5]], ["labels", [[["back", "shelf"], true, "", "", "shelf", 0, 20, 0, 61.5, 28, true, 0, 30, 20], [["0", "0", "left", "vslot"], false, "too low: needs 16", "too_low", "", 0, 0, 90, 60, 0, false, 0, 22, 0]]], ["labels_map", []], ["label_probes", [[["front", "slot"], true, "", "", 30, 24.5]]], ["base_rings", [[0, 1], [0, 1, 2]]], ["base_support", [[], [1]]]]';
  const p = planOf(parseScad(line));
  assert.equal(p.labelsOn, true);
  assert.equal(p.labels.length, 2);
  assert.deepEqual([p.labels[0]!.ok, p.labels[0]!.kind, p.labels[0]!.size, p.labels[0]!.outer, p.labels[0]!.minTotalHeight], [true, "shelf", 28, true, 20]);
  assert.deepEqual([p.labels[1]!.ok, p.labels[1]!.code, p.labels[1]!.reason], [false, "too_low", "too low: needs 16"]);
  assert.deepEqual([p.labelProbes[0]!.ok, p.labelProbes[0]!.size, p.labelProbes[0]!.minTotalHeight], [true, 30, 24.5]);
  assert.deepEqual(p.divTops2, [60.5]);
  assert.deepEqual(p.baseRings, [[0, 1], [0, 1, 2]]);
  assert.deepEqual(p.baseSupport, [[], [1]]);
});

test("an old PLAN without the new keys reads as old mode with no rows", () => {
  const p = planOf(parseScad('[["height", 63]]'));
  assert.deepEqual([p.labelsOn, p.labels.length, p.labelProbes.length, p.baseRings], [false, 0, 0, [[], []]]);
});

test("LABEL_PROBES line", () => {
  const rows = labelProbesFromLogs(['ECHO: LABEL_PROBES = [[["back", "vslot"], false, "no card fits", "side_card", 0, 20]]']);
  assert.deepEqual([rows![0]!.ok, rows![0]!.code, rows![0]!.minTotalHeight], [false, "side_card", 20]);
  assert.equal(labelProbesFromLogs([]), null);
});

test("T281: a face_taken reason with a quoted face inside it parses, in a PLAN row and in the rows after it", () => {
  const dup = 'compartment [0, 0, "back"] already has a label (one per face)';
  const wall = "compartment [0, 0] already has a label on the back wall (one per face)";
  const rows = parseScad(`[[[0, 0, "back", "slot"], false, "${dup}", "face_taken", "slot", 0, 0, 0, 0, 0, false, 0, 0, 0], [["back", "shelf"], false, "${wall}", "face_taken", "shelf", 0, 0, 0, 0, 0, false, 0, 0, 0], [["front", "shelf", "A, B"], true, "", "", "shelf", 1, 2, 0, 3, 4, true, 5, 6, 7]]`);
  assert.ok(Array.isArray(rows));
  const [a, b, c] = (rows as Parameters<typeof labelRowOf>[0][]).map(labelRowOf);
  assert.deepEqual([a!.ok, a!.code, a!.reason, a!.entry], [false, "face_taken", dup, [0, 0, "back", "slot"]]);
  assert.deepEqual([b!.code, b!.reason], ["face_taken", wall]);
  assert.deepEqual([c!.ok, c!.entry, c!.minTotalHeight], [true, ["front", "shelf", "A, B"], 7]);
  // the same row as the last list in a line with more after it
  assert.deepEqual(parseScad(`[["x", false, "${dup}"], ["y", true, ""]]`), [["x", false, dup], ["y", true, ""]]);
});
