import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, cardsOf, holderCardText, toDefines, withDefaults, withHolderText } from "../../src/model/bin.ts";
import { sameSpec, specChanges } from "../../src/model/library.ts";
import { exportItems, sameBin } from "../../src/export/items.ts";
import { addBin } from "../../src/model/library.ts";
import { newProject } from "../../src/model/project.ts";

const three = { ...DEFAULT_BIN, footprintX: 3, footprintY: 2, zonesX: "1,2,1", zonesY: "1,1", dividerLabels: "0,0,right; 1,0,right" };

test("card texts never reach the generator", () => {
  const a = toDefines(three), b = toDefines({ ...three, holderTexts: [["0,0,right", "M5"]], cardText: "X", cardTextSize: 5, cardsInExport: true });
  assert.deepEqual(a, b);
  assert.ok(sameBin(three, { ...three, cardText: "Z" }));
});

test("cardsOf: one card per holder plus the label slot; own text, else the default", () => {
  const s = { ...three, labelStyle: "slot" as const, labelText: "Bits", holderTexts: withHolderText([], "0,0,right", "M5") };
  assert.deepEqual(cardsOf(s).map((c) => [c.source, c.text, c.length, c.count]), [["slot", "Bits", 30, 1], ["holder", "M5", 30, 1], ["holder", "Label", 30, 1]]);
  assert.equal(holderCardText(s, "1,0,right"), "Label");
  assert.equal(cardsOf({ ...s, cardText: "Std" }).find((c) => c.text === "Std")?.count, 1);
  assert.equal(cardsOf({ ...three, labelStyle: "shelf" }).reduce((n, c) => n + c.count, 0), 2); // no slot card on a shelf
});

test("holder texts are sorted, blank removes, old specs get the defaults, and a text change is a change", () => {
  const t = withHolderText(withHolderText([], "1,0,right", "B"), "0,0,right", "A");
  assert.deepEqual(t, [["0,0,right", "A"], ["1,0,right", "B"]]);
  assert.deepEqual(withHolderText(t, "0,0,right", "  "), [["1,0,right", "B"]]);
  const old: Partial<typeof DEFAULT_BIN> = { ...DEFAULT_BIN };
  delete old.holderTexts; delete old.cardText;
  const filled = withDefaults(old);
  assert.deepEqual(filled.holderTexts, []);
  assert.equal(filled.cardText, "Label");
  assert.ok(sameSpec(old as typeof DEFAULT_BIN, DEFAULT_BIN));
  assert.ok(!sameSpec(three, { ...three, holderTexts: t }));
  assert.deepEqual(specChanges(three, { ...three, holderTexts: t }).length, 1);
  assert.deepEqual(specChanges(three, { ...three, cardsInExport: true }), ["cards in export off → on"]);
});

test("export: a bin with cards in export adds one row per distinct card; same-shape bins still merge", () => {
  const p = newProject();
  addBin(p, "a", "A", { ...three, cardsInExport: true, holderTexts: [["0,0,right", "M5"]] });
  addBin(p, "b", "B", { ...three, holderTexts: [["0,0,right", "M5"]] }); // same STL as A, no cards
  const rows = exportItems(p);
  assert.equal(rows.filter((r) => r.kind !== "card").length, 1);
  assert.deepEqual(rows.filter((r) => r.kind === "card").map((r) => r.name), ["Card “M5” 30 mm", "Card “Label” 30 mm"]);
  assert.ok(rows.find((r) => r.kind === "card")!.defines!.includes("card_text=\"M5\""));
});
