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
