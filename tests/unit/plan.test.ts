// T217: reading the generator's PLAN (src/model/plan.ts). Fixture lines are real output of the vendored WASM on the
// generator at e7ac984 (sortimo_rules.scad), so the parser is tested on what echo really prints (quotes not escaped).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cardsFromPlan, holdersOf, issuesFrom, parseScad, planFromLogs, planIssues, probesFromLogs } from "../../src/model/plan.ts";
import { cardsOf, checkBin, checkDividerLabels, withDefaults } from "../../src/model/bin.ts";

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

test("holders, cards and issues from the plan match the planner's copies on these specs", () => {
  for (const [s, line] of [[spec1, plan1], [spec2, plan2]] as const) {
    const p = planFromLogs([line])!;
    const mine = checkDividerLabels(s), got = holdersOf(s, p);
    assert.equal(got.length, mine.length);
    got.forEach((h, i) => {
      assert.equal(h.entry, mine[i]!.entry);
      assert.equal(h.ok, mine[i]!.ok, h.entry);
      if (h.ok) for (const f of ["x", "y", "angle", "top", "cardLength"] as const) assert.ok(Math.abs(h[f]! - mine[i]![f]!) <= 0.1, `${h.entry} ${f}`);
    });
    assert.deepEqual(cardsFromPlan(s, p), cardsOf(s));
    const codes = new Set(["min-height", "slot-no-fit", "scoop-room", "divider-label", "divider-under-label"]);
    const want = checkBin(s).filter((i) => codes.has(i.code)).map((i) => i.code + i.message).filter((m) => !m.includes("NaN")).sort();
    const have = planIssues(s, p).map((i) => i.code + i.message).filter((m) => !m.includes("nan")).sort();
    assert.deepEqual(have, want);
  }
});

test("issuesFrom: null while unknown; app and form rules stay; a refusal blocks", () => {
  assert.equal(issuesFrom(spec1, {}, undefined), null);
  const p = planFromLogs([plan2])!;
  const is = issuesFrom(spec2, { caseKind: "320" }, { plan: p })!;
  assert.ok(is.some((i) => i.code === "slot-no-fit"));
  const bad = issuesFrom(withDefaults({ wallThickness: 3 }), {}, { error: "wall_thickness must be 1 to 2.5 mm, got 3" })!;
  assert.deepEqual(bad.filter((i) => i.level === "block").map((i) => i.code), ["wall-thickness"]);
  const odd = issuesFrom(withDefaults({}), {}, { error: "something new" })!;
  assert.deepEqual(odd.map((i) => i.code), ["generator"]);
});
