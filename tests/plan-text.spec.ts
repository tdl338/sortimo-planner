import { test, expect, type Page } from "./base";
import { reloadFresh, goHash } from "./reload";

// T183 (A43): in the Plan the size sits big in the middle of a bin, and the band carries the bin's own label text
// (on the label edge, turning with the bin). No label: the size only. Small bins and phones keep it legible.
test.beforeEach(async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await page.click('[data-add-case="120"]');
});

async function add(page: Page, x: string, y: string) {
  await page.fill('#quick-add input[name="x"]', x);
  await page.fill('#quick-add input[name="y"]', y);
  await page.click("#quick-add button");
}

/** Boxes on screen: the bin (hit rect), its size text, its band and its band text. */
const boxes = (page: Page, i: number) => page.locator(`#grid g.bin[data-i="${i}"]`).evaluate((g) => {
  const r = (e: Element | null) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
  const size = g.querySelector("text.bin-size"), band = g.querySelector("rect[clip-path]");
  const bandText = [...g.querySelectorAll(".bin-draw text")].find((t) => t !== size && !t.closest(".outdated,.rotated-tag") && t.getAttribute("fill") !== "#18202E" && t !== g.querySelector(".bin-draw text:last-of-type"));
  return { hit: r(g.querySelector("rect.hit")), size: r(size), sizeText: size?.textContent ?? null, band: r(band), bandText: bandText?.textContent ?? null, bandBox: r(bandText ?? null) };
});
const inside = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;

test("size big in the middle, the real label text on the label edge, turning with the bin", async ({ page }) => {
  await add(page, "2", "1");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  await page.evaluate(() => { const s = (window as any).sortimo.store; s.update(() => { const q = s.project.cases[0].placements[0]; q.bin!.spec.label = true; q.bin!.spec.labelText = "Screws M3 and M4, long ones from the old drawer"; }); });
  let b = await boxes(page, 0);
  expect(b.sizeText).toBe("2 × 1");
  expect(b.size!.h).toBeGreaterThanOrEqual(12); // larger than the 9-12 px text around it
  const mid = { x: b.hit!.x + b.hit!.w / 2, y: b.hit!.y + b.hit!.h / 2 };
  expect(Math.abs(b.size!.x + b.size!.w / 2 - mid.x)).toBeLessThan(b.hit!.w * 0.15);
  expect(b.bandText).toMatch(/^SCREWS .*…$/); // the label text, cut short with an ellipsis
  expect(inside(b.bandBox!, b.band!)).toBe(true);
  expect(inside(b.size!, b.hit!)).toBe(true);
  // Turn it: the band text follows the band.
  await page.locator("#grid g.bin").first().click();
  await page.click("#rot");
  b = await boxes(page, 0);
  expect(b.sizeText).toBe("2 × 1");
  expect(b.band!.h).toBeGreaterThan(b.band!.w); // the band now runs up a side
  expect(b.bandText).toMatch(/^SCREWS/);
  expect(inside(b.bandBox!, b.band!)).toBe(true);
  expect(b.bandBox!.h).toBeGreaterThan(b.bandBox!.w); // the text runs along it
});

test("no label: the size only; a 0.5 × 0.5 keeps a legible size inside the bin", async ({ page }) => {
  await add(page, "0.5", "0.5");
  await expect(page.locator("#grid g.bin")).toHaveCount(1);
  await page.evaluate(() => { const s = (window as any).sortimo.store; s.update(() => { const q = s.project.cases[0].placements[0]; q.bin!.spec.label = false; q.bin!.name = "Tiny"; }); });
  const b = await boxes(page, 0);
  expect(b.band).toBeNull();
  expect(b.sizeText).toMatch(/^(0\.5 ?× ?0\.5|½×½)$/);
  expect(b.size!.h).toBeGreaterThanOrEqual(8);
  expect(inside(b.size!, b.hit!)).toBe(true);
  await expect(page.locator('#grid g.bin text', { hasText: "Tiny" })).toHaveCount(0); // the name is not drawn on it
});
