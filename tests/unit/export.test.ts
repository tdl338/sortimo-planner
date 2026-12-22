import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import { crc32, uniqueNames, zip } from "../../src/export/zip.ts";
import { layoutItems, modelXml, parseStl, threeMf } from "../../src/export/threemf.ts";
import { cacheKey, exportItems } from "../../src/export/items.ts";
import { DEFAULT_BIN } from "../../src/model/bin.ts";
import { newProject } from "../../src/model/project.ts";
import { addBin, addVersion } from "../../src/model/library.ts";

/** Unit cube scaled by s, as ASCII STL (12 triangles, 8 shared corners). */
function cubeStl(s = 10): string {
  const v = (x: number, y: number, z: number) => `vertex ${x * s} ${y * s} ${z * s + 5}`;
  const faces: number[][][] = [
    [[0, 0, 0], [0, 1, 0], [1, 1, 0]], [[0, 0, 0], [1, 1, 0], [1, 0, 0]],
    [[0, 0, 1], [1, 0, 1], [1, 1, 1]], [[0, 0, 1], [1, 1, 1], [0, 1, 1]],
    [[0, 0, 0], [1, 0, 0], [1, 0, 1]], [[0, 0, 0], [1, 0, 1], [0, 0, 1]],
    [[0, 1, 0], [0, 1, 1], [1, 1, 1]], [[0, 1, 0], [1, 1, 1], [1, 1, 0]],
    [[0, 0, 0], [0, 0, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 1], [0, 1, 0]],
    [[1, 0, 0], [1, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1], [1, 0, 1]],
  ];
  return "solid cube\n" + faces.map((f) => ` facet normal 0 0 0\n  outer loop\n${f.map((p) => `   ${v(p[0]!, p[1]!, p[2]!)}\n`).join("")}  endloop\n endfacet\n`).join("") + "endsolid cube\n";
}

function readZip(buf: Buffer): Map<string, Buffer> {
  const out = new Map<string, Buffer>();
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let p = buf.readUInt32LE(end + 16);
  for (let i = 0; i < buf.readUInt16LE(end + 10); i++) {
    const method = buf.readUInt16LE(p + 10), crc = buf.readUInt32LE(p + 16), size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), off = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString();
    const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
    const raw = buf.subarray(start, start + size);
    const data = method === 8 ? inflateRawSync(raw) : raw;
    assert.equal(crc32(data), crc, `crc of ${name}`);
    out.set(name, data);
    p += 46 + nameLen + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
}

test("crc32 matches the standard check value", () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
});

test("zip round-trips, deflated and stored, and unzip -t accepts it", async () => {
  const big = new TextEncoder().encode(cubeStl().repeat(20));
  const blob = await zip([{ name: "a/ü.stl", data: big }, { name: "tiny.txt", data: new Uint8Array([1]) }]);
  const buf = Buffer.from(await blob.arrayBuffer());
  assert.ok(buf.length < big.length / 2, "deflate shrinks ASCII STL");
  const files = readZip(buf);
  assert.deepEqual([...files.keys()], ["a/ü.stl", "tiny.txt"]);
  assert.deepEqual(new Uint8Array(files.get("a/ü.stl")!), big);
  const dir = mkdtempSync(join(tmpdir(), "zip-"));
  writeFileSync(join(dir, "t.zip"), buf);
  assert.match(execFileSync("unzip", ["-t", join(dir, "t.zip")]).toString(), /No errors detected/);
});

test("uniqueNames de-duplicates case-insensitively", () => {
  assert.deepEqual(uniqueNames(["a.stl", "A.stl", "a.stl", "b"]), ["a.stl", "A_2.stl", "a_3.stl", "b"]);
});

test("parseStl shares vertices so every edge has exactly two triangles", () => {
  const m = parseStl(new TextEncoder().encode(cubeStl()));
  assert.equal(m.vertices.length / 3, 8);
  assert.equal(m.triangles.length / 3, 12);
  const edges = new Map<string, number>();
  for (let i = 0; i < m.triangles.length; i += 3)
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const u = m.triangles[i + a!]!, w = m.triangles[i + b!]!;
      const k = u < w ? `${u}-${w}` : `${w}-${u}`;
      edges.set(k, (edges.get(k) ?? 0) + 1);
    }
  assert.ok([...edges.values()].every((n) => n === 2));
  assert.deepEqual([m.min, m.max], [[0, 0, 5], [10, 10, 15]]);
});

test("3MF: one object per bin, one item per copy, all on z=0 and not overlapping", async () => {
  const objs = [
    { name: "A & B", mesh: parseStl(new TextEncoder().encode(cubeStl(10))), copies: 3 },
    { name: "C", mesh: parseStl(new TextEncoder().encode(cubeStl(20))), copies: 1 },
  ];
  const items = layoutItems(objs);
  assert.equal(items.length, 4);
  assert.ok(items.every((i) => i.tz === -5));
  const spots = new Set(items.map((i) => `${i.tx + objs[i.objectId - 1]!.mesh.min[0]!},${i.ty}`));
  assert.equal(spots.size, 4);
  const xml = modelXml(objs, "My project");
  assert.equal((xml.match(/<object /g) ?? []).length, 2);
  assert.equal((xml.match(/<item /g) ?? []).length, 4);
  assert.match(xml, /name="A &#38; B"/);
  const files = readZip(Buffer.from(await (await threeMf(objs, "x")).arrayBuffer()));
  assert.deepEqual([...files.keys()], ["[Content_Types].xml", "_rels/.rels", "3D/3dmodel.model"]);
});

test("exportItems: placed versions first with counts, equal specs merged, unplaced bins after, blocked flagged", () => {
  const p = newProject();
  addBin(p, "a", "Screws", DEFAULT_BIN);
  addVersion(p, "a", { ...DEFAULT_BIN }); // v2 same spec as v1
  addBin(p, "b", "Big", { ...DEFAULT_BIN, footprintX: 2 });
  addBin(p, "c", "Spare", { ...DEFAULT_BIN, footprintX: 9 });
  p.cases.push({ id: "c1", kind: "320", placements: [
    { ref: { id: "a", version: 1 }, x: 0, y: 0, rot: 0 },
    { ref: { id: "a", version: 2 }, x: 1, y: 0, rot: 0 },
    { ref: { id: "b", version: 1 }, x: 2, y: 0, rot: 0 },
  ] });
  p.cases.push({ id: "c2", kind: "120", placements: [{ ref: { id: "b", version: 1 }, x: 0, y: 0, rot: 0 }] });
  const rows = exportItems(p);
  assert.deepEqual(rows.map((r) => [r.name, r.file, r.placed, !!r.blocked]), [
    ["Screws v1, v2", "Screws_v1", 2, false], // I-05: both versions are named
    ["Big v1", "Big_v1", 2, false],
    ["Spare v1", "Spare_v1", 0, true],
  ]);
  // EX-02: which cases use each bin; "Big" is in both and is still one row, "Spare" in none.
  assert.deepEqual(rows.map((r) => r.cases), [["c1"], ["c1", "c2"], []]);
});

test("exportItems (I-05): a row of same-shape bins names each bin it covers", () => {
  const p = newProject();
  addBin(p, "a", "2x3", { ...DEFAULT_BIN, footprintX: 2, footprintY: 3 });
  addBin(p, "b", "2x3 (2)", { ...DEFAULT_BIN, footprintX: 2, footprintY: 3 });
  p.cases.push({ id: "c1", kind: "320", placements: [
    { ref: { id: "a", version: 1 }, x: 0, y: 0, rot: 0 },
    { ref: { id: "b", version: 1 }, x: 2, y: 0, rot: 0 },
  ] });
  const rows = exportItems(p);
  assert.deepEqual(rows.map((r) => [r.name, r.placed]), [["2x3 v1, 2x3 (2) v1", 2]]);
});

test("cacheKey changes with generator and defines", () => {
  const a = cacheKey("g1", "e.scad", ["-D", "x=1"]);
  assert.notEqual(a, cacheKey("g2", "e.scad", ["-D", "x=1"]));
  assert.notEqual(a, cacheKey("g1", "e.scad", ["-D", "x=2"]));
});

test("O-01: loose bins are export rows with no version; identical loose bins share one row", () => {
  const p = newProject();
  const c = { id: "c1", kind: "320" as const, placements: [] as import("../../src/model/project.ts").Placement[] };
  p.cases.push(c);
  const a = { ...DEFAULT_BIN, footprintX: 1, footprintY: 1, label: false };
  c.placements.push({ id: "qa", bin: { spec: a, name: "" }, x: 0, y: 0, rot: 0 }, { id: "qb", bin: { spec: { ...a }, name: "" }, x: 1, y: 0, rot: 0 },
    { id: "qc", bin: { spec: { ...a, footprintX: 2 }, name: "Holder" }, x: 0, y: 1, rot: 0 });
  const rows = exportItems(p).filter((r) => r.kind !== "card");
  const one = rows.find((r) => r.name === "1 × 1")!;
  assert.match(one.key, /^loose\|/); // O-13: loose + the generator arguments
  assert.equal(one.place, "320 #1, F, 1");
  assert.equal(one.placed, 2);
  assert.equal(one.name, "1 × 1");
  assert.doesNotMatch(one.file, /_v/);
  const h = rows.find((r) => r.name === "Holder")!;
  assert.equal(h.name, "Holder");
  assert.equal(h.file, "Holder");
  assert.equal(h.placed, 1);
});

test("O-13: a reorder keeps a loose row's key; loose and linked of the same STL share a row; repeated file names get _2", () => {
  const p = newProject();
  const a = { ...DEFAULT_BIN, footprintX: 2, footprintY: 3, label: false };
  p.library.push({ id: "w", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", bin: { spec: { ...a }, name: "WAGO 221" } }] });
  const c = { id: "c1", kind: "320" as const, placements: [
    { id: "q1", ref: { id: "w", version: 1 }, x: 0, y: 0, rot: 0 as const },
    { id: "q2", bin: { spec: { ...a }, name: "" }, x: 2, y: 0, rot: 0 as const },
    { id: "q3", bin: { spec: { ...a, magnets: !a.magnets }, name: "WAGO 221" }, x: 4, y: 0, rot: 0 as const },
  ] as import("../../src/model/project.ts").Placement[] };
  p.cases.push(c);
  const rows = exportItems(p).filter((r) => r.kind !== "card");
  assert.deepEqual(rows.map((r) => [r.name, r.placed, r.file]), [["WAGO 221 v1, 2 × 3", 2, "WAGO_221_v1"], ["WAGO 221", 1, "WAGO_221"]]);
  const k = rows[1]!.key;
  c.placements.reverse();
  assert.ok(exportItems(p).some((r) => r.key === k));
  // Two loose bins with one name and different arguments: the second file is _2.
  c.placements.push({ id: "q4", bin: { spec: { ...a, footprintX: 1 }, name: "WAGO 221" }, x: 6, y: 0, rot: 0 });
  assert.deepEqual(exportItems(p).filter((r) => r.kind !== "card" && !r.key.includes("@")).map((r) => r.file).sort(), ["WAGO_221", "WAGO_221_2"]);
});
