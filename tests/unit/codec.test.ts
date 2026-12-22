import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN } from "../../src/model/bin.ts";
import { newProject } from "../../src/model/project.ts";
import { addBin } from "../../src/model/library.ts";
import { decodeShare, encodeShare, isEmpty, parseProject, toFileText } from "../../src/model/codec.ts";
import type { Project } from "../../src/model/project.ts";

/** O-02: what a link must keep. Ids are shortened (types and cases) or made on load (placements), createdAt is the day. */
function meaning(p: Project) {
  const type = (id?: string) => p.library.find((b) => b.id === id)?.name;
  const kase = (id: string | null) => (id === null ? null : p.cases.findIndex((c) => c.id === id));
  return {
    name: p.name, settings: p.settings,
    library: p.library.map((b) => ({ name: b.name, tint: b.tint, versions: b.versions.map((v) => ({ n: v.n, note: v.note, spec: v.spec, day: v.createdAt.slice(0, 10) })) })),
    cases: p.cases.map((c) => ({ kind: c.kind, lidSpots: c.lidSpots?.map(kase), placements: c.placements.map(({ id: _id, binId, ...q }) => ({ ...q, type: type(binId), version: q.version })) })),
  };
}

function sample() {
  const p = newProject();
  p.name = "Van – left side ü";
  addBin(p, "b1", "Screws", { ...DEFAULT_BIN, labelText: "M3 ✓" });
  p.cases.push({ id: "c1", kind: "320", placements: [{ id: "q1", binId: "b1", version: 1, x: 0, y: 0, rot: 90 }, { id: "q2", spec: { ...DEFAULT_BIN, footprintX: 2, footprintY: 1 }, tint: "blue", x: 0, y: 2, rot: 0 }], lidSpots: [null, "c2"] });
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
  const back = await decodeShare(code);
  assert.deepEqual(meaning(back), meaning(p));
  assert.ok(back.cases.every((c) => c.placements.every((q) => typeof q.id === "string")));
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
  assert.deepEqual(meaning(await decodeShare(await encodeShare(p))), meaning(p));
});

test("O-01: schema 3 only; loose and linked placements; ids made on load", async () => {
  for (const v of [1, 2]) assert.throws(() => parseProject(JSON.stringify({ ...sample(), schemaVersion: v })), /older version of the planner/);
  const p = sample() as unknown as { cases: { placements: Record<string, unknown>[] }[] };
  for (const q of p.cases[0]!.placements) delete q.id;
  const back = parseProject(JSON.stringify(p));
  const ids = back.cases[0]!.placements.map((q) => q.id);
  assert.equal(new Set(ids).size, 2);
  assert.ok(ids.every((i) => typeof i === "string" && i.length > 0));
  const missing = sample();
  (missing.cases[0]!.placements[0] as { version: number }).version = 7;
  assert.throws(() => parseProject(JSON.stringify(missing)), /type or version is missing/);
  const both = sample() as unknown as { cases: { placements: Record<string, unknown>[] }[] };
  both.cases[0]!.placements[1]!.binId = "b1";
  assert.throws(() => parseProject(JSON.stringify(both)), /bad loose bin/);
});

test("O-02: the link leaves out defaults, placement ids and edited; short type and case ids; createdAt to the day", async () => {
  const p = sample();
  p.edited = 1766300000000;
  const { packShare } = await import("../../src/model/codec.ts");
  const j = JSON.stringify(packShare(p));
  for (const s of ['"q1"', '"q2"', '"b1"', '"c1"', '"c2"', "edited", '"magnets"']) assert.ok(!j.includes(s), `link has ${s}`);
  assert.match(j, /"createdAt":"\d{4}-\d{2}-\d{2}"/);
  const back = await decodeShare(await encodeShare(p));
  assert.equal(back.cases[0]!.lidSpots![1], back.cases[1]!.id);
  assert.equal(back.cases[0]!.placements[0]!.binId, back.library[0]!.id);
  assert.deepEqual(back.cases[0]!.placements[1]!.spec, p.cases[0]!.placements[1]!.spec);
});
