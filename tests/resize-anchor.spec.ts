// A70 / T256: dragging a side or a corner of a bin on the Plan never moves the opposite side or corner.
// Real mouse drags on all 8 grips. A half bin whose strips lie on the other side cannot take a half step there;
// that step is skipped (the size lands on the nearest one that fits), the bin never shifts.
import { test, expect, type Page } from "./base";
import { reloadFresh, goHash, addTypes, placeType } from "./reload";

type R = { x: number; y: number; w: number; h: number };
type Cfg = { sw: number; sh: number; x: number; y: number; rot: number };
const OPP: Record<string, string> = { left: "right", right: "left", front: "back", back: "front" };
const edge = (r: R, e: string) => ({ left: r.x, right: r.x + r.w, front: r.y, back: r.y + r.h } as Record<string, number>)[e]!;

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(isMobile, "edge grips are a mouse drag; phones get the panel's − / + (O-04b)");
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await expect(page.locator("#engine")).not.toContainText("Loading", { timeout: 60_000 });
  await page.click('[data-add-case="320"]');
});

/** The first placement's rect as seen on the Plan (works for a loose bin and for one still linked to a type). */
const rectNow = (page: Page): Promise<R> => page.evaluate(() => {
  const p = (window as any).sortimo.store.project, q = p.cases[0].placements[0];
  const spec = q.bin ? q.bin.spec : ((v: any) => v.bin?.spec ?? v.spec)(p.library.find((b: any) => b.id === q.ref.id).versions.find((v: any) => v.n === q.ref.version));
  const t = q.rot % 180 !== 0;
  return { x: q.x, y: q.y, w: t ? spec.footprintY : spec.footprintX, h: t ? spec.footprintX : spec.footprintY };
});

/** Put the first bin at `c` (seen size sw x sh, turned rot). Linked: back on its library type; loose: its own spec. */
async function setBin(page: Page, c: Cfg, linked: boolean) {
  await page.evaluate(([c, linked]) => (window as any).sortimo.store.update((p: any) => {
    const q = p.cases[0].placements[0], t = c.rot % 180 !== 0;
    Object.assign(q, { x: c.x, y: c.y, rot: c.rot });
    if (linked) { q.ref = { id: `${c.sw}x${c.sh}`, version: 1 }; delete q.bin; return; }
    q.bin.spec.footprintX = t ? c.sh : c.sw; q.bin.spec.footprintY = t ? c.sw : c.sh;
  }), [c, linked] as const);
  await page.locator("#grid g.bin").nth(0).click();
}

/** Press the grip (a side or a corner), move by (dx, dy) cells as seen, release. A linked bin's dialog answers "Only this bin". */
async function dragGrip(page: Page, e1: string, e2: string | undefined, dx: number, dy: number) {
  const grip = e2 ? page.locator(`.rzc.rzc-dot[data-edge="${e1}"][data-edge2="${e2}"]`) : page.locator(`.rz[data-edge="${e1}"]`), b = (await grip.boundingBox())!;
  const cell = await page.evaluate(() => (document.querySelector("#grid") as unknown as SVGSVGElement).getScreenCTM()!.a * 52); // CELL_MM
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + dx * cell, b.y + b.height / 2 - dy * cell, { steps: 6 });
  await page.mouse.up();
  await page.locator("#gl-ch-this").click({ timeout: 400 }).catch(() => {});
}
const SIDES = ["left", "right", "front", "back"] as const;
const CORNERS: [string, string][] = [["left", "back"], ["right", "back"], ["left", "front"], ["right", "front"]];
const STEPS = [0.5, -0.5, 1, -1];
const DIAGS: [number, number][] = [[0.5, 0.5], [-0.5, -0.5], [1, -1], [-1, 1]];

/** All 8 grips (or `only`), each dragged by several steps, from the same start: the opposite side(s) must not move. */
async function sweep(page: Page, c: Cfg, linked: boolean, only?: string[], neighbor?: R) {
  const bad: string[] = [], seen: Record<string, string> = {};
  const grips: [string, string | undefined][] = [...SIDES.map((e) => [e, undefined] as [string, undefined]), ...CORNERS].filter(([a, b]) => !only || only.includes(b ? `${a}-${b}` : a));
  for (const [e1, e2] of grips) {
    for (const [i, [sx, sy]] of (e2 ? DIAGS : STEPS.map((s) => [s, s] as [number, number])).entries()) {
      await setBin(page, c, linked);
      if (neighbor) await page.evaluate((n) => (window as any).sortimo.store.update((p: any) => {
        const q = structuredClone(p.cases[0].placements[0]); q.id = "neighbor"; q.bin.spec.footprintX = n.w; q.bin.spec.footprintY = n.h; Object.assign(q, { x: n.x, y: n.y, rot: 0 });
        p.cases[0].placements.push(q);
      }), neighbor);
      await page.locator("#grid g.bin").nth(0).click();
      const r0 = await rectNow(page), horizontal = e1 === "left" || e1 === "right";
      const dx = e2 ? sx : horizontal ? sx : 0, dy = e2 ? sy : horizontal ? 0 : sy;
      await dragGrip(page, e1, e2, dx, dy);
      const r1 = await rectNow(page), name = `${e2 ? e1 + "-" + e2 : e1} (${dx}, ${dy})`;
      const held = [OPP[e1]!, e2 ? OPP[e2]! : undefined].filter(Boolean) as string[];
      for (const h of held) if (Math.abs(edge(r1, h) - edge(r0, h)) > 1e-6) bad.push(`${name}: the ${h} side moved ${edge(r0, h)} -> ${edge(r1, h)} (${r0.w}x${r0.h} -> ${r1.w}x${r1.h} at ${r1.x},${r1.y})`);
      seen[`${e2 ? e1 + "-" + e2 : e1} ${i}`] = `${r1.w}x${r1.h}`;
    }
  }
  expect(bad, bad.join("\n")).toEqual([]);
  return seen;
}

test("A70: a 1.5 x 2.5 bin turned 180 (the reported one): top side and both top corners keep the front side and the far side", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  const seen = await sweep(page, { sw: 1.5, sh: 2.5, x: 2.5, y: 1.5, rot: 180 }, false, ["back", "left-back", "right-back"]);
  // A half step up there cannot land with the front fixed (a 3 or 2 high bin must start on a node; this one starts half a cell off),
  // so the top side steps whole cells: +1 -> 3.5, -1 -> 1.5. (+-0.5 is a tie between two sizes: either is fine as long as the front stays.)
  expect([seen["back 2"], seen["back 3"]]).toEqual(["1.5x3.5", "1.5x1.5"]);
  // A quarter cell is nearer to "no change" than to any step.
  await setBin(page, { sw: 1.5, sh: 2.5, x: 2.5, y: 1.5, rot: 180 }, false);
  await dragGrip(page, "back", undefined, 0, 0.25);
  expect(await rectNow(page)).toEqual({ x: 2.5, y: 1.5, w: 1.5, h: 2.5 });
});

test("A70: the same bin linked to a saved type (the dialog's \"Only this bin\")", async ({ page }) => {
  await addTypes(page, [[1.5, 2.5]]);
  await placeType(page, "1.5x2.5");
  await sweep(page, { sw: 1.5, sh: 2.5, x: 2.5, y: 1.5, rot: 180 }, true, ["back", "left-back", "right-back"]);
});

test("A70: a 1.5 x 2.5 bin not turned: all 4 sides and 4 corners", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  await sweep(page, { sw: 1.5, sh: 2.5, x: 2, y: 1, rot: 0 }, false);
});

test("A70: a 2.5 x 1.5 bin turned 90 and 270 (half cells on both axes): all 8 grips", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  await sweep(page, { sw: 1.5, sh: 2.5, x: 2, y: 1, rot: 90 }, false);
  await sweep(page, { sw: 1.5, sh: 2.5, x: 2.5, y: 1.5, rot: 270 }, false);
});

test("A70: a whole 2 x 2 bin: all 8 grips keep their opposite side, and a half step still lands where it fits", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  const seen = await sweep(page, { sw: 2, sh: 2, x: 2, y: 2, rot: 0 }, false);
  // Every side steps half a cell, outward and inward (the bin turns 180 in place when its strip must be on the other side).
  expect(Object.fromEntries(["left", "right", "front", "back"].flatMap((e) => [[`${e} +`, seen[`${e} 0`]], [`${e} -`, seen[`${e} 1`]]]))).toEqual({
    "left +": "1.5x2", "left -": "2.5x2", "right +": "2.5x2", "right -": "1.5x2",
    "front +": "2x1.5", "front -": "2x2.5", "back +": "2x2.5", "back -": "2x1.5",
  });
});

test("A70: against the case walls (back-left, front-right): all 8 grips", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  await sweep(page, { sw: 2, sh: 2, x: 0, y: 4, rot: 0 }, false);
  await sweep(page, { sw: 2, sh: 2, x: 6, y: 0, rot: 0 }, false);
  await sweep(page, { sw: 2.5, sh: 2, x: 0, y: 4, rot: 0 }, false); // a 2.5 x 2 bin on the back wall: the back side cannot grow, the bin does not shift
});

test("A70: next to a neighbor bin: all 8 grips", async ({ page }) => {
  await page.click('#size-palette [data-size="2x2"]');
  await sweep(page, { sw: 2, sh: 2, x: 2, y: 2, rot: 0 }, false, undefined, { x: 2, y: 4, w: 2, h: 2 });
  await sweep(page, { sw: 1.5, sh: 2.5, x: 2.5, y: 1.5, rot: 180 }, false, undefined, { x: 4, y: 1, w: 2, h: 3 });
});
