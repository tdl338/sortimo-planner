import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, type BinSpec } from "../../src/model/bin.ts";
import { newProject, type CaseInstance, type Project } from "../../src/model/project.ts";
import { caseIssues, findFreeSpot, footprint, lidIssues } from "../../src/model/layout.ts";

function proj(bins: Record<string, Partial<BinSpec>>, cases: CaseInstance[]): Project {
  const p = newProject();
  p.library = Object.entries(bins).map(([id, s]) => ({ id, name: id, versions: [{ n: 1, spec: { ...DEFAULT_BIN, ...s }, createdAt: "" }] }));
  p.cases = cases;
  return p;
}
const at = (binId: string, x: number, y: number, rot: 0 | 90 | 180 | 270 = 0) => ({ binId, version: 1, x, y, rot });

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

test("too tall warns per case kind", () => {
  const c320: CaseInstance = { id: "a", kind: "320", placements: [at("tall", 0, 0)] };
  const c330: CaseInstance = { id: "b", kind: "330", placements: [at("tall", 0, 0)] };
  const p = proj({ tall: { height: "H95" } }, [c320, c330]);
  assert.equal(caseIssues(p, c320)[0]?.level, "warn");
  assert.deepEqual(caseIssues(p, c330), []);
});

test("missing library version is blocked", () => {
  const c: CaseInstance = { id: "c", kind: "320", placements: [{ ...at("a", 0, 0), version: 2 }] };
  assert.match(caseIssues(proj({ a: {} }, [c]), c)[0]!.message, /v2 is not in the library/);
});

test("findFreeSpot fills front-left first and returns null when full", () => {
  const c: CaseInstance = { id: "c", kind: "120", placements: [at("a", 0, 0)] };
  const p = proj({ a: { footprintX: 3.5, footprintY: 4.5 } }, [c]);
  assert.deepEqual(findFreeSpot(p.library, c, 1, 0.5), { x: 0, y: 4.5 });
  assert.equal(findFreeSpot(p.library, c, 1, 1), null);
});

test("lid spots: only 120s, each on one spot, none on a 120 (P-01, P-02)", () => {
  const big: CaseInstance = { id: "big", kind: "320", placements: [], lidSpots: ["s1", "s2"] };
  const s1: CaseInstance = { id: "s1", kind: "120", placements: [] };
  const s2: CaseInstance = { id: "s2", kind: "120", placements: [] };
  assert.deepEqual(lidIssues(proj({}, [big, s1, s2])), []);
  const bad: CaseInstance = { id: "big2", kind: "330", placements: [], lidSpots: ["s1", "big"] };
  const msgs = lidIssues(proj({}, [big, bad, s1, s2])).map((i) => i.message);
  assert.ok(msgs.some((m) => m.includes("on two lid spots")));
  assert.ok(msgs.some((m) => m.includes("Only a T-BOXX 120")));
  const on120: CaseInstance = { id: "s3", kind: "120", placements: [], lidSpots: ["s1", null] };
  assert.ok(lidIssues(proj({}, [on120, s1])).some((i) => i.message.includes("has no lid spots")));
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
