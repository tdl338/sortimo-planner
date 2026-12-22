import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN } from "../../src/model/bin.ts";
import { migrate, SCHEMA_VERSION, binOf, designBin } from "../../src/model/project.ts";
import { parseProject, toFileText } from "../../src/model/codec.ts";

/** A schema 3 save: a type with two versions, a linked bin on v1, a loose named bin, a loose unnamed bin. */
function old3() {
  const s1 = { ...DEFAULT_BIN, labelText: "M3" }, s2 = { ...DEFAULT_BIN, labelText: "M4" };
  return {
    schemaVersion: 3, name: "Old", settings: { bedX: 256, bedY: 256 },
    library: [{ id: "b1", name: "Screws", tint: "blue", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: s1 }, { n: 2, createdAt: "2026-02-01T00:00:00.000Z", spec: s2, note: "m4" }] }],
    cases: [{ id: "c1", kind: "320", placements: [
      { id: "q1", binId: "b1", version: 1, x: 0, y: 0, rot: 0 },
      { id: "q2", spec: { ...DEFAULT_BIN, footprintX: 2 }, name: "Loose", tint: "green", x: 2, y: 0, rot: 0 },
      { id: "q3", spec: { ...DEFAULT_BIN }, x: 0, y: 3, rot: 90 },
    ] }],
  };
}

test("T192: a schema 3 save migrates to 4 with the same meaning", () => {
  const p = migrate(old3() as never);
  assert.equal(p.schemaVersion, SCHEMA_VERSION);
  assert.equal(SCHEMA_VERSION, 4);
  const [q1, q2, q3] = p.cases[0]!.placements;
  assert.deepEqual(q1!.ref, { id: "b1", version: 1 });
  assert.equal(q1!.bin, undefined);
  assert.equal(designBin(p.library[0]!).name, "Screws");
  assert.equal(designBin(p.library[0]!).tint, "blue");
  assert.equal(binOf(p, q1!)?.spec.labelText, "M3"); // an old version keeps its spec
  assert.equal(p.library[0]!.versions[1]!.bin.spec.labelText, "M4");
  assert.equal(q2!.ref, undefined);
  assert.equal(q2!.bin?.name, "Loose");
  assert.equal(q2!.bin?.tint, "green");
  assert.equal(q2!.bin?.spec.footprintX, 2);
  assert.equal(q3!.bin?.name, "");
});

test("T192: migrate is idempotent; a schema 3 autosave loads, saves as 4 and reloads the same", () => {
  const once = migrate(old3() as never);
  const twice = migrate(JSON.parse(JSON.stringify(once)));
  assert.deepEqual(twice, once);
  const loaded = parseProject(JSON.stringify(old3()));
  const text = toFileText(loaded);
  assert.equal(JSON.parse(text).schemaVersion, 4);
  const again = parseProject(text);
  assert.deepEqual(again, loaded);
  assert.equal(toFileText(again), text);
});

test("T192: a schema 4 file keeps a linked bin as a reference and a loose bin as data", () => {
  const p = parseProject(toFileText(parseProject(JSON.stringify(old3()))));
  const [q1, q2] = p.cases[0]!.placements;
  assert.ok(q1!.ref && !q1!.bin);
  assert.ok(q2!.bin && !q2!.ref);
});
