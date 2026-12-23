// T248: a bin with a labels list goes through the planner, the Bins step and the Workshop, and keeps its list.
import { expect, test, type Page } from "./base";
import { goHash, reloadFresh } from "./reload";

const LABELS = [
  { face: "back", kind: "shelf", text: "Nuts" },
  { face: "front", kind: "vslot", text: "Bolts" },
  { col: 0, row: 0, face: "right", kind: "slot", text: "Pins" },
  { col: 1, row: 0, face: "left", kind: "cullenect" },
  { face: "back", kind: "slot" }, // refused: the side already has a label
];

const bin = (page: Page) => page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements[0].bin.spec);

test("a list bin draws, edits, loses a divider and reloads with its labels", async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await goHash(page, "#guided/cases");
  await page.evaluate((labels) => { const s = (window as any).sortimo; s.store.update((p: any) => {
    const spec = { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 2, zonesX: "1,1", height: 63, labels };
    p.library = [];
    p.cases = [{ id: "c1", kind: "330", placements: [{ bin: { spec, name: "" }, id: "q", x: 0, y: 0, rot: 0 }] }];
  }); s.store.flush(); }, LABELS);
  await reloadFresh(page);
  expect((await bin(page)).labels).toEqual(LABELS);

  await goHash(page, "#planner");
  await expect(page.locator("#grid g.bin").first()).toContainText("NUTS");
  await expect(page.locator("#grid g.bin rect[clip-path]")).toHaveCount(1);

  await goHash(page, "#guided/bins");
  const g = page.locator("#guided .step-bins");
  await expect(g.locator("#gb-labels")).toHaveText("5 labels. Edit them in the Workshop.");
  await expect(page.getByTestId("dv-top").locator("svg.dv-top-svg")).toHaveAttribute("data-nx", "2");
  await g.getByText("H95", { exact: true }).click();
  await expect.poll(async () => (await bin(page)).height).toBe("H95");
  expect((await bin(page)).labels).toEqual(LABELS);

  await g.locator('.dv-block[data-axis="x"]').getByRole("button", { name: "Across: one divider less" }).click();
  await expect.poll(async () => (await bin(page)).zonesX).toBe("1");
  const kept = (await bin(page)).labels;
  // The whole-side labels stay; the two compartment labels stood on the divider that went.
  expect(kept).toEqual([LABELS[0], LABELS[1], LABELS[4]]);

  await page.click("#gb-more");
  await expect(page.locator("#save-open")).toBeVisible();
  await page.click("#save-open");
  await expect(page.locator("#sv-summary")).toContainText("3 labels");
  await page.keyboard.press("Escape");
  await reloadFresh(page);
  expect((await bin(page)).labels).toEqual(kept);
  expect(errors).toEqual([]);
});
