// T227 (A60): the open project over storage (src/model/store.ts): switching, saving only what changed, two tabs on one
// fake storage, imports and deletes. The storage rules themselves are in shelf.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DEFAULT_BIN, type BinSpec } from "../../src/model/bin.ts";
import { addBin, addVersion } from "../../src/model/library.ts";
import { designBin, newProject, type LibraryBin, type Project } from "../../src/model/project.ts";
import * as shelf from "../../src/model/shelf.ts";
import { OPEN_KEY, Store } from "../../src/model/store.ts";

const fixtures = JSON.parse(readFileSync(fileURLToPath(new URL("./fixtures/share-links.json", import.meta.url)), "utf8")) as Record<string, { payload: string }>;

/** One localStorage for both tabs; `log` holds the keys whose value changed (what fires `storage` elsewhere). */
function fakeKV(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  const kv = {
    log: [] as string[], full: false,
    get length() { return m.size; },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem(k: string, v: string) {
      if (kv.full) throw new Error("QuotaExceededError");
      if (m.get(k) !== v) kv.log.push(k);
      m.set(k, v);
    },
    removeItem: (k: string) => { if (m.delete(k)) kv.log.push(k); },
  };
  return kv;
}
function fakeSession() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
}
type KV = ReturnType<typeof fakeKV>;
/** Runs `change`, then hands the other tab its storage events. */
function then(kv: KV, other: Store, change: () => void) {
  const from = kv.log.length;
  change();
  for (const key of kv.log.slice(from)) other.external(key);
}
const tab = (kv: KV, session = fakeSession()) => new Store(kv, session);
const stored = (kv: KV, id: string) => shelf.compose(kv.getItem(shelf.PROJECT_PREFIX + id), shelf.readBins(kv))!.project;
const bins = (kv: KV) => shelf.readBins(kv).map((b) => designBin(b).name);
const spec = (o: Partial<BinSpec> = {}): BinSpec => ({ ...DEFAULT_BIN, ...o });

/** A saved bin placed in a new case of the open project. */
function placeSaved(p: Project, binId: string, name: string, s = spec()): LibraryBin {
  const b = p.library.find((x) => x.id === binId) ?? addBin(p, binId, name, s);
  p.cases.push({ id: `case-${p.cases.length}`, kind: "320", placements: [{ id: `q-${binId}-${p.cases.length}`, ref: { id: binId, version: 1 }, x: 0, y: 0, rot: 0 }] });
  return b;
}
/** A tab whose project "Van" is stored, with the saved bin "Screws" placed. */
function vanTab(kv: KV, session = fakeSession()) {
  const s = tab(kv, session);
  s.update((p) => { p.name = "Van"; placeSaved(p, "screws", "Screws"); });
  s.flush();
  return s;
}

test("an edit just before a switch is there on the way back", () => {
  const kv = fakeKV(), s = vanTab(kv), van = s.id;
  s.start();
  s.update((p) => { p.name = "Wall"; });
  s.flush();
  const wall = s.id;
  assert.equal(s.open(van), true);
  s.update((p) => { p.cases[0]!.placements[0]!.x = 2; }); // not written yet (300 ms)
  s.open(wall);
  assert.equal(stored(kv, van).cases[0]!.placements[0]!.x, 2);
  assert.equal(s.project.name, "Wall");
});

test("an idle tab writes nothing, also after another tab's changes", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv);
  assert.equal(b.id, a.id, "the last project opens in a new tab");
  const n = kv.log.length;
  b.flush();
  assert.equal(kv.log.length, n);
  then(kv, b, () => { a.update((p) => { p.name = "Service van"; designBin(p.library[0]!).name = "Wood screws"; }); a.flush(); });
  assert.deepEqual([b.project.name, designBin(b.project.library[0]!).name], ["Service van", "Wood screws"]);
  const m = kv.log.length;
  b.flush();
  assert.equal(kv.log.length, m, "what it took over is not written back");
});

test("a rename in one tab survives the other tab editing or closing", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv);
  then(kv, b, () => { a.update((p) => { p.name = "Renamed"; }); a.flush(); });
  b.flush(); // the other tab closes
  assert.equal(stored(kv, a.id).name, "Renamed");
  b.update((p) => { p.cases[0]!.placements[0]!.y = 1; });
  b.flush();
  assert.deepEqual([stored(kv, a.id).name, stored(kv, a.id).cases[0]!.placements[0]!.y], ["Renamed", 1]);
});

test("both change within 300 ms: the last write wins, per project and per bin", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv);
  b.update((p) => { p.name = "Mine"; designBin(p.library[0]!).name = "My screws"; }); // not written yet
  then(kv, b, () => { a.update((p) => { p.name = "Theirs"; designBin(p.library[0]!).name = "Their screws"; }); a.flush(); });
  assert.deepEqual([b.project.name, designBin(b.project.library[0]!).name], ["Mine", "My screws"]);
  b.flush();
  assert.deepEqual([stored(kv, a.id).name, bins(kv)], ["Mine", ["My screws"]]);
});

test("two tabs, two projects: both are kept; a saved bin from one shows in the other", () => {
  const kv = fakeKV(), a = vanTab(kv), sessionB = fakeSession(), b = tab(kv, sessionB);
  then(kv, a, () => b.start());
  then(kv, a, () => { b.update((p) => { p.name = "Wall"; placeSaved(p, "nails", "Nails"); }); b.flush(); });
  then(kv, b, () => { a.update((p) => { p.name = "Service van"; }); a.flush(); });
  assert.deepEqual([stored(kv, a.id).name, stored(kv, b.id).name], ["Service van", "Wall"]);
  assert.deepEqual(a.project.library.map((x) => x.id).sort(), ["nails", "screws"]); // made in one millisecond, ids decide
  assert.equal(a.deleteBin("nails"), false, "placed in the other tab's project");
  assert.deepEqual(a.otherUses("nails").map((p) => !p.broken && p.name), ["Wall"]);
});

test("a deleted project stays deleted: flush, reload, and the other tab that had it open", () => {
  const kv = fakeKV(), sessionA = fakeSession(), a = vanTab(kv, sessionA), b = tab(kv), van = a.id;
  const gone: string[] = [];
  b.onGone((name) => gone.push(name));
  a.update((p) => { designBin(p.library[0]!).name = "Kept"; }); // pending when it is deleted
  then(kv, b, () => assert.equal(a.remove(van), "new"));
  a.flush();
  assert.equal(kv.getItem(shelf.PROJECT_PREFIX + van), null);
  assert.deepEqual([a.project.name, bins(kv), gone], ["Untitled", ["Kept"], ["Van"]]);
  assert.notEqual(b.id, van);
  b.update((p) => { p.name = "Next"; });
  b.flush();
  assert.equal(kv.getItem(shelf.PROJECT_PREFIX + van), null);
  const again = tab(kv, sessionA);
  assert.equal(again.project.name, "Next");
});

test("a change in a tab that missed the deletion is not written back", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv), van = a.id;
  const gone: string[] = [];
  b.onGone((name) => gone.push(name));
  a.remove(van);
  b.update((p) => { p.name = "Too late"; });
  b.flush();
  assert.deepEqual([kv.getItem(shelf.PROJECT_PREFIX + van), gone], [null, ["Too late"]]);
});

test("a saved bin deleted elsewhere just as this tab placed it comes back", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv);
  then(kv, b, () => { a.update((p) => { addBin(p, "spare", "Spare", spec()); }); a.flush(); });
  b.update((p) => { placeSaved(p, "spare", "Spare"); });
  then(kv, b, () => assert.equal(a.deleteBin("spare"), true));
  assert.deepEqual(bins(kv), ["Screws", "Spare"]);
  b.flush();
  assert.deepEqual(stored(kv, b.id).library.map((x) => x.id), ["screws", "spare"]);
});

test("a version this project places stays when the other tab takes it away again (its Undo)", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv), placed = () => a.project.cases[0]!.placements[0]!;
  then(kv, a, () => { b.start(); b.update((p) => { p.name = "Wall"; }); b.flush(); });
  then(kv, a, () => { b.update((p) => { addVersion(p, "screws", spec({ footprintX: 3 })); }); b.flush(); });
  then(kv, b, () => { a.update(() => { placed().ref!.version = 2; }); a.flush(); });
  then(kv, a, () => { b.update((p) => { p.library[0]!.versions.pop(); p.library[0]!.versions[0]!.bin.name = "Bolts"; }); b.flush(); });
  b.external(shelf.BIN_PREFIX + "screws"); // what this tab wrote back
  const numbers = (x: LibraryBin) => x.versions.map((v) => [v.n, v.bin.name]);
  for (const library of [a.project.library, b.project.library, shelf.readBins(kv)]) assert.deepEqual(numbers(library[0]!), [[1, "Bolts"], [2, "Bolts"]]);
  a.update(() => { placed().x = 2; });
  a.flush();
  assert.equal(stored(kv, a.id).cases[0]!.placements[0]!.x, 2);
});

test("the same project saved elsewhere with nothing new doesn't tell the views; another project's save does", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv);
  let told = 0;
  b.subscribe(() => told++);
  b.external(shelf.PROJECT_PREFIX + b.id);
  assert.equal(told, 0);
  then(kv, b, () => { a.start(); a.update((p) => { p.name = "Wall"; }); a.flush(); });
  assert.equal(told > 0, true);
});

test("an unplaced bin deleted in one tab goes in the other", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv), pruned: boolean[] = [];
  b.onPrune((reloaded) => pruned.push(reloaded));
  then(kv, b, () => { a.update((p) => { addBin(p, "spare", "Spare", spec()); }); a.flush(); });
  then(kv, b, () => a.deleteBin("spare"));
  assert.deepEqual([b.project.library.map((x) => x.id), pruned], [["screws"], [false, false]]);
  b.flush();
  assert.deepEqual(bins(kv), ["Screws"]);
});

test("storage cleared in another tab: nothing is written back", () => {
  const kv = fakeKV(), a = vanTab(kv), b = tab(kv), van = a.id;
  for (let i = kv.length - 1; i >= 0; i--) kv.removeItem(kv.key(i)!);
  b.external(null);
  b.flush();
  assert.deepEqual([kv.getItem(shelf.PROJECT_PREFIX + van), bins(kv), b.project.name], [null, [], "Untitled"]);
});

test("a new project: untouched it leaves no trace, a reload keeps it; stored from its first change", () => {
  const kv = fakeKV(), session = fakeSession(), s = vanTab(kv, session);
  s.update((p) => { p.settings = { bedX: 300, bedY: 200 }; });
  s.start();
  s.flush();
  assert.deepEqual([s.project.name, s.projects().length, s.project.settings], ["Untitled", 1, { bedX: 300, bedY: 200 }]);
  const again = tab(kv, session); // the tab reloads
  assert.deepEqual([again.project.name, again.project.cases.length, again.project.settings.bedX], ["Untitled", 0, 300]);
  again.update((p) => { p.name = "Wall"; });
  again.flush();
  assert.equal(tab(kv, session).project.name, "Wall");
});

test('a first visit does not mark the tab "new": what appears later opens on reload', () => {
  const kv = fakeKV(), session = fakeSession(), s = tab(kv, session);
  s.flush();
  assert.deepEqual([session.getItem(OPEN_KEY), kv.log], [null, []]);
  vanTab(kv);
  assert.equal(tab(kv, session).project.name, "Van");
});

test("the old autosave moves over on the first load and opens", () => {
  const kv = fakeKV({ [shelf.OLD_KEYS[0]]: fixtures["VAN"]!.payload }), session = fakeSession(), s = tab(kv, session);
  assert.equal(s.project.name, "Van – left side ü");
  assert.equal(session.getItem(OPEN_KEY), s.id);
  assert.deepEqual([kv.getItem(shelf.OLD_KEYS[0]), bins(kv).sort()], [null, ["Nails", "Screws"]]);
  const n = kv.log.length;
  s.flush();
  tab(kv, session).flush();
  assert.equal(kv.log.length, n, "opening is not a change");
});

test("duplicate: a stored copy with the same saved bins; rename a row without opening it", () => {
  const kv = fakeKV(), s = vanTab(kv), van = s.id;
  assert.equal(s.duplicate(van), true);
  assert.deepEqual([s.project.name, s.project.cases[0]!.placements[0]!.ref!.id, s.projects().length], ["Van copy", "screws", 2]);
  s.rename(van, "First van");
  assert.deepEqual([stored(kv, van).name, s.project.name], ["First van", "Van copy"]);
  s.duplicate(s.id);
  s.open(van);
  assert.deepEqual(s.projects().map((p) => !p.broken && p.name).sort(), ["First van", "Van copy", "Van copy copy"]);
});

test("a link or file is stored at once, opens when asked, and is not added twice", () => {
  const kv = fakeKV(), s = vanTab(kv), van = s.id;
  const file = newProject();
  file.name = "Kitchen";
  placeSaved(file, "k1", "Spoons", spec({ footprintX: 2 }));
  const r = s.importProject(structuredClone(file), "file");
  assert.deepEqual([r.name, r.added, r.existing, s.id, s.projects().length], ["Kitchen", 1, false, van, 2]);
  assert.deepEqual(s.project.library.map((b) => b.id).sort(), ["k1", "screws"], "its bins are listed at once");
  r.open();
  assert.equal(s.project.name, "Kitchen");
  const again = s.importProject(structuredClone(file), "file");
  assert.deepEqual([again.added, again.existing, s.projects().length], [0, true, 2]);
});

test("with no room an import opens unsaved and says so; the next write that works clears it", () => {
  const kv = fakeKV(), s = vanTab(kv), said: boolean[] = [];
  s.onFail((f) => said.push(f));
  const file = newProject();
  file.name = "Kitchen";
  placeSaved(file, "k1", "Spoons", spec({ footprintX: 2 }));
  kv.full = true;
  const r = s.importProject(file, "file");
  r.open();
  assert.deepEqual([s.project.name, s.failed, s.flush()], ["Kitchen", true, false]);
  kv.full = false;
  assert.equal(s.flush(), true);
  assert.deepEqual([s.failed, said, bins(kv).sort()], [false, [true, false], ["Screws", "Spoons"]]);
  assert.equal(stored(kv, s.id).name, "Kitchen");
});
