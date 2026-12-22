// T218 (lead): how long a cold page waits for the generator's first answer, and what a face probe costs in the
// rules worker, in both browsers. Also: the rules entry runs in its worker in WebKit too (no page-thread fallback).
import { writeFileSync, mkdirSync } from "node:fs";
import { expect, test } from "./base";
import { goHash } from "./reload";

const OUT = process.env.T218_OUT; // a folder for the numbers (the report); unset in normal runs

test("cold page: the first answer from the rules entry, and the Workshop's checks land", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "desktop");
  test.setTimeout(120_000);
  await goHash(page, "#workshop");
  await page.waitForFunction(() => (window as any).sortimo?.plan.stats.firstAnswerAt > 0, null, { timeout: 60_000 });
  await expect(page.locator("#issues")).not.toHaveAttribute("data-checking", "1", { timeout: 60_000 });
  const m = await page.evaluate(() => {
    const s = (window as any).sortimo.plan, nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    return { firstAnswerAt: s.stats.firstAnswerAt, domContentLoaded: Math.round(nav.domContentLoadedEventEnd), runs: s.stats.runs, onPage: s.onPage() };
  });
  expect(m.onPage).toBe(false);
  if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/cold-${info.project.name}-${Date.now()}.json`, JSON.stringify(m)); }
});

test("face probes in the rules worker: 2x3, 6x4, 8x6 (no page-thread fallback)", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "desktop");
  test.setTimeout(180_000);
  await goHash(page, "#workshop");
  await page.waitForFunction(() => !!(window as any).sortimo?.plan, null, { timeout: 60_000 });
  const m = await page.evaluate(async () => {
    const S = (window as any).sortimo, base = S.DEFAULT_BIN, ones = (n: number) => Array(n).fill(1).join(",");
    const specs = [
      { name: "2x3", footprintX: 2, footprintY: 3, zonesX: ones(2), zonesY: ones(3), dividerLabels: "" },
      { name: "6x4", footprintX: 6, footprintY: 4, zonesX: ones(6), zonesY: ones(4), dividerLabels: "0,0,left; 1,1,front" },
      { name: "8x6", footprintX: 8, footprintY: 6, zonesX: ones(8), zonesY: ones(6), dividerLabels: "0,0,left; 1,1,front; 2,2,back" },
    ];
    const out: any[] = [];
    for (const { name, ...sp } of specs) {
      const spec = { ...base, ...sp }, t0 = performance.now();
      const a = await S.plan.probeFor(spec);
      const wall = Math.round(performance.now() - t0), run = S.plan.stats.runs.at(-1);
      out.push({ name, wall, ms: run.ms, setupMs: run.setupMs, probes: a?.probes?.size ?? -1, error: a?.error ?? "" });
      const t1 = performance.now(); await S.plan.planFor(spec); out.at(-1).planAfterProbe = Math.round(performance.now() - t1);
    }
    return { out, onPage: S.plan.onPage() };
  });
  expect(m.onPage).toBe(false);
  for (const r of m.out) { expect(r.error).toBe(""); expect(r.probes).toBeGreaterThan(0); expect(r.planAfterProbe).toBeLessThan(50); }
  if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/probe-${info.project.name}-${Date.now()}.json`, JSON.stringify(m)); }
});
