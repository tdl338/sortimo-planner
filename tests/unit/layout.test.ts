import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, type BinSpec } from "../../src/model/bin.ts";
import { newProject, type CaseInstance, type Project } from "../../src/model/project.ts";
import { LANDING_RULE, caseIssues, findFreeSpot, footprint, freeSpotFor, landsOk, lidIssues, moveStep, nearestLandingTurned, nextTurn, type Rot } from "../../src/model/layout.ts";
import type { CaseKind } from "../../src/model/cases.ts";
import { tooTallFor } from "../../src/model/layout.ts";

function proj(bins: Record<string, Partial<BinSpec>>, cases: CaseInstance[]): Project {
  const p = newProject();
  p.library = Object.entries(bins).map(([id, s]) => ({ id, versions: [{ n: 1, bin: { spec: { ...DEFAULT_BIN, ...s }, name: id }, createdAt: "" }] }));
  p.cases = cases;
  return p;
}
const at = (binId: string, x: number, y: number, rot: 0 | 90 | 180 | 270 = 0) => ({ ref: { id: binId, version: 1 }, x, y, rot });

test("footprint swaps on 90/270", () => {
  assert.deepEqual(footprint({ footprintX: 1.5, footprintY: 2 }, 90), { w: 2, h: 1.5 });
  assert.deepEqual(footprint({ footprintX: 1.5, footprintY: 2 }, 180), { w: 1.5, h: 2 });
});

test("full 320 with no gaps has no issues", () => {
  const c: CaseInstance = { id: "c", kind: "320", placements: [at("big", 0, 0), at("big", 4, 0), at("big", 0, 3), at("big", 4, 3)] };
  assert.deepEqual(caseIssues(proj({ big: { footprintX: 4, footprintY: 3 } }, [c]), c), []);
});

test("overlap, outside and off-grid are blocked", () => {
  const c: CaseInstance = { id: "c", kind: "320", placements: [at("a", 0, 0), at("a", 1.5, 1.5), at("a", 7, 5), at("a", 2.25, 4)] };
  const msgs = caseIssues(proj({ a: { footprintX: 2, footprintY: 2 } }, [c]), c).map((i) => `${i.placement}:${i.message}`);
  assert.ok(msgs.some((m) => m.startsWith("1:") && m.includes("overlaps")));
  assert.ok(msgs.some((m) => m.startsWith("2:") && m.includes("sticks out")));
  assert.ok(msgs.some((m) => m.startsWith("3:") && m.includes("half-cell grid")));
});

test("120 is 3.5 x 5: rotated half bin fits the 1.5 left column (D-04, G-02)", () => {
  // a 1 x 1.5 bin rotated 90 is 1.5 wide: fills the left column, then 1 + 1 columns
  const c: CaseInstance = { id: "s", kind: "120", placements: [at("half", 0, 0, 90), at("one", 1.5, 0), at("one", 2.5, 0)] };
  assert.deepEqual(caseIssues(proj({ half: { footprintX: 1, footprintY: 1.5 }, one: {} }, [c]), c), []);
  const wide: CaseInstance = { id: "s", kind: "120", placements: [at("one", 3, 0)] };
  assert.equal(caseIssues(proj({ one: {} }, [wide]), wide)[0]?.level, "block");
});

test("tooTallFor: the one too-tall rule, the same sentence Checks prints", () => {
  const h = (height: BinSpec["height"]) => (["320", "330", "120"] as const).map((k) => !!tooTallFor(k, { height }));
  assert.deepEqual(h("H63"), [false, false, false]);
  assert.deepEqual(h("H95"), [true, false, true]); // exactly 95.5 is fine on a 330
  assert.deepEqual(h(96), [true, true, true]);
  const c: CaseInstance = { id: "a", kind: "320", placements: [at("tall", 0, 0)] };
  assert.equal(caseIssues(proj({ tall: { height: "H95" } }, [c]), c)[0]!.message, `tall ${tooTallFor("320", { height: "H95" })}`);
});

test("too tall warns per case kind", () => {
  const c320: CaseInstance = { id: "a", kind: "320", placements: [at("tall", 0, 0)] };
  const c330: CaseInstance = { id: "b", kind: "330", placements: [at("tall", 0, 0)] };
  const p = proj({ tall: { height: "H95" } }, [c320, c330]);
  assert.equal(caseIssues(p, c320)[0]?.level, "warn");
  assert.deepEqual(caseIssues(p, c330), []);
});

test("missing library version is blocked", () => {
  const c: CaseInstance = { id: "c", kind: "320", placements: [{ ...at("a", 0, 0), ref: { id: "a", version: 2 } }] };
  assert.match(caseIssues(proj({ a: {} }, [c]), c)[0]!.message, /v2 is not in the library/);
});

test("findFreeSpot fills front-left first on valid landings and returns null when full", () => {
  const c: CaseInstance = { id: "c", kind: "120", placements: [at("a", 0.5, 0)] };
  const p = proj({ a: { footprintX: 3, footprintY: 4.5 } }, [c]);
  assert.deepEqual(caseIssues(p, c), []);
  // 1 x 0.5: as is it cannot land (its ring row would be at y 4.5); turned 90° it fills the half strip,
  // its half on the left so its ring column sits on the first node column (PL-02).
  assert.equal(findFreeSpot(p.library, c, { footprintX: 1, footprintY: 0.5 }, 0), null);
  assert.deepEqual(findFreeSpot(p.library, c, { footprintX: 1, footprintY: 0.5 }, 180), { x: 0.5, y: 4.5 });
  assert.deepEqual(freeSpotFor(p.library, c, { footprintX: 1, footprintY: 0.5 }), { x: 0, y: 0, rot: 90 });
  assert.equal(freeSpotFor(p.library, c, { footprintX: 1, footprintY: 1 }), null);
});

test("PL-01 landing rule: one table, both rule values", () => {
  const one = { footprintX: 1, footprintY: 1 }, wide = { footprintX: 1.5, footprintY: 2 }, deep = { footprintX: 1, footprintY: 2.5 };
  type Row = [CaseKind, typeof one, Rot, number, number, boolean];
  const rows: Row[] = [
    ["320", one, 0, 0, 0, true], ["320", one, 0, 0.5, 0, false], ["320", one, 0, 0, 0.5, false], ["320", one, 90, 3, 2, true],
    // 1.5 x 2: half strip on the right at 0°, on the left at 180°; 90° makes it 2 x 1.5 with the strip at the back.
    ["320", wide, 0, 2, 0, true], ["320", wide, 0, 2.5, 0, false], ["320", wide, 180, 2.5, 0, true], ["320", wide, 180, 2, 0, false],
    ["320", wide, 90, 0, 0, true], ["320", wide, 270, 0, 0.5, true], ["320", wide, 270, 0, 0, false],
    ["320", deep, 0, 0, 0, true], ["320", deep, 180, 0, 0.5, true], ["320", deep, 180, 0, 0, false],
    // 120: node columns at 0.5, 1.5, 2.5, 3.5 (none at 0, assumed).
    ["120", one, 0, 0.5, 0, true], ["120", one, 0, 0, 0, false], ["120", one, 0, 1, 0, false], ["120", one, 0, 2.5, 4, true],
    // I-02 half strip across x lands in the half column (x 0, strip on the left): 180° only, at x 0 only.
    ["120", wide, 180, 0, 0, true], ["120", wide, 0, 0, 0, false], ["120", wide, 0, 0.5, 0, false], ["120", wide, 0, 1.5, 0, false], ["120", wide, 0, 2, 0, false],
    ["120", wide, 180, 0.5, 0, false], ["120", wide, 180, 1, 0, false], ["120", wide, 90, 0.5, 0, true], ["120", wide, 270, 0.5, 0.5, true],
  ];
  for (const [kind, spec, rot, x, y, ok] of rows) {
    assert.equal(landsOk(kind, spec, rot, x, y, "nodes"), ok, `${kind} ${spec.footprintX}x${spec.footprintY} rot ${rot} at ${x},${y}`);
    assert.equal(landsOk(kind, spec, rot, x, y, "half-cell"), true);
  }
  assert.equal(landsOk("320", one, 0, 0.25, 0, "half-cell"), false);
  assert.equal(LANDING_RULE, "nodes");
  assert.equal(moveStep("nodes"), 1);
  assert.equal(moveStep("half-cell"), 0.5);
});

test("PL-01: an old layout off the nodes is named in the checks", () => {
  const c: CaseInstance = { id: "c", kind: "320", placements: [at("a", 0.5, 0)] };
  const issues = caseIssues(proj({ a: {} }, [c]), c);
  assert.equal(issues.length, 1);
  assert.match(issues[0]!.message, /off the floor nodes/);
});

test("lid spots: only 120s, each on one spot; a 120 has one spot, no self or loop (P-01, P-02, A36)", () => {
  const big: CaseInstance = { id: "big", kind: "320", placements: [], lidSpots: ["s1", "s2"] };
  const s1: CaseInstance = { id: "s1", kind: "120", placements: [] };
  const s2: CaseInstance = { id: "s2", kind: "120", placements: [] };
  assert.deepEqual(lidIssues(proj({}, [big, s1, s2])), []);
  const bad: CaseInstance = { id: "big2", kind: "330", placements: [], lidSpots: ["s1", "big"] };
  const msgs = lidIssues(proj({}, [big, bad, s1, s2])).map((i) => i.message);
  assert.ok(msgs.some((m) => m.includes("on two lid spots")));
  assert.ok(msgs.some((m) => m.includes("Only a T-BOXX 120")));
  const on120: CaseInstance = { id: "s3", kind: "120", placements: [], lidSpots: ["s1"] };
  assert.deepEqual(lidIssues(proj({}, [on120, s1])), []);
  const self: CaseInstance = { id: "s4", kind: "120", placements: [], lidSpots: ["s4"] };
  assert.ok(lidIssues(proj({}, [self])).some((i) => i.message.includes("itself")));
  const a: CaseInstance = { id: "a", kind: "120", placements: [], lidSpots: ["b"] };
  const b: CaseInstance = { id: "b", kind: "120", placements: [], lidSpots: ["a"] };
  assert.ok(lidIssues(proj({}, [a, b])).some((i) => i.message.includes("each other")));
});

import { lidSpotCenters, OUTER_MM } from "../../src/model/cases.ts";
test("two 120s fit within the 320/330 lid footprint (Q33)", () => {
  for (const kind of ["320", "330"] as const) {
    const lid = OUTER_MM[kind], [a, b] = lidSpotCenters(kind) as [ReturnType<typeof lidSpotCenters>[0], ReturnType<typeof lidSpotCenters>[0]];
    for (const s of [a, b]) {
      assert.ok(Math.abs(s.cx) + s.sx / 2 <= lid.x / 2, "inside lid in x");
      assert.ok(Math.abs(s.cy) + s.sy / 2 <= lid.y / 2, "inside lid in y");
    }
    assert.ok(a.cx + a.sx / 2 <= b.cx - b.sx / 2, "the two 120s do not overlap (side by side along x)");
    assert.ok(a.cx < b.cx, "spot 0 is the left one");
  }
});

test("I-02 a 1.5 x 3 in the 120 is placed with its half strip in the half column, turned 180°", () => {
  const wide = { footprintX: 1.5, footprintY: 3 }, c: CaseInstance = { id: "c", kind: "120", placements: [] };
  const p = proj({ a: wide }, [c]);
  assert.deepEqual(freeSpotFor(p.library, c, wide), { x: 0, y: 0, rot: 180 });
  // In a 320 the same bin keeps its natural turn.
  assert.deepEqual(freeSpotFor(p.library, { id: "d", kind: "320", placements: [] }, wide), { x: 0, y: 0, rot: 0 });
  // Column taken by a first one: the next 1.5 x 3 has no half-column spot left (y 3-5 is too short), so it turns 90° beside it.
  c.placements.push(at("a", 0, 0, 180));
  assert.deepEqual(freeSpotFor(p.library, c, wide), { x: 0.5, y: 3, rot: 90 });
});

test("I-02 R on a half bin in the 120 flips 180°; the wrong side is named in Checks; arrows and drag settle it back", () => {
  const wide = { footprintX: 1.5, footprintY: 3 };
  assert.equal(nextTurn("120", wide, 180), 0);
  assert.equal(nextTurn("120", wide, 0), 180);
  assert.equal(nextTurn("120", wide, 90), 180); // a 3 x 1.5 turned across lands its strip in the column next
  assert.equal(nextTurn("320", wide, 0), 90);
  assert.equal(nextTurn("120", { footprintX: 1, footprintY: 1 }, 0), 90);
  const c: CaseInstance = { id: "c", kind: "120", placements: [at("a", 0, 0, 0)] };
  const issues = caseIssues(proj({ a: wide }, [c]), c);
  assert.equal(issues.length, 1);
  assert.match(issues[0]!.message, /half strip on the wrong side/);
  assert.deepEqual(nearestLandingTurned("120", wide, 0, -0.5, 0), { x: 0, y: 0, rot: 180 });
  const ok: CaseInstance = { id: "c", kind: "120", placements: [at("a", 0, 0, 180)] };
  assert.deepEqual(caseIssues(proj({ a: wide }, [ok]), ok), []);
});

test("T128: a 1x1 on the 120 half column trims to 0.5 x 1 at x 0; a 1x1 on a 0.5 gap in a 320 trims flush", async () => {
  const { trimToFit } = await import("../../src/model/layout.ts");
  const one = { footprintX: 1, footprintY: 1 };
  const t = trimToFit("120", one, [], { x: 0.25, y: 2.5 })!;
  assert.deepEqual([t.footprintX, t.footprintY, t.x], [0.5, 1, 0]);
  assert.equal(trimToFit("120", one, [], { x: 1, y: 2.5 }), null); // a whole spot covers it
  // 320: a 1.5 x 1 at x 0 leaves x 1.5-2 free; a 1x1 at 2.. covers the rest.
  const taken = [{ x: 0, y: 0, w: 1.5, h: 1 }, { x: 2, y: 0, w: 1, h: 1 }];
  const g = trimToFit("320", one, taken, { x: 1.75, y: 0.5 })!;
  assert.deepEqual([g.footprintX, g.footprintY, g.x, g.y], [0.5, 1, 1.5, 0]);
  assert.equal(trimToFit("320", one, [], { x: 1.75, y: 0.5 }), null);
  // A 2 x 1 keeps its depth.
  const w = trimToFit("120", { footprintX: 2, footprintY: 1 }, [], { x: 0.2, y: 1.4 })!;
  assert.deepEqual([w.footprintX, w.footprintY, w.x], [0.5, 1, 0]);
});

test("O-01 placed(): linked takes the type's name; loose its name, else label text, else the size", async () => {
  const { placed } = await import("../../src/model/layout.ts");
  const { DEFAULT_BIN: D } = await import("../../src/model/bin.ts");
  const lib = [{ id: "b1", versions: [{ n: 1, createdAt: "", bin: { spec: { ...D }, name: "Screws", tint: "red" } }] }];
  const at = { id: "q", x: 0, y: 0, rot: 0 as const };
  assert.equal(placed({ library: lib }, { ...at, ref: { id: "b1", version: 1 } })?.name, "Screws");
  assert.equal(placed({ library: lib }, { ...at, ref: { id: "b1", version: 2 } }), undefined);
  assert.equal(placed({ library: lib }, { ...at, bin: { spec: { ...D, footprintX: 2, footprintY: 3, labelText: "" }, name: "" } })?.name, "2 × 3");
  assert.equal(placed({ library: lib }, { ...at, bin: { spec: { ...D, labelText: "Bits" }, name: "" } })?.name, "Bits");
  assert.equal(placed({ library: lib }, { ...at, bin: { spec: { ...D, labelText: "Bits" }, name: "Ferrules" } })?.name, "Ferrules");
});

test("T259: nearestLandingEither lands a half-size bin on half cells (the flipped turn), keeps the turn on a tie", async () => {
  const { nearestLandingEither } = await import("../../src/model/layout.ts");
  const half = { footprintX: 1.5, footprintY: 2 }, whole = { footprintX: 2, footprintY: 2 };
  assert.deepEqual(nearestLandingEither("320", half, 0, 2.5, 2), { x: 2.5, y: 2, rot: 180 }); // the flip lands on the half cell
  assert.deepEqual(nearestLandingEither("320", half, 0, 2, 2), { x: 2, y: 2, rot: 0 });
  assert.deepEqual(nearestLandingEither("320", half, 180, 2.5, 2), { x: 2.5, y: 2, rot: 180 });
  assert.deepEqual(nearestLandingEither("320", half, 180, 2, 2), { x: 2, y: 2, rot: 0 }); // flips back when that is nearer
  assert.deepEqual(nearestLandingEither("320", whole, 0, 2.5, 2), { x: 2, y: 2, rot: 0 }); // a tie keeps the current turn
  assert.deepEqual(nearestLandingEither("320", whole, 180, 2.5, 2), { x: 2, y: 2, rot: 180 });
  assert.deepEqual(nearestLandingEither("320", { footprintX: 0.5, footprintY: 2 }, 0, 3.5, 0), { x: 3.5, y: 0, rot: 180 });
  assert.deepEqual(nearestLandingEither("320", { footprintX: 2, footprintY: 2.5 }, 0, 0, 0.5), { x: 0, y: 0.5, rot: 180 });
  assert.deepEqual(nearestLandingEither("320", half, 0, 10, 2), { x: 6.5, y: 2, rot: 180 }); // stays inside the case
  assert.deepEqual(nearestLandingEither("120", { footprintX: 1.5, footprintY: 3 }, 0, -0.5, 0), { x: 0, y: 0, rot: 180 }); // as before when only the flip lands
});

// T264 (A74): the label a case shows is its own name, else the default "320 #1".
test("T264 caseLabel / caseTag: a name replaces the default label", async () => {
  const { caseLabel, caseTag, defaultCaseLabel } = await import("../../src/model/layout.ts");
  const { newProject } = await import("../../src/model/project.ts");
  const p = newProject();
  p.cases.push({ id: "a", kind: "320", placements: [] }, { id: "b", kind: "320", placements: [] });
  assert.deepEqual([caseLabel(p, p.cases[1]!), caseTag(p, p.cases[1]!)], ["320 #2", "T-BOXX 320 #2"]);
  p.cases[1]!.name = "Garage";
  assert.deepEqual([caseLabel(p, p.cases[1]!), caseTag(p, p.cases[1]!), defaultCaseLabel(p, p.cases[1]!)], ["Garage", "Garage", "320 #2"]);
  assert.equal(caseLabel(p, p.cases[0]!), "320 #1");
});
