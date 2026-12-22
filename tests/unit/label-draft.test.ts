import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN } from "../../src/model/bin.ts";
import { applyDraft, edgeFit, holderFit, placeName, shortReason, verdict, type Draft } from "../../src/model/label-draft.ts";
import { recordedAnswers as A } from "./answers.ts";

const bin = (o: object = {}) => ({ ...DEFAULT_BIN, ...o });
const half = bin({ footprintX: 0.5, footprintY: 1, height: "H63" });

test("A62: edge styles fit by the generator's PLAN; a half-wide bin refuses slots on the narrow sides with a short reason", () => {
  assert.deepEqual(edgeFit(bin(), "slot", "back", A), { ok: true, reason: "" });
  assert.equal(edgeFit(half, "shelf", "back", A).ok, true);
  const slot = edgeFit(half, "slot", "back", A), vslot = edgeFit(half, "vslot", "front", A);
  assert.equal(slot.ok, false);
  assert.match(slot.reason, /^Too short for a card: \d+ mm, needs 20$/);
  assert.equal(vslot.ok, false);
  assert.equal(edgeFit(half, "slot", "left", A).ok, true);
});

test("A62: holder fit on a one-compartment bin: no divider place, outer walls fit, the label wall gives its reason", () => {
  const one = bin({ height: 45, label: true, labelEdge: "back", labelStyle: "shelf" });
  assert.equal(holderFit(one, { i: 0, j: 0, f: "left" }, null, A).ok, true);
  const back = holderFit(one, { i: 0, j: 0, f: "back" }, null, A);
  assert.equal(back.ok, false);
  assert.equal(back.reason, "The label shelf is on this wall");
});

test("T230 (Q80): a wall holder hangs from the wall top, so a low Divider height does not block it", () => {
  const two = bin({ height: 45, footprintX: 2, zonesX: "1,1", dividerHeight: 20, label: false });
  assert.equal(holderFit(two, { i: 0, j: 0, f: "left" }, null, A).ok, true);
  const low = bin({ height: 12, footprintX: 1, label: false }); // the bin itself is too low for a card on its wall
  const r = holderFit(low, { i: 0, j: 0, f: "left" }, null, A);
  assert.equal(r.ok, false);
  assert.match(r.reason, /^Bin too low for a 8 mm card: needs a [\d.]+ mm body$/);
});

test("A62: editing a holder takes its own entry out first: front to left in a corner is offered", () => {
  const s = bin({ height: 45, zonesY: "2,1", footprintX: 1, footprintY: 1, label: false, dividerLabels: "0,0,front" });
  // added next to the front holder, the left face loses its corner room; moved from it (editing), it fits
  assert.equal(holderFit(s, { i: 0, j: 0, f: "left" }, null, A).ok, false);
  assert.match(holderFit(s, { i: 0, j: 0, f: "left" }, null, A).reason, /^The handle holder takes this corner/);
  assert.equal(holderFit(s, { i: 0, j: 0, f: "left" }, { entry: "0,0,front" }, A).ok, true);
  assert.equal(holderFit(s, { i: 0, j: 0, f: "front" }, { entry: "0,0,front" }, A).ok, true);
});

test("A62: applyDraft replaces a holder in place and moves its text; an edge draft turns the label on", () => {
  const s = bin({ height: 45, zonesX: "1,1", footprintX: 2, label: false, dividerLabels: "0,0,right; 0,0,back", holderTexts: [["0,0,right", "Nuts"]] as [string, string][] });
  const d: Draft = { kind: "divider", at: { i: 1, j: 0, f: "left" }, text: "Nuts" };
  const next = applyDraft(s, d, { entry: "0,0,right" });
  assert.equal(next.dividerLabels, "1,0,left; 0,0,back");
  assert.deepEqual(next.holderTexts, [["1,0,left", "Nuts"]]);
  const edge = applyDraft(bin({ label: false }), { kind: "vslot", side: "left", text: "Bolts" });
  assert.equal(edge.label, true); assert.equal(edge.labelStyle, "vslot"); assert.equal(edge.labelEdge, "left"); assert.equal(edge.labelText, "Bolts");
});

test("A62: the corner rule shows before Add: a front holder stops a left one fitting; moving the edge label says it moves", () => {
  const s = bin({ height: 45, zonesY: "2,1", footprintX: 1, footprintY: 1, label: false, dividerLabels: "0,0,left" });
  const v = verdict(s, { kind: "wall", at: { i: 0, j: 0, f: "front" }, text: "" }, null, A);
  assert.equal(v.ok, true);
  assert.equal(v.breaks.length, 1);
  assert.match(v.notes.join(" "), /^This stops 1 holder fitting: .*left wall/);
  const moved = verdict(bin(), { kind: "shelf", side: "left", text: "" }, null, A);
  assert.match(moved.notes[0]!, /^This bin has one edge label\. This moves it from the hinge side to the left side\.$/);
});

test("A62: place names read as words and never show [col, row]", () => {
  const s = bin({ footprintX: 3, zonesX: "1,1,1", zonesY: "1,1" });
  assert.equal(placeName(s, { i: 0, j: 1, f: "right" }), "Left column, hinge row · right divider");
  assert.equal(placeName(bin(), { i: 0, j: 0, f: "back" }), "Hinge wall");
  assert.equal(shortReason("compartment [0, 1] left side has 8.5 mm clear; the shortest card (20 mm) needs 23 mm"), "Too narrow: 8.5 mm clear, needs 23");
  assert.equal(shortReason("compartment [0, 0] left side has 22.7 mm clear (22.7 mm left for the front holder in the same corner); the shortest card (20 mm) needs 23 mm").startsWith("The handle holder takes this corner"), true);
  assert.doesNotMatch(shortReason("compartment [1, 2] odd"), /\[/);
});

test("A62 Q78: Edit may change the type: a holder becomes the edge label, and the edge label becomes a holder", () => {
  const withHolder = bin({ height: 45, label: false, dividerLabels: "0,0,left", holderTexts: [["0,0,left", "Own"]] });
  const toEdge = applyDraft(withHolder, { kind: "slot", side: "right", text: "Edge", fields: {} }, { entry: "0,0,left" });
  assert.equal(toEdge.dividerLabels, "");
  assert.deepEqual(toEdge.holderTexts, []);
  assert.equal(toEdge.label, true);
  assert.equal(toEdge.labelStyle, "slot");
  assert.equal(toEdge.labelEdge, "right");
  const withEdge = bin({ height: 45, label: true, labelEdge: "back", labelStyle: "shelf", labelText: "Keep" });
  const toHolder = applyDraft(withEdge, { kind: "wall", at: { i: 0, j: 0, f: "back" }, text: "Card", fields: {} }, { edge: true });
  assert.equal(toHolder.label, false);
  assert.equal(toHolder.labelText, "Keep");
  assert.equal(toHolder.dividerLabels, "0,0,back");
  // the wall the label gave up is free for the holder
  assert.equal(holderFit(withEdge, { i: 0, j: 0, f: "back" }, null, A).ok, false);
  assert.equal(holderFit(withEdge, { i: 0, j: 0, f: "back" }, { edge: true }, A).ok, true);
});
