// T138 (A33): Wall thickness and Divider thickness in the Workshop and guided step 3. The outside never changes;
// the inside (and so the spaces between dividers) shrinks. Divider thickness only shows with a divider (A38).
import { expect, test, type Page } from "./base";
import { goHash, reloadFresh } from "./reload";

const set = async (page: Page, sel: string, v: string) => {
  const i = page.locator(sel);
  await i.fill(v);
  await i.press("Tab");
};

test("Workshop: wall thickness shrinks the inside only; divider thickness shows with a divider and narrows the spaces", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  await form.locator('input[name="footprintX"]').dispatchEvent("change");
  const wall = form.locator('input[name="wallThickness"]'), div = form.locator('input[name="dividerThickness"]');
  await expect(wall).toBeVisible();
  await expect(wall).toHaveValue("1.5");
  await expect(div).toBeHidden(); // no divider yet
  const size = await page.locator("#size-mm").textContent();

  await form.locator('.dv-block[data-axis="x"]').getByRole("button", { name: "Across: one divider more" }).click();
  await expect(page.getByTestId("dv-cap-x")).toHaveText("2 columns: each 48.3 mm");
  await expect(div).toBeVisible();

  await set(page, '#bin-form input[name="wallThickness"]', "2.5");
  await expect(page.getByTestId("dv-cap-x")).toHaveText("2 columns: each 47.3 mm"); // 2 × 1 mm more wall
  await expect(page.locator("#size-mm")).toHaveText(size!); // the outside stays
  await set(page, '#bin-form input[name="dividerThickness"]', "2.5");
  await expect(page.getByTestId("dv-cap-x")).toHaveText("2 columns: each 46.8 mm");
});

test("Step 3: Walls group; divider thickness only with a divider; a loose bin keeps the values", async ({ page }) => {
  await goHash(page, "#guided/cases");
  await page.evaluate(() => { const s = (window as any).sortimo; s.store.update((p: any) => {
    const spec = { ...s.DEFAULT_BIN, footprintX: 2, footprintY: 3 };
    p.library = [];
    p.cases = [{ id: "c1", kind: "330", placements: [{ spec, name: "Ferrules", x: 0, y: 0, rot: 0 }] }];
  }); s.store.flush(); });
  await goHash(page, "#guided/bins");
  await reloadFresh(page);
  const g = page.locator("#guided .step-bins");
  const spec = () => page.evaluate(() => (window as any).sortimo.store.project.cases[0].placements[0].bin.spec);
  await expect(g.locator('input[name="wt"]')).toBeVisible();
  await expect(g.locator('input[name="dt"]')).toBeHidden();
  await set(page, '#gb-form input[name="wt"]', "2");
  await expect.poll(async () => (await spec()).wallThickness).toBe(2);
  await g.locator('.dv-block[data-axis="x"]').getByRole("button", { name: "Across: one divider more" }).click();
  await expect(g.locator('input[name="dt"]')).toBeVisible();
  await expect(page.getByTestId("dv-cap-x")).toHaveText("2 columns: each 47.8 mm"); // (98 - 1 - 1.5) / 2
  await set(page, '#gb-form input[name="dt"]', "0.8");
  await expect.poll(async () => (await spec()).dividerThickness).toBe(0.8);
  await expect(page.getByTestId("dv-cap-x")).toHaveText("2 columns: each 48.1 mm"); // (97 - 0.8) / 2
  await expect(g.locator('input[name="wt"]')).toHaveValue("2");
});

// T239 (A52): a value outside the generator's range shows the value the bin took once the field rests (Tab), and
// the field and the bin agree. While typing it stays as typed.
test("Workshop: wall and divider fields show the clamped value after Tab", async ({ page }) => {
  await goHash(page, "#workshop");
  const form = page.locator("#bin-form");
  await form.locator('input[name="footprintX"]').fill("2");
  await form.locator('input[name="footprintX"]').dispatchEvent("change");
  await form.locator('.dv-block[data-axis="x"]').getByRole("button", { name: "Across: one divider more" }).click();
  const wall = form.locator('input[name="wallThickness"]'), div = form.locator('input[name="dividerThickness"]');
  await expect(div).toBeVisible();
  await expect(wall).toHaveAttribute("max", "2.5"); // LIMITS landed
  await wall.fill("9");
  await expect(wall).toHaveValue("9"); // not while typing
  await wall.press("Tab");
  await expect(wall).toHaveValue("2.5");
  await set(page, '#bin-form input[name="wallThickness"]', "0.2");
  await expect(wall).toHaveValue("1");
  await set(page, '#bin-form input[name="dividerThickness"]', "9");
  await expect(div).toHaveValue("2.5");
  await set(page, '#bin-form input[name="dividerThickness"]', "0.1");
  await expect(div).toHaveValue("0.8");
  await set(page, '#bin-form input[name="wallThickness"]', "1.7"); // in range: left as typed
  await expect(wall).toHaveValue("1.7");
});
