// T144 (A36): a 120 stacks on another 120 (chains allowed), never on itself or in a loop; 3D, Assembly, link and file keep it.
import { test, expect, type Page } from "@playwright/test";
import { reloadFresh, goHash } from "./reload";

type Box = [number, number, number, number, number, number];
const proj = (page: Page) => page.evaluate(() => (window as any).sortimo.store.project as { cases: { id: string; kind: string; lidSpots?: (string | null)[] }[] });

test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
});

test("T144: 120 on a 120 on a 320 lid in the Planner; no self or loop; 3D heights; Assembly; share link keeps it", async ({ page, browser }) => {
  await page.click('[data-add-case="320"]');
  for (let i = 0; i < 3; i++) await page.click('[data-add-case="120"]');
  const ids = (await proj(page)).cases.map((c) => c.id); // 320, 120 #1, #2, #3
  // 120 #1 on the 320's left spot.
  await page.locator(`[data-case="${ids[0]}"]`).first().click();
  await page.click('#lid .cd-spot[data-spot="0"]'); await page.getByRole("menuitem", { name: "120 #1", exact: true }).click();
  // 120 #2 on top of 120 #1: one spot; 120 #1 itself is not offered.
  await page.locator(`[data-case="${ids[1]}"]`).first().click();
  await expect(page.locator("#lid .cd-spot")).toHaveCount(1);
  await page.click('#lid .cd-spot[data-spot="0"]');
  await expect(page.getByRole("menuitem", { name: "120 #1", exact: true })).toHaveCount(0);
  await page.getByRole("menuitem", { name: "120 #2", exact: true }).click();
  // 120 #3 on top of 120 #2; then from 120 #3, neither #1 nor #2 (they stand under it) can go on top.
  await page.locator(`[data-case="${ids[2]}"]`).first().click();
  await page.click('#lid .cd-spot[data-spot="0"]'); await page.getByRole("menuitem", { name: "120 #3", exact: true }).click();
  await page.locator(`[data-case="${ids[3]}"]`).first().click();
  await page.click('#lid .cd-spot[data-spot="0"]');
  await expect(page.locator("#lid [data-lid-set]")).toHaveCount(0);
  let p = await proj(page);
  expect(p.cases[0]!.lidSpots).toEqual([ids[1], null]);
  expect(p.cases[1]!.lidSpots).toEqual([ids[2]]);
  expect(p.cases[2]!.lidSpots).toEqual([ids[3]]);
  // The model refuses a loop and self-stacking.
  expect(await page.evaluate(([a, c]) => { const s = (window as any).sortimo; return [s.canStack?.(s.store.project, a, c), s.canStack?.(s.store.project, a, a)]; }, [ids[1], ids[3]])).toEqual([false, false]);

  // 3D: one stack holds all four; each 120 stands on the one under it.
  await goHash(page, "./#preview");
  const pv = page.locator(".preview3d");
  await expect(pv).toHaveAttribute("data-stacks", "1");
  const b = JSON.parse((await pv.getAttribute("data-bounds"))!) as Record<string, Box>;
  const l0 = b["lid-0"]!, s1 = b[`on-${ids[1]}`]!, s2 = b[`on-${ids[2]}`]!;
  expect(s1, "the 120 on 120 #1 is in the scene").toBeTruthy();
  expect(s2, "the 120 on 120 #2 is in the scene").toBeTruthy();
  expect(s1[2]).toBeGreaterThanOrEqual(l0[5] - 0.01);
  expect(s2[2]).toBeGreaterThanOrEqual(s1[5] - 0.01);
  for (const s of [s1, s2]) { expect(Math.abs((s[0] + s[3]) / 2 - (l0[0] + l0[3]) / 2)).toBeLessThan(1); expect(Math.abs((s[1] + s[4]) / 2 - (l0[1] + l0[4]) / 2)).toBeLessThan(1); }
  // Assembly panel: each 120 has its top spot; the last one is free.
  const panel = page.locator("#p3-stacks");
  await expect(panel.locator(`[data-p3-unhook="${ids[1]}:0"]`)).toHaveAccessibleName("Unhook 120 #2 from the top spot");
  await expect(panel.locator(`[data-p3-spot="${ids[3]}:0"]`)).toHaveText("Top spot · add a 120");

  // Share link round trip keeps the chain (case ids come back as 0, 1, 2 …).
  const shape = (cs: { id: string; lidSpots?: (string | null)[] }[]) => cs.map((c) => c.lidSpots?.map((id) => (id === null ? null : cs.findIndex((x) => x.id === id))) ?? null);
  const before = shape((await proj(page)).cases);
  expect(before).toEqual([[1, null], [2], [3], null]);
  await page.click("#project-share");
  await expect(page.locator("#project-share")).toHaveAttribute("data-link", /#p=[A-Za-z0-9_-]+$/);
  const link = (await page.locator("#project-share").getAttribute("data-link"))!;
  const other = await (await browser.newContext()).newPage();
  await other.goto(link);
  await expect.poll(async () => shape((await proj(other)).cases)).toEqual(before);

  // Removing 120 #2 frees the spot on 120 #1; 120 #3 stands on its own.
  await goHash(page, "./#planner");
  const now = (await proj(page)).cases;
  page.once("dialog", (d) => d.accept());
  await page.click(`[data-del-case="${now[2]!.id}"]`);
  p = await proj(page);
  expect(p.cases.find((c) => c.id === now[1]!.id)!.lidSpots).toEqual([null]);
});
