import { test, expect, type Page } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";

// S-01 on a big project: 3 cases and ~60 bins, built with real clicks (case buttons, size palette), every bin its own
// library entry with a v2 (label text, dividers, holder text), so the link carries the worst realistic library.
// The share link must round-trip in a fresh browser, autosave must survive a reload, and the link length is logged.
type Proj = { name: string; library: { id: string; versions: unknown[] }[]; cases: { kind: string; placements: unknown[] }[] };
type W = { sortimo: { store: { project: Proj; update: (f: (p: Proj) => void) => void } } };
const project = (page: Page) => page.evaluate(() => (window as unknown as W).sortimo.store.project);
// The project without its "edited" time, which a reload or open moves on.
const body = (p: Proj) => JSON.stringify({ ...p, edited: undefined });
// O-02: what a share link keeps. Type and case ids come back as 0, 1, 2 …, placement ids are made on load and
// createdAt is cut to the day, so compare by position and day.
type Q = { id?: string; binId?: string };
type C = { id: string; kind: string; placements: Q[]; lidSpots?: (string | null)[] };
const linkBody = (p: Proj) => {
  const lib = p.library as unknown as { id: string; versions: { createdAt: string }[] }[], cs = p.cases as unknown as C[];
  const ti = (id?: string) => lib.findIndex((b) => b.id === id), ci = (id: string | null) => (id === null ? null : cs.findIndex((c) => c.id === id));
  // Keys sorted: the link rebuilds objects in its own key order.
  const sorted = (v: unknown): unknown => Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, sorted(x)])) : v;
  return JSON.stringify(sorted({ ...p, edited: undefined,
    library: lib.map((b, i) => ({ ...b, id: i, versions: b.versions.map((v) => ({ ...v, createdAt: v.createdAt.slice(0, 10) })) })),
    cases: cs.map((c, i) => ({ ...c, id: i, lidSpots: c.lidSpots?.map(ci), placements: c.placements.map(({ id: _id, ...q }) => ({ ...q, binId: q.binId === undefined ? undefined : ti(q.binId) })) })) }));
};

test("a 3-case, ~60-bin project survives reload and a share link in a fresh browser (S-01)", async ({ page, browser }, info) => {
  test.setTimeout(120_000);
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);

  await page.fill("#project-name", "Van, full fit-out");
  await page.press("#project-name", "Enter");
  const sizes = ["1x1", "1x2", "2x1", "2x2", "1x1", "0.5x1", "1x1", "2x1", "1x1", "1x2"];
  for (const kind of ["330", "320", "120"]) {
    await page.click(`[data-add-case="${kind}"]`);
    // Fill the case from the palette until a click no longer places a bin.
    for (let i = 0, last = -1; i < 40; i++) {
      const s = sizes[i % sizes.length];
      const b = page.locator(`#size-palette [data-size="${s}"]`);
      if (!(await b.count())) continue;
      await b.first().click();
      const n = (await project(page)).cases.at(-1)!.placements.length;
      if (n === last && s === "0.5x1") break;
      last = n;
    }
  }
  // Give every bin a v2 the way the workshop saves one: label text, dividers, holder text.
  await page.evaluate(() => (window as unknown as W).sortimo.store.update((p) => {
    p.library.forEach((b, i) => {
      const v = b.versions[0] as { n: number; spec: Record<string, unknown>; createdAt: string };
      b.versions.push({ n: 2, createdAt: new Date().toISOString(), note: "dividers", spec: {
        ...v.spec, labelText: `Drawer ${i + 1} M${3 + (i % 6)} screws`, zonesX: "1,1", zonesY: "1,1",
        holderTexts: [["0,0,back", `M${3 + (i % 6)}x${10 + i}`]] } } as never);
      for (const c of p.cases) for (const q of c.placements as { binId: string; version: number }[]) if (q.binId === b.id) q.version = 2;
    });
  }));
  const before = await project(page);
  const bins = before.cases.reduce((n, c) => n + c.placements.length, 0);
  expect(before.cases.map((c) => c.kind)).toEqual(["330", "320", "120"]);
  expect(bins).toBeGreaterThanOrEqual(50);

  // Autosave: a reload brings the whole project back.
  await reloadFresh(page);
  expect(body(await project(page))).toBe(body(before));

  // Share link: length, then a fresh browser context opens it.
  await page.click("#project-share");
  await expect(page.locator("#project-share")).toHaveAttribute("data-link", /#p=[A-Za-z0-9_-]+$/);
  const link = (await page.locator("#project-share").getAttribute("data-link"))!;
  const json = JSON.stringify(before).length;
  info.annotations.push({ type: "share-link", description: `${before.library.length} library bins, ${bins} placed, JSON ${json} chars, link ${link.length} chars` });
  console.log(`S-01 big project: ${before.library.length} library bins, ${bins} placed; JSON ${json} chars; link ${link.length} chars`);
  // Chrome, Firefox and Safari take URLs far longer than this; 8k is where some chat apps and servers start cutting.
  expect(link.length).toBeLessThan(8000);

  const fresh = await browser.newContext();
  const other = await fresh.newPage();
  await other.goto(link);
  await expect(other.locator("#project-name")).toHaveValue("Van, full fit-out");
  const after = await project(other);
  expect(linkBody(after)).toBe(linkBody(before));
  await expect(other.locator("#grid g.bin").first()).toBeVisible();
  // ...and its own autosave keeps it across a reload there too.
  await reloadFresh(other);
  expect((await project(other)).cases.map((c) => c.placements.length)).toEqual(before.cases.map((c) => c.placements.length));
  await fresh.close();
});
