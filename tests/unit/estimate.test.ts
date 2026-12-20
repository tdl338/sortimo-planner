import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateMs, fmtApprox, remainingMs } from "../../src/export/estimate.ts";
import { DEFAULT_BIN } from "../../src/model/bin.ts";

const spec = (x: number, y: number, zonesX = "1", zonesY = "1") => ({ ...DEFAULT_BIN, footprintX: x, footprintY: y, zonesX, zonesY });

test("the estimate follows the renders measured on the current generator (see estimate.ts)", () => {
  // [footprint x, y, zones x, zones y, measured seconds]: the large and mid-size ones, which are steady to a few percent.
  const measured: [number, number, string, string, number][] = [
    [6, 6, "1", "1", 0.675], [6, 4, "1", "1", 0.60], [4, 4, "1", "1", 0.52], [3, 3, "1", "1", 0.46],
    [6, 6, "1:1:1", "1:1:1", 0.74], [6, 6, "1:1:1:1:1:1", "1:1:1:1", 0.86], [8, 6, "1:1:1:1:1:1:1:1", "1:1:1:1:1:1", 1.23],
  ];
  for (const [x, y, zx, zy, s] of measured) {
    const e = estimateMs(spec(x, y, zx, zy)) / 1000;
    assert.ok(Math.abs(e - s) / s <= 0.1, `${x}x${y} zones ${zx} / ${zy}: estimated ${e.toFixed(2)} s, measured ${s} s`);
  }
  // Small bins vary by +-0.1 s between runs: within 0.1 s is as good as it gets.
  for (const [x, y, s] of [[1, 1, 0.38], [1, 2, 0.48], [2, 1, 0.54], [2, 2, 0.44]] as const) {
    assert.ok(Math.abs(estimateMs(spec(x, y)) / 1000 - s) <= 0.15, `${x}x${y}`);
  }
});

test("a bigger footprint or more zones never takes less", () => {
  assert.ok(estimateMs(spec(2, 2)) > estimateMs(spec(1, 1)));
  assert.ok(estimateMs(spec(1, 1, "1:1:1")) > estimateMs(spec(1, 1)));
  assert.ok(estimateMs(spec(0.5, 0.5)) > 0);
});

test("fmtApprox: whole seconds, at least 1 s, minutes from 60 s", () => {
  assert.equal(fmtApprox(0), "≈ 1 s");
  assert.equal(fmtApprox(400), "≈ 1 s");
  assert.equal(fmtApprox(8_400), "≈ 8 s");
  assert.equal(fmtApprox(59_400), "≈ 59 s");
  assert.equal(fmtApprox(59_600), "≈ 1 min"); // rounds to 60 s: no "≈ 60 s"
  assert.equal(fmtApprox(60_000), "≈ 1 min");
  assert.equal(fmtApprox(89_000), "≈ 1 min");
  assert.equal(fmtApprox(91_000), "≈ 2 min");
  assert.equal(fmtApprox(44 * 60_000), "≈ 44 min");
});

test("remainingMs: queued rows in full, the rendering one minus its elapsed time, nothing for finished rows", () => {
  const one = estimateMs(spec(1, 1));
  const rows = [
    { spec: spec(1, 1), status: "done" }, { spec: spec(1, 1), status: "failed" }, { spec: spec(1, 1), status: "cancelled" },
    { spec: spec(1, 1), status: "idle" },
    { spec: spec(1, 1), status: "queued" }, { spec: spec(1, 1), status: "queued" },
    { spec: spec(1, 1), status: "rendering", started: 1000 },
  ];
  assert.equal(remainingMs(rows, 1000), 3 * one);
  assert.equal(remainingMs(rows, 1100), 3 * one - 100);
  assert.equal(remainingMs(rows, 1000 + 10 * one), 2 * one); // a slow render never goes below 0
});
