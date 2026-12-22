// T218 (lead): how long a cold page waits for the generator's first answer, and what a face probe costs in the
// rules worker, in both browsers. Also: the rules entry runs in its worker in WebKit too (no page-thread fallback).
import { writeFileSync, mkdirSync } from "node:fs";
import { expect, test } from "./base";
import { goHash } from "./reload";

const OUT = process.env.T218_OUT; // a folder for the numbers (the report); unset in normal runs

for (const preload of [true, false]) {
  test(`cold page${preload ? "" : " (no preload)"}: the first answer from the rules entry, and when the Workshop's checks land`, async ({ page }, info) => {
    test.skip(info.project.name === "phone", "desktop");
    test.setTimeout(120_000);
    // When the Workshop's own checks land: #issues drops data-checking (the preload's answer is for the default bin, so
    // firstAnswerAt alone could be the preload's).
    await page.addInitScript((pre) => {
      const w = window as any; let seen = false;
      if (!pre) w.__sortimoNoPreload = true;
      new MutationObserver(() => {
        const el = document.getElementById("issues");
        if (!el || w.__checksAt) return;
        if (el.getAttribute("data-checking") === "1") { seen = true; w.__checkingAt ??= performance.now(); }
        else if (seen) w.__checksAt = performance.now();
      }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-checking"] });
    }, preload);
    await goHash(page, "#workshop");
    await page.waitForFunction(() => (window as any).sortimo?.plan.stats.firstAnswerAt > 0, null, { timeout: 60_000 });
    await expect(page.locator("#issues")).not.toHaveAttribute("data-checking", "1", { timeout: 60_000 });
    const m = await page.evaluate(() => {
      const w = window as any, s = w.sortimo.plan, nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      return { firstAnswerAt: s.stats.firstAnswerAt, checkingAt: Math.round(w.__checkingAt ?? -1), checksAt: Math.round(w.__checksAt ?? -1),
        domContentLoaded: Math.round(nav.domContentLoadedEventEnd), runs: s.stats.runs, onPage: s.onPage() };
    });
    expect(m.onPage).toBe(false);
    if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/cold${preload ? "" : "-nopre"}-${info.project.name}-${Date.now()}.json`, JSON.stringify(m)); }
  });

  // Why preload: a screen asked a while after load (the person starts on the Plan canvas, opens a bin 2 s later).
  test(`later ask${preload ? "" : " (no preload)"}: Plan canvas, then a new spec 2 s after load`, async ({ page }, info) => {
    test.skip(info.project.name === "phone", "desktop");
    test.setTimeout(120_000);
    await page.addInitScript((pre) => { if (!pre) (window as any).__sortimoNoPreload = true; }, preload);
    await goHash(page, "#planner");
    await page.waitForFunction(() => !!(window as any).sortimo?.plan, null, { timeout: 60_000 });
    await page.waitForTimeout(2000);
    const m = await page.evaluate(async () => {
      const S = (window as any).sortimo, t0 = performance.now();
      const a = await S.plan.planFor({ ...S.DEFAULT_BIN, footprintX: 3, footprintY: 2, zonesX: "1,1,1" });
      return { wait: Math.round(performance.now() - t0), ok: !!a?.plan, runs: S.plan.stats.runs, onPage: S.plan.onPage() };
    });
    expect(m.ok).toBe(true);
    if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/later${preload ? "" : "-nopre"}-${info.project.name}-${Date.now()}.json`, JSON.stringify(m)); }
  });
}

// Q64: the preload is the FIT run for the saved defaults; it brings the generator's LIMITS and FIT table with it, and the
// form fields take their ranges from LIMITS (no planner copy).
test("the preload brings LIMITS and the FIT table from the WASM rules entry; fields take LIMITS ranges", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "desktop");
  test.setTimeout(120_000);
  await goHash(page, "#workshop");
  await page.waitForFunction(() => (window as any).sortimo?.plan.stats.firstAnswerAt > 0, null, { timeout: 60_000 });
  const m = await page.evaluate(() => {
    const P = (window as any).sortimo.plan, fit = P.fitNow(P.fitSpec());
    return { first: P.stats.runs[0]?.kind, limits: P.limitsNow(), rows: fit?.length ?? -1, fits: fit?.filter((r: any) => r.fits).length ?? -1, onPage: P.onPage() };
  });
  expect(m.first).toBe("fit");
  expect(m.onPage).toBe(false);
  expect(m.limits?.wall).toEqual({ min: 1, max: 2.5 });
  expect(m.limits?.divider).toEqual({ min: 0.8, max: 2.5 });
  expect(m.rows).toBe(16);
  expect(m.fits).toBe(16); // the default label is the shelf: every length fits
  const wall = page.locator('input[data-limit="wall"]').first();
  await expect(wall).toHaveAttribute("min", "1");
  await expect(wall).toHaveAttribute("max", "2.5");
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
