import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_BIN, type BinSpec } from "../../src/model/bin.ts";
import { holdersOf } from "../../src/model/plan.ts";
import { answerOf } from "./answers.ts";

// T218 (Q64): the planner's holder port is gone. These cases now check that the rules entry's PLAN (what the planner
// reads) gives the same holders as the bin entry's own debug echoes did.

// Generator echoes (dl_debug DLH, WARNING, lip channel) from spikes/scad/t199_fixture.py on the Sortimo generator.
interface Want { entry: string; ok: boolean; reason?: string; x?: number; y?: number; angle?: number; top?: number; cardLength?: number; outer?: boolean; channel?: number }
const fx = JSON.parse(readFileSync(new URL("./fixtures/holders-generator.json", import.meta.url), "utf8")) as
  { generator: string; cases: { name: string; spec: Partial<BinSpec>; holders: Want[] }[] };

const near = (a: number | undefined, b: number, what: string) =>
  assert.ok(a !== undefined && Math.abs(a - b) <= 0.1, `${what}: planner ${a}, generator ${b}`);

for (const c of fx.cases) {
  test(`PLAN holders match the bin entry (${fx.generator}): ${c.name}`, () => {
    const s = { ...DEFAULT_BIN, ...c.spec }, got = holdersOf(s, answerOf(s).plan!);
    assert.deepEqual(got.map((g) => g.entry), c.holders.map((h) => h.entry));
    c.holders.forEach((w, k) => {
      const g = got[k]!, at = `${c.name} [${w.entry}]`;
      assert.equal(g.ok, w.ok, `${at} ok (planner reason: "${g.reason}")`);
      if (!w.ok) { assert.equal(g.reason, w.reason, at); return; }
      near(g.x, w.x!, `${at} x`); near(g.y, w.y!, `${at} y`); near(g.top, w.top!, `${at} top`);
      assert.equal(g.angle, w.angle, `${at} angle`);
      assert.equal(g.cardLength, w.cardLength, `${at} card`);
      assert.equal(g.outer, w.outer, `${at} outer`);
      if (w.channel === undefined) assert.equal(g.channel, undefined, `${at} channel`);
      else near(g.channel, w.channel, `${at} channel`);
    });
  });
}

test("the fixture covers every outer-wall rule", () => {
  const all = fx.cases.flatMap((c) => c.holders);
  const has = (p: (h: Want) => boolean) => all.some(p);
  assert.ok(fx.cases.length >= 10);
  assert.ok(has((h) => h.ok && !!h.outer && h.channel !== undefined), "outer + lip channel");
  assert.ok(has((h) => h.ok && !!h.outer && h.channel === undefined), "outer, no lip");
  assert.ok(has((h) => !h.ok && /has the label shelf/.test(h.reason!)), "label shelf wall");
  assert.ok(has((h) => !h.ok && /finger scoop/.test(h.reason!)), "scoop");
  assert.ok(has((h) => !h.ok && /mm clear/.test(h.reason!)), "span");
  assert.ok(has((h) => !h.ok && /too low/.test(h.reason!)), "too low");
});
