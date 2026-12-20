import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN } from "../../src/model/bin.ts";
import { newProject } from "../../src/model/project.ts";
import { addBin } from "../../src/model/library.ts";
import { decodeShare, encodeShare, isEmpty, parseProject, toFileText } from "../../src/model/codec.ts";

function sample() {
  const p = newProject();
  p.name = "Van – left side ü";
  addBin(p, "b1", "Screws", { ...DEFAULT_BIN, labelText: "M3 ✓" });
  p.cases.push({ id: "c1", kind: "320", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 90 }], lidSpots: [null, "c2"] });
  p.cases.push({ id: "c2", kind: "120", placements: [] });
  return p;
}

test("file round trip keeps the project", () => {
  const p = sample();
  assert.deepEqual(parseProject(toFileText(p)), p);
  assert.ok(isEmpty(newProject()) && !isEmpty(p));
});

test("share link round trip, URL-safe and shorter than the JSON", async () => {
  const p = sample();
  const code = await encodeShare(p);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.ok(code.length < JSON.stringify(p).length);
  assert.deepEqual(await decodeShare(code), p);
});

test("bad input gives a short reason, never a crash", async () => {
  assert.throws(() => parseProject("nope"), /not JSON/);
  assert.throws(() => parseProject(JSON.stringify({ schemaVersion: 99 })), /schemaVersion 99/);
  const p = sample() as unknown as { cases: { kind: string }[] };
  p.cases[0]!.kind = "999";
  assert.throws(() => parseProject(JSON.stringify(p)), /unknown kind/);
  await assert.rejects(decodeShare("abc$%"), /broken or cut off/);
  const code = await encodeShare(sample());
  await assert.rejects(decodeShare(code.slice(0, code.length / 2)), /broken or cut off/);
});

test("old files get new BinSpec fields filled with defaults", () => {
  const p = sample();
  const raw = JSON.parse(toFileText(p));
  delete raw.library[0].versions[0].spec.magnets;
  assert.equal(parseProject(JSON.stringify(raw)).library[0]!.versions[0]!.spec.magnets, DEFAULT_BIN.magnets);
});

// --- schema 1 (portrait 320/330, 6 x 8) -> 2 (landscape, 8 x 6) -----------------------------
import { SCHEMA_VERSION } from "../../src/model/project.ts";
import { projectIssues, rectOf } from "../../src/model/layout.ts";
import { CASES } from "../../src/model/cases.ts";

/** A schema 1 project as an old file or link has it: a 320 full of bins, a 330 with a lid, a 120. */
function oldProject() {
  const p = newProject() as unknown as Record<string, unknown> & ReturnType<typeof newProject>;
  addBin(p, "s", "Small", { ...DEFAULT_BIN, footprintX: 1, footprintY: 1, labelEdge: "front" });
  addBin(p, "w", "Wide", { ...DEFAULT_BIN, footprintX: 2, footprintY: 1, labelEdge: "front" });
  addBin(p, "big", "Big", { ...DEFAULT_BIN, footprintX: 3, footprintY: 4 });
  p.schemaVersion = 1 as never;
  p.cases.push({ id: "c320", kind: "320", lidSpots: ["c1", "c2"], placements: [
    { binId: "s", version: 1, x: 0, y: 0, rot: 0 },       // front-left corner
    { binId: "s", version: 1, x: 5, y: 7, rot: 0 },       // back-right corner
    { binId: "w", version: 1, x: 2, y: 3, rot: 0 },       // 2 x 1
    { binId: "w", version: 1, x: 0, y: 6, rot: 90 },      // 1 x 2, turned
  ] });
  p.cases.push({ id: "c330", kind: "330", placements: [{ binId: "big", version: 1, x: 0, y: 0, rot: 0 }, { binId: "big", version: 1, x: 3, y: 4, rot: 180 }] });
  p.cases.push({ id: "c1", kind: "120", placements: [{ binId: "s", version: 1, x: 0, y: 0, rot: 0 }] });
  p.cases.push({ id: "c2", kind: "120", placements: [] });
  return p;
}

test("schema 1 project is turned 90 degrees into the landscape 320/330 (A15)", () => {
  const old = oldProject();
  const before = JSON.stringify(old);
  const p = parseProject(before);
  assert.equal(SCHEMA_VERSION, 2);
  assert.equal(p.schemaVersion, 2);
  assert.equal(JSON.stringify(old), before, "the input is not changed");
  assert.deepEqual([CASES["320"].cellsX, CASES["320"].cellsY], [8, 6]);

  const c = p.cases[0]!;
  assert.deepEqual(c.placements.map((q) => [q.x, q.y, q.rot]), [
    [7, 0, 90],   // front-left corner -> bottom-right (turned counter-clockwise)
    [0, 5, 90],   // back-right corner -> top-left
    [4, 2, 90],   // 2 x 1 at (2,3) -> 1 x 2 at (8 - 3 - 1, 2)
    [0, 0, 180],  // 1 x 2 at (0,6) -> 2 x 1 at (8 - 6 - 2, 0)
  ]);
  // Every bin is still inside the case and nothing overlaps: the layout is just turned. The old 120's
  // 1 x 1 at x 0 is the one problem left, named by the landing rule (PL-01: no node column at x 0).
  assert.deepEqual(projectIssues(p).map((i) => [i.caseId, i.message]), [["c1", "Small is off the floor nodes: its base rings would not sit on the grid."]]);
  // Bins keep their meaning: the same footprint, turned; the label edge turns with the bin.
  assert.deepEqual(rectOf(p.library, c.placements[2]!), { x: 4, y: 2, w: 1, h: 2 });
  // 330 with a rot 180 bin: (3,4) 3x4 -> (8 - 4 - 4, 3) = (0,3) as 4 x 3, rot 270.
  assert.deepEqual(p.cases[1]!.placements.map((q) => [q.x, q.y, q.rot]), [[4, 0, 90], [0, 3, 270]]);
  // The two lid spots swap (what was in front is now on the right); the 120s are untouched.
  assert.deepEqual(c.lidSpots, ["c2", "c1"]);
  assert.deepEqual(p.cases[2]!.placements, old.cases[2]!.placements);
});

test("turning a v1 layout keeps the bin area", () => {
  // Turning the portrait layout is a pure 90 degree rotation: area covered by bins stays the same.
  const p = parseProject(JSON.stringify(oldProject()));
  const area = (c: (typeof p.cases)[0]) => c.placements.reduce((n, q) => { const r = rectOf(p.library, q)!; return n + r.w * r.h; }, 0);
  assert.equal(area(p.cases[0]!), 1 + 1 + 2 + 2);
  assert.equal(area(p.cases[1]!), 24);
});

test("an old share link loads turned, and a v2 project is not turned again", async () => {
  const old = oldProject();
  const code = await encodeShare(old); // the link format never changed: deflate of the project JSON
  const p = await decodeShare(code);
  assert.deepEqual(p.cases[0]!.placements[0], { binId: "s", version: 1, x: 7, y: 0, rot: 90 });
  assert.deepEqual(parseProject(toFileText(p)), p, "loading version 2 again changes nothing");
  assert.deepEqual(await decodeShare(await encodeShare(p)), p);
});

test("a v1 placement with a missing bin is left for the checks to report, not crashed on", () => {
  const old = oldProject();
  old.cases[0]!.placements.push({ binId: "gone", version: 1, x: 1, y: 1, rot: 0 });
  const p = parseProject(JSON.stringify(old));
  assert.ok(projectIssues(p).some((i) => i.message.includes("not in the library")));
});
// ---- T37: projects saved before the scoop/lip/slot/divider-label fields existed ----
import { toDefines } from "../../src/model/bin.ts";
import { migrate } from "../../src/model/project.ts";

const OLD_KEYS = ["footprintX", "footprintY", "height", "zonesX", "zonesY", "dividerHeight", "label", "labelEdge", "labelTextFacing", "labelHeight", "labelText", "textSize", "magnets"] as const;
function oldSpecProject() {
  const p = sample();
  const full = p.library[0]!.versions[0]!.spec as unknown as Record<string, unknown>;
  p.library[0]!.versions[0]!.spec = Object.fromEntries(OLD_KEYS.map((k) => [k, full[k]])) as never; // what a v1 save holds
  return p;
}

test("old files, share links and autosaves load with the defaults for the new fields", async () => {
  const old = oldSpecProject();
  assert.equal(Object.keys(old.library[0]!.versions[0]!.spec).length, 13);
  const want = { ...DEFAULT_BIN, labelText: "M3 ✓" };
  assert.deepEqual(parseProject(JSON.stringify(old)).library[0]!.versions[0]!.spec, want);
  assert.deepEqual((await decodeShare(await encodeShare(old))).library[0]!.versions[0]!.spec, want);
  // state.ts loads the autosave through migrate() alone
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(old))).library[0]!.versions[0]!.spec, want);
  // and rendering it gives the same arguments as before
  assert.deepEqual(toDefines(parseProject(JSON.stringify(old)).library[0]!.versions[0]!.spec), toDefines(old.library[0]!.versions[0]!.spec));
});

test("new fields survive the file and link round trips", async () => {
  const p = sample();
  p.library[0]!.versions[0]!.spec = { ...DEFAULT_BIN, scoopBack: true, scoopRadius: 12, stackingLip: true, labelStyle: "slot", dividerLabels: "1,0,left" };
  assert.deepEqual(parseProject(toFileText(p)), p);
  assert.deepEqual(await decodeShare(await encodeShare(p)), p);
});
