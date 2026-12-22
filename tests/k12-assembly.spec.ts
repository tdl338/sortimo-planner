// K-12: the Assembly tab as in frame X-5. View modes in the left rail under View, no status lines or help paragraph
// on screen (the help is in How it works), the 3D fills the center, an orthographic camera from (1, -1, 1),
// and labels as white tags with a 1px --line border.
import { expect, test } from "@playwright/test";
import { goHash, reloadFresh } from "./reload";

const seed = {
  schemaVersion: 3, name: "Seed", settings: { bedX: 256, bedY: 256 }, library: [],
  cases: [
    { id: "c320", kind: "320", lidSpots: ["c120a", null], placements: [] },
    { id: "c120a", kind: "120", placements: [] },
    { id: "c330", kind: "330", placements: [] },
  ],
};

test("Assembly: view modes in the left rail, 3D fills the center, ortho camera, frame labels (K-12)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await goHash(page, "./#planner");
  await page.evaluate((doc) => {
    (window as unknown as { sortimo: { store: { flush: () => void } } }).sortimo.store.flush = () => {};
    localStorage.setItem("sortimo-planner/project-3", JSON.stringify(doc));
  }, seed);
  await goHash(page, "./#preview");
  await reloadFresh(page);
  const pv = page.locator(".preview3d"), rail = page.locator("#p3-rail"), view = page.locator("#p3-view");
  await expect(view.locator("canvas")).toBeVisible();
  await expect(view).toHaveAttribute("data-camera", "ortho");

  // The modes and the lid note are in the rail under View; the stack list keeps only the stack headings.
  await expect(rail.locator(".p3-viewctl h3")).toHaveText("View");
  await expect(rail.locator("#p3-mode button")).toHaveText(["Exploded", "Closed", "Side by side"]);
  await expect(rail.locator(".p3-viewctl")).toContainText("A 120 hooks onto a 320/330 lid");
  await expect(page.locator("#p3-stacks h3")).toHaveText(["Stack 1", "Stack 2"]);
  // The buttons still work after a rebuild (they are outside the re-rendered list).
  await rail.locator('[data-mode="closed"]').click();
  await expect(pv).toHaveAttribute("data-mode", "closed");
  await rail.locator('[data-mode="side"]').click();
  await expect(pv).toHaveAttribute("data-mode", "side");
  await expect(rail.locator('[data-mode="side"]')).toHaveAttribute("aria-pressed", "true");

  // Status lines: kept for screen readers, not on screen. The help paragraph moved to How it works.
  await expect(page.locator("#p3-note")).toContainText("320 #1");
  await expect(page.locator("#p3-summary")).toContainText("stacks");
  for (const id of ["#p3-note", "#p3-summary"]) expect((await page.locator(id).boundingBox())!.width).toBeLessThanOrEqual(1);
  await expect(page.locator(".p3-main")).not.toContainText("Drag to orbit");

  // The 3D takes the whole center column, no border; every case is framed inside it.
  const main = (await page.locator(".p3-main").boundingBox())!, box = (await view.boundingBox())!;
  expect(Math.abs(box.width - main.width)).toBeLessThan(2);
  expect(Math.abs(box.height - main.height)).toBeLessThan(2);
  expect(await view.evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe("0px");
  const centers = JSON.parse((await pv.getAttribute("data-case-centers"))!) as Record<string, [number, number]>;
  expect(Object.keys(centers)).toHaveLength(3);
  for (const [x, y] of Object.values(centers)) {
    expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(box.width);
    expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(box.height);
  }

  // Labels: white, 1px --line, r 6, 12px/600, padding 3px 8px.
  const st = await page.locator(".p3-label-case:not(.is-selected)").first().evaluate((e) => {
    const s = getComputedStyle(e);
    return [s.backgroundColor, s.borderTopWidth, s.borderTopStyle, s.borderTopColor, s.borderTopLeftRadius, s.fontSize, s.fontWeight, s.paddingTop, s.paddingLeft].join(" ");
  });
  expect(st).toBe("rgb(255, 255, 255) 1px solid rgb(226, 230, 236) 6px 12px 600 3px 8px");
  await page.locator("#p3-view").screenshot({ path: "test-results/k12-assembly.png" });

  // How it works keeps the text that left the Assembly tab.
  await goHash(page, "./#howto");
  await expect(page.locator("#howto-3d + p")).toContainText("Drag to orbit, scroll to zoom");
});

test("Assembly with no cases: the empty-state note stays on screen (K-12)", async ({ page }) => {
  await goHash(page, "./#planner");
  await page.evaluate(() => localStorage.clear());
  await reloadFresh(page);
  await goHash(page, "./#preview");
  await expect(page.locator("#p3-note")).toBeVisible();
  await expect(page.locator("#p3-note")).toContainText("No cases yet");
  await expect(page.locator("#p3-rail")).toHaveCount(0);
});
