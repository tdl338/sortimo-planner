// T227 (A60): the storage of multiple projects with one saved-bin library (src/model/shelf.ts), on a fake storage.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";
import { DEFAULT_BIN, type BinSpec } from "../../src/model/bin.ts";
import { decodeShare, encodeShare } from "../../src/model/codec.ts";
import { addBin, tintDesign } from "../../src/model/library.ts";
import { designBin, migrate, newProject, type LibraryBin, type Project } from "../../src/model/project.ts";
import { toShareBytes } from "../../src/model/share-bin.ts";
import * as shelf from "../../src/model/shelf.ts";

const fixtures = JSON.parse(readFileSync(fileURLToPath(new URL("./fixtures/share-links.json", import.meta.url)), "utf8")) as Record<string, { payload: string; code: string }>;
const [OLD, RECENT] = shelf.OLD_KEYS;
const bytesOf = (code: string) => { const u8 = Buffer.from(code, "base64url"), body = u8.subarray(1); return u8[0] ? inflateRawSync(body) : Buffer.from(body); };

function fakeKV(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  const kv = {
    writes: [] as string[], room: Infinity,
    get length() { return m.size; },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem(k: string, v: string) { if (kv.writes.length >= kv.room) throw new Error("QuotaExceededError"); m.set(k, v); kv.writes.push(k); },
    removeItem: (k: string) => void m.delete(k),
  };
  return kv;
}

const spec = (o: Partial<BinSpec> = {}): BinSpec => ({ ...DEFAULT_BIN, ...o });
let day = 0;
/** A saved bin made on its own day, so the library keeps the order of the calls. */
function saved(p: Project, id: string, name: string, s = spec(), tint?: string): LibraryBin {
  const b = addBin(p, id, name, s, undefined, tint);
  b.versions[0]!.createdAt = new Date(Date.UTC(2026, 0, ++day)).toISOString();
  return b;
}
const version = (b: LibraryBin, n: number, s: BinSpec) => b.versions.push({ n, createdAt: "2026-06-01T00:00:00.000Z", bin: { ...designBin(b), spec: s } });
function project(name: string, ...bins: LibraryBin[]): Project {
  const p = newProject();
  p.name = name;
  p.library = bins;
  p.cases = [{ id: "c1", kind: "320", placements: bins.map((b, i) => ({ id: `q${i}`, ref: { id: b.id, version: 1 }, x: i, y: 0, rot: 0 })) }];
  return p;
}
const names = (bins: LibraryBin[]) => bins.map((b) => designBin(b).name);
const stored = (kv: shelf.KV) => shelf.listProjects(kv).map((s) => { assert.ok(!s.broken); return shelf.compose(kv.getItem(shelf.PROJECT_PREFIX + s.id), shelf.readBins(kv))!.project; });
const openProject = (kv: shelf.KV) => shelf.compose(kv.getItem(shelf.PROJECT_PREFIX + shelf.pickProject(kv, [kv.getItem(shelf.LAST_KEY)])!), shelf.readBins(kv))!.project;

test("who uses a saved bin, and which version of it, without the project asking", () => {
  const kv = fakeKV(), lib = newProject();
  const b = saved(lib, "b1", "Screws");
  version(b, 2, spec({ height: "H95" }));
  const one = project("One", b), two = project("Two", b);
  two.cases[0]!.placements[0]!.ref!.version = 2;
  shelf.writeProject(kv, "p-one", one);
  shelf.writeProject(kv, "p-two", two);
  assert.deepEqual(shelf.projectsUsing(kv, "b1").map((s) => s.name).sort(), ["One", "Two"]);
  assert.deepEqual(shelf.projectsUsing(kv, "b1", "p-one").map((s) => s.name), ["Two"]);
  assert.deepEqual(shelf.projectsUsing(kv, "b1", "p-one", 1), []);
  assert.deepEqual(shelf.projectsUsing(kv, "b1", "p-one", 2).map((s) => s.name), ["Two"]);
});

// ---- the first run: today's autosave and the project it replaced ----

for (const name of ["VAN", "WALL", "LINKED"]) {
  test(`first run keeps the project and its link: ${name}`, () => {
    const { payload, code } = fixtures[name]!, kv = fakeKV({ [OLD]: payload });
    assert.deepEqual(shelf.moveOld(kv), {});
    assert.equal(kv.getItem(OLD), null);
    const p = openProject(kv), was = migrate(JSON.parse(payload));
    assert.deepEqual(p.library.map((b) => b.id), was.library.map((b) => b.id), "same bins, same order");
    assert.deepEqual([p.name, p.edited, p.settings, p.cases], [was.name, was.edited, was.settings, was.cases]);
    assert.deepEqual(Buffer.from(toShareBytes(shelf.withPlacedBins(p))), bytesOf(code), "the same share link bytes as before");
  });
}

test("first run: a saved bin the project doesn't place stays in the library, not in its link (Q70)", () => {
  const kv = fakeKV({ [OLD]: fixtures["SPARE"]!.payload });
  shelf.moveOld(kv);
  assert.deepEqual(names(shelf.readBins(kv)), ["Used", "Spare"]);
  assert.deepEqual(names(shelf.withPlacedBins(openProject(kv)).library), ["Used"]);
});

test("first run: the autosave and the replaced project both come over, with every saved bin", () => {
  const kv = fakeKV({ [OLD]: fixtures["VAN"]!.payload, [RECENT]: fixtures["WALL"]!.payload, "sortimo-planner/defaults": "{}" });
  assert.deepEqual(shelf.moveOld(kv), {});
  assert.deepEqual([kv.getItem(OLD), kv.getItem(RECENT), kv.getItem("sortimo-planner/defaults")], [null, null, "{}"]);
  assert.deepEqual(stored(kv).map((p) => p.name).sort(), ["Van – left side ü", "Workshop wall"]);
  assert.deepEqual(names(shelf.readBins(kv)).sort(), ["Long label", "Nails", "Screws"]);
  assert.equal(openProject(kv).name, "Van – left side ü", "the autosave is the one that opens");
});

test("first run: an autosave in the schema before Bin (3) comes over", () => {
  const old = { schemaVersion: 3, name: "Old van", settings: { bedX: 256, bedY: 256 }, library: [{ id: "b1", name: "Wide", tint: "blue", versions: [{ n: 1, createdAt: "2026-01-01T00:00:00.000Z", spec: { footprintX: 2 } }] }], cases: [{ id: "c1", kind: "320", placements: [{ binId: "b1", version: 1, x: 0, y: 0, rot: 0 }, { spec: { footprintY: 2 }, name: "Loose", x: 2, y: 0, rot: 0 }] }] };
  const kv = fakeKV({ [OLD]: JSON.stringify(old) });
  shelf.moveOld(kv);
  const p = openProject(kv);
  assert.deepEqual([p.name, designBin(p.library[0]!).name, designBin(p.library[0]!).tint, p.library[0]!.versions[0]!.bin.spec.footprintX], ["Old van", "Wide", "blue", 2]);
  assert.equal(p.cases[0]!.placements[1]!.bin?.name, "Loose");
});

test('first run: "2x3" and "2x3 (2)" both stay, with their tints', () => {
  const p = newProject();
  saved(p, "a", "2x3", spec(), "red");
  saved(p, "b", "2x3 (2)", spec(), "green");
  const kv = fakeKV({ [OLD]: JSON.stringify(p) });
  shelf.moveOld(kv);
  assert.deepEqual(shelf.readBins(kv).map((b) => [designBin(b).name, designBin(b).tint]), [["2x3", "red"], ["2x3 (2)", "green"]]);
  assert.deepEqual(shelf.listProjects(kv), [], "saved bins only: no project");
});

test("first run: a renamed empty project is kept; an old key that can't be read stays", () => {
  const named = { ...newProject(), name: "Next job" };
  const kv = fakeKV({ [OLD]: JSON.stringify(named), [RECENT]: "{half" });
  shelf.moveOld(kv);
  assert.deepEqual(stored(kv).map((p) => p.name), ["Next job"]);
  assert.deepEqual([kv.getItem(OLD), kv.getItem(RECENT)], [null, "{half"]);
});

test("first run: two autosaves that both came from links don't mix up their bins (ids 0, 1 …)", async () => {
  const one = newProject(), two = newProject();
  const a = await decodeShare(await encodeShare(project("One", saved(one, "x", "Screws", spec({ footprintX: 2 })))));
  const b = await decodeShare(await encodeShare(project("Two", saved(two, "y", "Nails", spec({ footprintY: 2 })))));
  assert.deepEqual([a.library[0]!.id, b.library[0]!.id], ["0", "0"]);
  const kv = fakeKV({ [OLD]: JSON.stringify(a), [RECENT]: JSON.stringify(b) });
  shelf.moveOld(kv);
  assert.deepEqual(names(shelf.readBins(kv)).sort(), ["Nails", "Screws"]);
  for (const p of stored(kv)) assert.equal(designBin(p.library.find((x) => x.id === p.cases[0]!.placements[0]!.ref!.id)!).name, p.name === "One" ? "Screws" : "Nails");
});

test("an old tab that writes its autosave back overwrites nothing", () => {
  const { payload } = fixtures["VAN"]!, kv = fakeKV({ [OLD]: payload });
  shelf.moveOld(kv);
  const screws = shelf.readBins(kv).find((b) => designBin(b).name === "Screws")!;
  screws.versions[0]!.bin.spec = spec({ height: 99 }); // changed here since
  kv.setItem(shelf.BIN_PREFIX + screws.id, JSON.stringify(screws));
  kv.setItem(OLD, payload); // the old tab closes: its unchanged copy comes back
  shelf.moveOld(kv);
  assert.equal(kv.getItem(OLD), null);
  assert.equal(shelf.readBins(kv).find((b) => b.id === screws.id)!.versions[0]!.bin.spec.height, 99);
  assert.deepEqual(names(shelf.readBins(kv)).sort(), ["Nails", "Screws", "Screws (2)"]);
  assert.equal(stored(kv).length, 2, "the old tab's version is a project of its own");
  kv.setItem(OLD, payload);
  shelf.moveOld(kv);
  assert.deepEqual([stored(kv).length, shelf.readBins(kv).length], [2, 3], "the same again adds nothing");
});

test("first run with no room keeps the old keys and hands back the project; a later run finishes it", () => {
  const kv = fakeKV({ [OLD]: fixtures["VAN"]!.payload });
  kv.room = 1;
  const { failed } = shelf.moveOld(kv);
  assert.equal(failed?.name, "Van – left side ü");
  assert.notEqual(kv.getItem(OLD), null);
  kv.room = Infinity;
  assert.deepEqual(shelf.moveOld(kv), {});
  assert.equal(kv.getItem(OLD), null);
  assert.deepEqual([stored(kv).map((p) => p.name), names(shelf.readBins(kv)).sort()], [["Van – left side ü"], ["Nails", "Screws"]]);
});

// ---- saving ----

function openKV() {
  const p = newProject(), used = saved(p, "used", "Used"), spare = saved(p, "spare", "Spare");
  const full = project("Van", used);
  full.library = [used, spare];
  const kv = fakeKV();
  for (const b of full.library) kv.setItem(shelf.BIN_PREFIX + b.id, JSON.stringify(b));
  full.edited = 5;
  shelf.writeProject(kv, "p1", full);
  const c = shelf.compose(kv.getItem(shelf.PROJECT_PREFIX + "p1"), shelf.readBins(kv))!.project;
  kv.writes.length = 0;
  return { kv, p: c, base: shelf.baseline(c, true) };
}

test("nothing changed writes nothing", () => {
  const { kv, p, base } = openKV();
  assert.equal(shelf.save(kv, "p1", p, base), "same");
  assert.deepEqual(kv.writes, []);
});

test("a change to the library alone writes only the bin", () => {
  const { kv, p, base } = openKV();
  designBin(p.library[1]!).name = "Spare parts";
  assert.equal(shelf.save(kv, "p1", p, base, 100), "saved");
  designBin(p.library[0]!).name = "Used a lot"; // placed here: its key wins over the project's copy
  shelf.save(kv, "p1", p, base, 100);
  assert.deepEqual(kv.writes, ["sortimo-planner/b/spare", "sortimo-planner/b/used"]);
  assert.equal(JSON.parse(kv.getItem("sortimo-planner/p/p1")!).edited, 5);
  assert.deepEqual(names(openProject(kv).library), ["Used a lot", "Spare parts"]);
});

test("a change to the project stamps it, and stores only the bins it places", () => {
  const { kv, p, base } = openKV();
  p.name = "Van 2";
  shelf.save(kv, "p1", p, base, 100);
  const on = JSON.parse(kv.getItem("sortimo-planner/p/p1")!) as Project;
  assert.deepEqual([kv.writes, on.edited, names(on.library)], [["sortimo-planner/p/p1"], 100, ["Used"]]);
});

test("an untouched new project leaves no trace; a saved bin from it is still written", () => {
  const kv = fakeKV(), p = newProject(), base = shelf.baseline(p, false);
  assert.equal(shelf.save(kv, "p1", p, base), "same");
  saved(p, "b", "Bin");
  shelf.save(kv, "p1", p, base);
  assert.deepEqual(kv.writes, ["sortimo-planner/b/b"]);
});

test("a project deleted elsewhere is not written back; a deleted bin stays deleted unless placed here", () => {
  const { kv, p, base } = openKV();
  kv.removeItem("sortimo-planner/b/spare");
  designBin(p.library[1]!).name = "Too late";
  kv.removeItem("sortimo-planner/b/used");
  designBin(p.library[0]!).name = "Still placed";
  kv.removeItem("sortimo-planner/p/p1");
  p.name = "Renamed";
  assert.equal(shelf.save(kv, "p1", p, base), "gone");
  assert.deepEqual(kv.writes, ["sortimo-planner/b/used"]);
});

test("a saved bin another stored project places can't be deleted", () => {
  const { kv } = openKV();
  assert.equal(shelf.deleteBin(kv, "used"), false);
  assert.equal(shelf.deleteBin(kv, "spare"), true);
  assert.deepEqual(names(shelf.readBins(kv)), ["Used"]);
});

test("a placed bin whose key is gone, or is unreadable, comes back from the project's copy", () => {
  const { kv } = openKV();
  for (const gone of [() => kv.removeItem("sortimo-planner/b/used"), () => kv.setItem("sortimo-planner/b/used", "?")]) {
    gone();
    const c = shelf.compose(kv.getItem("sortimo-planner/p/p1"), shelf.readBins(kv))!;
    assert.deepEqual([c.restored, names(c.project.library)], [["used"], ["Used", "Spare"]]);
  }
});

test("a bin key that can't be read is never written over: not by a save, a restore or an import", () => {
  const { kv, p, base } = openKV();
  kv.setItem("sortimo-planner/b/used", "?");
  kv.writes.length = 0;
  designBin(p.library[0]!).name = "Renamed";
  assert.equal(shelf.save(kv, "p1", p, base), "same");
  shelf.restoreBins(kv, p, ["used"]);
  const file = project("P", saved(newProject(), "used", "Another", spec({ footprintY: 4 })));
  const r = shelf.importProject(kv, file, "file");
  assert.notEqual(r.project.library.find((b) => designBin(b).name === "Another")!.id, "used");
  assert.equal(kv.getItem("sortimo-planner/b/used"), "?");
});

test("a bin missing its key is written back; renaming a listed project stamps it", () => {
  const { kv, p } = openKV();
  kv.removeItem("sortimo-planner/b/used");
  shelf.restoreBins(kv, p, ["used"]);
  assert.deepEqual(names(shelf.readBins(kv)), ["Used", "Spare"]);
  assert.equal(shelf.renameProject(kv, "p1", "Van 2", 42), true);
  assert.equal(shelf.renameProject(kv, "p1", "Van 2", 43), false, "the same name changes nothing");
  assert.equal(shelf.renameProject(kv, "gone", "Any"), false);
  assert.deepEqual([openProject(kv).name, openProject(kv).edited, names(openProject(kv).library)], ["Van 2", 42, ["Used", "Spare"]]);
});

test("the list is newest first, with an unreadable key last and left as it is", () => {
  const { kv } = openKV();
  shelf.writeProject(kv, "p2", { ...newProject(), name: "Newer", edited: 9 });
  kv.setItem("sortimo-planner/p/bad", "{half");
  assert.deepEqual(shelf.listProjects(kv).map((s) => (s.broken ? [s.id] : [s.id, s.name, s.cases])), [["p2", "Newer", 0], ["p1", "Van", 1], ["bad"]]);
  assert.equal(shelf.pickProject(kv, ["bad", "p1"]), "p1");
  assert.equal(shelf.pickProject(kv, ["gone"]), "p2");
  assert.equal(kv.getItem("sortimo-planner/p/bad"), "{half");
  assert.equal(shelf.freeName("Untitled", ["Untitled", "Untitled 2"]), "Untitled 3");
});

// ---- files and links ----

/** A library with "Screws" (v1, v2; red) as its only bin. */
function mine() {
  const p = newProject(), b = saved(p, "screws", "Screws", spec({ footprintX: 2 }), "red");
  version(b, 2, spec({ footprintX: 3 }));
  return p.library;
}

test("a file with the same bin id adds its newer version, under your name and tint", () => {
  const theirs = structuredClone(mine());
  tintDesign(theirs[0]!, "green");
  version(theirs[0]!, 3, spec({ footprintX: 4 }));
  designBin(theirs[0]!).name = "Theirs";
  const m = shelf.mergeImport(mine(), project("P", theirs[0]!), "file");
  assert.deepEqual([m.added, m.renamed.length, m.changed.length], [0, 0, 1]);
  assert.deepEqual(m.project.library[0]!.versions.map((v) => [v.n, v.bin.name, v.bin.tint, v.bin.spec.footprintX]), [[1, "Screws", "red", 2], [2, "Screws", "red", 3], [3, "Screws", "red", 4]]);
});

test("a version missing in the middle leaves the latest the latest", () => {
  const lib = mine();
  version(lib[0]!, 3, spec({ footprintX: 4 }));
  const theirs = structuredClone(lib);
  lib[0]!.versions.splice(1, 1); // here: v1 and v3
  const m = shelf.mergeImport(lib, project("P", theirs[0]!), "file");
  assert.deepEqual(m.project.library[0]!.versions.map((v) => v.n), [1, 2, 3]);
});

test('a changed version 1 comes in as "Screws (2)" and the project uses it; opening it again adds nothing', () => {
  const kv = fakeKV();
  for (const b of mine()) kv.setItem(shelf.BIN_PREFIX + b.id, JSON.stringify(b));
  const theirs = mine();
  theirs[0]!.versions[0]!.bin.spec = spec({ footprintY: 5 });
  const file = project("P", theirs[0]!);
  const r = shelf.importProject(kv, structuredClone(file), "file", { now: 7 });
  assert.deepEqual([r.added, r.renamed, r.existing], [1, [{ from: "Screws", to: "Screws (2)" }], false]);
  const p = stored(kv)[0]!;
  assert.equal(designBin(p.library.find((b) => b.id === p.cases[0]!.placements[0]!.ref!.id)!).name, "Screws (2)");
  const again = shelf.importProject(kv, structuredClone(file), "file");
  assert.deepEqual([again.added, again.existing, again.id, shelf.readBins(kv).length], [0, true, r.id, 2]);
});

test("a link matches by name, not by id: the same link twice is one project; renaming the bin makes it two", async () => {
  const src = newProject(), theirs = saved(src, "z", "Nails", spec({ footprintY: 2 }));
  const code = await encodeShare(project("Van", theirs)), kv = fakeKV();
  const first = shelf.importProject(kv, await decodeShare(code), "link", { now: 7 });
  assert.deepEqual([first.added, first.existing, stored(kv)[0]!.edited], [1, false, 7]);
  const second = shelf.importProject(kv, await decodeShare(code), "link");
  assert.deepEqual([second.added, second.existing, second.id], [0, true, first.id]);
  const b = shelf.readBins(kv)[0]!;
  assert.doesNotMatch(b.id, /^\d+$/, "a link's 0, 1, 2 are never kept as ids");
  designBin(b).name = "Panel pins";
  kv.setItem(shelf.BIN_PREFIX + b.id, JSON.stringify(b));
  const third = shelf.importProject(kv, await decodeShare(code), "link");
  assert.deepEqual([third.added, third.existing, names(shelf.readBins(kv)).sort()], [1, false, ["Nails", "Panel pins"]]);
});

test('a link with a newer version of your bin adds "Name (2)"', async () => {
  const theirs = mine();
  version(theirs[0]!, 3, spec({ footprintX: 4 }));
  const m = shelf.mergeImport(mine(), await decodeShare(await encodeShare(project("P", theirs[0]!))), "link");
  assert.deepEqual([m.added, m.renamed], [1, [{ from: "Screws", to: "Screws (2)" }]]);
});

test("each saved bin takes at most one incoming bin; an edited copy of a project is added beside it", () => {
  const kv = fakeKV(), lib = newProject();
  kv.setItem(shelf.BIN_PREFIX + "a", JSON.stringify(saved(lib, "a", "2x3")));
  const src = newProject();
  const file = project("Two", saved(src, "1a", "2x3"), saved(src, "1b", "2x3 (2)"));
  const r = shelf.importProject(kv, structuredClone(file), "file");
  assert.deepEqual([r.added, r.renamed, names(shelf.readBins(kv))], [1, [], ["2x3", "2x3 (2)"]]);
  file.cases[0]!.placements[0]!.x = 3;
  assert.equal(shelf.importProject(kv, file, "file").existing, false);
  assert.deepEqual(shelf.listProjects(kv).map((s) => !s.broken && s.name), ["Two", "Two"]);
});

test("a file holding only saved bins adds them", () => {
  const kv = fakeKV(), src = newProject();
  saved(src, "lonely", "Lonely");
  const r = shelf.importProject(kv, src, "file", { keep: false });
  assert.deepEqual([r.id, r.added, names(shelf.readBins(kv))], [null, 1, ["Lonely"]]);
});
