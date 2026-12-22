import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, checkBin, geometry, minHeightMm, toDefines, type BinSpec, type CheckContext } from "../../src/model/bin.ts";
import { holdersOf, issuesFrom } from "../../src/model/plan.ts";
import { answerOf } from "./answers.ts";

/** T218: what the person sees for a spec: the planner's own checks plus the generator's recorded PLAN or refusal. */
const verdict = (s: BinSpec, c: CheckContext = {}) => issuesFrom(s, c, answerOf(s))!;

const defs = (a: string[]) => Object.fromEntries(a.filter((_, i) => i % 2).map((d) => d.split(/=(.*)/s).slice(0, 2)));

test("toDefines maps presets and quotes strings", () => {
  const d = defs(toDefines({ ...DEFAULT_BIN, labelText: 'M4 "nuts"', zonesX: "1,2,1" }));
  assert.equal(d.bin_height, "0");
  assert.equal(d.custom_height, undefined);
  assert.equal(d.zone_ratios_x, '"1,2,1"');
  assert.equal(d.label_text, '"M4 \\"nuts\\""');
  assert.equal(d.label_edge, '"back"');
  assert.equal(d.magnets, "true");
});

test("toDefines custom height", () => {
  const d = defs(toDefines({ ...DEFAULT_BIN, height: 45, magnets: false }));
  assert.equal(d.bin_height, "2");
  assert.equal(d.custom_height, "45");
  assert.equal(d.magnets, "false");
});

test("floor guard mirrors sortimo_min_height", () => {
  assert.equal(minHeightMm({ label: true, labelHeight: 10 }), 20);
  assert.equal(minHeightMm({ label: false, labelHeight: 10 }), 15);
  const issues = verdict({ ...DEFAULT_BIN, height: 19 });
  assert.ok(issues.some((i) => i.code === "min-height" && i.level === "block"));
});

test("too tall per case and bed size", () => {
  const h95 = { ...DEFAULT_BIN, height: "H95" as const };
  assert.ok(checkBin(h95, { caseKind: "320" }).some((i) => i.code === "too-tall"));
  assert.ok(!checkBin(h95, { caseKind: "330" }).some((i) => i.code === "too-tall"));
  const big = { ...DEFAULT_BIN, footprintX: 6, footprintY: 4 }; // 312 x 208 mm
  assert.ok(checkBin(big, { bedX: 256, bedY: 256 }).some((i) => i.code === "bed"));
  assert.ok(!checkBin(big, { bedX: 220, bedY: 320 }).some((i) => i.code === "bed"));
});

test("footprint bounds", () => {
  assert.ok(checkBin({ ...DEFAULT_BIN, footprintX: 8.5 }).some((i) => i.code === "footprint"));
  assert.ok(checkBin({ ...DEFAULT_BIN, footprintX: 1.25 }).some((i) => i.code === "footprint"));
  assert.equal(checkBin({ ...DEFAULT_BIN, footprintX: 3.5, footprintY: 8 }).length, 0);
});

// ---- T37: scoops, stacking lip, label slot, card part, divider labels ----
import { CARD_LENGTHS, cardDefines, dividerHeightOf, zoneRatios } from "../../src/model/bin.ts";

const OLD_KEYS = ["footprintX", "footprintY", "height", "zonesX", "zonesY", "dividerHeight", "label", "labelEdge", "labelTextFacing", "labelHeight", "labelText", "textSize", "magnets"] as const;
const codes = (s: BinSpec, c?: CheckContext) => verdict(s, c).map((i) => `${i.level}/${i.code}`);
const blocks = (s: BinSpec) => verdict(s).filter((i) => i.level === "block").map((i) => i.code);

test("an old spec (13 fields) gives exactly the arguments it gave before T37", () => {
  const old = { ...DEFAULT_BIN, footprintX: 3, footprintY: 2, zonesX: "1,2,1", labelEdge: "left", magnets: false, height: 45, labelText: "Screws M4" } as Record<string, unknown>;
  const thirteen = Object.fromEntries(OLD_KEYS.map((k) => [k, old[k]]));
  // Frozen from the function as it was at 3889ca4 (before T37).
  const frozen = ["-D", "footprint_x=3", "-D", "footprint_y=2", "-D", "bin_height=2", "-D", "custom_height=45", "-D", 'zone_ratios_x="1,2,1"', "-D", 'zone_ratios_y="1"',
    "-D", "divider_height=100", "-D", "label=true", "-D", 'label_edge="left"', "-D", 'label_text_facing="auto"', "-D", "label_height=10", "-D", 'label_text="Screws M4"',
    "-D", "text_size=8", "-D", "magnets=false"];
  assert.deepEqual(toDefines(thirteen as never), frozen);
  assert.deepEqual(toDefines(old as never), frozen);
  assert.equal(toDefines(DEFAULT_BIN).length, 26); // 13 defines, none of the new ones
});

test("new defaults equal the generator's, and only differing fields are emitted", () => {
  const names = (o: object) => Object.keys(defs(toDefines({ ...DEFAULT_BIN, ...o })));
  assert.ok(!names({}).some((n) => /scoop|lip|style|card|divider_labels/.test(n)));
  assert.deepEqual(names({ scoopBack: true }).slice(13), ["scoop_back"]);
  assert.deepEqual(names({ scoopRadius: 10 }).slice(13), ["scoop_radius"]);
  assert.deepEqual(names({ stackingLip: true, lipHeight: 3 }).slice(13), ["stacking_lip", "lip_height"]);
  assert.deepEqual(names({ labelStyle: "slot", cardDepth: 7, cardThickness: 0.4 }).slice(13), ["label_style", "card_depth", "card_thickness"]);
  const d = defs(toDefines({ ...DEFAULT_BIN, labelStyle: "slot", dividerLabels: "1,0,left; 0,0,right", scoopLeft: true, lipHeight: 2.5 }));
  assert.equal(d.label_style, '"slot"');
  assert.equal(d.divider_labels, '"1,0,left; 0,0,right"');
  assert.equal(d.scoop_left, "true");
  assert.equal(d.lip_height, undefined); // 2.5 is the default
  assert.equal(d.card_depth, undefined);
});

test("cardDefines for part=card", () => {
  assert.deepEqual(cardDefines('Nuts "M4"', 20, 3.5), ["-D", 'part="card"', "-D", 'card_text="Nuts \\"M4\\""', "-D", "card_length=20", "-D", "card_text_size=3.5"]);
  const d = defs(cardDefines("A", 30, 4, { cardDepth: 7, cardThickness: 0.4 }));
  assert.equal(d.card_depth, "7");
  assert.equal(d.card_thickness, "0.4");
  assert.equal(defs(cardDefines("A", 30, 4, { cardDepth: 8 })).card_depth, undefined);
  assert.deepEqual([...CARD_LENGTHS], [30, 20]);
});

test("minimum height counts the slot drop and the lip (openscad-review.md §9.4)", () => {
  const m = (o: object) => +minHeightMm({ ...DEFAULT_BIN, ...o }).toFixed(6);
  assert.equal(m({}), 20);
  assert.equal(m({ labelStyle: "slot" }), 21.6);
  assert.equal(m({ labelStyle: "slot", stackingLip: true }), 24.1);
  assert.equal(m({ stackingLip: true }), 22.5);
  assert.equal(m({ label: false, stackingLip: true, lipHeight: 4 }), 19);
  assert.ok(codes({ ...DEFAULT_BIN, height: 21, labelStyle: "slot" }).includes("block/min-height"));
  assert.ok(!codes({ ...DEFAULT_BIN, height: 21.6, labelStyle: "slot" }).includes("block/min-height"));
});

test("defaults and every old option pass the generator checks", () => {
  assert.deepEqual(verdict(DEFAULT_BIN), []);
  assert.deepEqual(verdict({ ...DEFAULT_BIN, footprintX: 0.5, footprintY: 2.5, height: "H95", labelEdge: "left", labelTextFacing: "right" }), []);
});

test("slot style: no card on a half-cell edge, and card depth against label height", () => {
  const slot = { ...DEFAULT_BIN, labelStyle: "slot" as const };
  assert.deepEqual(blocks(slot), []);
  assert.deepEqual(blocks({ ...slot, footprintX: 0.5 }), ["slot-no-fit"]);           // back edge is 0.5 cell: max 6 mm
  assert.deepEqual(blocks({ ...slot, footprintX: 0.5, labelEdge: "left" }), []);      // the left edge is 1 cell long
  assert.deepEqual(blocks({ ...slot, footprintX: 1, footprintY: 0.5, labelEdge: "right" }), ["slot-no-fit"]);
  assert.deepEqual(blocks({ ...slot, footprintX: 0.5, label: false }), []);
  assert.deepEqual(blocks({ ...DEFAULT_BIN, footprintX: 0.5 }), []);                  // the shelf style is fine there
  assert.deepEqual(blocks({ ...slot, cardDepth: 10 }), ["card-depth"]);               // needs label_height >= 11.3
  assert.deepEqual(blocks({ ...slot, cardDepth: 10, labelHeight: 12 }), []);
  assert.deepEqual(blocks({ ...slot, cardDepth: 8.7 }), []);                          // 8.7 + 0.3 + 1 = 10 <= 10
  assert.match(verdict({ ...slot, cardDepth: 10 })[0]!.message, /11\.3 mm/);
});

test("scoops: the smallest radius at the minimum height still fits; the label edge is capped", () => {
  const all = { scoopFront: true, scoopBack: true, scoopLeft: true, scoopRight: true };
  assert.deepEqual(blocks({ ...DEFAULT_BIN, ...all, height: 20, scoopRadius: 30 }), []);
  assert.deepEqual(blocks({ ...DEFAULT_BIN, ...all, labelStyle: "slot", height: 21.6 }), []);
  assert.deepEqual(blocks({ ...DEFAULT_BIN, ...all, stackingLip: true, height: 22.5 }), []);
});

test("label text may face auto, the label edge or the side across", () => {
  assert.deepEqual(blocks({ ...DEFAULT_BIN, labelEdge: "left", labelTextFacing: "back" }), ["text-facing"]);
  assert.deepEqual(blocks({ ...DEFAULT_BIN, labelEdge: "left", labelTextFacing: "left" }), []);
  assert.deepEqual(blocks({ ...DEFAULT_BIN, labelEdge: "left", labelTextFacing: "right" }), []);
});

test("edges read as the person sees them: hinge (back), handle (front) in check messages", () => {
  const msg = checkBin({ ...DEFAULT_BIN, labelEdge: "left", labelTextFacing: "back" })[0]!.message;
  assert.equal(msg, "Label text can't face the hinge side on a left label: choose auto, left or right.");
  assert.doesNotMatch(msg, /\bback\b|\bfront\b/);
});

// Expected results below were read from the generator itself (desktop OpenSCAD, dl_debug and WARNING lines).
// T218: they now check the rules entry's PLAN, which the planner reads (its own holder port is gone).
const dl = (o: object) => { const s = { ...DEFAULT_BIN, ...o }; return holdersOf(s, answerOf(s).plan!); };
const three = { footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1" };

test("divider labels that the generator places", () => {
  const r = dl({ ...three, labelStyle: "slot", dividerLabels: "1,0,left;0,0,right;0,0,back" });
  assert.deepEqual(r.map((x) => [x.entry, x.ok, x.cardLength]), [["1,0,left", true, 30], ["0,0,right", true, 30], ["0,0,back", true, 30]]);
  assert.deepEqual(dl({ ...three, dividerLabels: "1,1,left;1,1,front" }).map((x) => x.ok), [true, true]); // two holders in one corner
  assert.deepEqual(dl({ ...three, dividerHeight: 50, scoopRight: true, scoopLeft: true, scoopRadius: 30, dividerLabels: "0,0,back;1,1,front" }).map((x) => x.cardLength), [20, 30]);
  assert.deepEqual(dl({ dividerLabels: "" }), []);
  assert.deepEqual(blocks({ ...DEFAULT_BIN, ...three, dividerLabels: "1,0,left;0,0,right" }), []);
});

test("divider labels that the generator skips become blocks with its reasons", () => {
  const why = (o: object) => dl(o).map((x) => x.reason);
  assert.deepEqual(why({ ...three, dividerHeight: 20, dividerLabels: "1,0,left" }), ["divider too low for a 8 mm card (needs a 15.9 mm divider top)"]);
  // T184: an outer wall's face takes a holder too; only an unknown face name has "no divider"
  assert.deepEqual(why({ footprintX: 3, zonesX: "1,2,1", dividerLabels: "0,0,left" }), [""]);
  assert.deepEqual(why({ footprintX: 3, zonesX: "1,2,1", dividerLabels: "0,0,top" }), ["compartment [0, 0] has no divider on its top side"]);
  assert.deepEqual(why({ footprintX: 0.5, footprintY: 2, zonesY: "1,1", dividerLabels: "0,0,back" }), ["compartment [0, 0] back side has 22 mm clear; the shortest card (20 mm) needs 23 mm"]);
  assert.deepEqual(why({ footprintX: 2, zonesX: "1,1", dividerLabels: "5,0,left" }), ["no compartment [5, 0] (2 x 1)"]);
  assert.deepEqual(why({ dividerLabels: "x; 1,2" }), ['can\'t read "x" (use col,row,face)', 'can\'t read " 1,2" (use col,row,face)']); // the generator keeps the space
  assert.deepEqual(why({ zonesY: "1,3", scoopFront: true, scoopRadius: 30, dividerHeight: 35, dividerLabels: "0,0,back" }),
    ["compartment [0, 0] back side: a finger scoop rises above the holder's bottom (z 11.3); raise the dividers or drop the scoop"]);
  assert.deepEqual(dl({ zonesY: "1,3", scoopFront: true, scoopRadius: 30, dividerHeight: 40, dividerLabels: "0,0,back" }).map((x) => x.ok), [true]);
  const b = verdict({ ...DEFAULT_BIN, footprintX: 3, zonesX: "1,2,1", dividerLabels: "0,0,back" });
  assert.deepEqual(b.map((i) => [i.level, i.code]), [["block", "divider-label"]]);
  assert.match(b[0]!.message, /Divider label "0,0,back" can't be placed: the back wall has the label shelf \(no room for a holder under it\)/);
});

test("warnings that already existed in v1.3 stay warnings (saved bins stay exportable)", () => {
  assert.deepEqual(zoneRatios("1, 2:x,0"), { values: [1, 2, 1, 1], bad: ["x", "0"] });
  assert.deepEqual(zoneRatios(" "), { values: [1], bad: [] });
  assert.deepEqual(zoneRatios("1/2,1.5"), { values: [0.5, 1.5], bad: [] });
  assert.deepEqual(codes({ ...DEFAULT_BIN, zonesX: "1,x" }), ["warn/zones"]);
  // 3 zones along Y put a divider under a 10 mm back shelf on a 1x1 bin
  assert.ok(codes({ ...DEFAULT_BIN, zonesY: "1,1,1,1,1,1" }).includes("warn/divider-under-label"));
  assert.ok(!codes({ ...DEFAULT_BIN, zonesY: "1,1" }).includes("warn/divider-under-label"));
});

test("footprint cap 6 x 8 (G-05): 8x6 and 6x8 pass, 7x7 and 8x8 blocked", () => {
  const cap = (x: number, y: number) => checkBin({ ...DEFAULT_BIN, footprintX: x, footprintY: y }).some((i) => i.code === "footprint-cap");
  assert.equal(cap(8, 6), false);
  assert.equal(cap(6, 8), false);
  assert.equal(cap(7, 7), true);
  assert.equal(cap(8, 8), true);
});

test("bed warning (G-06): 6x4 on 256x256 warns, fits after a bigger bed", () => {
  const spec = { ...DEFAULT_BIN, footprintX: 6, footprintY: 4 };
  const w = checkBin(spec, { bedX: 256, bedY: 256 }).find((i) => i.code === "bed");
  assert.equal(w?.message, "About 312 x 208 mm does not fit the 256 x 256 mm print bed.");
  assert.ok(!checkBin(spec, { bedX: 320, bedY: 256 }).some((i) => i.code === "bed"));
});

test("a placed bin too big for the bed shows in the planner checks (G-06)", async () => {
  const { caseIssues } = await import("../../src/model/layout.ts");
  const spec = { ...DEFAULT_BIN, footprintX: 6, footprintY: 4 };
  const project: any = { settings: { bedX: 256, bedY: 256 }, library: [{ id: "b", versions: [{ n: 1, bin: { spec, name: "Big" } }] }], cases: [] };
  const inst: any = { id: "c", kind: "320", placements: [{ ref: { id: "b", version: 1 }, x: 0, y: 0, rot: 0 }] };
  assert.ok(caseIssues(project, inst).some((i) => i.level === "warn" && i.message.includes("does not fit the 256 x 256 mm print bed")));
});

test("geometry: the label shelf's depth and top face are the generator's (label_height, height - 1 - drop)", () => {
  const plain = geometry({ ...DEFAULT_BIN, label: true, labelStyle: "shelf", labelHeight: 12 });
  assert.equal(plain.shelfDepth, 12);
  assert.equal(plain.shelfTop, plain.body - 1);
  const slot = geometry({ ...DEFAULT_BIN, footprintX: 2, labelStyle: "slot", labelHeight: 14 });
  assert.equal(slot.slot, true);
  assert.equal(slot.shelfDepth, 14);
  assert.ok(Math.abs(slot.shelfTop - (slot.body - 1 - (slot.drop))) < 1e-9 && slot.drop > 0);
  const none = geometry({ ...DEFAULT_BIN, label: false });
  assert.equal(none.shelfDepth, 0);
});

test("T228: with no dividers the Divider height counts as 100%, so a low value never blocks an outer-wall holder", () => {
  const one = { ...DEFAULT_BIN, height: 45 as const, dividerHeight: 30, label: false, dividerLabels: "0,0,left;0,0,right;0,0,front;0,0,back" };
  assert.equal(dividerHeightOf(one), 100);
  assert.ok(toDefines(one).includes("divider_height=100"));
  assert.deepEqual(dl(one).map((h) => h.ok), [true, true, true, true]);
  assert.equal(geometry(one).divTop, geometry({ ...one, dividerHeight: 100 }).divTop);
  // with a divider the field is shown and means what it says (the generator hangs the outer holders from it too)
  const two = { ...one, zonesX: "1,1", footprintX: 2 };
  assert.equal(dividerHeightOf(two), 30);
  assert.ok(toDefines(two).includes("divider_height=30"));
  assert.ok(dl(two).some((h) => !h.ok));
});
