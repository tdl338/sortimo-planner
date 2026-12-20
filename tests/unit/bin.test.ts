import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_BIN, checkBin, minHeightMm, toDefines } from "../../src/model/bin.ts";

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
  const issues = checkBin({ ...DEFAULT_BIN, height: 19 });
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
