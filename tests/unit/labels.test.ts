// T248 (A65): the labels list. Verdicts are the generator's recorded answers (tests/unit/answers.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { answerOf, recordedAnswers as ans } from "./answers.ts";
import { DEFAULT_BIN, checkBin, minHeightMm, toDefines, withDefaults, type BinSpec } from "../../src/model/bin.ts";
import { edgeViews, labelEntry, labelRows, labelsString, listLabels, probeOf } from "../../src/model/labels.ts";
import { applyLabel, labelVerdict, removeLabel } from "../../src/model/label-draft.ts";
import { cardsFromPlan, planIssues, type LabelEntry, type Plan } from "../../src/model/plan.ts";
import { migrate, newProject, type Project } from "../../src/model/project.ts";
import { decodeShare, encodeShare, parseProject, toFileText } from "../../src/model/codec.ts";
import { toShareBytes } from "../../src/model/share-bin.ts";
import { placedSpec } from "../../src/model/layout.ts";
import { flipInside } from "../../src/model/resize.ts";
import { renumberHolders } from "../../src/model/dividers.ts";

const spec = (o: Partial<BinSpec> = {}) => withDefaults({ height: 63, footprintX: 2, footprintY: 2, zonesX: "1,1", ...o });
const plan = (s: BinSpec): Plan => { const a = answerOf(s); assert.ok(a.plan, a.error); return a.plan; };
const L: LabelEntry[] = [
  { face: "back", kind: "shelf", text: 'Nuts, 1/2"' },
  { face: "front", kind: "vslot", text: "Bolts" },
  { col: 0, row: 0, face: "right", kind: "slot", text: "Pins" },
  { col: 1, row: 0, face: "left", kind: "cullenect" },
];

test("entries: one normal form; broken ones are not entries; a missing compartment still is", () => {
  assert.deepEqual(labelEntry({ text: "a;b\nc", kind: "shelf", face: "back" }), { face: "back", kind: "shelf", text: "a b c" });
  assert.deepEqual(labelEntry({ col: 7, row: 7, face: "left", kind: "slot", text: "  " }), { col: 7, row: 7, face: "left", kind: "slot" });
  for (const bad of [null, "back,shelf", { face: "top", kind: "shelf" }, { face: "back", kind: "box" }, { face: "back", kind: "shelf", col: 0 }, { face: "back", kind: "shelf", col: -1, row: 0 }])
    assert.equal(labelEntry(bad), undefined);
});

test("defines: a list sends `labels` with neutral old fields; an empty list is label off; absent is unchanged", () => {
  assert.equal(labelsString(L), 'back,shelf,Nuts, 1/2"; front,vslot; 0,0,right,slot; 1,0,left,cullenect');
  const stale = { labelText: "old", labelEdge: "left", labelStyle: "vslot", dividerLabels: "0,0,back" } as const;
  assert.deepEqual(toDefines(spec({ ...stale, labels: L })), toDefines(spec({ labels: L })));
  const none = toDefines(spec({ ...stale, labelTextFacing: "left", labels: [] })).join(" ");
  assert.match(none, /label=false /);
  assert.doesNotMatch(none, /labels=|divider_labels|label_style/);
  assert.doesNotMatch(toDefines(spec(stale)).join(" "), / labels=/);
  assert.doesNotMatch(toDefines(spec({ cullenectWidth: 78 })).join(" "), /cullenect_width/);
});

test("list bin: rows in entry order, cards from slot and vertical slot only, minimum height as the generator's", () => {
  const s = spec({ labels: L }), p = plan(s);
  assert.equal(p.labelsOn, true);
  assert.deepEqual(p.labels.map((r) => r.ok), [true, true, true, true], p.labels.map((r) => r.reason).join("|"));
  assert.deepEqual(cardsFromPlan(s, p).map((c) => [c.text, c.source]), [["Bolts", "slot"], ["Pins", "holder"]]);
  for (const kind of ["shelf", "slot", "vslot", "cullenect"] as const)
    for (const stackingLip of [false, true]) {
      const k = spec({ height: 15, stackingLip, labels: [{ face: "back", kind }] });
      assert.ok(Math.abs(minHeightMm(k) - plan(k).minTotalHeight) < 1e-3, `${kind} lip ${stackingLip}: ${minHeightMm(k)} vs ${plan(k).minTotalHeight}`);
    }
  assert.equal(edgeViews(s).length, 2);
});

test("a refused row is a blocking issue with the generator's reason; an empty list has no labels", () => {
  const s = spec({ labels: [{ face: "back", kind: "shelf" }, { face: "back", kind: "slot" }] });
  const issues = planIssues(s, plan(s)).filter((i) => i.code === "label-refused");
  assert.equal(issues.length, 1);
  assert.match(issues[0]!.message, /hinge side.*already has a label/);
  const e = spec({ labels: [] });
  assert.equal(plan(e).labels.length, 0);
  assert.deepEqual(cardsFromPlan(e, plan(e)), []);
});

test("conversion: from labels_map, with the planner's texts; a slot that fell back becomes a shelf", () => {
  const s = spec({ labelStyle: "slot", labelText: "Screws", dividerLabels: "0,0,right; 1,0,left", holderTexts: [["1,0,left", "M3"]] });
  const p = plan(s), list = listLabels(s, p)!;
  assert.deepEqual(list, [{ face: "back", kind: "slot", text: "Screws" }, { col: 0, row: 0, face: "right", kind: "vslot" }, { col: 1, row: 0, face: "left", kind: "vslot", text: "M3" }]);
  assert.deepEqual(labelRows(s, p).map((r) => r.row?.ok), [true, true, true]);
  const converted = removeLabel(s, 9, p);
  assert.deepEqual([converted.labels, converted.dividerLabels, converted.holderTexts], [list, "", []]);
  assert.deepEqual(cardsFromPlan(converted, plan(converted)).map((c) => [c.text, c.length, c.count]).sort(), cardsFromPlan(s, p).map((c) => [c.text, c.length, c.count]).sort());
  const short = spec({ footprintX: 0.5, footprintY: 1, zonesX: "1", labelStyle: "slot", labelText: "Tiny" });
  assert.deepEqual(listLabels(short, plan(short)), [{ face: "back", kind: "shelf", text: "Tiny" }]);
});

test("draft: add, edit in place, the verdict is the draft bin's row; a whole side after a face label is refused by the generator (face_taken, the earlier entry wins)", () => {
  const s = spec({ labels: [{ col: 0, row: 0, face: "back", kind: "vslot" }] });
  const v = labelVerdict(s, { entry: { face: "back", kind: "shelf" } }, null, ans);
  assert.deepEqual([v.ok, v.code, v.breaks.length], [false, "face_taken", 0], v.reason); // T279: the earlier face label keeps the wall
  const ok = labelVerdict(s, { entry: { face: "front", kind: "shelf", text: "A" } }, null, ans);
  assert.deepEqual([ok.ok, ok.breaks], [true, []]);
  assert.deepEqual(applyLabel(s, { entry: { face: "left", kind: "shelf" }, fields: { labelHeight: 12 } }, 0).labels, [{ face: "left", kind: "shelf" }]);
  const probes = ans.labels(s)!.plan!.labelProbes;
  assert.equal(probeOf(probes, { face: "front" }, "shelf")?.ok, true);
  assert.equal(probeOf(probes, { col: 1, row: 0, face: "left" }, "slot")?.ok, true);
  assert.equal(probeOf(probes, { col: 0, row: 0, face: "back" }, "vslot"), undefined); // the place that holds it
});

test("transforms: a turned bin turns its whole-side labels; a flip moves compartments; removing a divider drops theirs", () => {
  const s = spec({ labels: L });
  assert.deepEqual(flipInside(s).labels![2], { col: 1, row: 0, face: "left", kind: "slot", text: "Pins" });
  const turned = placedSpec("120", spec({ footprintX: 1.5, labels: L }), 180);
  assert.deepEqual(turned.labels!.map((e) => e.face), ["front", "back", "right", "left"]);
  const r = renumberHolders(spec({ zonesX: "1,1,1", labels: [{ col: 2, row: 0, face: "left", kind: "shelf" }, { col: 0, row: 0, face: "right", kind: "slot" }] }), "x", { remove: 0 });
  assert.deepEqual([r.labels, r.dropped], [[{ col: 1, row: 0, face: "left", kind: "shelf" }], 1]);
});

const project = (s: BinSpec): Project => ({ ...newProject(), cases: [{ id: "a", kind: "320", name: "Box", placements: [{ id: "q", x: 0, y: 0, rot: 0, bin: { spec: s, name: "" } }] }] });

test("the text-facing check reads labelEdge only on an old bin", () => {
  const o = { labelEdge: "left", labelTextFacing: "left", footprintX: 2 } as const;
  assert.deepEqual(checkBin(spec({ ...o, labelTextFacing: "back" })).map((c) => c.code).filter((c) => c === "text-facing"), ["text-facing"]);
  assert.deepEqual(checkBin(spec({ ...o, labelTextFacing: "back", labels: L })).filter((c) => c.code === "text-facing"), []);
});

test("persistence: file and link keep the list (also []); FORMAT 5 only with a list; a broken entry is dropped", async () => {
  for (const labels of [L, []] as LabelEntry[][]) {
    const p = project(spec({ labels, cullenectWidth: 78 }));
    for (const back of [parseProject(toFileText(p)), await decodeShare(await encodeShare(p))]) {
      const got = back.cases[0]!.placements[0]!.bin!.spec;
      assert.deepEqual([got.labels, got.cullenectWidth, back.cases[0]!.name], [labels, 78, "Box"]);
    }
    assert.equal(toShareBytes(p)[0], 5);
  }
  const old = project(spec());
  assert.equal(toShareBytes(old)[0], 4);
  assert.ok(!("labels" in (await decodeShare(await encodeShare(old))).cases[0]!.placements[0]!.bin!.spec));
  const bad = migrate(JSON.parse(JSON.stringify(project({ ...spec(), labels: [L[0]!, { face: "top" } as never], cullenectWidth: "x" as never }))));
  assert.deepEqual(bad.cases[0]!.placements[0]!.bin!.spec.labels, [L[0]]);
  assert.ok(!("cullenectWidth" in bad.cases[0]!.placements[0]!.bin!.spec));
  assert.ok(!("labels" in DEFAULT_BIN));
});
