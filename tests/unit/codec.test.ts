import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN } from "../../src/model/bin.ts";
import { designBin, newProject } from "../../src/model/project.ts";
import { addBin, tintDesign } from "../../src/model/library.ts";
import { decodeShare, encodeShare, isEmpty, parseProject, toFileText } from "../../src/model/codec.ts";
import type { Project } from "../../src/model/project.ts";

/** O-02: what a link must keep. Ids are shortened (types and cases) or made on load (placements), createdAt is the day. */
function meaning(p: Project) {
  const type = (id?: string) => { const b = p.library.find((x) => x.id === id); return b && designBin(b).name; };
  const kase = (id: string | null) => (id === null ? null : p.cases.findIndex((c) => c.id === id));
  return {
    name: p.name, settings: p.settings,
    library: p.library.map((b) => ({ name: designBin(b).name, tint: designBin(b).tint, versions: b.versions.map((v) => ({ n: v.n, note: v.note, spec: v.bin.spec, day: v.createdAt.slice(0, 10) })) })),
    cases: p.cases.map((c) => ({ kind: c.kind, lidSpots: c.lidSpots?.map(kase), placements: c.placements.map(({ id: _id, ref, bin, x, y, rot }) => ({ x, y, rot, type: type(ref?.id), version: ref?.version, ...(bin ? { spec: bin.spec, name: bin.name || undefined, tint: bin.tint } : {}) })) })),
  };
}

function sample() {
  const p = newProject();
  p.name = "Van – left side ü";
  addBin(p, "b1", "Screws", { ...DEFAULT_BIN, labelText: "M3 ✓" });
  p.cases.push({ id: "c1", kind: "320", placements: [{ id: "q1", ref: { id: "b1", version: 1 }, x: 0, y: 0, rot: 90 }, { id: "q2", bin: { spec: { ...DEFAULT_BIN, footprintX: 2, footprintY: 1 }, name: "", tint: "blue" }, x: 0, y: 2, rot: 0 }], lidSpots: [null, "c2"] });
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
  delete raw.library[0].versions[0].bin.spec.magnets;
  assert.equal(parseProject(JSON.stringify(raw)).library[0]!.versions[0]!.bin.spec.magnets, DEFAULT_BIN.magnets);
});

// ---- T37: projects saved before the scoop/lip/slot/divider-label fields existed ----
import { toDefines } from "../../src/model/bin.ts";
import { migrate } from "../../src/model/project.ts";

const OLD_KEYS = ["footprintX", "footprintY", "height", "zonesX", "zonesY", "dividerHeight", "label", "labelEdge", "labelTextFacing", "labelHeight", "labelText", "textSize", "magnets"] as const;
function oldSpecProject() {
  const p = sample();
  const full = p.library[0]!.versions[0]!.bin.spec as unknown as Record<string, unknown>;
  p.library[0]!.versions[0]!.bin.spec = Object.fromEntries(OLD_KEYS.map((k) => [k, full[k]])) as never; // what a v1 save holds
  return p;
}

test("old files, share links and autosaves load with the defaults for the new fields", async () => {
  const old = oldSpecProject();
  assert.equal(Object.keys(old.library[0]!.versions[0]!.bin.spec).length, 13);
  const want = { ...DEFAULT_BIN, labelText: "M3 ✓" };
  assert.deepEqual(parseProject(JSON.stringify(old)).library[0]!.versions[0]!.bin.spec, want);
  assert.deepEqual((await decodeShare(await encodeShare(old))).library[0]!.versions[0]!.bin.spec, want);
  // state.ts loads the autosave through migrate() alone
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(old))).library[0]!.versions[0]!.bin.spec, want);
  // and rendering it gives the same arguments as before
  assert.deepEqual(toDefines(parseProject(JSON.stringify(old)).library[0]!.versions[0]!.bin.spec), toDefines(old.library[0]!.versions[0]!.bin.spec));
});

test("new fields survive the file and link round trips", async () => {
  const p = sample();
  p.library[0]!.versions[0]!.bin.spec = { ...DEFAULT_BIN, scoopBack: true, scoopRadius: 12, stackingLip: true, labelStyle: "slot", dividerLabels: "1,0,left" };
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
  (missing.cases[0]!.placements[0] as { ref: { version: number } }).ref.version = 7;
  assert.throws(() => parseProject(JSON.stringify(missing)), /type or version is missing/);
  const both = sample() as unknown as { cases: { placements: Record<string, unknown>[] }[] };
  both.cases[0]!.placements[1]!.ref = { id: "b1", version: 1 };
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
  assert.equal(back.cases[0]!.placements[0]!.ref?.id, back.library[0]!.id);
  assert.deepEqual(back.cases[0]!.placements[1]!.bin?.spec, p.cases[0]!.placements[1]!.bin?.spec);
});

// ---- T142: binary share link ----
import { OLD_PROJECT } from "../../src/model/project.ts";

/** A seeded random project: every spec field off its default somewhere, linked and loose bins, lid spots. */
function randomProject(seed: number): Project {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)]!;
  const text = () => pick(["", "M3 ✓", "Drawer 12, left", "ü€😀", "a".repeat(Math.floor(rnd() * 60))]);
  const spec = () => {
    const out = { ...DEFAULT_BIN } as Record<string, unknown>;
    for (const [k, d] of Object.entries(DEFAULT_BIN)) {
      if (rnd() < 0.5) continue;
      if (typeof d === "boolean") out[k] = !d;
      else if (typeof d === "number") out[k] = pick([0.3, 0.5, 2.5, 7, 12.5, 33.333, 100, 0.05]);
      else if (k === "height") out[k] = pick(["H95", 70.5, 42]);
      else if (k === "holderTexts") out[k] = [["0,0,back", text()], ["1,0,left", "x"]];
      else if (k === "labelEdge" || k === "labelTextFacing") out[k] = pick(["front", "left", "right"]);
      else if (k === "labelStyle") out[k] = "slot";
      else out[k] = text() || "1,1";
    }
    return out as unknown as typeof DEFAULT_BIN;
  };
  const p = newProject();
  p.name = text() || "P";
  p.settings = { bedX: pick([180, 256, 350.5]), bedY: pick([180, 256]) };
  for (let i = 0; i < 1 + Math.floor(rnd() * 5); i++) {
    const b = addBin(p, `bin-${i}x`, `Type ${i} ${text()}`, spec(), rnd() < 0.5 ? text() : undefined);
    if (rnd() < 0.5) tintDesign(b, pick(["blue", "#a1b2c3"]));
    if (rnd() < 0.5) b.versions.push({ n: 3, bin: { spec: spec(), name: designBin(b).name, tint: designBin(b).tint }, createdAt: "2026-11-02T10:11:12.000Z", note: "v3" });
  }
  const kinds = ["320", "330", "120"] as const;
  for (let c = 0; c < 1 + Math.floor(rnd() * 3); c++) {
    const placements = Array.from({ length: Math.floor(rnd() * 8) }, (_, j) => {
      const at = { id: `q${c}-${j}`, x: Math.floor(rnd() * 8) / 2, y: Math.floor(rnd() * 6) / 2, rot: pick([0, 90, 180, 270] as const) };
      if (rnd() < 0.5) { const b = pick(p.library); return { ...at, ref: { id: b.id, version: pick(b.versions).n } }; }
      return { ...at, bin: { spec: spec(), name: rnd() < 0.5 ? text() : "", ...(rnd() < 0.5 ? { tint: "green" } : {}) } };
    });
    p.cases.push({ id: `case-${c}`, kind: pick(kinds), placements });
  }
  for (const c of p.cases) if (c.kind !== "120" && rnd() < 0.7) c.lidSpots = [null, pick(p.cases).id];
  return p;
}

test("T142: binary link round trip over randomized projects, every spec field", async () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 60; seed++) {
    const p = randomProject(seed);
    for (const b of p.library) for (const v of b.versions) for (const [k, x] of Object.entries(v.bin.spec)) if (JSON.stringify(x) !== JSON.stringify((DEFAULT_BIN as Record<string, unknown>)[k])) seen.add(k);
    const code = await encodeShare(p);
    assert.match(code, /^[A-Za-z0-9_-]+$/);
    assert.deepEqual(meaning(await decodeShare(code)), meaning(p), `seed ${seed}`);
  }
  assert.deepEqual([...seen].sort(), Object.keys(DEFAULT_BIN).sort(), "every spec field was tried off its default");
});

test("T142: a link from before (deflated JSON) says it is too old; a cut link is broken", async () => {
  const old = { ...sample(), schemaVersion: 2 };
  const z = new Uint8Array(await new Response(new Blob([JSON.stringify(old)]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
  const code = btoa(String.fromCharCode(...z)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  await assert.rejects(decodeShare(code), (e: Error) => e.message === OLD_PROJECT);
  const good = await encodeShare(randomProject(7));
  await assert.rejects(decodeShare(good.slice(0, Math.floor(good.length / 2))), /broken or cut off/);
});

// T264 (A74): a case can have its own name. File, autosave and link keep it; a project without names is unchanged.
test("T264 case names: file and link keep them, unnamed links stay the old format", async () => {
  const p = sample();
  const before = await encodeShare(p);
  p.cases[0]!.name = "Garage ü";
  const named = await decodeShare(await encodeShare(p));
  assert.deepEqual(named.cases.map((c) => c.name), ["Garage ü", undefined]);
  assert.deepEqual(parseProject(toFileText(p)).cases.map((c) => c.name), ["Garage ü", undefined]);
  delete p.cases[0]!.name;
  assert.equal(await encodeShare(p), before, "a project with no case names gives the same link as before");
  p.cases[1]!.name = "   ";
  assert.equal(await encodeShare(p), before, "a blank name counts as none");
});

test("T264 case names: a file with a bad or empty name opens with the default label", () => {
  const p = sample() as unknown as { cases: { name?: unknown }[] };
  p.cases[0]!.name = "  Shop  ";
  p.cases[1]!.name = "";
  const back = parseProject(JSON.stringify(p));
  assert.deepEqual(back.cases.map((c) => c.name), ["Shop", undefined]);
  p.cases[0]!.name = 5;
  assert.equal(parseProject(JSON.stringify(p)).cases[0]!.name, undefined, "a name that is not text is dropped, the file still opens");
  p.cases[0]!.name = "x".repeat(200);
  assert.equal(parseProject(JSON.stringify(p)).cases[0]!.name!.length, 80);
});
